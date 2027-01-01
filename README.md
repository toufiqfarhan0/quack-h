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
- [How it works](#how-it-works)
  - [End-to-end system architecture](#end-to-end-system-architecture)
  - [Find, Call, Learn runtime sequence](#find-call-learn-runtime-sequence)
  - [Streaming SSE lifecycle](#streaming-sse-lifecycle)
  - [Security, rate limits, and credit discipline](#security-rate-limits-and-credit-discipline)
- [Studio UI](#studio-ui)
- [HTTP API](#http-api)
- [Configuration](#configuration)
- [Repository layout](#repository-layout)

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
