import Link from "next/link";
import { HeroStage } from "@/components/HeroStage";
import { LandingMotion } from "@/components/LandingMotion";

const VERIFIED_APIS = [
  {
    category: "MEDIA",
    domain: "YouTube transcripts",
    provider: "Supadata",
    route: "supadata:get:/transcript",
    auth: "instant",
    note: "Timestamped captions with 502 -> mode=native quirk repair + fallback",
  },
  {
    category: "MARKETS",
    domain: "Indian NSE blue chips",
    provider: "Twelve Data",
    route: "twelve-data:get:/quote + /eod",
    auth: "instant",
    note: "Chained full OHLC + previous close + date-pinned historical NSE EOD",
  },
  {
    category: "MARKETS",
    domain: "US Wall Street equities",
    provider: "Finnhub",
    route: "finnhub:get:/quote + /stock/profile2",
    auth: "instant",
    note: "Chained quote + company profile in 1 Code Mode execute() call",
  },
  {
    category: "MARKETS",
    domain: "Crypto spot prices",
    provider: "CoinGecko",
    route: "coingecko:get:/simple/price",
    auth: "public",
    note: "Live spot prices quoted simultaneously in USD and INR",
  },
  {
    category: "MARKETS",
    domain: "DeFi protocol TVL",
    provider: "DefiLlama",
    route: "defillama:get:/protocol/{protocol}",
    auth: "public",
    note: "Active per-chain TVL extraction from truncated multi-MB payloads",
  },
  {
    category: "SEARCH",
    domain: "Live webpage scraping",
    provider: "Firecrawl",
    route: "firecrawl:post:/scrape",
    auth: "instant",
    note: "Scrapes live primary markdown directly from cited https:// URLs",
  },
  {
    category: "SEARCH",
    domain: "SEC filings & web",
    provider: "Exa / Tavily",
    route: "exa:post:/search",
    auth: "instant",
    note: "Primary SEC Form 10-K filings and verifiable text snippets",
  },
  {
    category: "DEV",
    domain: "Open-source repositories",
    provider: "GitHub REST",
    route: "github:get:/repos/{owner}/{repo}",
    auth: "public",
    note: "Live repository stars, forks, license, and maintenance timestamps",
  },
  {
    category: "DEV",
    domain: "Package security CVEs",
    provider: "OSV",
    route: "osv:post:/v1/query",
    auth: "public",
    note: "Open-source vulnerability database (6 live auto_diff quirks)",
  },
  {
    category: "COMPANY",
    domain: "Corporate legal entities",
    provider: "GLEIF",
    route: "gleif:get:/lei-records",
    auth: "public",
    note: "Official Legal Entity Identifier records (HDFC Bank, JPMorgan, NVIDIA)",
  },
  {
    category: "RESEARCH",
    domain: "Academic, encyclopedia & tech",
    provider: "OpenAlex / Wikipedia / Hacker News",
    route: "openalex:get:/works · wikipedia:get:/page/summary/{title} · hackernews",
    auth: "public",
    note: "Scholarly works count, statutory facts, plus chained topstories -> items",
  },
  {
    category: "MACRO / GEO",
    domain: "FX & global weather",
    provider: "Frankfurter / Open-Meteo",
    route: "frankfurter:get:/rate/{base}/{quote} · open-meteo geocoding -> forecast",
    auth: "public",
    note: "ECB FX rates (2 live auto_diff quirks) plus chained geocoding -> weather",
  },
] as const;

const METRICS_STRIP = [
  { value: "16", label: "Live Produck providers" },
  { value: "2", label: "MCP tools (search + execute)" },
  { value: "5 / 5", label: "Slide 6/6 API rows covered" },
  { value: "13", label: "Categorized live tapes" },
  { value: "0", label: "Custom provider keys needed" },
] as const;

