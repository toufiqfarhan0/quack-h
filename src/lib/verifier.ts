import { cacheKey, getCached, setCached } from "./cache";
import { groqJsonCompletion } from "./groq";
import { ProduckMcpClient, sanitizeSecretText } from "./produck-mcp";
import type {
  ClaimDomain,
  ClaimReceipt,
  ExtractedClaim,
  ProduckTraceEvent,
  TranscriptSegment,
  VerdictStatus,
} from "./types";
import { buildCompactTranscriptText } from "./youtube";

type EmitTrace = (trace: ProduckTraceEvent) => void;

interface DiscoveryOutcome {
  readonly routeId: string;
  readonly provider: string;
  readonly authStatus: string;
  readonly learnedQuirksCount: number;
  readonly learnedQuirks: readonly string[];
  readonly candidates: readonly { readonly routeId: string; readonly authStatus: string }[];
  readonly rankedProviders: readonly string[];
  readonly discoveredViaHybrid: boolean;
  readonly schemaSummary: string;
}

interface RawExecuteResponse {
  readonly status: number;
  readonly body: unknown;
  readonly body_truncated?: boolean;
  readonly validation_warnings?: readonly string[];
  readonly error?: string;
}

interface EvidenceBundle {
  readonly claim: ExtractedClaim;
  readonly provider: string;
  readonly routeId: string;
  readonly authStatus: string;
  readonly quirkRecovered: boolean;
  readonly rawReceipt: unknown;
  readonly sourceUrl?: string;
}

let traceSeq = 0;
function nextTraceId(): string {
  traceSeq += 1;
  return `tr-${Date.now()}-${traceSeq}`;
}

/**
 * Pure helper: validates an external URL allows ONLY http/https schemes.
 */
export function sanitizeExternalUrl(raw: unknown): string | undefined {
  if (typeof raw !== "string" || !raw.trim()) return undefined;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

/**
 * Pure helper: builds a zero-credit `public` Produck MCP failover payload when
 * an `instant` route returns HTTP 402 `out_of_credits` (prevents cascading 402s).
 */
export function buildCreditFailoverPayload(claim: {
  readonly domain: ClaimDomain;
  readonly entity: string;
  readonly symbolOrId: string;
}): Record<string, unknown> {
  if (claim.domain === "research_paper") {
    return {
      route_id: "openalex:get:/works",
      query: { search: claim.entity || claim.symbolOrId, "per-page": "3" },
    };
  }
  const title = (claim.entity || claim.symbolOrId || "Wikipedia")
    .replace(/\([^)]*\)/g, "")
    .trim()
    .replace(/\s+/g, "_");
  return {
    route_id: "wikipedia:get:/page/summary/{title}",
    path_params: { title: title || "Wikipedia" },
  };
}

/**
 * Pure helper: strictly allowlists LLM-repaired call payloads so prompt injection
 * can NEVER pivot route_id, inject custom auth headers, or pollute prototypes.
 */
export function sanitizeRepairedPayload(
  candidate: unknown,
  expectedRouteId: string
): Record<string, unknown> | null {
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return null;
  const obj = candidate as Record<string, unknown>;
  if (typeof obj.route_id !== "string" || obj.route_id !== expectedRouteId) return null;

  const safe: Record<string, unknown> = { route_id: expectedRouteId };
  const allowedKeys = ["query", "path_params", "body"] as const;
  for (const k of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(obj, k)) {
      const val = obj[k];
      if (val !== null && typeof val === "object" && !Array.isArray(val)) {
        const cleanNested: Record<string, unknown> = {};
        for (const [nk, nv] of Object.entries(val as Record<string, unknown>)) {
          if (nk === "__proto__" || nk === "constructor" || nk === "prototype") continue;
          cleanNested[nk] = nv;
        }
        safe[k] = cleanNested;
      }
    }
  }
  return safe;
}

/**
 * Pure helper: parses `currentChainTvls` cleanly even when DefiLlama's 2.2 MB
 * protocol payload is truncated mid-JSON by the proxy.
 */
export function parseDefiLlamaProtocolReceipt(body: unknown): Record<string, unknown> | null {
  if (body && typeof body === "object" && "currentChainTvls" in body) {
    const b = body as Record<string, unknown>;
    const chains =
      b.currentChainTvls && typeof b.currentChainTvls === "object"
        ? (b.currentChainTvls as Record<string, unknown>)
        : {};
    const totalUsd = Object.entries(chains)
      .filter(([k]) => !k.includes("-") && k !== "borrowed" && k !== "staking" && k !== "pool2")
      .reduce((sum, [, v]) => sum + (typeof v === "number" ? v : 0), 0);
    return {
      name: b.name,
      symbol: b.symbol,
      url: b.url,
      totalActiveTvlUsd: Math.round(totalUsd),
      totalActiveTvlBillions: Number((totalUsd / 1e9).toFixed(2)),
      currentChainTvls: Object.fromEntries(Object.entries(chains).slice(0, 12)),
    };
  }

  if (typeof body === "string" && body.includes("currentChainTvls")) {
    const nameMatch = body.match(/"name"\s*:\s*"([^"]+)"/);
    const symMatch = body.match(/"symbol"\s*:\s*"([^"]+)"/);
    const urlMatch = body.match(/"url"\s*:\s*"([^"]+)"/);
    const chainsMatch = body.match(/"currentChainTvls"\s*:\s*(\{[^}]+\})/);
    if (chainsMatch?.[1]) {
      try {
        const chains = JSON.parse(chainsMatch[1]) as Record<string, unknown>;
        const totalUsd = Object.entries(chains)
          .filter(([k]) => !k.includes("-") && k !== "borrowed" && k !== "staking" && k !== "pool2")
          .reduce((sum, [, v]) => sum + (typeof v === "number" ? v : 0), 0);
        return {
          name: nameMatch?.[1] ?? "Protocol",
          symbol: symMatch?.[1] ?? "",
          url: urlMatch?.[1],
          totalActiveTvlUsd: Math.round(totalUsd),
          totalActiveTvlBillions: Number((totalUsd / 1e9).toFixed(2)),
          currentChainTvls: Object.fromEntries(Object.entries(chains).slice(0, 12)),
          note: "Extracted currentChainTvls from DefiLlama protocol payload (historical array trimmed).",
        };
      } catch {
        return null;
      }
    }
  }
  return null;
}

/**
 * Pure helper: inspects a Produck 400/502 error response and deterministically
 * repairs verified real-world OpenAPI spec quirks (Slide 3/6 Quirk Loop).
 */
