# VeritasCut — Technical Specification

## 1. System Summary

VeritasCut is a receipt-first claim forensics studio built on Next.js 15 (App Router, Node.js runtime), React 19, TypeScript, Tailwind CSS v4, GSAP, Groq JSON completions, and **Produck Hosted MCP** (`https://agentic.tryproduck.com/mcp`).

Instead of shipping 16 handwritten vendor SDK wrappers and API keys, VeritasCut connects a single Streamable HTTP MCP client (`src/lib/produck-mcp.ts`) exposing two Code Mode tools:
1. `search({ code })` — hybrid route discovery over Produck's 55 indexed services, preloaded `services` auth filtering, OpenAPI schema retrieval, and live network `learned_quirks` inspection.
2. `execute({ code })` — authenticated proxied API execution, multi-route Code Mode chaining inside one sandbox isolate, and same-session `4xx/5xx/402 -> fix -> retry` recovery.

---

## 2. Input Surface & Boundaries

| Input Type | Supported? | Exact Behavior |
|---|---|---|
| **Public YouTube URL** (`youtube.com/watch?v=`, `youtu.be/`, `youtube.com/shorts/`, `m.youtube.com`, `/embed/`, `/live/`) | **Yes** | `extractYoutubeId()` validates host + 11-char ID; fetches captions via `supadata:get:/transcript` (with 25s Produck REST failover + allowlisted YouTube `srv3` XML direct fallback). Works on English, Hindi, and Hinglish videos that expose public captions/auto-captions. |
| **Private / members-only / caption-less YouTube URL** | **Graceful error** | Returns clear guidance to switch to Transcript mode. |
| **Non-YouTube video URLs (Instagram Reels, TikTok, X, Vimeo)** | **Rejected in URL mode** | `extractYoutubeId()` strictly allowlists YouTube hosts and returns `"Could not parse a valid 11-character YouTube video ID from that URL."` Users can still audit any non-YouTube clip by pasting its transcript in **Timestamped transcript** mode. |
| **Regular webpage URLs (`https://...`) cited inside a transcript** | **Yes** | Classified as `webpage_url` and scraped live in markdown via `firecrawl:post:/scrape`. |

---

## 3. Four Multi-Route Code Mode Chains (`execute({ code })`)

1. **Finnhub Equity Chain:** Parallel `finnhub:get:/quote` + `finnhub:get:/stock/profile2` inside 1 isolate (spot price + OHLC + market cap, exchange, industry).
2. **Twelve Data NSE/US OHLC + Date-Pinned EOD Chain:** `twelve-data:get:/quote` (open, high, low, close, previous_close, percent_change, 52-week range) chained in parallel with `twelve-data:get:/eod` (`date: YYYY-MM-DD`) whenever a claim cites a specific trading day.
3. **Open-Meteo Geocoding -> Forecast Chain:** `open-meteo-geocoding:get:/v1/search` piped directly into `open-meteo:get:/v1/forecast` inside 1 isolate.
4. **Hacker News Stories Chain:** `hackernews:get:/topstories.json` piped into `Promise.all` top 5 `hackernews:get:/item/{id}.json` calls.

---

## 4. Quirk Loop & Self-Healing Matrix

| Failure Mode | Trigger Observed Live | Automated Repair / Failover |
|---|---|---|
| **Supadata `502 composio_tool_failed`** | Bare `{ url }` query | Injects `mode: "native"` on same MCP session; escalates to 25s Produck REST `/api/v1/call` on 15s sandbox timeout; falls back to allowlisted `youtube.com`/`googlevideo.com` `srv3` XML (`mcpTool: "fallback"`, excluded from MCP quirk count). |
| **Open-Meteo `400 preflight_failed`** | Numeric `latitude`/`longitude` | Parses `errors[].field`, coerces coordinates to strings, retries on same MCP session → `HTTP 200`. |
| **DefiLlama truncated 2.27 MB payload** | Mid-JSON proxy truncation | `parseDefiLlamaProtocolReceipt()` extracts `currentChainTvls` from top header cleanly. |
| **NWS `400 unrecognized parameter`** | Extra `limit` query param | Strips rejected query param name and retries. |
| **Produck `402 out_of_credits`** | Exhausted `instant` pool | Never cascades into another `instant` route; pivots cleanly to zero-credit `public` Produck routes (`wikipedia:get:/page/summary/{title}` with URL-encoded title or `openalex:get:/works`). |
| **Generic `4xx` schema mismatch** | Any discovered route | Passes untruncated 700-char `requiredParams` + live `learned_quirks` to Groq repair prompt, guarded by `sanitizeRepairedPayload()`. |

---

## 5. Security, Privacy & Reliability Guardrails

- **Anti-pivot prompt-injection guard (`sanitizeRepairedPayload`):** Enforces strict `route_id === activeRouteId`, allowlists only `{ route_id, query, path_params, body }`, strips `headers`/`__proto__`/`constructor`/`prototype`, and parses via `JSON.parse()` inside Code Mode.
- **Secret & URL redaction (`sanitizeSecretText`, `sanitizeExternalUrl`):** Redacts `Bearer ...`, `?api_key=`/`&token=`/`&secret=` query params, and active env keys before SSE emission; allows only `http:`/`https:` external citations.
- **HTTP security headers (`next.config.ts`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- **Rate limiting & SSE durability (`src/app/api/analyze/route.ts`):** Zod input validation, sliding-window per-IP limit (20 live runs / 10 min with map pruning), max 3 concurrent live runs, `maxDuration = 60`, `AbortController` disconnect propagation, and 4-second `: keepalive` SSE heartbeats.
- **Atomic cache & 0-token Replay (`src/lib/cache.ts`):** In-memory mirror prevents concurrent `Promise.all` lost updates; refuses to cache empty/zero-price HTTP 200s; caches transcript, extracted claims, primary receipts, and batched audit verdicts so `Replay` executes in `0.0s` with `0` Produck credits and `0` Groq tokens.

---

## 6. Automated Test Coverage

`npm test` runs 12 Vitest unit tests (`src/lib/__tests__/verifier.test.ts`) verifying:
- YouTube URL extraction (standard, short, shorts) and bare-word rejection (`hello_world`, `information`)
- Timestamp formatting, manual transcript parsing, and spoken-text numeric compaction (ignoring `[MM:SS]` prefixes)
- Deterministic Quirk Loop repairs (Supadata 502, Open-Meteo 400, NWS 400)
- `402 out_of_credits` → zero-credit `public` failover with URL-encoded titles
- Prompt-injection `route_id` pivot blocking & `headers`/`__proto__` stripping
- DefiLlama truncated 2.27 MB JSON header extraction
- External URL scheme validation, Bearer + query-param secret redaction, and YouTube `srv3` XML caption parsing