const REAL_WORLD_PROBLEMS = [
  {
    category: "MARKETS · FINFLUENCER RECEIPTS",
    tone: "text-[var(--diverge)]",
    title: "Unregistered finfluencers & live NSE / NYSE / DeFi claims",
    problem:
      "SEBI is cracking down on unregistered financial influencers in India — including a ₹546 crore order against Avadhut Sathe's trading academy — yet generic YouTube summarizers only ask an LLM instead of checking live exchange data.",
    proof:
      "VeritasCut checks NSE stocks (Twelve Data), Wall Street tickers + company profiles (Finnhub), crypto (CoinGecko), DeFi TVL (DefiLlama), and ECB FX (Frankfurter) in English, Hindi, or Hinglish.",
    sources: [
      {
        label: "SEBI Order (sebi.gov.in)",
        url: "https://www.sebi.gov.in/enforcement/orders/oct-2026/order-in-the-matter-of-avadhut-sathe-trading-academy-private-limited_105413.html",
      },
      {
        label: "Economic Times",
        url: "https://economictimes.indiatimes.com/markets/stocks/news/sebi-orders-avadhut-sathe-academy-to-refund-rs-546-crore/articleshow/135162877.cms",
      },
    ],
    href: "/studio?preset=indian-banks-nse&autostart=1",
    cta: "Run Indian NSE audit",
  },
  {
    category: "DEV · OSS HYPE & SUPPLY-CHAIN CVES",
    tone: "text-[var(--cobalt)]",
    title: "Viral AI repo exaggerations & vulnerable npm packages",
    problem:
      "Tech videos routinely inflate open-source star counts or recommend outdated packages carrying real vulnerabilities like lodash@4.17.20 (CVE-2021-23337, CVSS 7.2 High command injection in OSV).",
    proof:
      "Queries live GitHub repository telemetry (stars, forks, license) and Google's OSV advisory database (surfacing 6 live Produck auto_diff quirks) to stamp exact version & star receipts.",
    sources: [
      {
        label: "OSV GHSA-35jh-r3h4-6jhm",
        url: "https://osv.dev/vulnerability/GHSA-35jh-r3h4-6jhm",
      },
      {
        label: "GitHub: ollama/ollama",
        url: "https://github.com/ollama/ollama",
      },
    ],
    href: "/studio?preset=trending-ai-oss-mcp&autostart=1",
    cta: "Run AI & OSS hype check",
  },
  {
    category: "COMPANY · ENTITY & INSTITUTIONAL PROOF",
    tone: "text-[var(--match)]",
    title: "Unverified corporate names & institutional credentials",
    problem:
      "The Global LEI System (GLEIF) tracks over 3.26 million active legal entities worldwide — with India among the largest jurisdictions under RBI mandates — yet retail viewers rarely verify whether a quoted corporate entity is actually active.",
    proof:
      "Looks up live official Legal Entity Identifier status directly via gleif:get:/lei-records (e.g. HDFC Bank Limited, JPMorgan Chase & Co., NVIDIA Corporation).",
    sources: [
      {
        label: "GLEIF LEI Statistics (gleif.org)",
        url: "https://www.gleif.org/en/lei-data/global-lei-index/lei-statistics",
      },
    ],
    href: "/studio?preset=us-wall-street&autostart=1",
    cta: "Run Wall Street + GLEIF audit",
  },
  {
    category: "SEARCH · LIVE DOCS & SEC FILINGS",
    tone: "text-[var(--cobalt)]",
    title: "Outdated screenshots, pricing claims & Form 10-K quotes",
    problem:
      "Creators frequently quote stale screenshots of product docs, API specs, or SEC Form 10-K filings that no longer match what the live source page or filing actually states.",
    proof:
      "Scrapes cited https:// URLs live in markdown via Firecrawl and cross-checks SEC filings and technical standards via Exa & Tavily — with automatic 402 zero-credit failover to public Produck routes.",
    sources: [
      {
        label: "MCP Docs (modelcontextprotocol.io)",
        url: "https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro",
      },
      {
        label: "SEC EDGAR (sec.gov)",
        url: "https://www.sec.gov/search-filings",
      },
    ],
    href: "/studio?preset=tech-oss-firecrawl&autostart=1",
    cta: "Run GitHub & Firecrawl audit",
  },
  {
    category: "RESEARCH · SCIENCE & REGULATORY FACTS",
    tone: "text-[var(--quirk)]",
    title: "Misquoted academic momentum & statutory claims",
    problem:
      "Deep-tech, AI, and policy explainers often cite vague 'hundreds of papers' or misstate regulatory mandates without linking a single verifiable scholarly index or statutory record.",
    proof:
      "Verifies live indexed scholarly work counts on OpenAlex (meta.count) and institutional/statutory records on Wikipedia, plus live timestamped YouTube captions via Supadata MCP.",
    sources: [
      {
        label: "OpenAlex Index (openalex.org)",
        url: "https://openalex.org",
      },
      {
        label: "SEBI Statutory Record (Wikipedia)",
        url: "https://en.wikipedia.org/wiki/Securities_and_Exchange_Board_of_India",
      },
    ],
    href: "/studio?preset=live-youtube-fireship-react&autostart=1",
    cta: "Audit live YouTube video",
  },
] as const;