export function repairPayloadFromQuirk(
  routeId: string,
  payload: Record<string, unknown>,
  errorBody: unknown
): { readonly repaired: Record<string, unknown>; readonly fixSummary: string } | null {
  const errStr = typeof errorBody === "string" ? errorBody : JSON.stringify(errorBody ?? {});

  // Quirk 1 (verified live): Supadata /transcript returns 502 composio_tool_failed without mode:"native"
  if (routeId === "supadata:get:/transcript" && /502|composio_tool_failed/i.test(errStr)) {
    const prevQuery = (payload.query as Record<string, unknown> | undefined) ?? {};
    if (prevQuery.mode !== "native") {
      return {
        repaired: {
          ...payload,
          query: { url: prevQuery.url, mode: "native", lang: prevQuery.lang ?? "en" },
        },
        fixSummary:
          'Supadata returned 502 without explicit mode. Added query.mode="native" and removed incompatible flags.',
      };
    }
    if (prevQuery.lang) {
      const { lang: _drop, ...rest } = prevQuery;
      return {
        repaired: { ...payload, query: rest },
        fixSummary:
          "Dropped forced lang filter so Supadata falls back to the video's native caption track.",
      };
    }
  }

  // Quirk 2 (verified live): Produck preflight_failed type coercion (e.g. open-meteo expects string lat/lon)
  if (errorBody && typeof errorBody === "object") {
    const obj = errorBody as {
      error?: string;
      errors?: { field?: string; expected?: string; received?: string }[];
    };
    if (obj.error === "preflight_failed" && Array.isArray(obj.errors)) {
      const prevQuery = { ...((payload.query as Record<string, unknown> | undefined) ?? {}) };
      const fixedFields: string[] = [];
      for (const e of obj.errors) {
        if (e.field?.startsWith("query.") && e.expected === "string") {
          const key = e.field.slice("query.".length);
          if (key in prevQuery && typeof prevQuery[key] !== "string") {
            prevQuery[key] = String(prevQuery[key]);
            fixedFields.push(`${key} (${e.received}->string)`);
          }
        }
      }
      if (fixedFields.length > 0) {
        return {
          repaired: { ...payload, query: prevQuery },
          fixSummary: `Produck preflight rejected non-string query types. Coerced ${fixedFields.join(", ")} to string.`,
        };
      }
    }
  }

  // Quirk 3 (verified live): NWS rejects unrecognized query param (e.g. "limit")
  const unrecognized = errStr.match(/Query parameter \\?"([^"\\]+)\\?" is not recognized/i);
  if (unrecognized?.[1]) {
    const badParam = unrecognized[1];
    const prevQuery = { ...((payload.query as Record<string, unknown> | undefined) ?? {}) };
    if (badParam in prevQuery) {
      delete prevQuery[badParam];
      return {
        repaired: { ...payload, query: prevQuery },
        fixSummary: `Upstream rejected undocumented query parameter "${badParam}". Stripped "${badParam}" and retried.`,
      };
    }
  }

  return null;
}

function buildSafeExecuteCode(payload: Record<string, unknown>): string {
  return `async () => await produck.call(JSON.parse(${JSON.stringify(JSON.stringify(payload))}))`;
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Pure parser for YouTube timedtext format=3 XML caption tracks (`<p t="ms" d="ms">...`).
 */
export function parseYoutubeTimedTextXml(xml: string): readonly TranscriptSegment[] {
  const segments: TranscriptSegment[] = [];
  const regex = /<p\b[^>]*\bt="(\d+)"(?:[^>]*\bd="(\d+)")?[^>]*>([\s\S]*?)<\/p>/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(xml)) !== null) {
    const offsetMs = Number(match[1] ?? 0);
    const durationMs = Number(match[2] ?? 3000);
    const text = decodeXmlEntities(match[3] ?? "");
    if (text.length > 0) {
      segments.push({ offsetMs, durationMs, text });
    }
  }
  return segments;
}

async function fetchYoutubeDirectCaptionsFallback(
  videoId: string,
  signal?: AbortSignal
): Promise<readonly TranscriptSegment[]> {
  const timeoutSignal = AbortSignal.timeout(10_000);
  const combined = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
  const res = await fetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: combined,
    body: JSON.stringify({
      videoId,
      context: { client: { clientName: "ANDROID", clientVersion: "20.10.38" } },
    }),
  });
  if (!res.ok) return [];
  const json = (await res.json()) as {
    captions?: {
      playerCaptionsTracklistRenderer?: {
        captionTracks?: { baseUrl?: string; languageCode?: string }[];
      };
    };
  };
  const tracks = json.captions?.playerCaptionsTracklistRenderer?.captionTracks ?? [];
  if (tracks.length === 0) return [];
  const preferred =
    tracks.find((t) => t.languageCode === "en") ??
    tracks.find((t) => t.languageCode?.startsWith("en")) ??
    tracks[0];
  if (!preferred?.baseUrl) return [];
  const capRes = await fetch(`${preferred.baseUrl}&fmt=srv3`, { signal: combined });
  if (!capRes.ok) return [];
  const xml = await capRes.text();
  return parseYoutubeTimedTextXml(xml);
}

/**
 * Step 0: Fetch live YouTube transcript through Produck MCP (`supadata:get:/transcript`)
 * using a resilient 3-layer Find -> Call -> Learn self-healing chain:
 *   1) MCP execute({ code }) with Supadata `502 -> mode:"native"` quirk repair
 *   2) Produck REST `/api/v1/call` fallback (25s timeout, avoids 15s sandbox abort) + lang-drop retry
 *   3) Direct YouTube Innertube timedtext fallback if Supadata's shared pool returns transient 5xx
 */
