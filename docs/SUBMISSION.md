# VeritasCut — Quackathon Submission Packet

Ready for `https://agentic.tryproduck.com/hackathon/quack/submit` (deadline: **Jan 1, 2027, 8:00 PM IST**).

---

## Copy-Paste Form Fields (`agentic.tryproduck.com/hackathon/quack/submit`)

| Form Field | Value to Paste |
| --- | --- |
| **Team name*** (`teamName`) | `VeritasCut` *(or your registered Quackathon team name)* |
| **Team leader name*** (`leaderName`) | `Farhan` *(replace with your full name if required)* |
| **Team leader email*** (`leaderEmail`) | `<your-registered-email>` |
| **Team leader GitHub** (`leaderGithub`) | `https://github.com/toufiqfarhan0` |
| **Discord handle** (`discordHandle`) | `<your-discord-handle>` |
| **Teammates** (`teammates`) | *(Solo entry — leave blank)* |
| **Project name*** (`projectName`) | `VeritasCut` |
| **GitHub repo URL*** (`githubRepoUrl`) | `https://github.com/toufiqfarhan0/quack-h` |
| **Live demo URL** (`liveDemoUrl`) | `https://veritascut.vercel.app` |
| **Demo video URL** (`demoVideoUrl`) | `https://youtu.be/5zDlfrFnAsg` |
| **X launch thread** | `https://x.com/velnoxvwwd/status/2138937860996940219` |

---

## Short Write-Up (`writeUp*` — Copy & Paste Ready)

VeritasCut is a receipt-first claim forensics studio for YouTube videos and transcripts, powered at runtime by Produck's hosted Streamable HTTP MCP router (`https://agentic.tryproduck.com/mcp`).

### The Real-World Problem
A 10-minute finance, crypto, or tech video routinely quotes half a dozen confident numbers — Indian NSE bank prices, Wall Street share quotes, DeFi protocol TVL, GitHub star counts, live documentation claims, and npm CVEs. In India, SEBI is actively cracking down on unregistered finfluencers (including its ₹546 crore order against Avadhut Sathe Trading Academy), yet existing YouTube fact-checkers (QuickTube, LunaNotes, Facty) only summarize transcripts with an LLM instead of querying primary APIs.

### What VeritasCut Does
Paste any public YouTube URL (English, Hindi, or Hinglish) or timestamped transcript, or launch one of 13 categorized live tapes in `/studio`. VeritasCut pulls timestamped captions, extracts concrete quantitative/institutional/repository/webpage claims (filtering out pure opinions and analogies), checks each claim against live primary data, and plots clickable verdict pins (`Matches data` / `Diverges` / `Unverifiable`) onto an interactive video scrubber — with the raw primary JSON receipt and full Produck MCP trace attached to every claim.

### How We Used Produck Hosted MCP (Find -> Call -> Learn)
Produck is not a build-time IDE sidecar — it is the live execution engine inside VeritasCut. Instead of maintaining 16 vendor SDKs and third-party API keys, one MCP client (`src/lib/produck-mcp.ts`) connects to `https://agentic.tryproduck.com/mcp` using only `search({ code })` and `execute({ code })`:

1. **Find (`search({ code })`)**: Runs hybrid route discovery over Produck's 55 indexed services, filters preloaded `services` by auth tier (`instant` / `public`), fetches full OpenAPI schemas via `produck.getRoute()`, and surfaces live Produck network `learned_quirks` (including OSV's 6 live `auto_diff` quirks and Frankfurter's 2 quirks) directly in the UI trace drawer.
2. **Call (`execute({ code })` + 4 Code Mode Chains)**: Drives **16 live primary APIs across all 5 Slide 6/6 categories** with zero custom third-party keys:
   - **MARKETS**: `finnhub` (chained `/quote` + `/stock/profile2`), `twelve-data` (chained NSE/US `/quote` OHLC + date-pinned `/eod`), `coingecko` (USD + INR), `defillama`, `frankfurter`
   - **DEV**: `github` (`/repos/{owner}/{repo}`), `osv` (`/v1/query`)
   - **COMPANY**: `gleif` (`/lei-records`)
   - **SEARCH**: `exa`, `tavily`, `firecrawl` (live webpage markdown scraping)
   - **RESEARCH & MEDIA**: `openalex`, `wikipedia`, `hackernews` (chained `/topstories` -> 5 `/item` calls), `open-meteo` + `open-meteo-geocoding` (chained), `supadata` (YouTube transcripts)
3. **Learn (Live Quirk Loop — `4xx/5xx/402 -> fix -> retry`)**: Automatically catches and repairs real live API failures on the same MCP session and renders the exact before/after JSON diff in the Trace Drawer:
   - `supadata:get:/transcript` `502 composio_tool_failed` -> injects `mode: "native"` (plus 25s Produck REST `/api/v1/call` failover and allowlisted direct YouTube `srv3` fallback labeled transparently).
   - `open-meteo:get:/v1/forecast` `400 preflight_failed` on numeric coordinates -> parses `errors[].field`, coerces latitude/longitude to strings, retries to `200 OK`.
   - `defillama:get:/protocol/{protocol}` 2.27 MB truncated JSON -> extracts `currentChainTvls` cleanly from the payload header.
   - `402 out_of_credits` on `instant` pool -> fails over cleanly to zero-credit `public` Produck routes (`wikipedia` / `openalex`) rather than cascading into another `instant` route.

### Reliability, Security & Verification
- **Real Hindi YouTube proof**: Tested live on unscripted Hindi Indian stock broadcasts (e.g., `x4ONEUC5mLo`, catching Tata Technologies claimed at ₹740 against live NSE close ₹657.90 while confirming TCS and Wipro).
- **0.0s / 0-credit Replay & Export JSON**: Atomic local cache lets judges replay full verified audits instantly without burning credits and export the full forensic dossier as JSON.
- **Guardrails**: `sanitizeRepairedPayload()` prevents prompt-injection `route_id` pivots during 4xx repair, `sanitizeSecretText()` strips Bearer tokens/query keys/env secrets from SSE errors, Zod + IP rate limiter + 4s SSE keep-alive protect `/api/analyze`, and 12/12 Vitest tests + TypeScript strict build pass cleanly.

### Links
- **Live Web App**: https://veritascut.vercel.app
- **Live Studio**: https://veritascut.vercel.app/studio
- **9-Slide Pitch Deck**: https://veritascut.vercel.app/pitch
- **Public GitHub Repo**: https://github.com/toufiqfarhan0/quack-h