export default function LandingPage() {
  return (
    <LandingMotion>
      <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
        {/* Minimal navigation — pure typographic wordmark, zero logo */}
        <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--paper)]/92 backdrop-blur-sm">
          <div className="mx-auto flex h-16 max-w-[1220px] items-center justify-between px-6 sm:px-10">
            <Link
              href="/"
              className="text-lg font-semibold tracking-[-0.03em] text-[var(--ink)]"
            >
              VeritasCut
            </Link>

            <nav
              aria-label="Primary"
              className="hidden items-center gap-8 text-sm text-[var(--muted)] md:flex"
            >
              <a href="#why-it-matters" className="editorial-link hover:text-[var(--ink)]">
                Why it matters
              </a>
              <a href="#how-it-works" className="editorial-link hover:text-[var(--ink)]">
                Find, Call, Learn
              </a>
              <a href="#catalog" className="editorial-link hover:text-[var(--ink)]">
                Live APIs
              </a>
              <a href="#quirk-loop" className="editorial-link hover:text-[var(--ink)]">
                Quirk loop
              </a>
              <Link href="/pitch" className="editorial-link font-medium text-[var(--cobalt)]">
                Pitch deck
              </Link>
            </nav>

            <Link
              href="/studio"
              className="btn-press inline-flex h-10 items-center bg-[var(--ink)] px-5 text-sm font-medium text-white hover:bg-[#1e293b]"
            >
              Open Studio
            </Link>
          </div>
          {/* Scroll-scrubbed hairline progress indicator */}
          <div
            data-scroll-progress
            className="h-[2px] w-full origin-left scale-x-0 bg-[var(--cobalt)]"
          />
        </header>

        <main id="main-content">
          {/* SCREEN 1: Hero — architectural paper texture, bold serif contrast, interactive obsidian stage */}
          <section className="bg-editorial-grid border-b border-[var(--line)]">
            <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1220px] flex-col justify-between px-6 pt-14 pb-12 sm:px-10 lg:pt-20">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-7">
                  <h1
                    data-hero-enter
                    className="font-display text-[3.25rem] leading-[0.98] tracking-[-0.025em] text-[var(--ink)] sm:text-[4.5rem] lg:text-[5.2rem]"
                  >
                    Check every claim in a video against{" "}
                    <span className="italic text-[var(--cobalt)]">live primary APIs.</span>
                  </h1>
                </div>

                <div className="space-y-6 lg:col-span-5 lg:pb-2">
                  <p
                    data-hero-enter
                    className="max-w-[44ch] text-base leading-relaxed text-[var(--muted)]"
                  >
                    Regulators like SEBI are cracking down on unregistered finfluencers — including
                    a ₹546 crore impounding order in the Avadhut Sathe trading academy case — yet
                    generic YouTube fact-checkers only ask an LLM instead of checking live exchange
                    data. VeritasCut checks every spoken number against live primary APIs through
                    Produck MCP and prints raw JSON receipts beside each timestamp.
                  </p>

                  <div data-hero-enter className="flex flex-wrap items-center gap-3">
                    <Link
                      href="/studio"
                      className="btn-press inline-flex h-11 items-center bg-[var(--ink)] px-6 text-sm font-medium text-white hover:bg-[#1e293b]"
                    >
                      Open Studio
                    </Link>
                    <Link
                      href="/studio?preset=indian-banks-nse&autostart=1"
                      className="btn-press inline-flex h-11 items-center border border-[var(--line-strong)] bg-[var(--surface)] px-5 text-sm font-medium text-[var(--ink)] hover:border-[var(--ink)]"
                    >
                      Run Indian NSE audit
                    </Link>
                    <Link
                      href="/studio?preset=tech-oss-firecrawl&autostart=1"
                      className="editorial-link ml-1 text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                      Try GitHub &amp; Firecrawl
                    </Link>
                  </div>
                </div>
              </div>

              {/* Interactive obsidian software stage — 3 switchable real views */}
              <HeroStage />
            </div>
          </section>

          {/* PROOF METRICS STRIP — pure hairline typography, zero boxes */}
          <section className="border-b border-[var(--line)] bg-[var(--surface)]">
            <div className="mx-auto grid max-w-[1220px] grid-cols-2 divide-y divide-[var(--line)] px-6 sm:grid-cols-5 sm:divide-x sm:divide-y-0 sm:px-10">
              {METRICS_STRIP.map((m) => (
                <div key={m.label} className="py-7 sm:px-6 sm:first:pl-0 sm:last:pr-0">
                  <div className="font-mono-code text-2xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                    {m.value}
                  </div>
                  <div className="mt-1 text-xs text-[var(--muted)]">{m.label}</div>
                </div>
              ))}
            </div>
          </section>

          {/* SCREEN 2: Why It Matters — Concrete Real-World Problem vs Generic LLM Slop */}
          <section id="why-it-matters" className="border-b border-[var(--line)] bg-[var(--paper)] py-24">
            <div className="mx-auto max-w-[1220px] px-6 sm:px-10">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="font-mono-code text-xs text-[var(--muted)] lg:col-span-2 lg:pt-3">
                  01 / Why it matters
                </div>
                <div className="lg:col-span-10">
                  <div className="max-w-[62ch]">
                    <h2 className="font-display text-4xl leading-[1.06] tracking-[-0.02em] sm:text-5xl">
                      LLMs guess from memory. Primary APIs hold the receipt.
                    </h2>
                    <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
                      Finfluencer Receipts is our sharpest beachhead — but VeritasCut is built to
                      solve real-world verification across all five Produck Slide 6/6 categories.
                      Every verdict uses neutral, legally safe labels (
                      <span className="font-medium text-[var(--ink)]">Matches data</span> /{" "}
                      <span className="font-medium text-[var(--ink)]">Diverges</span> /{" "}
                      <span className="font-medium text-[var(--ink)]">Unverifiable</span>) backed
                      by live primary JSON and an exportable proof dossier.
                    </p>
                  </div>

                  {/* Flat editorial hairline ledger covering every single Slide 6/6 category */}
                  <div className="mt-12 divide-y divide-[var(--line)] border-y border-[var(--line)]">
                    {REAL_WORLD_PROBLEMS.map((item) => (
                      <div
                        key={item.category}
                        className="grid grid-cols-1 gap-4 py-7 lg:grid-cols-12 lg:items-start lg:gap-8"
                      >
                        <div className="lg:col-span-4">
                          <div className={`font-mono-code text-[11px] font-semibold ${item.tone}`}>
                            {item.category}
                          </div>
                          <h3 className="mt-2 text-base font-semibold tracking-[-0.01em] text-[var(--ink)]">
                            {item.title}
                          </h3>
                        </div>

                        <div className="space-y-2 text-sm leading-relaxed text-[var(--muted)] lg:col-span-6">
                          <p>{item.problem}</p>
                          <p className="text-[var(--ink)]/85">{item.proof}</p>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
                            <span className="font-mono-code text-[11px] text-[var(--muted)]">
                              Verify source:
                            </span>
                            {item.sources.map((src) => (
                              <a
                                key={src.url}
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="editorial-link font-mono-code text-[11px] text-[var(--ink)] hover:text-[var(--cobalt)]"
                              >
                                {src.label} ↗
                              </a>
                            ))}
                          </div>
                        </div>

                        <div className="lg:col-span-2 lg:text-right">
                          <Link
                            href={item.href}
                            className="editorial-link inline-block font-mono-code text-xs font-medium text-[var(--cobalt)]"
                          >
                            {item.cta} -&gt;
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SCREEN 3: Find. Call. Learn. — asymmetric index rail + hairline 3-column grid */}
          <section id="how-it-works" className="bg-[var(--surface)] py-24">
            <div className="mx-auto max-w-[1220px] px-6 sm:px-10">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="font-mono-code text-xs text-[var(--muted)] lg:col-span-2 lg:pt-3">
                  02 / Architecture
                </div>
                <div className="lg:col-span-10">
                  <div className="max-w-[54ch]">
                    <h2 className="font-display text-4xl leading-[1.06] tracking-[-0.02em] sm:text-5xl">
                      Two MCP tools instead of sixteen brittle API wrappers.
                    </h2>
                    <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
                      Every extracted claim runs through Produck&apos;s live Streamable HTTP router
                      in three observable stages — including preloaded{" "}
                      <code className="font-mono-code text-xs text-[var(--ink)]">services</code>{" "}
                      filtering, live{" "}
                      <code className="font-mono-code text-xs text-[var(--ink)]">
                        learned_quirks
                      </code>{" "}
                      inspection, and Code Mode multi-route chaining.
                    </p>
                  </div>

                  {/* Clean Architectural Pipeline Blueprint (zero box-spam, hairline schematic) */}
                  <div
                    aria-label="VeritasCut system architecture blueprint"
                    className="mt-12 border border-[var(--line-strong)] bg-[var(--paper)] p-5 sm:p-7"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3 font-mono-code text-[11px] text-[var(--muted)]">
                      <span className="font-semibold text-[var(--ink)]">
                        END-TO-END RUNTIME ARCHITECTURE
                      </span>
                      <span>Streamable HTTP MCP · 2 Tools · 4 Code Mode Chains · 0.0s Replay</span>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
                      <div className="border-l-2 border-[var(--ink)] pl-3.5 lg:col-span-3">
                        <div className="font-mono-code text-[10px] font-semibold text-[var(--muted)]">
                          01 · INPUT &amp; EXTRACTION
                        </div>
                        <div className="mt-1 text-sm font-semibold text-[var(--ink)]">
                          YouTube URL / Transcript
                        </div>
                        <p className="mt-1 font-mono-code text-[11px] leading-relaxed text-[var(--muted)]">
                          Supadata MCP + Groq JSON (EN/HI/Hinglish) -&gt; 3–6 verifiable claims
                        </p>
                      </div>

                      <div className="hidden text-center font-mono-code text-xs text-[var(--cobalt)] lg:col-span-1 lg:block">
                        --&gt;
                      </div>

                      <div className="border-l-2 border-[var(--cobalt)] pl-3.5 lg:col-span-4">
                        <div className="font-mono-code text-[10px] font-semibold text-[var(--cobalt)]">
                          02 · PRODUCK HOSTED MCP ROUTER
                        </div>
                        <div className="mt-1 text-sm font-semibold text-[var(--ink)]">
                          search(&#123; code &#125;) -&gt; execute(&#123; code &#125;)
                        </div>
                        <p className="mt-1 font-mono-code text-[11px] leading-relaxed text-[var(--muted)]">
                          Hybrid discovery + live learned_quirks + 4 Code Mode chains + 400/502/402
                          self-healing retry loop
                        </p>
                      </div>

                      <div className="hidden text-center font-mono-code text-xs text-[var(--match)] lg:col-span-1 lg:block">
                        --&gt;
                      </div>

                      <div className="border-l-2 border-[var(--match)] pl-3.5 lg:col-span-3">
                        <div className="font-mono-code text-[10px] font-semibold text-[var(--match)]">
                          03 · 16 PRIMARY APIS &amp; PROOF
                        </div>
                        <div className="mt-1 text-sm font-semibold text-[var(--ink)]">
                          Receipts + Trace + Replay
                        </div>
                        <p className="mt-1 font-mono-code text-[11px] leading-relaxed text-[var(--muted)]">
                          All 5 Slide 6/6 rows -&gt; SSE timeline pins, raw JSON receipts, 0-credit
                          Replay &amp; Export JSON
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Animated hairline signal rail */}
                  <div className="relative mt-14 h-px w-full overflow-hidden bg-[var(--line)]">
                    <div
                      data-rail-pulse
                      className="absolute top-0 left-0 h-px w-1/4 bg-[var(--cobalt)]"
                    />
                  </div>

                  <div className="grid grid-cols-1 divide-y divide-[var(--line)] md:grid-cols-3 md:divide-x md:divide-y-0">
                    <div className="py-9 md:pr-9">
                      <p className="font-mono-code text-xs text-[var(--cobalt)]">
                        Step 1 / search(&#123; code &#125;)
                      </p>
                      <h3 className="mt-3 text-lg font-semibold tracking-[-0.02em]">
                        Find routes &amp; learned quirks
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
                        Hybrid search ranks providers across 55 indexed services, gates to
                        domain-compatible public and instant routes, and surfaces Produck&apos;s
                        live network <code className="font-mono-code text-xs">learned_quirks</code>{" "}
                        directly in the Trace Drawer.
                      </p>
                    </div>

                    <div className="py-9 md:px-9">
                      <p className="font-mono-code text-xs text-[var(--cobalt)]">
                        Step 2 / execute(&#123; code &#125;)
                      </p>
                      <h3 className="mt-3 text-lg font-semibold tracking-[-0.02em]">
                        Chain live primary calls
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
                        Proxies calls through Produck with instant auth, chains related routes
                        inside one sandbox (like Finnhub quote + company profile), and synthesizes
                        schemas dynamically for newly discovered endpoints.
                      </p>
                    </div>

                    <div className="py-9 md:pl-9">
                      <p className="font-mono-code text-xs text-[var(--quirk)]">
                        Step 3 / Quirk loop
                      </p>
                      <h3 className="mt-3 text-lg font-semibold tracking-[-0.02em]">
                        Repair 4xx and 5xx live
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
                        When a real API deviates from its OpenAPI spec, VeritasCut diffs the
                        failing payload, repairs it inside the same MCP session (with strict
                        route-pivot guards), retries to 200 OK, and streams the diff.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SCREEN 4: Verified Live API Ledger — covers ALL 5 rows of Slide 6/6 */}
          <section id="catalog" className="border-t border-[var(--line)] bg-[var(--paper)] py-24">
            <div className="mx-auto max-w-[1220px] px-6 sm:px-10">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="font-mono-code text-xs text-[var(--muted)] lg:col-span-2 lg:pt-3">
                  03 / Verified APIs
                </div>
                <div className="lg:col-span-10">
                  <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div className="max-w-[52ch]">
                      <h2 className="font-display text-4xl leading-[1.06] tracking-[-0.02em] sm:text-5xl">
                        All five Slide 6/6 categories, verified live.
                      </h2>
                      <p className="mt-3 text-base text-[var(--muted)]">
                        Every route below was empirically tested live against Produck MCP on a free
                        account with zero custom third-party keys.
                      </p>
                    </div>
                    <Link
                      href="/studio?preset=live-youtube-supadata"
                      className="editorial-link self-start text-sm font-medium text-[var(--cobalt)] md:self-end"
                    >
                      Audit a live YouTube video
                    </Link>
                  </div>

                  <div className="mt-12 overflow-x-auto border-t border-[var(--line-strong)]">
                    <table className="w-full min-w-[740px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[var(--line)] text-xs text-[var(--muted)]">
                          <th className="py-3.5 pr-5 font-medium">Category</th>
                          <th className="py-3.5 pr-5 font-medium">Domain</th>
                          <th className="py-3.5 pr-5 font-medium">Provider</th>
                          <th className="py-3.5 pr-5 font-medium">Verified Produck route</th>
                          <th className="py-3.5 pr-5 font-medium">Auth</th>
                          <th className="py-3.5 font-medium">Primary data returned</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--line)]">
                        {VERIFIED_APIS.map((row) => (
                          <tr
                            key={row.route}
                            className="transition-colors duration-150 hover:bg-[var(--surface)]"
                          >
                            <td className="py-3.5 pr-5 font-mono-code text-[11px] text-[var(--cobalt)]">
                              {row.category}
                            </td>
                            <td className="py-3.5 pr-5 font-medium text-[var(--ink)]">
                              {row.domain}
                            </td>
                            <td className="py-3.5 pr-5 text-[var(--muted)]">{row.provider}</td>
                            <td className="py-3.5 pr-5 font-mono-code text-xs text-[var(--ink)]">
                              {row.route}
                            </td>
                            <td className="py-3.5 pr-5 font-mono-code text-xs text-[var(--match)]">
                              {row.auth}
                            </td>
                            <td className="py-3.5 text-[var(--muted)]">{row.note}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SCREEN 5: Contrast Obsidian Band — Real Live Quirk Repairs + Closing CTA */}
          <section
            id="quirk-loop"
            className="border-t border-[var(--obsidian-line)] bg-[var(--obsidian)] py-24 text-slate-100"
          >
            <div className="mx-auto max-w-[1220px] px-6 sm:px-10">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="font-mono-code text-xs text-amber-400">04 / Self-healing loop</p>
                  <h2 className="mt-4 font-display text-4xl leading-[1.06] tracking-[-0.02em] text-white sm:text-5xl">
                    Specs lie. The router heals on retry.
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-slate-400">
                    Live testing uncovered real endpoints that reject valid OpenAPI requests — and
                    surfaced live auto-diffed quirks already learned across Produck&apos;s network
                    on OSV and Frankfurter.
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Link
                      href="/studio?preset=quirk-loop-showcase&autostart=1"
                      className="btn-press inline-flex h-11 items-center bg-white px-6 text-sm font-medium text-[var(--obsidian)] hover:bg-slate-200"
                    >
                      Watch quirk loop live
                    </Link>
                    <Link
                      href="/studio"
                      className="editorial-link text-sm font-medium text-slate-300 hover:text-white"
                    >
                      Enter Studio
                    </Link>
                  </div>
                </div>

                <div className="divide-y divide-[var(--obsidian-line)] border-y border-[var(--obsidian-line)] lg:col-span-7">
                  <div data-quirk-step className="py-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono-code text-xs">
                      <span className="text-amber-400">supadata:get:/transcript</span>
                      <span className="text-slate-400">502 composio_tool_failed -&gt; 200 OK</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      Bare spec query{" "}
                      <code className="font-mono-code text-rose-300">&#123; url &#125;</code> fails
                      upstream. VeritasCut injects{" "}
                      <code className="font-mono-code text-emerald-300">
                        mode: &quot;native&quot;, lang: &quot;en&quot;
                      </code>
                      , retries inside the same MCP session first, falls back to Produck REST (25s
                      timeout) on sandbox timeout, and recovers YouTube timedtext on upstream 5xx.
                    </p>
                  </div>

                  <div data-quirk-step className="py-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono-code text-xs">
                      <span className="text-amber-400">open-meteo:get:/v1/forecast</span>
                      <span className="text-slate-400">400 preflight_failed -&gt; 200 OK</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      Numeric coordinates{" "}
                      <code className="font-mono-code text-rose-300">latitude: 19.076</code> trigger
                      preflight rejection. VeritasCut parses field errors, coerces to{" "}
                      <code className="font-mono-code text-emerald-300">
                        latitude: &quot;19.076&quot;
                      </code>
                      , and succeeds on retry.
                    </p>
                  </div>

                  <div data-quirk-step className="py-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono-code text-xs">
                      <span className="text-amber-400">
                        osv:post:/v1/query · frankfurter:get:/rate/&#123;base&#125;/&#123;quote&#125;
                      </span>
                      <span className="text-slate-400">8 live network learned_quirks</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      During every <code className="font-mono-code text-slate-200">search()</code>{" "}
                      phase, VeritasCut inspects{" "}
                      <code className="font-mono-code text-emerald-300">
                        detail.learned_quirks
                      </code>{" "}
                      and renders live <code className="font-mono-code text-amber-300">auto_diff</code>{" "}
                      rules directly inside the Studio Trace Drawer.
                    </p>
                  </div>
                </div>
              </div>

              <footer className="mt-20 flex flex-col justify-between gap-4 border-t border-[var(--obsidian-line)] pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
                <span className="font-medium text-slate-200">VeritasCut</span>
                <span>Built for Quackathon on Produck MCP and Groq</span>
                <Link href="/studio" className="editorial-link text-slate-200 hover:text-white">
                  Open Studio
                </Link>
              </footer>
            </div>
          </section>
        </main>
      </div>
    </LandingMotion>
  );
}
