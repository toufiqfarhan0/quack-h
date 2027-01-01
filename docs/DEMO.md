# VeritasCut — Under-3-Minute Demo Script & Recording Guide

Read this script naturally while recording (target runtime: **2:40 – 2:55**, strictly under the 3-minute Quackathon limit). Every step below was verified live on `http://localhost:3030` and on the live Vercel deployment.

**Tabs to open before hitting Record:**
- **Tab 1:** `/` (Landing page — interactive obsidian `HeroStage` visible)
- **Tab 2:** `/pitch` (8-slide BlockFrame visual pitch deck — optional 15s flash)
- **Tab 3:** `/studio` (Clean empty Audit Composer — both `Live Produck MCP` and `Demonstrate Quirk Loop` ON by default)
- **Tab 4:** `https://agentic.tryproduck.com/dashboard/usage/history` (Shows your real logged Produck `App tools` runs)

---

## Spoken Script (Natural Human Delivery)

### `0:00 – 0:30` · Hook & Real-World Problem
**[Tab 1: `/` — hover the SEBI ₹546 Cr hero copy and click through the 3 obsidian HeroStage tabs]**

Hey everyone, I'm Farhan, and this is VeritasCut — my submission for Quackathon on Produck MCP.

Every day, millions of people watch finance, crypto, and tech videos on YouTube that drop confident numbers — NSE stock prices, Wall Street quotes, DeFi TVL, GitHub star counts, and npm vulnerabilities. In India right now, SEBI literally ordered 546 crore rupees impounded in the Avadhut Sathe finfluencer case.

The problem is that existing YouTube fact-checkers just hand the transcript to an LLM and ask it to guess from memory. They never call a live exchange, a legal entity registry, or a CVE database.

### `0:30 – 1:15` · Real Live Hindi YouTube Video (Not a Fake Script!)
**[Tab 3: `/studio` — click `Indian IT: TCS, Wipro & Tata Tech` in the `Live YouTube` sidebar and hit `Run audit`]**

So with VeritasCut, you paste any public YouTube URL — English, Hindi, or Hinglish — or a timestamped transcript. Here I'm running a real, unscripted Hindi Indian IT stock video uploaded right before the deadline.

Under the hood, VeritasCut only talks to **two Produck MCP tools** — `search({ code })` and `execute({ code })` — instead of sixteen brittle API wrappers. It pulls the live Hindi captions through Supadata, extracts concrete claims, and hits Twelve Data's chained OHLC quote + date-pinned EOD route in one Code Mode call.

Look at the receipts: TCS matches at ₹2,518.90, Wipro matches at ₹185.26 — and VeritasCut catches Tata Technologies claimed at ₹740 when live NSE closed at ₹657.90. Click any pin on the scrubber and the video jumps straight to that second, with the raw exchange JSON right underneath.

### `1:15 – 2:10` · Multi-Service + Live Quirk Loop (`400 -> fix -> retry`)
**[Click `New audit` → select `6-API Global & Quirk Loop Tape` in sidebar → click `Run audit` → switch to `Produck Find · Call · Learn trace` tab]**

Now let's push Produck's router across six domains in one audit — Indian NSE (Infosys), US NASDAQ (Alphabet), Dogecoin, Visual Studio Code on GitHub, scraping live `nextjs.org` via Firecrawl, and Bengaluru weather.

Watch the **Produck Find · Call · Learn trace** tab. You can see every `search({ code })` hybrid ranking, live `learned_quirks` from Produck's network, and right here on Open-Meteo — the raw OpenAPI spec sends numeric coordinates and hits a real **HTTP 400 `preflight_failed`**. VeritasCut diffs the error, coerces latitude and longitude to strings inside the same MCP session, retries to **HTTP 200 OK**, and plots the `[healed]` pin right on the timeline.

### `2:10 – 2:50` · Instant 0.0s Replay, Export JSON & Close
**[Click `Replay` in top header (completes in 0.0s, 0 MCP calls) → click `Export JSON` → flash Tab 4 Produck Usage History & Tab 2 `/pitch` Slide 8]**

And if I click **Replay**, the full audit restores in **0.0 seconds** using **0 Produck credits and 0 Groq tokens** from our local cache — or click **Export JSON** to download the full proof dossier with every raw receipt and MCP trace.

All 16 providers cover every single row on Slide 6 of the kickoff deck — Markets, Search, Research, Company, and Dev — with zero custom third-party keys. You can try the live app and our 8-slide BlockFrame pitch deck right at the URL linked below. Thanks for watching!

---

## Scene-by-Scene Checklist

| Time | Screen | Action | Must Be Visible on Screen |
|---|---|---|---|
| `0:00 – 0:30` | `/` | Click `Live receipts` → `Quirk loop diff` → `Produck MCP` | SEBI ₹546 Cr framing + 16 live APIs |
| `0:30 – 1:15` | `/studio` | Run `Indian IT: TCS, Wipro & Tata Tech` live; click pin `02:06`; expand raw JSON | `2 match / 1 diverge / 0 unverifiable` + Tata Tech `₹657.90` receipt |
| `1:15 – 2:10` | `/studio` | Run `6-API Global & Quirk Loop Tape`; open `Produck Find · Call · Learn trace` | Live `400 -> fix -> 200` diff (`- before / + after`) + `Quirks healed: 1` |
| `2:10 – 2:50` | `/studio` + Dashboard | Click `Replay` (`0.0s`) + `Export JSON` + quick flash of `/dashboard/usage/history` | `Mode: replay`, `MCP calls: 0`, and real logged `App tools` runs |
