import { z } from "zod";
import { ProduckMcpClient, sanitizeSecretText } from "@/lib/produck-mcp";
import type { AuditStreamEvent, TranscriptSegment } from "@/lib/types";
import {
  extractClaimsWithGroq,
  fetchTranscriptViaProduck,
  judgeAllReceipts,
  verifyClaimViaProduck,
} from "@/lib/verifier";
import {
  extractYoutubeId,
  getTranscriptDurationSec,
  parseManualTranscript,
} from "@/lib/youtube";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_LIVE_RUNS_PER_WINDOW = 20;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_CONCURRENT_LIVE = 3;

const ipBuckets = new Map<string, number[]>();
let activeLiveRuns = 0;

function checkLiveRateLimit(ip: string): string | null {
  if (activeLiveRuns >= MAX_CONCURRENT_LIVE) {
    return "Too many concurrent live audits running. Wait a few seconds or switch to Replay mode.";
  }
  const now = Date.now();
  if (ipBuckets.size > 100) {
    for (const [k, vals] of ipBuckets.entries()) {
      const fresh = vals.filter((t) => now - t < RATE_WINDOW_MS);
      if (fresh.length === 0) ipBuckets.delete(k);
      else ipBuckets.set(k, fresh);
    }
  }
  const timestamps = (ipBuckets.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= MAX_LIVE_RUNS_PER_WINDOW) {
    return "Rate limit reached for live audits (20 per 10 minutes). Toggle off Live Produck MCP to replay cached runs.";
  }
  timestamps.push(now);
  ipBuckets.set(ip, timestamps);
  return null;
}

const analyzeSchema = z
  .object({
    inputMode: z.enum(["youtube", "transcript"]),
    youtubeUrl: z.string().max(300).optional(),
    transcriptText: z.string().max(30_000).optional(),
    mode: z.enum(["live", "replay"]).default("live"),
    demonstrateQuirkLoop: z.boolean().default(false),
  })
  .refine(
    (d) =>
      (d.inputMode === "youtube" && Boolean(d.youtubeUrl?.trim())) ||
      (d.inputMode === "transcript" && Boolean(d.transcriptText?.trim())),
    { message: "Provide either a YouTube URL or transcript text." }
  );

