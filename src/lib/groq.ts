import { sanitizeSecretText } from "./produck-mcp";

/**
 * Groq OpenAI-compatible JSON completion client with automatic failover across
 * the verified active models on this account (`openai/gpt-oss-120b`,
 * `qwen/qwen3.8-27b`, `openai/gpt-oss-20b`), 20s per-model timeouts, and caller AbortSignal support.
 */

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const PER_MODEL_TIMEOUT_MS = 20_000;

export const GROQ_MODELS = [
  "openai/gpt-oss-120b",
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-20b",
] as const;

export type GroqModel = (typeof GROQ_MODELS)[number];

export interface GroqJsonResult<T> {
  readonly data: T;
  readonly model: string;
  readonly latencyMs: number;
  readonly remainingRequests?: string;
}

function getGroqKey(): string {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) {
    throw new Error("GROQ_API_KEY is not configured in .env");
  }
  return key;
}

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    return trimmed;
  }
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) return fenced[1].trim();
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

function abortableDelay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error("Audit cancelled by client."));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error("Audit cancelled by client."));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export async function groqJsonCompletion<T>(options: {
  readonly system: string;
  readonly user: string;
  readonly maxTokens?: number;
  readonly preferredOrder?: readonly GroqModel[];
  readonly signal?: AbortSignal;
}): Promise<GroqJsonResult<T>> {
  const apiKey = getGroqKey();
  const models = options.preferredOrder ?? GROQ_MODELS;
  const errors: string[] = [];

  for (const model of models) {
    if (options.signal?.aborted) {
      throw new Error("Audit cancelled by client.");
    }
    const t0 = Date.now();
    const timeoutSignal = AbortSignal.timeout(PER_MODEL_TIMEOUT_MS);
    const combinedSignal = options.signal
      ? AbortSignal.any([options.signal, timeoutSignal])
      : timeoutSignal;

    try {
      const response = await fetch(GROQ_CHAT_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        signal: combinedSignal,
        body: JSON.stringify({
          model,
          temperature: 0,
          max_tokens: options.maxTokens ?? 1600,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: options.system },
            { role: "user", content: options.user },
          ],
        }),
      });

      const remainingRequests =
        response.headers.get("x-ratelimit-remaining-requests") ?? undefined;

      // Short-circuit on permanent auth/bad-request errors
      if (response.status === 401 || response.status === 403) {
        throw new Error(`Groq authentication failed (HTTP ${response.status}).`);
      }

      if (response.status === 429 || response.status >= 500) {
        errors.push(`${model}: HTTP ${response.status}`);
        const retryAfterSec = Number(response.headers.get("retry-after") ?? "0");
        const waitMs =
          response.status === 429
            ? Math.min(3_500, Math.max(800, Number.isFinite(retryAfterSec) && retryAfterSec > 0 ? retryAfterSec * 1000 : 1_000))
            : 400;
        await abortableDelay(waitMs, options.signal);
        continue;
      }

      const json = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
        error?: { message?: string };
      };

      if (!response.ok) {
        errors.push(`${model}: HTTP ${response.status}`);
        continue;
      }

      const content = json.choices?.[0]?.message?.content;
      if (!content) {
        errors.push(`${model}: empty response`);
        continue;
      }

      const parsed = JSON.parse(extractJsonObject(content)) as T;
      return {
        data: parsed,
        model,
        latencyMs: Date.now() - t0,
        remainingRequests,
      };
    } catch (err) {
      if (options.signal?.aborted) {
        throw new Error("Audit cancelled by client.");
      }
      const safe = sanitizeSecretText(err instanceof Error ? err.message : String(err));
      if (safe.includes("authentication failed")) {
        throw new Error(safe);
      }
      errors.push(`${model}: ${safe.slice(0, 80)}`);
    }
  }

  throw new Error(`LLM completion unavailable across Groq models (${errors.join("; ")})`);
}