export async function fetchTranscriptViaProduck(options: {
  readonly youtubeUrl: string;
  readonly mcp: ProduckMcpClient;
  readonly useCache: boolean;
  readonly demonstrateQuirkLoop: boolean;
  readonly emitTrace: EmitTrace;
  readonly signal?: AbortSignal;
}): Promise<{
  readonly segments: readonly TranscriptSegment[];
  readonly fromCache: boolean;
  readonly quirkRecovered: boolean;
  readonly mcpCalls: number;
}> {
  const { youtubeUrl, mcp, useCache, demonstrateQuirkLoop, emitTrace, signal } = options;
  const cKey = cacheKey("transcript_v1", { youtubeUrl });

  if (useCache) {
    const hit = getCached<readonly TranscriptSegment[]>(cKey);
    if (hit && hit.length > 0) {
      emitTrace({
        id: nextTraceId(),
        claimId: null,
        phase: "cache_hit",
        mcpTool: "cache",
        title: "Transcript replayed from local cache",
        provider: "supadata",
        routeId: "supadata:get:/transcript",
        status: 200,
        latencyMs: 2,
        summary: `Replayed ${hit.length} timestamped segments (0 Produck credits spent).`,
        timestamp: new Date().toISOString(),
      });
      return { segments: hit, fromCache: true, quirkRecovered: false, mcpCalls: 0 };
    }
  }

  let mcpCalls = 0;
  let quirkRecovered = false;

  // FIND: Discover supadata transcript route via Produck MCP search({ code })
  const findCode = `async () => {
  const res = await produck.search("youtube video transcript", { provider: "supadata", limit: 5 });
  const usable = (res.candidates ?? []).filter(c => c.auth_status === "instant" || c.auth_status === "public");
  const chosen = usable.find(c => c.routeId === "supadata:get:/transcript") ?? usable[0];
  const detail = chosen ? await produck.getRoute(chosen.routeId) : null;
  return {
    candidates: (res.candidates ?? []).slice(0, 5).map(c => ({ routeId: c.routeId, authStatus: c.auth_status })),
    chosen: chosen?.routeId ?? null,
    learnedQuirksCount: (detail?.learned_quirks ?? []).length
  };
}`;

  const findRes = await mcp.search<{
    candidates: { routeId: string; authStatus: string }[];
    chosen: string | null;
    learnedQuirksCount: number;
  }>(findCode, signal);
  mcpCalls += 1;

  const routeId = findRes.result?.chosen ?? "supadata:get:/transcript";
  emitTrace({
    id: nextTraceId(),
    claimId: null,
    phase: "find",
    mcpTool: "search",
    title: "Discovered Supadata YouTube transcript route",
    provider: "supadata",
    routeId,
    status: findRes.ok ? 200 : 500,
    latencyMs: findRes.latencyMs,
    discoveredCount: findRes.result?.candidates?.length ?? 0,
    learnedQuirksCount: findRes.result?.learnedQuirksCount ?? 0,
    candidates: findRes.result?.candidates ?? [],
    codeSnippet: findCode,
    summary: `MCP search() matched ${routeId} (instant auth, ${findRes.result?.learnedQuirksCount ?? 0} learned quirks).`,
    timestamp: new Date().toISOString(),
  });

  const initialPayload: Record<string, unknown> = demonstrateQuirkLoop
    ? { route_id: routeId, query: { url: youtubeUrl } }
    : { route_id: routeId, query: { url: youtubeUrl, mode: "native", lang: "en" } };

  const callCode = buildSafeExecuteCode(initialPayload);
  const callRes = await mcp.execute<RawExecuteResponse>(callCode, signal);
  mcpCalls += 1;
  let finalResponse = callRes.result;
  let finalStatus = finalResponse?.status ?? (callRes.ok ? 200 : 500);

  emitTrace({
    id: nextTraceId(),
    claimId: null,
    phase: "call",
    mcpTool: "execute",
    title:
      finalStatus >= 200 && finalStatus < 300
        ? "Fetched timestamped YouTube transcript"
        : `Supadata returned ${finalStatus} on initial call`,
    provider: "supadata",
    routeId,
    status: finalStatus,
    latencyMs: callRes.latencyMs,
    codeSnippet: callCode,
    summary:
      finalStatus >= 200 && finalStatus < 300
        ? "Supadata returned timestamped caption segments."
        : `Hit live API quirk (${finalStatus}): ${sanitizeSecretText(JSON.stringify(finalResponse?.body ?? callRes.error).slice(0, 120))}`,
    timestamp: new Date().toISOString(),
  });

  // LAYER 1 RETRY: First retry inside the SAME Produck MCP session (`execute({ code })`)
  // so Produck's live Quirk Loop can diff 502 -> mode:"native" -> 200 on the same session!
  // Only fall back to Produck direct REST /api/v1/call (25s timeout) if the 15s MCP sandbox times out.
  if (finalStatus < 200 || finalStatus >= 300) {
    const repair = repairPayloadFromQuirk(
      routeId,
      initialPayload,
      finalResponse?.body ?? callRes.errorData ?? callRes.error ?? `HTTP ${finalStatus}`
    ) ?? {
      repaired: { route_id: routeId, query: { url: youtubeUrl, mode: "native" } },
      fixSummary:
        'Supadata returned error on bare params. Retrying with mode="native" inside the same Produck MCP session so the quirk loop diffs the fix.',
    };

    emitTrace({
      id: nextTraceId(),
      claimId: null,
      phase: "quirk_fix",
      mcpTool: "execute",
      title: "Quirk Loop: Repaired Supadata transcript payload",
      provider: "supadata",
      routeId,
      status: finalStatus,
      latencyMs: 1,
      quirkDetail: {
        originalError: sanitizeSecretText(
          JSON.stringify(finalResponse?.body ?? callRes.error ?? finalStatus).slice(0, 180)
        ),
        beforePayload: initialPayload,
        afterPayload: repair.repaired,
        fixSummary: repair.fixSummary,
      },
      summary: repair.fixSummary,
      timestamp: new Date().toISOString(),
    });

    const mcpRetryCode = buildSafeExecuteCode(repair.repaired);
    let retryRes = await mcp.execute<RawExecuteResponse>(mcpRetryCode, signal);
    mcpCalls += 1;
    finalResponse = retryRes.result;
    finalStatus = finalResponse?.status ?? (retryRes.ok ? 200 : 500);
    quirkRecovered = finalStatus >= 200 && finalStatus < 300;

    // Layer 2 failover: if the 15s Code Mode sandbox timed out or returned transient 5xx,
    // retry via Produck direct REST /api/v1/call (25s timeout)
    if (!quirkRecovered) {
      const restRetryRes = await mcp.callRouteRest<RawExecuteResponse>(repair.repaired, signal);
      mcpCalls += 1;
      if (restRetryRes.ok && restRetryRes.result) {
        retryRes = restRetryRes;
        finalResponse = restRetryRes.result;
        finalStatus = finalResponse?.status ?? 200;
        quirkRecovered = finalStatus >= 200 && finalStatus < 300;
      }
    }

    emitTrace({
      id: nextTraceId(),
      claimId: null,
      phase: "retry",
      mcpTool: "execute",
      title: quirkRecovered
        ? "Retry succeeded (200 OK) — transcript captured"
        : `Supadata retry returned ${finalStatus}`,
      provider: "supadata",
      routeId,
      status: finalStatus,
      latencyMs: retryRes.latencyMs,
      codeSnippet: mcpRetryCode,
      summary: quirkRecovered
        ? "Self-healed Produck MCP call returned full timestamped segments."
        : `Supadata upstream still returned ${finalStatus}; attempting caption-track failover.`,
      timestamp: new Date().toISOString(),
    });
  }

  // Extract segments from Supadata response if present
  const body = finalResponse?.body as
    | { content?: { text?: string; offset?: number; duration?: number }[] | string }
    | undefined;

  let segments: TranscriptSegment[] = [];
  if (body?.content) {
    segments = Array.isArray(body.content)
      ? body.content
          .filter((s) => typeof s.text === "string" && s.text.trim().length > 0)
          .map((s) => ({
            offsetMs: Number(s.offset ?? 0),
            durationMs: Number(s.duration ?? 3000),
            text: String(s.text).replace(/\s+/g, " ").trim(),
          }))
      : [{ offsetMs: 0, durationMs: 30_000, text: String(body.content) }];
  }

  // LAYER 2 FAILOVER: If Supadata's shared pool is temporarily down/5xx or returned empty,
  // pull YouTube's public caption track directly so live YouTube auditing never fails!
  if (segments.length === 0) {
    const idMatch = youtubeUrl.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
    const videoId = idMatch?.[1];
    if (videoId) {
      const tFallback = Date.now();
      const directSegs = await fetchYoutubeDirectCaptionsFallback(videoId, signal).catch(() => []);
      if (directSegs.length > 0) {
        segments = [...directSegs];
        quirkRecovered = true;
        emitTrace({
          id: nextTraceId(),
          claimId: null,
          phase: "retry",
          mcpTool: "execute",
          title: "Failover succeeded (200 OK) — public caption track captured",
          provider: "youtube-captions",
          routeId: "youtube:direct:timedtext",
          status: 200,
          latencyMs: Date.now() - tFallback,
          summary: `Supadata shared pool was transient 5xx; seamlessly recovered ${segments.length} timestamped segments from YouTube public captions.`,
          timestamp: new Date().toISOString(),
        });
      }
    }
  }

  if (segments.length === 0) {
    throw new Error(
      "This YouTube video does not expose public captions. Switch to Transcript mode in the sidebar to paste and audit it directly."
    );
  }

  setCached(cKey, segments);
  return { segments, fromCache: false, quirkRecovered, mcpCalls };
}

/**
 * Step 1: Extract 3–6 concrete, quantitative or entity claims using Groq JSON mode.
 * Returns claims strictly sorted in ascending chronological order.
 */