function encodeSse(event: AuditStreamEvent): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`);
}

export async function POST(request: Request): Promise<Response> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = analyzeSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request parameters." },
      { status: 400 }
    );
  }

  const { inputMode, youtubeUrl, transcriptText, mode, demonstrateQuirkLoop } = parsed.data;
  const useCache = mode === "replay";

  if (!useCache) {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const limitErr = checkLiveRateLimit(ip);
    if (limitErr) {
      return Response.json({ error: limitErr }, { status: 429 });
    }
  }

  const tStart = Date.now();
  const runAbort = new AbortController();
  const onRequestAbort = () => runAbort.abort();
  request.signal.addEventListener("abort", onRequestAbort, { once: true });

  let streamClosed = false;
  let releasedLiveSlot = false;
  if (!useCache) activeLiveRuns += 1;

  const releaseSlot = () => {
    if (!useCache && !releasedLiveSlot) {
      releasedLiveSlot = true;
      activeLiveRuns = Math.max(0, activeLiveRuns - 1);
    }
    request.signal.removeEventListener("abort", onRequestAbort);
  };

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let heartbeatTimer: ReturnType<typeof setInterval> | null = null;

      const send = (ev: AuditStreamEvent) => {
        if (streamClosed || runAbort.signal.aborted) return;
        try {
          controller.enqueue(encodeSse(ev));
        } catch {
          runAbort.abort();
        }
      };

      const sendKeepAlive = () => {
        if (streamClosed || runAbort.signal.aborted) return;
        try {
          controller.enqueue(new TextEncoder().encode(": keepalive\n\n"));
        } catch {
          runAbort.abort();
        }
      };

      const safeClose = () => {
        if (heartbeatTimer) {
          clearInterval(heartbeatTimer);
          heartbeatTimer = null;
        }
        if (streamClosed) return;
        streamClosed = true;
        try {
          controller.close();
        } catch {
          // Already closed or cancelled by client
        }
      };

      heartbeatTimer = setInterval(sendKeepAlive, 4_000);

      try {
        const mcp = new ProduckMcpClient();
        let segments: readonly TranscriptSegment[] = [];
        let youtubeId: string | null = null;
        let cacheHits = 0;
        let totalMcpCalls = 0;
        let totalRoutesDiscovered = 0;
        let totalQuirkRecoveries = 0;
        const providersUsed = new Set<string>();

        if (inputMode === "youtube") {
          const cleanUrl = (youtubeUrl ?? "").trim();
          youtubeId = extractYoutubeId(cleanUrl);
          if (!youtubeId) {
            throw new Error(
              "Could not parse a valid 11-character YouTube video ID from that URL."
            );
          }

          send({
            type: "stage",
            stage: "transcript",
            message: "Discovering Supadata transcript route via Produck MCP...",
          });

          const canonicalUrl = `https://www.youtube.com/watch?v=${youtubeId}`;
          const tr = await fetchTranscriptViaProduck({
            youtubeUrl: canonicalUrl,
            mcp,
            useCache,
            demonstrateQuirkLoop,
            signal: runAbort.signal,
            emitTrace: (trace) => {
              if (trace.provider && trace.mcpTool !== "fallback") {
                providersUsed.add(trace.provider);
              }
              send({ type: "trace", trace });
            },
          });

          segments = tr.segments;
          totalMcpCalls += tr.mcpCalls;
          if (tr.quirkRecovered) totalQuirkRecoveries += 1;
          if (tr.fromCache) cacheHits += 1;

          send({
            type: "transcript",
            source: tr.fromCache ? "cache" : "supadata_mcp",
            youtubeId,
            durationSec: getTranscriptDurationSec(segments),
            segmentCount: segments.length,
            segments: segments.slice(0, 120),
          });
        } else {
          send({
            type: "stage",
            stage: "transcript",
            message: "Indexing timestamped transcript segments...",
          });
          segments = parseManualTranscript(transcriptText ?? "");
          if (segments.length === 0) {
            throw new Error("Transcript text is empty.");
          }
          send({
            type: "transcript",
            source: "manual_transcript",
            youtubeId: null,
            durationSec: getTranscriptDurationSec(segments),
            segmentCount: segments.length,
            segments: segments.slice(0, 120),
          });
        }

        if (runAbort.signal.aborted) return;

        // Stage 2: Extract atomic factual/numeric claims via Groq
        send({
          type: "stage",
          stage: "extract",
          message: "Extracting quantitative & entity claims from transcript...",
        });

        const extracted = await extractClaimsWithGroq(segments, useCache, runAbort.signal);
        send({ type: "claims", claims: extracted.claims });

        if (runAbort.signal.aborted) return;

        // Stage 3: Execute Find -> Call -> Learn per claim (concurrency of 2)
        send({
          type: "stage",
          stage: "verify",
          message: `Running Produck MCP Find -> Call -> Learn across ${extracted.claims.length} claims...`,
        });

        const bundles = [];
        for (let i = 0; i < extracted.claims.length; i += 2) {
          if (runAbort.signal.aborted) return;
          const slice = extracted.claims.slice(i, i + 2);
          const batchResults = await Promise.all(
            slice.map((claim) =>
              verifyClaimViaProduck({
                claim,
                mcp,
                useCache,
                demonstrateQuirkLoop,
                signal: runAbort.signal,
                emitTrace: (trace) => send({ type: "trace", trace }),
              })
            )
          );

          for (const res of batchResults) {
            bundles.push(res.bundle);
            providersUsed.add(res.bundle.provider);
            totalRoutesDiscovered += res.routesDiscovered;
            totalMcpCalls += res.mcpCalls;
            if (res.cacheHit) cacheHits += 1;
            if (res.quirkRecovered) totalQuirkRecoveries += 1;
          }
        }

        if (runAbort.signal.aborted) return;

        // Stage 4: Synthesize strict receipt-backed verdicts in one batched Groq call (cached on Replay!)
        send({
          type: "stage",
          stage: "judge",
          message: "Auditing primary-source JSON receipts against speaker claims...",
        });

        const judged = await judgeAllReceipts(bundles, useCache, runAbort.signal);
        for (const receipt of judged.receipts) {
          send({ type: "receipt", receipt });
        }

        const matches = judged.receipts.filter((r) => r.verdict === "matches").length;
        const diverges = judged.receipts.filter((r) => r.verdict === "diverges").length;
        const unverifiable = judged.receipts.filter((r) => r.verdict === "unverifiable").length;

        const effectiveMode: "live" | "replay" =
          useCache && totalMcpCalls === 0 ? "replay" : "live";

        send({
          type: "summary",
          summary: {
            totalClaims: judged.receipts.length,
            matches,
            diverges,
            unverifiable,
            providersUsed: [...providersUsed],
            routesDiscovered: totalRoutesDiscovered,
            quirkRecoveries: totalQuirkRecoveries,
            mcpCalls: totalMcpCalls,
            cacheHits,
            elapsedMs: Date.now() - tStart,
            groqModelUsed: `${extracted.model} + ${judged.model}`,
            mode: effectiveMode,
          },
        });

        send({ type: "done" });
      } catch (err) {
        if (!runAbort.signal.aborted) {
          const raw = err instanceof Error ? err.message : "Unexpected verification error.";
          send({ type: "error", message: sanitizeSecretText(raw) });
          send({ type: "done" });
        }
      } finally {
        releaseSlot();
        safeClose();
      }
    },
    cancel() {
      streamClosed = true;
      runAbort.abort();
      releaseSlot();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
