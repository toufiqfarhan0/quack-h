# VeritasCut

A 15-minute market, crypto, or tech video can drop six confident numbers — an Indian NSE bank quote, a Wall Street share price, a DeFi protocol TVL, an FX rate, a GitHub star count, a live webpage claim, and a CVE. This is an acute problem right now: **SEBI is aggressively cracking down on unregistered financial influencers ("finfluencers") in India** — including its **[₹546 crore enforcement order against Avadhut Sathe Trading Academy](https://www.sebi.gov.in/enforcement/orders/oct-2026/order-in-the-matter-of-avadhut-sathe-trading-academy-private-limited_105413.html)** ([Economic Times coverage](https://economictimes.indiatimes.com/markets/stocks/news/sebi-orders-avadhut-sathe-academy-to-refund-rs-546-crore/articleshow/135162877.cms)) — yet existing YouTube fact-checkers (QuickTube, LunaNotes, Facty) only summarize transcripts with an LLM instead of checking spoken claims against live primary APIs.

That is why we built **VeritasCut**: paste any YouTube URL (English, Hindi, or Hinglish) or timestamped transcript, and get a receipt-first forensic timeline backed by **16 live primary APIs across all 5 Slide 6/6 categories** — plus a downloadable JSON proof dossier. **[Produck MCP](https://agentic.tryproduck.com/quickstart)** is the live runtime API router inside VeritasCut — giving our agent two tools (`search({ code })` and `execute({ code })`) across 55 indexed services instead of sixteen brittle wrappers.

Live app: [veritascut.vercel.app](https://veritascut.vercel.app) · Live Walkthrough: [youtu.be/5zDlfrFnAsg](https://youtu.be/5zDlfrFnAsg) · X Thread: [x.com/velnoxvwwd](https://x.com/velnoxvwwd/status/2138937860996940219) · Live Studio: [/studio](https://veritascut.vercel.app/studio) · 9-Slide Pitch Deck: [/pitch](https://veritascut.vercel.app/pitch) · API Health: [/api/health](https://veritascut.vercel.app/api/health) · GitHub: [toufiqfarhan0/quack-h](https://github.com/toufiqfarhan0/quack-h). Clone this repo and follow [Quick start](#quick-start) to run the exact same stack locally.

## Screenshots (Captured Live on Production Vercel)

| Editorial Landing (`/`) | 9-Slide BlockFrame Pitch (`/pitch`) |
| --- | --- |
| ![VeritasCut Landing Page](docs/screenshots/landing.png) | ![VeritasCut BlockFrame Pitch Deck](docs/screenshots/pitch.png) |

| Live 6-API Studio Receipts (`/studio`) | Live Hindi YouTube + Supadata `502 -> fix -> 200` Quirk Diff |
| --- | --- |
| ![VeritasCut Live 6-API Receipts](docs/screenshots/studio-receipts.png) | ![VeritasCut Live Quirk Loop Diff](docs/screenshots/quirk-trace.png) |

## Important links

| | |
| --- | --- |
| **Live walkthrough video (YouTube)** | https://youtu.be/5zDlfrFnAsg |
| **Launch thread (X)** | https://x.com/velnoxvwwd/status/2138937860996940219 |
| **Live web app** | https://veritascut.vercel.app |
| **Live Studio** | https://veritascut.vercel.app/studio |
| **9-slide visual pitch (BlockFrame)** | https://veritascut.vercel.app/pitch |
| **Live API readiness check** | https://veritascut.vercel.app/api/health |
| **Public GitHub repository** | https://github.com/toufiqfarhan0/quack-h |
| **Under-3-minute demo script** | [`docs/DEMO.md`](docs/DEMO.md) |
| **Technical specification** | [`docs/SPEC.md`](docs/SPEC.md) |
| **Quackathon submission packet** | [`docs/SUBMISSION.md`](docs/SUBMISSION.md) |

## Table of contents

- [Judge VeritasCut in 30 or 60 Seconds](#judge-veritascut-in-30-or-60-seconds)
  - [30-Second Live Speedrun](#30-second-live-speedrun)
  - [60-Second Deep Technical Check](#60-second-deep-technical-check)
  - [Reproducible Proof Numbers](#reproducible-proof-numbers)
- [Official Quackathon Judging Matrix (Hosted MCP Clarification)](#official-quackathon-judging-matrix-hosted-mcp-clarification)
- [What it is](#what-it-is)
- [Real-world problems solved across every category](#real-world-problems-solved-across-every-category)
- [Who it is for](#who-it-is-for)
- [Why existing tools fail](#why-existing-tools-fail)
- [How this meets every Quackathon slide](#how-this-meets-every-quackathon-slide)
- [Built with](#built-with)
- [Prerequisites](#prerequisites)
- [Quick start](#quick-start)
- [Produck MCP deep dive](#produck-mcp-deep-dive)
  - [Judge the router in 90 seconds](#judge-the-router-in-90-seconds)
  - [3-minute demo walkthrough](#3-minute-demo-walkthrough)
  - [Real live quirks caught and healed](#real-live-quirks-caught-and-healed)
  - [Live network learned_quirks surfaced](#live-network-learned_quirks-surfaced)
  - [Complete 16-provider live API matrix](#complete-16-provider-live-api-matrix)
  - [Honesty: limitations and caveats](#honesty-limitations-and-caveats)
- [Produck MCP in This Application (Line-by-Line Call & Workflow Map)](#produck-mcp-in-this-application-line-by-line-call--workflow-map)
  - [How every Produck MCP call is dispatched](#how-every-produck-mcp-call-is-dispatched)
  - [Line-by-line MCP call, chain & quirk map](#line-by-line-mcp-call-chain--quirk-map)
  - [Measured Reuse Lift (Cold Live Run vs. 0.0s Replay)](#measured-reuse-lift-cold-live-run-vs-00s-replay)
  - [Complete Live End-to-End Verification Ledger (Jan 1, 2027)](#complete-live-end-to-end-verification-ledger-jan-1-2027)
- [How it works](#how-it-works)
  - [End-to-end system architecture](#end-to-end-system-architecture)
  - [Find, Call, Learn runtime sequence](#find-call-learn-runtime-sequence)
  - [Streaming SSE lifecycle](#streaming-sse-lifecycle)
  - [Security, rate limits, and credit discipline](#security-rate-limits-and-credit-discipline)
- [Studio UI](#studio-ui)
- [HTTP API](#http-api)
- [Configuration](#configuration)
- [Example run (Verbatim Produck MCP Trace & Raw Receipt)](#example-run-verbatim-produck-mcp-trace--raw-receipt)
- [Deployment (Vercel Production)](#deployment-vercel-production)
- [Repository layout](#repository-layout)

## Judge VeritasCut in 30 or 60 Seconds

**No login, no API keys, and no local setup required** — the live production app at **[veritascut.vercel.app](https://veritascut.vercel.app)** runs directly against `https://agentic.tryproduck.com/mcp` with zero mocked API responses.

### 30-Second Live Speedrun

1. Open **[veritascut.vercel.app/studio](https://veritascut.vercel.app/studio)** — starts clean with zero pre-loaded clutter and both **`Live Produck MCP`** and **`Demonstrate Quirk Loop`** ON by default.
2. In the left sidebar under **`TECH, OSS & QUIRK LOOP`**, click **`Tech, GitHub & Live Docs Tape`** and hit **`Run audit`** (~18 s live).
3. Inspect the live receipts (`4 match · 1 diverge · 0 unverifiable`), switch to **`Produck Find · Call · Learn trace`**, and see **`osv:post:/v1/query`** surfacing **7 live Produck network `learned_quirks`** (`auto_diff · 80%`) plus `Quirks healed: 1`.
4. Click **`Replay`** in the top bar — watch the verified audit restore in **`0.0s`** (`Mode: replay`, `MCP calls: 0`, `0` Produck credits, `0` Groq tokens).

### 60-Second Deep Technical Check

Do the 30-second run above, then spend the next 30 seconds verifying cross-domain depth and production guardrails:

1. **Real Hindi YouTube + Live Supadata `502 -> fix -> 200` Quirk Diff (20 s):** Click **`New audit`**, choose **`Indian IT: TCS, Wipro & Tata Tech`** under **`LIVE YOUTUBE`**, click **`Run audit`**, and open **`Produck Find · Call · Learn trace`**. You will see `Supadata returned 502` → `LEARN · quirk fix (- before / + after adding mode:"native", lang:"en")` → `Retry succeeded (200 OK)` → live NSE price check via `twelve-data:get:/quote`.
2. **Health, Pitch & Source Check (10 s):** Open **[/api/health](https://veritascut.vercel.app/api/health)** (`ok: true`, `produckConfigured: true`, `groqConfigured: true`, zero secrets), skim the 9-slide BlockFrame deck at **[/pitch](https://veritascut.vercel.app/pitch)**, or verify the local suite in one command:

```bash
npm run typecheck && npm test   # 0 TS errors, 12/12 Vitest guardrails passing
```

### Reproducible Proof Numbers

| Metric | Verified Live Value | Where to Confirm |
| --- | --- | --- |
| **Live Produck APIs wired** | **16 providers / 18+ routes** across **5 / 5** Slide 6/6 rows (`0` custom third-party keys) | [`src/lib/verifier.ts`](src/lib/verifier.ts) · `/studio` |
| **Real Produck `App tools` runs logged** | **208 runs** (`54` Jan 1 + `70` Dec 31 + `84` Dec 30 · `456` credits left · `0` platform errors) | `agentic.tryproduck.com/dashboard/usage/history` |
| **Multi-route Code Mode chains** | **4 parallel/piped chains** inside single `execute({ code })` calls | [`src/lib/verifier.ts#L1264-L1335`](src/lib/verifier.ts#L1264-L1335) |
| **Live `learned_quirks` surfaced in UI** | **7 live `auto_diff` quirks** on `osv:post:/v1/query` · **2** on `frankfurter:get:/rate/{base}/{quote}` | `/studio` → `Tech, GitHub & Live Docs Tape` |
| **Replay lift (Cold vs. Replay)** | **`18.1s` → `0.0s`** (`-100%` runtime, **`11` → `0` MCP calls**, `0` credits, `0` Groq tokens) | `/studio` → `Replay` button |
| **Automated test & build suite** | **`12 / 12` Vitest tests**, `tsc --noEmit` (`0` errors), `0` console errors across `/`, `/studio`, `/pitch` | [`src/lib/__tests__/verifier.test.ts`](src/lib/__tests__/verifier.test.ts) |

## Official Quackathon Judging Matrix (Hosted MCP Clarification)

Per the organizers' clarification on Discord (*"We'll judge primarily on working product, multi-service workflows, and reliability, and look at your Produck MCP calls/workflows for build trace and reuse where applicable"*), here is how VeritasCut maps to every single criterion with live proof:

| Judging Criterion | What Judges Check | How VeritasCut Proves It Live | Proof Anchor |
| --- | --- | --- | --- |
| **1. Working Product** | Does it actually work end-to-end on real inputs, and solve a concrete problem? | Public production Vercel app auditing real English/Hindi/Hinglish YouTube videos and transcripts against live exchange, registry, and OSS APIs — solving India's SEBI finfluencer verification gap and OSS/CVE hype with clickable video timeline pins, raw JSON receipts, and `Export JSON`. | [veritascut.vercel.app/studio](https://veritascut.vercel.app/studio) · [YouTube walkthrough (2:48)](https://youtu.be/5zDlfrFnAsg) |
| **2. Multi-Service Workflows** | Does the agent genuinely discover and chain multiple external APIs through Produck MCP? | **16 live Produck APIs across all 5 Slide 6/6 rows** (`MARKETS`, `DEV`, `COMPANY`, `SEARCH`, `RESEARCH`) driven solely by `search({ code })` and `execute({ code })`, plus **4 multi-route Code Mode chains** (`finnhub quote+profile2`, `twelve-data quote+eod`, `open-meteo geocoding->forecast`, `hackernews topstories->5 items`). | [`src/lib/verifier.ts#L1055-L1345`](src/lib/verifier.ts#L1055-L1345) |
| **3. Reliability** | Does it recover from real API quirks, credit exhaustion, slow streams, and bad inputs without crashing? | Real live `502` (`supadata` → `mode:"native"` + 25s REST failover), `400` (`open-meteo` → string coercion), `2.27 MB` truncation (`defillama` header parser), `402 out_of_credits` → zero-credit `public` failover (`wikipedia`/`openalex`), `sanitizeRepairedPayload()` prompt-injection lock, `sanitizeSecretText()`, 4s SSE heartbeat, strict YouTube URL host allowlist, and `12/12` Vitest tests. | [`src/lib/verifier.ts#L72-L270`](src/lib/verifier.ts#L72-L270) · [`src/lib/__tests__/verifier.test.ts`](src/lib/__tests__/verifier.test.ts) |
| **4. Produck MCP Build Trace** | Are real MCP calls, schemas, and recovery steps auditable on Produck and in the app? | **208 real `App tools` runs** logged directly in Produck's Usage History dashboard (`456` credits left), plus an in-app **Produck Find · Call · Learn trace** panel exposing every `search({ code })` hybrid ranking, `execute({ code })` JS snippet, HTTP status, latency, and `- before / + after` quirk diff. | [`src/lib/produck-mcp.ts#L83-L333`](src/lib/produck-mcp.ts#L83-L333) · [`src/components/TraceDrawer.tsx`](src/components/TraceDrawer.tsx) |
| **5. Reuse Lift** | Does replaying / reusing prior Produck runs and network quirks measurably beat cold guessing? | Two layers of measurable reuse: (a) **Network quirk reuse** — reads Produck's live `learned_quirks` (`osv`: 7 live `auto_diff` rules, `frankfurter`: 2) directly during `Step 1 FIND` and feeds them into `4xx` repair; (b) **Session & disk Replay** — restores verified multi-API dossiers in **`0.0s`** with **`0` MCP calls**, `0` credits, and `0` Groq tokens (`18.1s → 0.0s`). | [`src/lib/cache.ts`](src/lib/cache.ts) · [`src/components/StudioWorkspace.tsx`](src/components/StudioWorkspace.tsx) |

## What it is

VeritasCut is a **receipt-first claim forensics studio** powered by Produck's hosted Streamable HTTP MCP router (`https://agentic.tryproduck.com/mcp`). You paste a YouTube URL or timestamped transcript, and VeritasCut:

- fetches timestamped captions through Produck (`supadata:get:/transcript`) using a 3-layer self-healing chain,
- extracts concrete quantitative, institutional, repository, and webpage claims (filtering out pure opinions),
- runs Produck's **Find -> Call -> Learn** loop per claim (`search({ code })` -> `execute({ code })` -> `4xx/5xx -> fix -> retry`),
- plots clickable verdict pins onto an interactive broadcast video scrubber timeline,
- attaches the **raw primary-source JSON receipt** and full **Produck MCP execution trace** (including live network `learned_quirks`) to every claim, and
- exports a complete timestamped forensic dossier (`Export JSON`).

Produck is not a sidecar IDE plugin used only while coding. Produck **is** the live runtime engine inside VeritasCut.

## Real-world problems solved across every category

**Finfluencer Receipts** is our sharpest lead story, but VeritasCut is **not** a single-niche finance toy — it solves high-stakes verification across **all 5 Produck Slide 6/6 API categories**:

| Slide 6/6 Category | Real-World Problem (Verified Primary Sources) | How VeritasCut Solves It via Produck MCP | Live Sample Tape |
| --- | --- | --- | --- |
| **MARKETS** *(Finfluencer Receipts)* | SEBI is cracking down on unregistered finfluencers in India — including its **[₹546 crore order against Avadhut Sathe Trading Academy](https://www.sebi.gov.in/enforcement/orders/oct-2026/order-in-the-matter-of-avadhut-sathe-trading-academy-private-limited_105413.html)** ([Economic Times](https://economictimes.indiatimes.com/markets/stocks/news/sebi-orders-avadhut-sathe-academy-to-refund-rs-546-crore/articleshow/135162877.cms)) — yet generic YouTube AI summarizers never check live exchange feeds. | Queries live Indian NSE quotes (`twelve-data`), US Wall Street quotes + profiles (`finnhub`), crypto (`coingecko`), DeFi TVL (`defillama`), and ECB FX (`frankfurter`) in English, Hindi, or Hinglish. | `Indian Banks & Nifty NSE Tape`, `US Banks & Wall Street Tape`, `AI Chips & Crypto Hot Picks`, `Finfluencer Tape: US, NSE & DeFi` |
| **DEV** *(OSS Hype & CVEs)* | Viral AI/dev videos routinely exaggerate GitHub traction (e.g. [`ollama/ollama`](https://github.com/ollama/ollama)) or ignore real supply-chain advisories like **`lodash@4.17.20`** ([`GHSA-35jh-r3h4-6jhm` / `CVE-2021-23337`, CVSS 7.2 High](https://osv.dev/vulnerability/GHSA-35jh-r3h4-6jhm)). | Verifies live GitHub stars/forks/license (`github`) and Google's OSV advisory database (`osv`, surfacing 6 live `auto_diff` quirks). | `Trending AI & OSS Hype Check`, `Tech, GitHub & Live Docs Tape` |
| **COMPANY** *(Entity Proof)* | The **[GLEIF Global LEI Index](https://www.gleif.org/en/lei-data/global-lei-index/lei-statistics)** tracks **3.26 million+ active legal entities** (with India among the largest jurisdictions under RBI mandates), yet viewers rarely check whether a quoted corporate entity is actually active. | Verifies official Legal Entity Identifier registration status live via `gleif:get:/lei-records` (e.g., HDFC Bank Limited, JPMorgan Chase & Co., NVIDIA Corporation). | `Indian Banks & Nifty NSE Tape`, `US Banks & Wall Street Tape`, `Quirk-Loop Stress Test` |
| **SEARCH** *(Live Docs & Filings)* | Creators quote outdated product docs (e.g. [Model Context Protocol docs](https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro)) or [SEC EDGAR Form 10-K filings](https://www.sec.gov/search-filings) from stale screenshots. | Scrapes cited `https://` pages live via `firecrawl:post:/scrape` and verifies SEC filings & technical standards via `exa:post:/search` and `tavily:post:/search` (with automatic `402 out_of_credits -> public` failover). | `Tech, GitHub & Live Docs Tape`, `Trending AI & OSS Hype Check`, `Fireship: React in 100 Seconds` |
| **RESEARCH** *(Science & Policy)* | Science, AI, and regulatory explainers routinely cite vague "hundreds of papers" or statutory claims without linking primary indexes like [OpenAlex](https://openalex.org) or [SEBI's statutory record](https://en.wikipedia.org/wiki/Securities_and_Exchange_Board_of_India). | Checks live scholarly index counts (`openalex:get:/works` `meta.count`), statutory/institutional summaries (`wikipedia`), and real timestamped YouTube captions (`supadata`). | `Quirk-Loop Stress Test`, `3Blue1Brown: Neural Networks`, `3Blue1Brown: LLMs Explained` |

## Who it is for

- **Retail investors and journalists in India and globally** — audit bold NSE banking (`HDFCBANK:NSE`, `ICICIBANK:NSE`, `SBIN:NSE`, `TCS:NSE`, `RELIANCE:NSE`), US Wall Street (`JPM`, `BAC`, `NVDA`, `MSFT`, `TSLA`, `AAPL`), crypto, and DeFi claims in finance YouTube videos against live exchange feeds.
- **Engineers, researchers, and due-diligence teams** — verify cited GitHub repository metrics (`github`), live documentation/pricing pages (`firecrawl`), CVEs (`osv`), corporate LEIs (`gleif`), SEC Form 10-K filings (`exa`), Wikipedia statutory records (`wikipedia`), and academic paper counts (`openalex`).
- **Agent builders evaluating Produck MCP** — inspect a real Streamable HTTP implementation of preloaded `services` filtering, hybrid `produck.search()`, `learned_quirks` rendering, multi-route `Promise.all` Code Mode chaining, and prompt-injection-safe `4xx/5xx -> fix -> retry` quirk recovery.

## Why existing tools fail

| Dimension | Generic YouTube AI Fact-Checkers (QuickTube, LunaNotes, Facty) | VeritasCut (on Produck MCP) |
| --- | --- | --- |
| **Verification source** | LLM memory or generic web summary | **16 live primary APIs** (NSE, NYSE/NASDAQ, CoinGecko, DefiLlama, ECB FX, GitHub, OSV, GLEIF, Firecrawl, Exa, OpenAlex, Wikipedia, Open-Meteo) |
| **Evidence format** | Unverifiable prose paragraph | Neutral `Matches data` / `Diverges` / `Unverifiable` label + **expandable raw primary JSON receipt** + clickable citation |
| **API integration model** | Static hardcoded wrapper or single search call | **Produck MCP 2-tool router** (`search({ code })` + `execute({ code })`) with live `4xx/5xx` quirk recovery |
| **Auditability** | Black box | Live **Produck Find · Call · Learn trace** + downloadable **Export JSON** forensic dossier |

## How this meets every Quackathon slide

| Kickoff Slide | Requirement | How VeritasCut Delivers (Verified Live) | Code Anchor |
| --- | --- | --- | --- |
| **Slide 2/6** | Replace 10 brittle API wrappers with 1 self-healing router | One Streamable HTTP MCP client drives **16 live providers / 18+ routes** across all 5 Slide 6/6 categories | [`src/lib/produck-mcp.ts`](src/lib/produck-mcp.ts) |
| **Slide 3/6** | **Find. Call. Learn.** (`search`, `execute`, `4xx -> fix -> retry`) | Hybrid `produck.search()` + `services` filtering + live `learned_quirks` display + multi-route Code Mode chaining + live `400`/`502 -> fix -> retry` diffs | [`src/lib/verifier.ts`](src/lib/verifier.ts), [`src/components/TraceDrawer.tsx`](src/components/TraceDrawer.tsx) |
| **Slide 4/6** | Open innovation beyond the 3 static examples | Dynamic cross-domain video forensics combining markets, Indian NSE, US banks, GitHub, Firecrawl live scraping, CVEs, and GLEIF | [`src/lib/samples.ts`](src/lib/samples.ts) |
| **Slide 5/6** | Connect `https://agentic.tryproduck.com/mcp` with `PRODUCK_API_KEY` | Full MCP `initialize` -> `notifications/initialized` -> `tools/call` session management with `mcp-session-id` | [`src/lib/produck-mcp.ts`](src/lib/produck-mcp.ts) |
| **Slide 6/6** | **Real multi-API execution · Creative dynamic discovery · Live working demo** | 13 categorized live tapes (including 2 real Hindi NSE YouTube videos) covering all 5 Slide 6/6 rows (`SEARCH`, `RESEARCH`, `COMPANY`, `MARKETS`, `DEV`), 4 Code Mode chains, 0 console errors | [`src/components/StudioWorkspace.tsx`](src/components/StudioWorkspace.tsx) |

## Built with

| Service / tool | Purpose in VeritasCut |
| --- | --- |
| **Produck MCP Router** (`agentic.tryproduck.com/mcp`) | Runtime Streamable HTTP MCP client executing `search({ code })` and `execute({ code })` across 55 indexed APIs (+ direct REST `/api/v1/call` 25s failover). |
| **Groq API** (`openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, `openai/gpt-oss-20b`) | Fast structured JSON claim extraction, dynamic schema synthesis, and batched receipt judging with 20s timeout and automatic 429 failover. |
| **Next.js 15 + React 19 + TypeScript** | App Router SSE streaming backend (`/api/analyze`, `/api/health`), landing page (`/`), and asymmetric broadcast Studio (`/studio`). |
| **GSAP + ScrollTrigger** | One-shot hero entrance, scroll-scrubbed reading hairline, Find-Call-Learn rail pulse, and quirk-diff reveal respecting `prefers-reduced-motion`. |
| **Tailwind CSS v4** | Editorial hairline system (`Instrument Serif`, `Plus Jakarta Sans`, `JetBrains Mono`), dot-grid paper ground, custom thin scrollbars. |
| **Zod** | Strict request validation at the `/api/analyze` boundary. |
| **Vitest** | 12 unit tests covering YouTube parsing, XML captions, all 3 quirk repairs, `402 out_of_credits` public-route failover, prompt-injection `route_id` blocking, DefiLlama truncation, and secret redaction. |

## Prerequisites

- Node.js 22+
- A Produck API key from `https://agentic.tryproduck.com/dashboard/api-keys`
- A Groq API key from `https://console.groq.com/keys`

Copy `.env.example` to `.env` and fill in both keys. Do not commit `.env`.

## Quick start

```bash
npm install
cp .env.example .env
# Add PRODUCK_API_KEY and GROQ_API_KEY to .env

npm run typecheck
npm test
npm run build
npm run dev
```

- Landing page: `http://localhost:3000/`
- Studio workspace: `http://localhost:3000/studio`
- Health check: `http://localhost:3000/api/health`

## Produck MCP deep dive

Every single route in VeritasCut was empirically tested live against `https://agentic.tryproduck.com/mcp` and `/api/v1` — zero assumptions from OpenAPI specs alone.

### Judge the router in 90 seconds

1. Open `/studio` (starts clean with an empty Audit Composer — nothing pre-loaded — and **13 categorized live tapes** across 3 groups in the left sidebar):
   - **Markets & Banking (4):** `Indian Banks & Nifty NSE Tape`, `US Banks & Wall Street Tape`, `AI Chips & Crypto Hot Picks`, `Finfluencer Tape: US, NSE & DeFi`
   - **Tech, OSS & Quirk Loop (4):** `Trending AI & OSS Hype Check` (Ollama, vLLM, MCP, Firecrawl, OpenAlex), `Tech, GitHub & Live Docs Tape`, `6-API Global & Quirk Loop Tape` (Infosys NSE, GOOGL, Dogecoin, VS Code, nextjs.org, Bengaluru quirk), `Quirk-Loop Stress Test`
   - **Live YouTube (5):** `Indian IT: TCS, Wipro & Tata Tech` (live Hindi NSE — catches Tata Tech ₹740 vs ₹657.90!), `Zee Business: RIL, HDFC & Biocon` (live Hindi NSE with date-pinned EOD!), `3Blue1Brown: Neural Networks`, `3Blue1Brown: LLMs Explained`, `Fireship: React in 100 Seconds`
2. Click any sidebar sample (or paste your own YouTube URL / transcript), click **Run audit**, and open the **Produck Find · Call · Learn trace** tab to inspect live hybrid rankings, `Produck network learned_quirks`, Code Mode JS snippets, and `4xx/5xx/402 -> fix -> retry` diffs.
3. Click **Replay** to re-run from local `.cache/` in ~2 seconds (`Mode: replay`, `MCP calls: 0`, 0 credits) or click **Export JSON** to download the full forensic dossier.

### 3-minute demo walkthrough

- **0:00–0:30 (`/`):** Show the real-world SEBI finfluencer problem, switch the 3 interactive obsidian HeroStage tabs (`Live receipts` · `Quirk loop diff` · `Produck MCP`), and click **Open Studio**.
- **0:30–1:15 (`/studio` — Indian Banks & US Wall Street):** Run **Indian Banks & Nifty NSE Tape** live (`HDFCBANK:NSE ₹835.75 Diverges` vs `ICICIBANK:NSE ₹1,635.90 Matches`) and expand a raw JSON receipt.
- **1:15–2:05 (`/studio` — Quirk Loop & Tech/OSS):** Run **Quirk-Loop Stress Test** (or **Tech, GitHub & Live Docs Tape**), switch to **Produck Find · Call · Learn trace**, highlight the live `open-meteo` `400 -> string coercion -> 200 OK` diff and **OSV's 6 live `auto_diff` network `learned_quirks`**.
- **2:05–2:55 (`/studio` — Live YouTube URL + Export):** Run **Live YouTube URL**, show the side-by-side YouTube monitor + full-height receipts pane, click a timestamp pin to seek the video, and click **Export JSON**.

### Real live quirks caught and healed

| Route | Real Failure Observed Live | Automated Quirk Repair | Verified Retry Result |
| --- | --- | --- | --- |
| `supadata:get:/transcript` | `HTTP 502 {"error":"composio_tool_failed"}` on bare `{ url }`, plus occasional 15s Code Mode sandbox timeout on 18-min videos | Same-session MCP retry with `mode: "native", lang: "en"` -> Produck REST `/api/v1/call` (`25s` timeout) -> YouTube direct timedtext failover | `HTTP 200` on Attempt #1 with millisecond timestamps |
| `open-meteo:get:/v1/forecast` | `HTTP 400 {"error":"preflight_failed"}` when `latitude`/`longitude` are JS numbers | Parses `errors[].field` and coerces numeric coordinates to strings | `HTTP 200` live temperature & wind |
| `defillama:get:/protocol/{protocol}` | Proxy truncates massive 2.27 MB historical JSON mid-payload | Extracts `currentChainTvls` cleanly from payload header before truncation | Clean 615-byte receipt (`Aave $14.07B+ TVL`) |
| `nws:get:/alerts/active` | `HTTP 400` `"Query parameter \"limit\" is not recognized"` | Parses rejected parameter name and strips it from `query` | Clean retry |
| `instant` routes (`exa`, `tavily`, `firecrawl`, etc.) | `HTTP 402 {"error":"out_of_credits"}` during shared-pool credit exhaustion | Detects `402` / `out_of_credits` and automatically fails over to zero-credit `public` Produck routes (`wikipedia` / `openalex`) instead of cascading into another `instant` route | Resilient zero-credit verification |

### Live network `learned_quirks` surfaced

During `Step 1 (FIND)`, VeritasCut reads `detail.learned_quirks` from `produck.getRoute(routeId)` and renders live rules from Produck's network inside the Trace Drawer — verified live on:
- **`osv:post:/v1/query` (6 quirks):** `Include body.package.ecosystem, and include body.version. (auto_diff · 80%)`
- **`frankfurter:get:/rate/{base}/{quote}` (2 quirks):** `Send path.base as string, and send path.quote as string. (auto_diff · 80%)`

### Complete 16-provider live API matrix

All 16 providers below work live on a free Produck account with **0 custom third-party keys**:

| Slide 6/6 Category | Provider | Exact Route(s) | Auth |
| --- | --- | --- | --- |
| **SEARCH** | `exa` | `exa:post:/search` (with `contents.text`) | `instant` |
| **SEARCH** | `firecrawl` | `firecrawl:post:/scrape` (live markdown from cited URLs) | `instant` |
| **SEARCH** | `tavily` | `tavily:post:/search` | `instant` |
| **RESEARCH** | `openalex` | `openalex:get:/works` (reads `meta.count`) | `public` |
| **RESEARCH** | `wikipedia` | `wikipedia:get:/page/summary/{title}` | `public` |
| **RESEARCH** | `hackernews` | `hackernews:get:/topstories.json` + `/item/{id}.json` | `public` |
| **COMPANY** | `gleif` | `gleif:get:/lei-records` | `public` |
| **MARKETS** | `finnhub` | `finnhub:get:/quote` + `finnhub:get:/stock/profile2` *(chained)* | `instant` |
| **MARKETS** | `twelve-data` | `twelve-data:get:/quote` + `twelve-data:get:/eod` *(chained OHLC + date-pinned EOD)* | `instant` |
| **MARKETS** | `coingecko` | `coingecko:get:/simple/price` *(USD + INR)* | `public` |
| **MARKETS** | `defillama` | `defillama:get:/protocol/{protocol}` | `public` |
| **DEV** | `github` | `github:get:/repos/{owner}/{repo}` | `public` |
| **DEV** | `osv` | `osv:post:/v1/query` | `public` |
| **MEDIA** | `supadata` | `supadata:get:/transcript` | `instant` |
| **MACRO / FX** | `frankfurter` | `frankfurter:get:/rate/{base}/{quote}` | `public` |
| **WEATHER / GEO** | `open-meteo` + `open-meteo-geocoding` | `open-meteo:get:/v1/forecast` + `/v1/search` | `public` |

### Honesty: limitations and caveats

- **No free LLM route inside Produck MCP:** All 437 OpenAI routes and 208 OpenRouter chat routes return `401 unauthenticated_access` unless you connect your own key in Produck Connections. VeritasCut therefore uses Groq (`GROQ_API_KEY`) strictly for claim extraction and receipt judging while routing all 16 external verification providers through Produck MCP.
- **Spot vs. historical stock/crypto prices:** Without user-connected keys, `finnhub:/stock/candle`, `twelve-data:/time_series`, and `coingecko:/coins/{id}/history` return `401 connect_required`. However, **`twelve-data:get:/eod` (`instant`) works live** for date-pinned historical closing prices on NSE & US equities (chained with `twelve-data:get:/quote` for full OHLC, previous close, and 52-week range), while `coingecko` verifies live spot crypto prices.
- **Domain-compatible gating on semantic search:** Live testing showed raw semantic search sometimes ranks `coingecko` ahead of equity providers for `"stock price"` queries, or utility routes like `vercel:get:/v1/registrar/tlds/supported` and `companyenrich:get:/v2/industries` on general software claims. Inside `search({ code })`, `findCode` restricts each claim domain to its compatible provider group (e.g., `[finnhub, twelve-data]` for US stocks, `[exa, tavily, wikipedia, openalex, hackernews]` for web facts, `[gleif, wikipedia]` for entities) while preserving live Produck hybrid ranking within each compatible group.
- **Direct YouTube caption failover transparency:** If Supadata's shared pool returns transient 5xx or empty captions after both MCP and REST retries, VeritasCut can recover public `srv3` timedtext directly from YouTube — explicitly labeled `FAILOVER · direct` (`mcpTool: "fallback"`) in the trace drawer and **excluded** from Produck MCP quirk recovery counts.

## Produck MCP in This Application (Line-by-Line Call & Workflow Map)

Every external data check in VeritasCut passes through [`ProduckMcpClient`](src/lib/produck-mcp.ts#L83-L333). Removing Produck removes all 16 external verification providers.

### How every Produck MCP call is dispatched

| Lifecycle Step | Mechanism | Source Lines |
| --- | --- | --- |
| **JSON-RPC Streamable HTTP transport** | `POST https://agentic.tryproduck.com/mcp` with `Authorization: Bearer <PRODUCK_API_KEY>`, `Accept: application/json, text/event-stream`, persistent `mcp-session-id`, and `AbortSignal.any([callerSignal, timeoutSignal])` (`14.5s` sandbox guard) | [`produck-mcp.ts#L88-L130`](src/lib/produck-mcp.ts#L88-L130) |
| **Deduplicated MCP session handshake** | Single in-flight `initPromise` prevents concurrent `Promise.all` claim workers from racing `initialize` (`protocolVersion: "2025-03-26"`) → `notifications/initialized` | [`produck-mcp.ts#L132-L169`](src/lib/produck-mcp.ts#L132-L169) |
| **Multi-frame SSE / JSON response parser** | Parses Streamable HTTP `data:` blocks and matches the exact JSON-RPC `id` before extracting `structuredContent` or text JSON | [`produck-mcp.ts#L42-L70`](src/lib/produck-mcp.ts#L42-L70) |
| **Surgical session invalidation** | Only clears `this.sessionId` on explicit session rejection (`HTTP 400/404` or session error), never tearing down a live session during a single slow claim timeout | [`produck-mcp.ts#L244-L250`](src/lib/produck-mcp.ts#L244-L250) |
| **Two MCP Code Mode tools** | `search<T>(code)` (`tools/call` → `"search"`) for read-only discovery + schema/quirk lookup, and `execute<T>(code)` (`tools/call` → `"execute"`) for authenticated proxied API calls and multi-route chaining | [`produck-mcp.ts#L261-L268`](src/lib/produck-mcp.ts#L261-L268) |
| **25s Produck REST failover** | `callRouteRest()` calls `POST https://agentic.tryproduck.com/api/v1/call` (`25s` timeout) when long YouTube captions exceed Code Mode's 15s isolate cap, still authenticated and logged on Produck | [`produck-mcp.ts#L274-L332`](src/lib/produck-mcp.ts#L274-L332) |
| **Secret redaction boundary** | `sanitizeSecretText()` strips `Bearer ...`, `?api_key=`/`&token=`/`&secret=` query params, and active env keys before any error string leaves the server | [`produck-mcp.ts#L21-L32`](src/lib/produck-mcp.ts#L21-L32) |

### Line-by-line MCP call, chain & quirk map

| Workflow / Guard | Produck MCP Tool / Route | What It Does at Runtime | Source |
| --- | --- | --- | --- |
| **YouTube transcript ingest + 502 quirk loop** | `search` + `execute` (`supadata:get:/transcript`) → REST `/api/v1/call` → allowlisted direct XML | Discovers Supadata, catches `HTTP 502 composio_tool_failed`, repairs via `query.mode = "native", lang = "en"` on same MCP session, and retries to `200 OK` | [`verifier.ts#L347-L565`](src/lib/verifier.ts#L347-L565) |
| **Hybrid provider discovery + `learned_quirks`** | `search({ code })` → `services` + `produck.search()` + `produck.getRoute()` | Filters 55 indexed services by `instant`/`public` auth, ranks compatible providers per claim domain, pulls 700-char `requiredParams`, and extracts up to 3 live `learned_quirks` rules | [`verifier.ts#L1055-L1200`](src/lib/verifier.ts#L1055-L1200) |
| **Chain #1: US Equity Quote + Profile** | `execute({ code })` (`finnhub:get:/quote` + `finnhub:get:/stock/profile2`) | Runs both Finnhub routes in parallel inside 1 Code Mode isolate for spot price, OHLC, exchange, industry, and market cap | [`verifier.ts#L1264-L1296`](src/lib/verifier.ts#L1264-L1296) |
| **Chain #2: NSE/US OHLC + Date-Pinned EOD** | `execute({ code })` (`twelve-data:get:/quote` + `twelve-data:get:/eod`) | Chains live OHLC + 52-week range with date-pinned `YYYY-MM-DD` closing price whenever a claim cites a specific trading day | [`verifier.ts#L1265-L1316`](src/lib/verifier.ts#L1265-L1316) |
| **Chain #3: Geocoding → Live Weather** | `execute({ code })` (`open-meteo-geocoding:get:/v1/search` → `open-meteo:get:/v1/forecast`) | Resolves any arbitrary city name to coordinates and pipes directly into forecast inside 1 sandbox call | [`verifier.ts#L1266-L1330`](src/lib/verifier.ts#L1266-L1330) |
| **Chain #4: Hacker News Top Stories** | `execute({ code })` (`hackernews:get:/topstories.json` → 5× `/item/{id}.json`) | Fetches top story IDs and resolves top 5 titles/URLs/scores in parallel inside 1 Code Mode call | [`verifier.ts#L1267-L1345`](src/lib/verifier.ts#L1267-L1345) |
| **Deterministic Quirk Repairs** | `repairPayloadFromQuirk()` | Repairs Supadata `502` (`mode:"native"`), Open-Meteo `400 preflight_failed` (numeric → string coercion), and NWS `400` unrecognized `limit` param | [`verifier.ts#L179-L265`](src/lib/verifier.ts#L179-L265) |
| **402 Credit Exhaustion Public Failover** | `buildCreditFailoverPayload()` | On `402 out_of_credits`, never retries another `instant` route; pivots cleanly to zero-credit `public` Produck routes (`wikipedia:get:/page/summary/{title}` or `openalex:get:/works`) | [`verifier.ts#L72-L95`](src/lib/verifier.ts#L72-L95) |
| **Anti-Pivot Prompt-Injection Lock** | `sanitizeRepairedPayload()` | Enforces strict `route_id === activeRouteId`, allowlists `{ route_id, query, path_params, body }`, and strips `headers`/`__proto__`/`constructor`/`prototype` before any LLM-repaired retry | [`verifier.ts#L97-L125`](src/lib/verifier.ts#L97-L125) |
| **Truncated Payload Header Extractor** | `parseDefiLlamaProtocolReceipt()` | Parses `currentChainTvls` cleanly out of DefiLlama's 2.27 MB truncated JSON payload | [`verifier.ts#L127-L176`](src/lib/verifier.ts#L127-L176) |
| **SSE Orchestrator & Rate Limiter** | `POST /api/analyze` | Zod validation, 20 live runs / 10 min per-IP sliding window, max 3 concurrent live runs, `maxDuration = 60`, `AbortController`, and 4s `: keepalive` heartbeats | [`route.ts#L67-L290`](src/app/api/analyze/route.ts#L67-L290) |
| **Atomic Replay Cache** | `getCached()` / `setCached()` + Studio `sessionStorage` | Caches transcript, extracted claims, primary receipts, and batched judgments (refusing empty/zero-price 200s) so `Replay` executes in `0.0s` across local & Vercel serverless | [`cache.ts#L56-L88`](src/lib/cache.ts#L56-L88) |

### Measured Reuse Lift (Cold Live Run vs. 0.0s Replay)

Measured directly on production `https://veritascut.vercel.app/studio` (`Tech, GitHub & Live Docs Tape`, Jan 1, 2027):

| Metric | Cold Live Run (Produck MCP) | Instant `Replay` (Verified Cache) | Lift / Delta |
| --- | --- | --- | --- |
| **End-to-End Runtime** | `18.1 s` | **`0.0 s`** | **`-100%` latency** |
| **Produck MCP Calls** | `11` (`search` + `execute` + retry) | **`0`** | **`-11` calls (`0` credits)** |
| **Groq LLM Tokens** | Extraction + batched judging | **`0`** | **`-100%` LLM tokens** |
| **Verdict Accuracy** | `4 match · 1 diverge · 0 unverifiable` | `4 match · 1 diverge · 0 unverifiable` | **Exact lossless replay** |
| **Live Network `learned_quirks` Reused** | `7` live `auto_diff` quirks surfaced on `osv:post:/v1/query` | Preserved in trace & `Export JSON` | **Zero guesswork on OSV schema** |

### Complete Live End-to-End Verification Ledger (Jan 1, 2027)

Every link and workflow below was verified live in Chrome and via HTTP/Vitest against production (`f67605c`):

| Surface / Live Test | Result | Exact Observed Proof |
| --- | --- | --- |
| **Landing Page** (`https://veritascut.vercel.app/`) | **PASS** | `HTTP 200`, `0` console errors, plain typographic `VeritasCut` wordmark (no logo icon), `Pitch deck` link present, all 3 obsidian `HeroStage` tabs verified live |
| **9-Slide Pitch Deck** (`https://veritascut.vercel.app/pitch`) | **PASS** | `HTTP 200`, `0` console errors, all 9 slides (`01 / 09` → `09 / 09`) verified including Slide `03 / 09` (*That's why we built VERITASCUT*) and inverted black Slide `09 / 09` |
| **Live Studio — `Tech, GitHub & Live Docs Tape`** | **PASS** | `5 claims verified across 4 providers in 18.1s` (`4 match · 1 diverge · 0 unverifiable`), `MCP calls: 11`, **`Quirks healed: 1`**, **`7` live `auto_diff` `learned_quirks` on `osv:post:/v1/query`**, `0` console errors |
| **Live Studio — Instant `Replay`** | **PASS** | `Replay complete — 5 claims restored across 4 providers in 0.0s (0 MCP credits, 0 Groq tokens)`, `MCP calls: 0`, `Mode: replay`, `0` console errors |
| **Live Studio — Hindi YouTube (`x4ONEUC5mLo`)** | **PASS** | `HTTP 200` in `17.8s`, live **Supadata `502 composio_tool_failed` → `LEARN · quirk fix (mode:"native")` → `RETRY 200 OK`**, `quirkRecoveries: 1`, live NSE check via `twelve-data:get:/quote` |
| **Live Studio — `6-API Global & Quirk Loop Tape`** | **PASS** | `6 claims verified across 6 providers in 16.2s–20.1s` (`5 match · 1 diverge · 0 unverifiable`) hitting `twelve-data`, `finnhub`, `coingecko`, `github`, `firecrawl`, and `open-meteo` |
| **Boundary Test — Non-YouTube Instagram URL** | **PASS** | Cleanly rejected in `0.4s` with `"Could not parse a valid 11-character YouTube video ID from that URL."` (directs user to Transcript mode) |
| **API Health** (`https://veritascut.vercel.app/api/health`) | **PASS** | `HTTP 200`, `ok: true`, `produckConfigured: true`, `groqConfigured: true`, zero secrets exposed |
| **Produck Usage Dashboard** (`/dashboard/usage/history`) | **PASS** | **`208` real logged `App tools` runs** (`54` Jan 1 + `70` Dec 31 + `84` Dec 30), **`456` credits remaining**, `0` platform errors |
| **Public GitHub Repo** (`toufiqfarhan0/quack-h`) | **PASS** | `Public`, About description + `veritascut.vercel.app` + 8 topics, YouTube + X links live, `4 / 4` embedded screenshots loaded (`1440×900`) |
| **YouTube Walkthrough** (`https://youtu.be/5zDlfrFnAsg`) | **PASS** | **Public** (`playabilityStatus: OK`), `2:48` (`168s`, under 3:00 limit), titled `veritascut | live walk through` |
| **X Launch Thread** (`x.com/velnoxvwwd/status/2138937860996940219`) | **PASS** | **Public** 12-post thread with `02:26` embedded video and `@tryproduck`, `@namannarula`, `@YuvBindal` tagged |
| **Local Typecheck & Unit Suite** | **PASS** | `tsc --noEmit` (`0` errors), `vitest run` (`12 / 12` passing in `55ms`) |

## How it works

### End-to-end system architecture

```mermaid
flowchart TB
    subgraph Client["Client Layer (Next.js 15 App Router)"]
        LP["Landing Page / (Editorial Proof & Live API Ledger)"]
        ST["Studio /studio (Audit Composer, 13 Categorized Tapes)"]
        VT["VideoTimeline (YouTube IFrame + Animated Scrubber)"]
        RL["ReceiptList (Matches / Diverges / Raw JSON / Export)"]
        TD["TraceDrawer (Find, Call, Learn + learned_quirks Diffs)"]
    end

    subgraph Server["Orchestration & Guardrails (Node.js Runtime)"]
        API["POST /api/analyze (Zod + IP Rate Limit + 4s SSE Heartbeat)"]
        CACHE["Atomic Local Replay Cache (.cache/veritascut-cache.json)"]
        GROQ["Groq JSON Engine (gpt-oss-120b / qwen3.8-27b / gpt-oss-20b)"]
        SEC["Security Guards (route_id Pin + Secret/URL Redaction)"]
    end

    subgraph Produck["Produck Hosted MCP Router (agentic.tryproduck.com/mcp)"]
        FIND["Tool 1: search({ code }) - Hybrid Discovery + services + getRoute()"]
        EXEC["Tool 2: execute({ code }) - Auth Proxy + 4 Code Mode Chains"]
        REST["REST Failover (/api/v1/call, 25s Timeout)"]
        QUIRK["Quirk Loop: 400 / 502 / 402 -> Safe Repair -> Same-Session Retry"]
    end

    subgraph APIs["16 Live Primary APIs (All 5 Slide 6/6 Categories · 0 Extra Keys)"]
        MKT["MARKETS: Finnhub (chained) · Twelve Data NSE (quote+eod) · CoinGecko · DefiLlama · Frankfurter"]
        DEV["DEV: GitHub REST · OSV (6 auto_diff quirks)"]
        CMP["COMPANY: GLEIF LEI Registry"]
        SRC["SEARCH: Exa · Tavily · Firecrawl Live Scrape"]
        RES["RESEARCH & MEDIA: OpenAlex · Wikipedia · Hacker News (chained) · Open-Meteo (chained) · Supadata"]
    end

    ST -->|"POST JSON (YouTube URL or Transcript)"| API
    API -->|"0-Credit Replay Hit"| CACHE
    API -->|"1. Transcript & Claim Extraction"| GROQ
    GROQ -->|"3-6 Concrete Claims"| FIND
    FIND -->|"Ranked Route + Schema + learned_quirks"| EXEC
    EXEC --> MKT & DEV & CMP & SRC & RES
    EXEC -->|"4xx / 5xx / 402"| SEC
    SEC --> QUIRK
    QUIRK -->|"Repaired Payload"| EXEC
    QUIRK -->|"15s Sandbox Timeout"| REST
    MKT & DEV & CMP & SRC & RES -->|"Primary JSON Receipts"| GROQ
    GROQ -->|"Neutral Evidence Verdicts"| CACHE
    API -->|"Live SSE Stream"| VT & RL & TD
    LP -->|"1-Click Preset Launch"| ST
```

### Find, Call, Learn runtime sequence

```mermaid
sequenceDiagram
    actor User as Judge / User
    participant Studio as Studio UI (/studio)
    participant API as POST /api/analyze (SSE)
    participant Groq as Groq JSON LLM
    participant MCP as Produck Hosted MCP
    participant Ext as 16 Primary APIs

    User->>Studio: Paste YouTube URL or pick categorized tape
    Studio->>API: POST /api/analyze (mode: live or replay)
    opt YouTube URL Input
        API->>MCP: search() + execute() supadata:get:/transcript
        MCP->>Ext: Fetch timestamped captions (502 -> mode=native repair)
        Ext-->>API: Timestamped segments (REST 25s / direct fallback if 5xx)
    end
    API->>Groq: Extract 3-6 verifiable claims (EN / HI / Hinglish)
    Groq-->>API: Chronological claims (hypotheticals excluded)
    API-->>Studio: SSE event: claims (pins appear on scrubber)

    loop Per Claim (Concurrency = 2)
        API->>MCP: Step 1 FIND - search({ code }) + getRoute()
        MCP-->>API: Ranked route, schema, and live learned_quirks
        API-->>Studio: SSE event: trace (FIND)

        API->>MCP: Step 2 CALL - execute({ code }) (single or chained)
        MCP->>Ext: Proxied request (instant or public auth)
        alt HTTP 200 OK
            Ext-->>API: Primary JSON receipt
        else HTTP 400 / 502 / 402 Quirk
            Ext-->>API: Error payload (e.g. preflight_failed / out_of_credits)
            API->>API: Step 3 LEARN - Sanitized repair / zero-credit public failover
            API-->>Studio: SSE event: trace (QUIRK DIFF)
            API->>MCP: Same-session retry execute({ code })
            MCP->>Ext: Repaired request
            Ext-->>API: HTTP 200 Primary JSON receipt
        end
        API-->>Studio: SSE event: trace (CALL / RETRY)
    end

    API->>Groq: Audit all claims strictly against primary JSON (cached on Replay)
    Groq-->>API: Matches data / Diverges / Unverifiable + raw receipts
    API-->>Studio: SSE events: receipt + summary + done
    User->>Studio: Scrub pins, inspect JSON, Replay (0.0s / 0 credits), Export JSON
```

### Streaming SSE lifecycle

`POST /api/analyze` streams `AuditStreamEvent` JSON frames (`stage`, `transcript`, `claims`, `trace`, `receipt`, `summary`, `done`) alongside a **4-second `: keepalive` SSE heartbeat** so long live YouTube audits never drop mid-stream. Client disconnect propagates via `AbortController` to stop remaining upstream calls cleanly.

### Security, rate limits, and credit discipline

- **Prompt-injection protection:** `sanitizeRepairedPayload()` enforces exact `route_id === activeRouteId`, allowlists only `{ route_id, query, path_params, body }`, strips `headers`/`__proto__`, and deserializes via `JSON.parse()` inside Code Mode.
- **Secret & URL hygiene:** `sanitizeSecretText()` strips Bearer tokens and active env keys before any error reaches the browser SSE stream; `sanitizeExternalUrl()` allows only `http:` / `https:` citation links.
- **Abuse & quota protection:** Sliding-window per-IP rate limit (20 live runs / 10 min) + max 3 concurrent live runs on `POST /api/analyze`; atomic disk cache in `.cache/veritascut-cache.json` (`Replay` burns 0 Produck credits and 0 Groq tokens).

## Studio UI

- **Landing page (`/`):** Pure typographic wordmark (no logo), italic cobalt `Instrument Serif` contrast, subtle architectural dot-grid ground, interactive 3-tab obsidian HeroStage, proof metrics strip, SEBI real-world context, 16-provider live API ledger, and obsidian Quirk-Loop band.
- **Broadcast Split Desk (`/studio`):** Clean centered **Audit Composer** on cold visit (nothing pre-loaded), quiet top utility bar (`New audit`, `Edit source`, `Replay`, `Export JSON`), collapsible left sidebar (**13 categorized live tapes** across 3 categories, Live vs. Replay toggle, Demonstrate Quirk Loop toggle, live telemetry), animated Forensic Timeline Scrubber with scanning beam & sonar halos, and a locked desktop viewport with independent full-height inner scroll.
- **9-Slide BlockFrame Pitch Deck (`/pitch`):** Interactive full-viewport neo-brutalist presentation (`←` / `→` / `Space` / touch swipe) covering the real SEBI finfluencer problem, Find-Call-Learn runtime architecture, live 16-API coverage, real Hindi YouTube proof, and live quirk-loop diff.

## HTTP API

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/health` | `GET` | Verifies `PRODUCK_API_KEY`, `GROQ_API_KEY`, active Groq models, and local cache entry count (never exposes secrets). |
| `/api/analyze` | `POST` | Validates `{ inputMode, youtubeUrl?, transcriptText?, mode, demonstrateQuirkLoop }` with Zod and streams SSE audit + trace events with 4s keep-alive heartbeats. |

## Configuration

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PRODUCK_API_KEY` | Yes | — | Bearer token for `https://agentic.tryproduck.com/mcp` and `/api/v1/call`. |
| `GROQ_API_KEY` | Yes | — | Bearer token for Groq chat completions. |
| `PRODUCK_MODE` | No | `live` | Default mode (`live` or `replay`). Toggleable per run in Studio sidebar. |

## Example run (Verbatim Produck MCP Trace & Raw Receipt)

Every block below was captured verbatim from live production `https://veritascut.vercel.app/api/analyze` on Jan 1, 2027 (no mock data):

**1. Live Supadata `502 -> LEARN quirk fix -> 200 OK` recovery on Hindi YouTube (`x4ONEUC5mLo`):**

```json
{
  "phase": "quirk_fix",
  "mcpTool": "execute",
  "title": "Quirk Loop: Repaired Supadata transcript payload",
  "routeId": "supadata:get:/transcript",
  "status": 502,
  "quirkDetail": {
    "originalError": "{\"error\":\"composio_tool_failed\"}",
    "beforePayload": {
      "route_id": "supadata:get:/transcript",
      "query": { "url": "https://www.youtube.com/watch?v=x4ONEUC5mLo" }
    },
    "afterPayload": {
      "route_id": "supadata:get:/transcript",
      "query": { "url": "https://www.youtube.com/watch?v=x4ONEUC5mLo", "mode": "native", "lang": "en" }
    },
    "fixSummary": "Supadata returned 502 without explicit mode. Added query.mode=\"native\" and removed incompatible flags."
  }
}
```

**2. Live OSV network `learned_quirks` surfaced during `Step 1 FIND` (`Tech, GitHub & Live Docs Tape`):**

```text
FIND · search() -> osv:post:/v1/query (public, 7 learned quirks)
  - Include body.package.ecosystem, and include body.version. (auto_diff · 80%)
  - Include body.package.name. (auto_diff · 80%)
  - Include body.package.name, and omit body.version. (auto_diff · 80%)
```

**3. Live `curl` test against production (runs the same SSE pipeline from any terminal):**

```bash
curl -sS https://veritascut.vercel.app/api/health
curl -N -X POST https://veritascut.vercel.app/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"inputMode":"transcript","transcriptText":"[00:15] Infosys (INFY:NSE) is trading above 1,200 rupees per share on the NSE.\n[00:35] Alphabet (GOOGL) is trading above 150 US dollars per share on NASDAQ.","mode":"live","demonstrateQuirkLoop":true}'
```

## Deployment (Vercel Production)

**Deployed live on Vercel (`toufiqfarhans-projects/veritascut`)** — zero login wall, zero deployment protection on production routes:

| Surface | Live URL | Runtime |
| --- | --- | --- |
| **Landing page** | https://veritascut.vercel.app/ | Static prerendered (`Next.js 15.5.31`) |
| **Live Studio** | https://veritascut.vercel.app/studio | Static shell + streaming SSE (`POST /api/analyze`) |
| **9-Slide Pitch Deck** | https://veritascut.vercel.app/pitch | Static prerendered BlockFrame deck |
| **Health Endpoint** | https://veritascut.vercel.app/api/health | Node.js serverless function (`HTTP 200`) |
| **Audit SSE Pipeline** | `POST https://veritascut.vercel.app/api/analyze` | Node.js serverless (`maxDuration = 60`, 4s `: keepalive` heartbeat) |

- **Environment variables on Vercel (`Production` & `Preview`, encrypted):** `PRODUCK_API_KEY`, `GROQ_API_KEY`.
- **Serverless Replay persistence:** Because Vercel Serverless lambdas have ephemeral local disk, completed live audit dossiers are mirrored to browser `sessionStorage` in [`StudioWorkspace.tsx`](src/components/StudioWorkspace.tsx) alongside local `.cache/veritascut-cache.json` for CLI/local runs — ensuring **`0.0s` / `0`-credit Replay** works identically on Vercel and localhost.

## Repository layout

```text
docs/
  DEMO.md                      # Under-3-minute spoken demo script & recording sheet
  SPEC.md                      # Technical specification, boundaries, chains & security guardrails
  SUBMISSION.md                # Copy-paste Quackathon submission packet
  screenshots/                 # Live production screenshots from veritascut.vercel.app
src/
  app/
    page.tsx                   # Editorial landing page (/)
    pitch/page.tsx             # Interactive 9-slide BlockFrame pitch deck (/pitch)
    studio/page.tsx            # VeritasCut Studio (/studio)
    icon.svg                   # Minimal typographic favicon
    api/analyze/route.ts       # Streaming SSE Find-Call-Learn endpoint + rate limiter + 4s heartbeat
    api/health/route.ts        # Readiness & cache health endpoint
    layout.tsx / globals.css   # Fonts (Instrument Serif, Plus Jakarta Sans, JetBrains Mono) & tokens
  components/
    HeroStage.tsx              # Interactive 3-tab obsidian stage on /
    LandingMotion.tsx          # GSAP hero entrance, scroll progress hairline, rail pulse, quirk reveal
    StudioWorkspace.tsx        # Sidebar + SSE controller + asymmetric broadcast split desk + Export JSON
    VideoTimeline.tsx          # Embedded YouTube IFrame + horizontal/monitor scrubber & jump index
    ReceiptList.tsx            # Semantic-rail claim receipts + expandable raw JSON
    TraceDrawer.tsx            # Slide 3/6 Find -> Call -> Learn trace + learned_quirks + quirk diffs
  lib/
    produck-mcp.ts             # Streamable HTTP MCP client (search & execute) + 25s REST failover
    groq.ts                    # Multi-model Groq JSON client with 20s timeout & 429 failover
    verifier.ts                # 16-provider Find-Call-Learn engine, 3-layer Supadata recovery, quirk repair
    youtube.ts                 # YouTube ID parser, timestamp utils, token-safe compaction
    cache.ts                   # Atomic local disk replay cache (.cache/veritascut-cache.json)
    samples.ts                 # 13 categorized live multi-service tapes (3 categories)
    types.ts                   # Shared strict TypeScript contracts
    __tests__/verifier.test.ts # 12 Vitest unit tests
```