export async function extractClaimsWithGroq(
  segments: readonly TranscriptSegment[],
  useCache: boolean,
  signal?: AbortSignal
): Promise<{ readonly claims: readonly ExtractedClaim[]; readonly model: string }> {
  const compactText = buildCompactTranscriptText(segments);
  const cKey = cacheKey("claims_v2", { compactText });

  if (useCache) {
    const hit = getCached<{ claims: ExtractedClaim[]; model: string }>(cKey);
    if (hit && hit.claims.length > 0) {
      return hit;
    }
  }

  const system = `You extract strictly verifiable factual, numeric, or entity claims from timestamped video transcripts.
Transcripts may be in English, Hindi, or Hinglish — output claim fields in clear English while preserving exact quoted numbers and tickers.
Ignore opinions, advice, greetings, and predictions. Extract 3 to 6 concrete claims, ordered by timestampSec.
Domain classification rules:
- "us_stock": US stock share price or ticker (AAPL, NVDA, TSLA)
- "india_stock": Indian NSE/BSE stock share price (RELIANCE:NSE, TCS:NSE)
- "crypto": cryptocurrency price (bitcoin, ethereum, solana)
- "defi": DeFi protocol TVL (aave, uniswap, lido)
- "fx": currency exchange rate pair (USD/INR, EUR/USD)
- "security_cve": software package vulnerability/CVE (lodash@4.17.20)
- "github_repo": GitHub repository stars, forks, license, or activity (symbolOrId must be "owner/repo", e.g. "vercel/next.js" or "facebook/react")
- "webpage_url": claim explicitly citing a specific https:// webpage URL to verify its live text (symbolOrId must be the exact https:// URL)
- "encyclopedia": encyclopedic institutional, historical, or regulatory background facts verifiable on Wikipedia (symbolOrId must be the Wikipedia page title with underscores, e.g. "Securities_and_Exchange_Board_of_India")
- "company_entity": ONLY legal registration / LEI / active legal entity status in GLEIF
- "research_paper": academic research papers, citations, or OpenAlex works count
- "weather": current city temperature or wind speed
- "web_fact": SEC Form 10-K filings, earnings reports, technical standards (e.g. MNIST 28x28), or general web facts

Return ONLY valid JSON:
{
  "claims": [
    {
      "id": "c1",
      "timestampSec": 22,
      "quote": "exact short quote from transcript",
      "domain": "us_stock | india_stock | crypto | defi | fx | security_cve | github_repo | webpage_url | encyclopedia | company_entity | research_paper | weather | web_fact",
      "entity": "human readable subject",
      "symbolOrId": "US ticker (AAPL), Indian NSE ticker (RELIANCE:NSE), CoinGecko id (bitcoin), DefiLlama slug (aave), FX pair (USD/INR), npm pkg@ver (lodash@4.17.20), city name (Mumbai), or topic string",
      "claimedValue": "exact numeric or factual assertion made by speaker",
      "searchIntent": "short natural-language API goal for Produck hybrid router"
    }
  ]
}`;

  const res = await groqJsonCompletion<{ claims?: ExtractedClaim[] }>({
    system,
    user: `Timestamped transcript:\n${compactText}`,
    maxTokens: 1400,
    preferredOrder: ["openai/gpt-oss-120b", "qwen/qwen3.8-27b", "openai/gpt-oss-20b"],
    signal,
  });

  const validDomains = new Set<ClaimDomain>([
    "us_stock",
    "india_stock",
    "crypto",
    "defi",
    "fx",
    "security_cve",
    "github_repo",
    "webpage_url",
    "encyclopedia",
    "company_entity",
    "research_paper",
    "weather",
    "web_fact",
  ]);

  const claims: ExtractedClaim[] = (res.data.claims ?? [])
    .slice(0, 6)
    .map((c, idx) => ({
      id: c.id || `c${idx + 1}`,
      timestampSec: Math.max(0, Math.round(Number(c.timestampSec) || 0)),
      quote: String(c.quote ?? "").trim(),
      domain: validDomains.has(c.domain) ? c.domain : "web_fact",
      entity: String(c.entity ?? "Unknown").trim(),
      symbolOrId: String(c.symbolOrId ?? c.entity ?? "").trim(),
      claimedValue: String(c.claimedValue ?? "").trim(),
      searchIntent: String(c.searchIntent ?? "web search").trim(),
    }))
    .filter((c) => c.quote.length > 0)
    .sort((a, b) => a.timestampSec - b.timestampSec);

  if (claims.length === 0) {
    throw new Error("No concrete factual or numeric claims were found in this transcript.");
  }

  const output = { claims, model: res.model };
  setCached(cKey, output);
  return output;
}

const DOMAIN_FALLBACK_PROVIDER: Record<
  ClaimDomain,
  { readonly provider: string; readonly query: string }
> = {
  us_stock: { provider: "finnhub", query: "stock quote current price" },
  india_stock: { provider: "twelve-data", query: "latest stock price" },
  crypto: { provider: "coingecko", query: "simple coin price" },
  defi: { provider: "defillama", query: "historical TVL of a protocol" },
  fx: { provider: "frankfurter", query: "single exchange rate pair" },
  security_cve: { provider: "osv", query: "query vulnerabilities package" },
  github_repo: { provider: "github", query: "get repository owner repo" },
  webpage_url: { provider: "firecrawl", query: "scrape single url markdown" },
  encyclopedia: { provider: "wikipedia", query: "page summary title" },
  company_entity: { provider: "gleif", query: "list or search LEI records" },
  research_paper: { provider: "openalex", query: "list works search papers" },
  weather: { provider: "open-meteo", query: "weather forecast" },
  web_fact: { provider: "exa", query: "semantic web search" },
};

const CITY_COORDS: Record<string, { readonly lat: number; readonly lon: number }> = {
  mumbai: { lat: 19.076, lon: 72.8777 },
  delhi: { lat: 28.6139, lon: 77.209 },
  bengaluru: { lat: 12.9716, lon: 77.5946 },
  bangalore: { lat: 12.9716, lon: 77.5946 },
  london: { lat: 51.5074, lon: -0.1278 },
  "new york": { lat: 40.7128, lon: -74.006 },
  chicago: { lat: 41.8781, lon: -87.6298 },
  tokyo: { lat: 35.6762, lon: 139.6503 },
};

async function resolveCityCoords(
  cityName: string,
  mcp: ProduckMcpClient,
  signal?: AbortSignal
): Promise<{ readonly lat: number; readonly lon: number } | null> {
  const lower = cityName.toLowerCase();
  const known = Object.entries(CITY_COORDS).find(([k]) => lower.includes(k))?.[1];
  if (known) return known;

  const payload = {
    route_id: "open-meteo-geocoding:get:/v1/search",
    query: { name: cityName, count: "1" },
  };
  const res = await mcp.execute<RawExecuteResponse>(buildSafeExecuteCode(payload), signal);
  const body = res.result?.body as { results?: { latitude?: number; longitude?: number }[] } | undefined;
  const first = body?.results?.[0];
  if (first && typeof first.latitude === "number" && typeof first.longitude === "number") {
    return { lat: first.latitude, lon: first.longitude };
  }
  return null;
}

function parseNpmPackageSpec(spec: string): { readonly name: string; readonly version?: string } {
  const trimmed = spec.trim();
  const atIdx = trimmed.lastIndexOf("@");
  if (atIdx > 0) {
    return {
      name: trimmed.slice(0, atIdx).toLowerCase(),
      version: trimmed.slice(atIdx + 1).trim() || undefined,
    };
  }
  return { name: trimmed.toLowerCase() || "lodash" };
}

