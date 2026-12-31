/**
 * Real Produck Hosted MCP Streamable HTTP Client (`search({ code })` & `execute({ code })`).
 * Implements Slide 3/6 ("Find. Call. Learn.") with strict 14.5s sandbox timeout guards,
 * deduplicated session init, multi-frame SSE parsing, and sanitized error messages.
 */

const PRODUCK_MCP_URL = "https://agentic.tryproduck.com/mcp";
const PRODUCK_REST_CALL_URL = "https://agentic.tryproduck.com/api/v1/call";
const SANDBOX_TIMEOUT_MS = 14_500;
const REST_TIMEOUT_MS = 25_000;

export interface McpToolResult<T = unknown> {
  readonly ok: boolean;
  readonly result: T | null;
  readonly error: string | null;
  readonly errorData?: unknown;
  readonly latencyMs: number;
  readonly logs: readonly string[];
}

export function sanitizeSecretText(input: string): string {
  let clean = input
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]")
    .replace(/([?&](?:api_?key|token|access_token|secret|key)=)[^&\s"'<>]+/gi, "$1[REDACTED]");
  for (const envName of ["PRODUCK_API_KEY", "GROQ_API_KEY"] as const) {
    const val = process.env[envName]?.trim();
    if (val && val.length >= 8) {
      clean = clean.split(val).join("[REDACTED]");
    }
  }
  return clean;
}

function getProduckApiKey(): string {
  const key = process.env.PRODUCK_API_KEY?.trim();
  if (!key) {
    throw new Error("PRODUCK_API_KEY is not configured in .env");
  }
  return key;
}

function parseSseOrJson(raw: string, expectedId?: number): Record<string, unknown> {
  const trimmed = raw.trim();
  if (!trimmed) return {};
  if (trimmed.startsWith("{")) {
    return JSON.parse(trimmed) as Record<string, unknown>;
  }

  // Parse multi-event Streamable HTTP SSE stream and match expected JSON-RPC id
  const events = trimmed.split(/\r?\n\r?\n/);
  let lastParsed: Record<string, unknown> | null = null;
  for (const block of events) {
    const dataLines = block
      .split(/\r?\n/)
      .filter((l) => l.startsWith("data:"))
      .map((l) => l.slice("data:".length).trim())
      .filter(Boolean);
    if (dataLines.length === 0) continue;
    try {
      const parsed = JSON.parse(dataLines.join("\n")) as Record<string, unknown>;
      lastParsed = parsed;
      if (expectedId !== undefined && parsed.id === expectedId) {
        return parsed;
      }
    } catch {
      // Ignore non-JSON ping/comment frames
    }
  }
  if (lastParsed) return lastParsed;
  throw new Error("Unparseable Produck MCP response stream");
}

function extractStructuredError(text: string): unknown {
  const idx = text.indexOf("{");
  if (idx === -1) return undefined;
  try {
    return JSON.parse(text.slice(idx));
  } catch {
    return undefined;
  }
}

export class ProduckMcpClient {
  private sessionId: string | null = null;
  private initPromise: Promise<void> | null = null;
  private reqCounter = 1;

  private async postJsonRpc(
    payload: Record<string, unknown>,
    timeoutMs: number = SANDBOX_TIMEOUT_MS,
    callerSignal?: AbortSignal
  ): Promise<Record<string, unknown>> {
    const apiKey = getProduckApiKey();
    const timeoutSignal = AbortSignal.timeout(timeoutMs);
    const combinedSignal = callerSignal
      ? AbortSignal.any([callerSignal, timeoutSignal])
      : timeoutSignal;

    const headers: Record<string, string> = {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (this.sessionId) {
      headers["mcp-session-id"] = this.sessionId;
    }

    const response = await fetch(PRODUCK_MCP_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: combinedSignal,
    });

    const returnedSession = response.headers.get("mcp-session-id");
    if (returnedSession) {
      this.sessionId = returnedSession;
    }

    const text = await response.text();
    if (!response.ok) {
      throw new Error(`Produck MCP HTTP ${response.status}: ${sanitizeSecretText(text.slice(0, 600))}`);
    }
    if (!text.trim()) {
      return {};
    }
    const reqId = typeof payload.id === "number" ? payload.id : undefined;
    return parseSseOrJson(text, reqId);
  }

  async ensureInitialized(signal?: AbortSignal): Promise<void> {
    if (this.sessionId) return;
    if (this.initPromise) {
      return this.initPromise;
    }

    const runInit = async () => {
      await this.postJsonRpc(
        {
          jsonrpc: "2.0",
          id: this.reqCounter++,
          method: "initialize",
          params: {
            protocolVersion: "2025-03-26",
            capabilities: {},
            clientInfo: { name: "veritascut", version: "0.1.0" },
          },
        },
        10_000,
        signal
      );

      await this.postJsonRpc(
        {
          jsonrpc: "2.0",
          method: "notifications/initialized",
        },
        6_000,
        signal
      );
    };

    this.initPromise = runInit().finally(() => {
      this.initPromise = null;
    });
    return this.initPromise;
  }

  private async callCodeTool<T>(
    toolName: "search" | "execute",
    code: string,
    signal?: AbortSignal
  ): Promise<McpToolResult<T>> {
    const t0 = Date.now();
    let usedSessionId: string | null = null;
    try {
      await this.ensureInitialized(signal);
      usedSessionId = this.sessionId;
      const rpc = await this.postJsonRpc(
        {
          jsonrpc: "2.0",
          id: this.reqCounter++,
          method: "tools/call",
          params: {
            name: toolName,
            arguments: { code },
          },
        },
        SANDBOX_TIMEOUT_MS,
        signal
      );

      const res = rpc.result as
        | {
            structuredContent?: { result?: T; error?: string | null; logs?: string[] };
            content?: { type: string; text?: string }[];
            isError?: boolean;
          }
        | undefined;

      if (res?.structuredContent) {
        const sc = res.structuredContent;
        const rawErr = sc.error ? sanitizeSecretText(sc.error) : null;
        return {
          ok: !sc.error && !res.isError,
          result: (sc.result ?? null) as T | null,
          error: rawErr,
          errorData: rawErr ? extractStructuredError(rawErr) : undefined,
          latencyMs: Date.now() - t0,
          logs: sc.logs ?? [],
        };
      }

      const textBody = res?.content?.[0]?.text;
      if (textBody) {
        try {
          const parsed = JSON.parse(textBody) as {
            result?: T;
            error?: string | null;
            logs?: string[];
          };
          const rawErr = parsed.error ? sanitizeSecretText(parsed.error) : null;
          return {
            ok: !parsed.error && !res?.isError,
            result: (parsed.result ?? null) as T | null,
            error: rawErr,
            errorData: rawErr ? extractStructuredError(rawErr) : undefined,
            latencyMs: Date.now() - t0,
            logs: parsed.logs ?? [],
          };
        } catch {
          const clean = sanitizeSecretText(textBody);
          return {
            ok: !res?.isError,
            result: clean as unknown as T,
            error: res?.isError ? clean : null,
            latencyMs: Date.now() - t0,
            logs: [],
          };
        }
      }

      const rpcErr = rpc.error as { message?: string } | undefined;
      return {
        ok: false,
        result: null,
        error: sanitizeSecretText(rpcErr?.message ?? "Empty MCP response"),
        latencyMs: Date.now() - t0,
        logs: [],
      };
    } catch (err) {
      const msg = sanitizeSecretText(err instanceof Error ? err.message : String(err));
      // Only invalidate the shared MCP session if the server explicitly rejected the session
      // (avoid wiping a healthy session out from under concurrent Promise.all calls on a per-call timeout)
      const isSessionDead = /HTTP\s+(400|404)|session/i.test(msg);
      if (isSessionDead && usedSessionId && this.sessionId === usedSessionId) {
        this.sessionId = null;
      }
      return {
        ok: false,
        result: null,
        error: msg,
        errorData: extractStructuredError(msg),
        latencyMs: Date.now() - t0,
        logs: [],
      };
    }
  }

  /** Step 1 (FIND): Read-only route discovery & schema/quirk inspection via MCP `search({ code })`. */
  search<T = unknown>(code: string, signal?: AbortSignal): Promise<McpToolResult<T>> {
    return this.callCodeTool<T>("search", code, signal);
  }

  /** Step 2 & 3 (CALL / RETRY): Live proxied API execution via MCP `execute({ code })`. */
  execute<T = unknown>(code: string, signal?: AbortSignal): Promise<McpToolResult<T>> {
    return this.callCodeTool<T>("execute", code, signal);
  }

  /**
   * Direct Produck REST `/api/v1/call` fallback (25s timeout, bypasses Code Mode's 15s isolate cap)
   * while still authenticating & logging through Produck.
   */
  async callRouteRest<T = unknown>(
    payload: Record<string, unknown>,
    signal?: AbortSignal
  ): Promise<McpToolResult<T>> {
    const t0 = Date.now();
    try {
      const apiKey = getProduckApiKey();
      const timeoutSignal = AbortSignal.timeout(REST_TIMEOUT_MS);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const response = await fetch(PRODUCK_REST_CALL_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: combinedSignal,
      });
      const text = await response.text();
      if (!response.ok) {
        const cleanErr = sanitizeSecretText(text.slice(0, 400));
        return {
          ok: false,
          result: null,
          error: `Produck REST HTTP ${response.status}: ${cleanErr}`,
          errorData: extractStructuredError(cleanErr),
          latencyMs: Date.now() - t0,
          logs: [],
        };
      }
      const parsed = JSON.parse(text) as T;
      return {
        ok: true,
        result: parsed,
        error: null,
        latencyMs: Date.now() - t0,
        logs: [],
      };
    } catch (err) {
      const msg = sanitizeSecretText(err instanceof Error ? err.message : String(err));
      return {
        ok: false,
        result: null,
        error: msg,
        latencyMs: Date.now() - t0,
        logs: [],
      };
    }
  }
}