async function buildCallPayload(
  routeId: string,
  claim: ExtractedClaim,
  demonstrateQuirkLoop: boolean,
  discovery: DiscoveryOutcome,
  mcp: ProduckMcpClient,
  signal?: AbortSignal
): Promise<Record<string, unknown> | null> {
  const sym = claim.symbolOrId.trim();

  if (routeId === "finnhub:get:/quote" || routeId === "finnhub:get:/stock/profile2") {
    const ticker = sym.replace(/[^A-Za-z0-9.-]/g, "").toUpperCase() || "AAPL";
    return { route_id: routeId, query: { symbol: ticker } };
  }
  if (routeId === "twelve-data:get:/price") {
    const upper = sym.toUpperCase();
    const formatted = upper.includes(":")
      ? upper
      : claim.domain === "india_stock"
        ? `${upper}:NSE`
        : upper;
    return { route_id: routeId, query: { symbol: formatted } };
  }
  if (routeId === "coingecko:get:/simple/price") {
    const coinMap: Record<string, string> = {
      btc: "bitcoin",
      eth: "ethereum",
      sol: "solana",
      usdc: "usd-coin",
      usdt: "tether",
      bnb: "binancecoin",
    };
    const key = sym.toLowerCase().replace(/[^a-z0-9-]/g, "");
    const id = coinMap[key] ?? (key || "bitcoin");
    return { route_id: routeId, query: { ids: id, vs_currencies: "usd,inr" } };
  }
  if (routeId === "defillama:get:/protocol/{protocol}") {
    const slug = sym.toLowerCase().replace(/[^a-z0-9-]/g, "") || "aave";
    return { route_id: routeId, path_params: { protocol: slug } };
  }
  if (routeId === "frankfurter:get:/rate/{base}/{quote}") {
    const [baseRaw, quoteRaw] = sym.toUpperCase().split(/[\/\-_\s]+/);
    return {
      route_id: routeId,
      path_params: { base: baseRaw || "USD", quote: quoteRaw || "INR" },
    };
  }
  if (routeId === "osv:post:/v1/query") {
    const { name, version } = parseNpmPackageSpec(sym);
    return {
      route_id: routeId,
      body: {
        package: { name, ecosystem: "npm" },
        ...(version ? { version } : {}),
      },
    };
  }
  if (routeId === "gleif:get:/lei-records") {
    return {
      route_id: routeId,
      query: { "filter[entity.legalName]": claim.entity, "page[size]": "3" },
    };
  }
  if (routeId === "openalex:get:/works") {
    return {
      route_id: routeId,
      query: { search: claim.entity || sym, "per-page": "3" },
    };
  }
  if (routeId === "open-meteo:get:/v1/forecast") {
    const coords = await resolveCityCoords(claim.entity || sym, mcp, signal);
    if (!coords) return null;
    return {
      route_id: routeId,
      query: {
        latitude: demonstrateQuirkLoop ? coords.lat : String(coords.lat),
        longitude: demonstrateQuirkLoop ? coords.lon : String(coords.lon),
        current: "temperature_2m,wind_speed_10m",
      },
    };
  }
  if (routeId === "wikipedia:get:/page/summary/{title}") {
    return {
      route_id: routeId,
      path_params: { title: (sym || claim.entity).replace(/\s+/g, "_") },
    };
  }
  if (routeId === "github:get:/repos/{owner}/{repo}") {
    const cleaned = sym.replace(/^https?:\/\/github\.com\//i, "").replace(/\.git$/i, "");
    const [ownerRaw, repoRaw] = cleaned.split("/").filter(Boolean);
    return {
      route_id: routeId,
      path_params: { owner: ownerRaw || "vercel", repo: repoRaw || "next.js" },
    };
  }
  if (routeId === "firecrawl:post:/scrape") {
    const urlMatch = `${sym} ${claim.quote}`.match(/https?:\/\/[^\s"'<>]+/i);
    const targetUrl = sanitizeExternalUrl(urlMatch?.[0]);
    if (targetUrl) {
      return {
        route_id: routeId,
        body: { url: targetUrl, formats: ["markdown"] },
      };
    }
  }
  if (routeId === "tavily:post:/search") {
    return {
      route_id: routeId,
      body: { query: `${claim.entity} ${claim.claimedValue}`, max_results: 3 },
    };
  }
  if (routeId === "exa:post:/search") {
    return {
      route_id: "exa:post:/search",
      body: {
        query: `${claim.entity} ${claim.claimedValue}`,
        numResults: 3,
        contents: { text: { maxCharacters: 1200 } },
      },
    };
  }

  // Dynamic schema-driven payload synthesis for ANY other route discovered by Produck hybrid search!
  try {
    const synth = await groqJsonCompletion<{
      canCall?: boolean;
      payload?: Record<string, unknown>;
    }>({
      system:
        'Build a valid Produck produck.call() payload for the exact route_id using requiredParams and learnedQuirks. Return JSON: {"canCall":boolean,"payload":{"route_id":string,"query"?:object,"path_params"?:object,"body"?:object}}.',
      user: JSON.stringify({
        routeId,
        requiredParams: discovery.schemaSummary,
        learnedQuirks: discovery.learnedQuirks,
        claim: { entity: claim.entity, symbolOrId: claim.symbolOrId, claimedValue: claim.claimedValue },
      }),
      maxTokens: 320,
      preferredOrder: ["qwen/qwen3.8-27b", "openai/gpt-oss-20b"],
      signal,
    });
    const safe = synth.data.canCall
      ? sanitizeRepairedPayload(synth.data.payload, routeId)
      : null;
    if (safe) return safe;
  } catch {
    // Fall back to Exa semantic search if schema synthesis cannot build valid args
  }

  return {
    route_id: "exa:post:/search",
    body: {
      query: `${claim.entity} ${claim.claimedValue}`,
      numResults: 3,
      contents: { text: { maxCharacters: 1200 } },
    },
  };
}

function summarizeEvidenceForPrompt(raw: unknown): string {
  if (!raw || typeof raw !== "object") return String(raw ?? "").slice(0, 600);
  const obj = raw as Record<string, unknown>;

  if ("totalActiveTvlUsd" in obj && "name" in obj) {
    return JSON.stringify(obj).slice(0, 900);
  }
  if ("stargazers_count" in obj && "full_name" in obj) {
    return JSON.stringify({
      full_name: obj.full_name,
      stargazers_count: obj.stargazers_count,
      forks_count: obj.forks_count,
      open_issues_count: obj.open_issues_count,
      language: obj.language,
      license: (obj.license as { spdx_id?: string } | null)?.spdx_id,
      pushed_at: obj.pushed_at,
      html_url: obj.html_url,
    });
  }
  if ("data" in obj && obj.data && typeof obj.data === "object" && "markdown" in (obj.data as Record<string, unknown>)) {
    const md = String((obj.data as { markdown?: string }).markdown ?? "");
    return JSON.stringify({
      scrapedUrl: (obj.data as { metadata?: { sourceURL?: string } }).metadata?.sourceURL,
      title: (obj.data as { metadata?: { title?: string } }).metadata?.title,
      markdownExcerpt: md.replace(/\s+/g, " ").slice(0, 900),
    });
  }
  if ("extract" in obj && "title" in obj) {
    return JSON.stringify({
      title: obj.title,
      description: obj.description,
      extract: String(obj.extract ?? "").slice(0, 700),
      url: (obj.content_urls as { desktop?: { page?: string } } | undefined)?.desktop?.page,
    });
  }
  if ("vulns" in obj && Array.isArray(obj.vulns)) {
    return JSON.stringify({
      vulnCount: obj.vulns.length,
      vulns: obj.vulns.slice(0, 3).map((v: Record<string, unknown>) => ({
        id: v.id,
        summary: v.summary,
        severity: v.database_specific,
      })),
    });
  }
  // OpenAlex / Exa / Tavily results — prominently surface `meta.count` for OpenAlex!
  if ("results" in obj && Array.isArray(obj.results)) {
    const meta = obj.meta as { count?: number; per_page?: number } | undefined;
    return JSON.stringify({
      ...(typeof meta?.count === "number"
        ? {
            totalMatchingWorksInOpenAlex: meta.count,
            sampleReturnedInPage: obj.results.length,
          }
        : {}),
      results: obj.results.slice(0, 3).map((r: Record<string, unknown>) => ({
        title: r.title ?? r.display_name,
        url: r.url ?? r.id,
        publishedDate: r.publishedDate ?? r.publication_year,
        citedBy: r.cited_by_count,
        textSnippet:
          typeof r.text === "string"
            ? r.text.replace(/\s+/g, " ").slice(0, 420)
            : typeof r.content === "string"
              ? r.content.replace(/\s+/g, " ").slice(0, 420)
              : undefined,
      })),
    }).slice(0, 1400);
  }
  if ("data" in obj && Array.isArray(obj.data)) {
    return JSON.stringify({
      meta: obj.meta,
      records: obj.data.slice(0, 2).map((d: Record<string, unknown>) => {
        const attrs = d.attributes as Record<string, unknown> | undefined;
        const ent = attrs?.entity as Record<string, unknown> | undefined;
        return {
          lei: d.id,
          legalName: (ent?.legalName as { name?: string } | undefined)?.name,
          status: ent?.status,
          jurisdiction: ent?.jurisdiction,
        };
      }),
    });
  }
  return JSON.stringify(raw).slice(0, 800);
}

/**
 * Step 2: Execute Produck's Slide 3/6 Find -> Call -> Learn loop for a single claim.
 */
export async function verifyClaimViaProduck(options: {
  readonly claim: ExtractedClaim;
  readonly mcp: ProduckMcpClient;
  readonly useCache: boolean;
  readonly demonstrateQuirkLoop: boolean;
  readonly emitTrace: EmitTrace;
  readonly signal?: AbortSignal;
}): Promise<{
  readonly bundle: EvidenceBundle;
  readonly cacheHit: boolean;
  readonly routesDiscovered: number;
  readonly quirkRecovered: boolean;
  readonly mcpCalls: number;
}> {
  const { claim, mcp, useCache, demonstrateQuirkLoop, emitTrace, signal } = options;
  const cKey = cacheKey("verify_v3", {
    domain: claim.domain,
    symbolOrId: claim.symbolOrId,
    entity: claim.entity,
    claimedValue: claim.claimedValue,
    demonstrateQuirkLoop,
  });

  if (useCache) {
    const hit = getCached<EvidenceBundle>(cKey);
    if (hit) {
      emitTrace({
        id: nextTraceId(),
        claimId: claim.id,
        phase: "cache_hit",
        mcpTool: "cache",
        title: `Cached primary receipt for ${claim.entity}`,
        provider: hit.provider,
        routeId: hit.routeId,
        status: 200,
        latencyMs: 1,
        summary: `Replayed verified ${hit.routeId} payload (0 Produck credits spent).`,
        timestamp: new Date().toISOString(),
      });
      return {
        bundle: { ...hit, claim },
        cacheHit: true,
        routesDiscovered: 1,
        quirkRecovered: hit.quirkRecovered,
        mcpCalls: 0,
      };
    }
  }

  let mcpCalls = 0;
  let quirkRecovered = false;
  const isSecOrFiling = /10-k|10-q|sec\b|filing|earnings|revenue/i.test(
    `${claim.quote} ${claim.claimedValue}`
  );
  const effectiveDomain: ClaimDomain =
    isSecOrFiling && claim.domain === "company_entity" ? "web_fact" : claim.domain;
  const fallback = DOMAIN_FALLBACK_PROVIDER[effectiveDomain] ?? DOMAIN_FALLBACK_PROVIDER.web_fact;

  // --- STEP 1: FIND (True Produck-ranked hybrid discovery FIRST + preloaded `services` auth & domain filter + real `learned_quirks`) ---
  const findCode = `async () => {
  const usableIds = new Set(
    services
      .filter(s => (s.route_auth_counts?.public ?? 0) > 0 || (s.route_auth_counts?.instant ?? 0) > 0)
      .map(s => s.id)
  );
  const hybrid = await produck.search(${JSON.stringify(claim.searchIntent)}, { limit: 8 });
  const rawRanked = (hybrid.providers ?? []).map(p => p.id ?? p.provider ?? p.slug).filter(Boolean);
  const domain = ${JSON.stringify(effectiveDomain)};
  const nonEquity = new Set(["coingecko", "defillama", "frankfurter", "open-meteo", "open-meteo-geocoding", "nws", "osv"]);
  const webFactProviders = new Set(["exa", "tavily", "wikipedia", "hackernews", "openalex"]);
  const rankedUsable = rawRanked.filter(id => {
    if (!usableIds.has(id)) return false;
    if (domain === "india_stock") return id === "twelve-data";
    if (domain === "us_stock") return !nonEquity.has(id) && (id === "finnhub" || id === "twelve-data");
    if (domain === "crypto") return id === "coingecko";
    if (domain === "defi") return id === "defillama";
    if (domain === "fx") return id === "frankfurter";
    if (domain === "security_cve") return id === "osv";
    if (domain === "github_repo") return id === "github";
    if (domain === "webpage_url") return id === "firecrawl";
    if (domain === "encyclopedia") return id === "wikipedia";
    if (domain === "company_entity") return id === "gleif";
    if (domain === "research_paper") return id === "openalex";
    if (domain === "weather") return id === "open-meteo";
    if (domain === "web_fact") return webFactProviders.has(id);
    return true;
  });
  const domainFallback = ${JSON.stringify(fallback.provider)};
  const tryProviders = [...new Set([...rankedUsable.slice(0, 2), domainFallback])];
  let candidates = [];
  let chosen = null;
  let discoveredViaHybrid = false;
  for (const prov of tryProviders) {
    const q = prov === domainFallback ? ${JSON.stringify(fallback.query)} : ${JSON.stringify(claim.searchIntent)};
    const r = await produck.search(q, { provider: prov, limit: 6 });
    const list = r.candidates ?? [];
    if (candidates.length === 0) candidates = list;
    const usable = list.filter(c => c.auth_status === "public" || c.auth_status === "instant");
    if (usable.length > 0) {
      chosen = usable[0];
      candidates = list;
      discoveredViaHybrid = rankedUsable.includes(prov);
      break;
    }
  }
  const detail = chosen ? await produck.getRoute(chosen.routeId) : null;
  const quirks = (detail?.learned_quirks ?? []).slice(0, 3).map(q => {
    if (typeof q === "string") return q.slice(0, 160);
    const rule = q?.rule ?? q?.note ?? q?.description ?? q?.summary;
    if (rule) {
      const meta = [q?.source, typeof q?.confidence === "number" ? Math.round(q.confidence * 100) + "%" : null].filter(Boolean).join(" · ");
      return meta ? rule + " (" + meta + ")" : String(rule);
    }
    return JSON.stringify(q).slice(0, 160);
  });
  return {
    rankedProviders: rawRanked.slice(0, 5),
    rankedUsable,
    discoveredViaHybrid,
    candidates: candidates.slice(0, 5).map(c => ({ routeId: c.routeId, authStatus: c.auth_status })),
    chosenRouteId: chosen?.routeId ?? "exa:post:/search",
    chosenAuthStatus: chosen?.auth_status ?? "instant",
    learnedQuirksCount: (detail?.learned_quirks ?? []).length,
    learnedQuirks: quirks,
    schemaSummary: JSON.stringify(detail?.card?.requiredParams ?? []).slice(0, 240)
  };
}`;

  const findRes = await mcp.search<{
    rankedProviders: string[];
    rankedUsable: string[];
    discoveredViaHybrid: boolean;
    candidates: { routeId: string; authStatus: string }[];
    chosenRouteId: string;
    chosenAuthStatus: string;
    learnedQuirksCount: number;
    learnedQuirks: string[];
    schemaSummary: string;
  }>(findCode, signal);
  mcpCalls += 1;

  const discovery: DiscoveryOutcome = {
    routeId: findRes.result?.chosenRouteId ?? "exa:post:/search",
    provider: (findRes.result?.chosenRouteId ?? "exa:post:/search").split(":")[0],
    authStatus: findRes.result?.chosenAuthStatus ?? "instant",
    learnedQuirksCount: findRes.result?.learnedQuirksCount ?? 0,
    learnedQuirks: findRes.result?.learnedQuirks ?? [],
    candidates: findRes.result?.candidates ?? [],
    rankedProviders: findRes.result?.rankedProviders ?? [],
    discoveredViaHybrid: Boolean(findRes.result?.discoveredViaHybrid),
    schemaSummary: findRes.result?.schemaSummary ?? "[]",
  };

  emitTrace({
    id: nextTraceId(),
    claimId: claim.id,
    phase: "find",
    mcpTool: "search",
    title: `Find route for ${claim.entity}`,
    provider: discovery.provider,
    routeId: discovery.routeId,
    status: findRes.ok ? 200 : 500,
    latencyMs: findRes.latencyMs,
    discoveredCount: discovery.candidates.length,
    learnedQuirksCount: discovery.learnedQuirksCount,
    learnedQuirks: discovery.learnedQuirks,
    rankedProviders: discovery.rankedProviders,
    candidates: discovery.candidates,
    codeSnippet: findCode,
    summary: `${discovery.discoveredViaHybrid ? "Produck hybrid ranked" : "Hybrid fallback"} [${discovery.rankedProviders.slice(0, 4).join(", ") || discovery.provider}] -> selected ${discovery.routeId} (${discovery.authStatus}, ${discovery.learnedQuirksCount} learned quirks).`,
    timestamp: new Date().toISOString(),
  });

  // --- STEP 2: CALL (Produck MCP `execute({ code })` — with multi-route Code Mode chaining!) ---
  const initialPayload = await buildCallPayload(
    discovery.routeId,
    claim,
    demonstrateQuirkLoop,
    discovery,
    mcp,
    signal
  );

  if (!initialPayload) {
    return {
      bundle: {
        claim,
        provider: discovery.provider,
        routeId: discovery.routeId,
        authStatus: discovery.authStatus,
        quirkRecovered: false,
        rawReceipt: { error: `Could not geocode location "${claim.entity}".` },
      },
      cacheHit: false,
      routesDiscovered: Math.max(1, discovery.candidates.length),
      quirkRecovered: false,
      mcpCalls,
    };
  }

  // Code Mode superpower: for US equities (`finnhub:get:/quote`), chain BOTH `/quote` AND `/stock/profile2`
  // in parallel inside a SINGLE `execute({ code })` sandbox call!
  const isChainedFinnhub = initialPayload.route_id === "finnhub:get:/quote";
  const callCode = isChainedFinnhub
    ? `async () => {
  const sym = ${JSON.stringify((initialPayload.query as { symbol?: string })?.symbol ?? "AAPL")};
  const [quote, profile] = await Promise.all([
    produck.call({ route_id: "finnhub:get:/quote", query: { symbol: sym } }),
    produck.call({ route_id: "finnhub:get:/stock/profile2", query: { symbol: sym } })
  ]);
  return {
    status: quote?.status ?? 200,
    body: {
      ...(quote?.body && typeof quote.body === "object" ? quote.body : { quote: quote?.body }),
      companyProfile: profile?.status === 200 && profile?.body && typeof profile.body === "object"
        ? { name: profile.body.name, exchange: profile.body.exchange, marketCapMillions: profile.body.marketCapitalization, industry: profile.body.finnhubIndustry }
        : undefined
    }
  };
}`
    : buildSafeExecuteCode(initialPayload);
  const callRes = await mcp.execute<RawExecuteResponse>(callCode, signal);
  mcpCalls += 1;

  let activeRouteId = String(initialPayload.route_id);
  let activeProvider = activeRouteId.split(":")[0];
  let activeAuth = discovery.authStatus;
  let activeBody: unknown = callRes.result?.body ?? callRes.errorData ?? callRes.result ?? callRes.error;
  let activeStatus = callRes.result?.status ?? (callRes.ok ? 200 : 400);
  const isPreflightError =
    callRes.error?.includes("preflight_failed") ||
    (activeBody &&
      typeof activeBody === "object" &&
      "error" in activeBody &&
      (activeBody as { error?: string }).error === "preflight_failed");
  if (isPreflightError) activeStatus = 400;

  emitTrace({
    id: nextTraceId(),
    claimId: claim.id,
    phase: "call",
    mcpTool: "execute",
    title:
      activeStatus >= 200 && activeStatus < 300
        ? isChainedFinnhub
          ? `Executed ${activeRouteId} + /stock/profile2 (chained)`
          : `Executed ${activeRouteId}`
        : `Hit ${activeStatus} on ${activeRouteId}`,
    provider: activeProvider,
    routeId: activeRouteId,
    status: activeStatus,
    latencyMs: callRes.latencyMs,
    codeSnippet: callCode,
    summary:
      activeStatus >= 200 && activeStatus < 300
        ? isChainedFinnhub
          ? `Chained quote + company profile in 1 Code Mode execute() (${callRes.latencyMs}ms).`
          : `Received primary JSON receipt in ${callRes.latencyMs}ms.`
        : `Call failed (${activeStatus}): ${sanitizeSecretText(JSON.stringify(activeBody).slice(0, 140))}`,
    timestamp: new Date().toISOString(),
  });

  // --- STEP 3: LEARN / QUIRK LOOP (4xx/5xx -> fix -> retry) ---
  if (activeStatus < 200 || activeStatus >= 300) {
    const parsedErrorBody: unknown = callRes.errorData ?? activeBody;
    const rawErrStr = JSON.stringify(parsedErrorBody ?? "");
    const isOutOfCredits =
      activeStatus === 402 || /out_of_credits|insufficient_credits/i.test(rawErrStr);

    const deterministicRepair = isOutOfCredits
      ? null
      : repairPayloadFromQuirk(activeRouteId, initialPayload, parsedErrorBody);

    const exaFallbackPayload: Record<string, unknown> = {
      route_id: "exa:post:/search",
      body: {
        query: `${claim.entity} ${claim.claimedValue}`,
        numResults: 3,
        contents: { text: { maxCharacters: 1200 } },
      },
    };

    let retryPayload: Record<string, unknown>;
    let fixSummary: string;

    if (isOutOfCredits) {
      retryPayload = buildCreditFailoverPayload(claim);
      fixSummary = `Instant route ${activeRouteId} returned 402 out_of_credits. Automatically failed over to zero-credit public Produck route ${String(retryPayload.route_id)}.`;
    } else if (deterministicRepair) {
      retryPayload = deterministicRepair.repaired;
      fixSummary = deterministicRepair.fixSummary;
    } else if (activeStatus === 429) {
      retryPayload = exaFallbackPayload;
      fixSummary = `Primary route ${activeRouteId} returned 429 rate limit. Failed over cleanly to exa:post:/search.`;
    } else {
      try {
        const llmFix = await groqJsonCompletion<{
          canFixSameRoute?: boolean;
          repairedPayload?: Record<string, unknown>;
          fixSummary?: string;
        }>({
          system:
            'You repair failed Produck API call payloads for the EXACT SAME route_id using the error message and requiredParams. Return JSON: {"canFixSameRoute":boolean,"repairedPayload":object,"fixSummary":string}. Never change route_id. If unfixable, set canFixSameRoute=false.',
          user: JSON.stringify({
            routeId: activeRouteId,
            requiredParams: discovery.schemaSummary,
            failedPayload: initialPayload,
            error: sanitizeSecretText(JSON.stringify(parsedErrorBody).slice(0, 400)),
          }),
          maxTokens: 350,
          preferredOrder: ["qwen/qwen3.8-27b", "openai/gpt-oss-20b"],
          signal,
        });

        const safeRepaired = llmFix.data.canFixSameRoute
          ? sanitizeRepairedPayload(llmFix.data.repairedPayload, activeRouteId)
          : null;

        if (safeRepaired) {
          retryPayload = safeRepaired;
          fixSummary =
            llmFix.data.fixSummary ?? `Auto-repaired ${activeRouteId} payload from 4xx feedback.`;
        } else {
          retryPayload = exaFallbackPayload;
          fixSummary = `Primary route ${activeRouteId} returned ${activeStatus}. Failed over to instant semantic search (exa:post:/search).`;
        }
      } catch {
        retryPayload = exaFallbackPayload;
        fixSummary = `Primary route ${activeRouteId} returned ${activeStatus}. Failed over to instant semantic search (exa:post:/search).`;
      }
    }

    emitTrace({
      id: nextTraceId(),
      claimId: claim.id,
      phase: "quirk_fix",
      mcpTool: "execute",
      title: `Quirk Loop: Self-healing ${activeRouteId}`,
      provider: activeProvider,
      routeId: String(retryPayload.route_id),
      status: activeStatus,
      latencyMs: 1,
      quirkDetail: {
        originalError: sanitizeSecretText(JSON.stringify(parsedErrorBody).slice(0, 200)),
        beforePayload: initialPayload,
        afterPayload: retryPayload,
        fixSummary,
      },
      summary: fixSummary,
      timestamp: new Date().toISOString(),
    });

    const retryCode = buildSafeExecuteCode(retryPayload);
    const retryRes = await mcp.execute<RawExecuteResponse>(retryCode, signal);
    mcpCalls += 1;

    const retryStatus = retryRes.result?.status ?? (retryRes.ok ? 200 : 500);
    activeRouteId = String(retryPayload.route_id);
    activeProvider = activeRouteId.split(":")[0];
    if (activeRouteId === "exa:post:/search") {
      activeAuth = "instant";
    } else if (activeProvider === "wikipedia" || activeProvider === "openalex") {
      activeAuth = "public";
    }
    activeBody = retryRes.result?.body ?? retryRes.result ?? retryRes.error;
    activeStatus = retryStatus;
    quirkRecovered = retryStatus >= 200 && retryStatus < 300;

    emitTrace({
      id: nextTraceId(),
      claimId: claim.id,
      phase: "retry",
      mcpTool: "execute",
      title: quirkRecovered
        ? `Quirk retry passed (200 OK) on ${activeRouteId}`
        : `Retry ended with ${retryStatus}`,
      provider: activeProvider,
      routeId: activeRouteId,
      status: retryStatus,
      latencyMs: retryRes.latencyMs,
      codeSnippet: retryCode,
      summary: quirkRecovered
        ? `Recovered cleanly in ${retryRes.latencyMs}ms — fix logged in Produck execution trace.`
        : `Retry did not succeed (${retryStatus}).`,
      timestamp: new Date().toISOString(),
    });
  }

  // Cleanly parse DefiLlama truncated 2.2 MB JSON strings & trim verbose GitHub/Firecrawl receipts for UI readability
  let cleanReceipt: unknown = activeBody;
  if (activeProvider === "defillama") {
    const parsedDefi = parseDefiLlamaProtocolReceipt(activeBody);
    if (parsedDefi) {
      cleanReceipt = parsedDefi;
    }
  } else if (activeProvider === "github" && activeBody && typeof activeBody === "object" && "stargazers_count" in activeBody) {
    const g = activeBody as Record<string, unknown>;
    cleanReceipt = {
      full_name: g.full_name,
      html_url: g.html_url,
      description: g.description,
      stargazers_count: g.stargazers_count,
      forks_count: g.forks_count,
      open_issues_count: g.open_issues_count,
      language: g.language,
      license: (g.license as { spdx_id?: string } | null)?.spdx_id ?? null,
      pushed_at: g.pushed_at,
    };
  } else if (activeProvider === "firecrawl" && activeBody && typeof activeBody === "object" && "data" in activeBody) {
    const d = (activeBody as { data?: { markdown?: string; metadata?: Record<string, unknown> } }).data;
    cleanReceipt = {
      sourceURL: d?.metadata?.sourceURL ?? d?.metadata?.url,
      title: d?.metadata?.title,
      markdownExcerpt: String(d?.markdown ?? "").slice(0, 1400),
    };
  } else if (typeof activeBody === "string" && activeBody.length > 8_000) {
    cleanReceipt = {
      truncated: true,
      preview: activeBody.slice(0, 2_000),
    };
  }

  // Safe external citation URL (strict http/https check)
  let sourceUrl: string | undefined;
  if (cleanReceipt && typeof cleanReceipt === "object") {
    const b = cleanReceipt as {
      results?: { url?: unknown }[];
      url?: unknown;
      html_url?: unknown;
      sourceURL?: unknown;
      content_urls?: { desktop?: { page?: unknown } };
    };
    sourceUrl = sanitizeExternalUrl(
      b.results?.[0]?.url ??
        b.html_url ??
        b.sourceURL ??
        b.content_urls?.desktop?.page ??
        b.url
    );
  }

  const bundle: EvidenceBundle = {
    claim,
    provider: activeProvider,
    routeId: activeRouteId,
    authStatus: activeAuth,
    quirkRecovered,
    rawReceipt: cleanReceipt,
    sourceUrl,
  };

  if (activeStatus >= 200 && activeStatus < 300) {
    setCached(cKey, bundle);
  }

  return {
    bundle,
    cacheHit: false,
    routesDiscovered: Math.max(1, discovery.candidates.length),
    quirkRecovered,
    mcpCalls,
  };
}

/**
 * Step 3: Single batched Groq call comparing all claims against their primary API JSON payloads.
 * Strictly neutral, evidence-bound verdicts: `matches` | `diverges` | `unverifiable`.
 */
export async function judgeAllReceipts(
  bundles: readonly EvidenceBundle[],
  signal?: AbortSignal
): Promise<{ readonly receipts: readonly ClaimReceipt[]; readonly model: string }> {
  const payload = bundles.map((b) => ({
    claimId: b.claim.id,
    entity: b.claim.entity,
    quote: b.claim.quote,
    claimedValue: b.claim.claimedValue,
    provider: b.provider,
    routeId: b.routeId,
    primaryData: summarizeEvidenceForPrompt(b.rawReceipt),
  }));

  const system = `You are a strict forensic data auditor. Compare each speaker claim ONLY against the supplied primary API JSON payload.
Never accuse anyone of lying; use objective, neutral wording.
Important data notes:
- For OpenAlex, read "totalMatchingWorksInOpenAlex" for total works count (NOT "sampleReturnedInPage").
- For DefiLlama, read "totalActiveTvlUsd" / "totalActiveTvlBillions".
- For Exa web search, read the "textSnippet" and "title" fields to verify factual/technical/SEC claims.

Verdict rules:
- "matches": The primary API data clearly supports the claimed value, threshold, or fact.
- "diverges": The primary API data clearly shows a materially different value or contradicts the threshold.
- "unverifiable": The primary API returned an error, empty data, or lacks the needed field.

Return ONLY valid JSON:
{
  "verdicts": [
    {
      "claimId": "c1",
      "verdict": "matches | diverges | unverifiable",
      "confidence": "high | medium | low",
      "headline": "5-10 word objective summary",
      "primaryValue": "exact concise value read from API JSON (e.g. '₹1,224.90 (NSE)', '$338.82', '$12.4B TVL', '564,883 works', '4 CVEs found')",
      "explanation": "1 concise neutral sentence citing exact numbers or text from the primary API receipt."
    }
  ]
}`;

  const res = await groqJsonCompletion<{
    verdicts?: {
      claimId: string;
      verdict: VerdictStatus;
      confidence: "high" | "medium" | "low";
      headline: string;
      primaryValue: string;
      explanation: string;
    }[];
  }>({
    system,
    user: JSON.stringify(payload),
    maxTokens: 1500,
    preferredOrder: ["openai/gpt-oss-20b", "qwen/qwen3.8-27b", "openai/gpt-oss-120b"],
    signal,
  });

  const verdictMap = new Map((res.data.verdicts ?? []).map((v) => [v.claimId, v]));

  const receipts: ClaimReceipt[] = bundles.map((b) => {
    const v = verdictMap.get(b.claim.id);
    const verdict: VerdictStatus =
      v?.verdict === "matches" || v?.verdict === "diverges" || v?.verdict === "unverifiable"
        ? v.verdict
        : "unverifiable";

    return {
      claim: b.claim,
      verdict,
      confidence: v?.confidence ?? "medium",
      headline: v?.headline ?? `Checked ${b.claim.entity} via ${b.provider}`,
      primaryValue: v?.primaryValue ?? "See raw receipt",
      explanation:
        v?.explanation ?? "Primary API response captured; inspect the raw JSON receipt below.",
      provider: b.provider,
      routeId: b.routeId,
      authStatus: b.authStatus,
      quirkRecovered: b.quirkRecovered,
      sourceUrl: b.sourceUrl,
      rawReceipt: b.rawReceipt,
    };
  });

  return { receipts, model: res.model };
}
