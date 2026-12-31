import type { SamplePreset } from "./types";

export const SAMPLE_PRESETS: readonly SamplePreset[] = [
  {
    id: "indian-banks-nse",
    category: "Markets & Banking",
    label: "Indian Banks & Nifty NSE Tape",
    badge: "NSE + GLEIF + FX",
    description:
      "Indian finfluencer breakdown checking HDFC Bank, ICICI Bank, SBI, and TCS live on NSE alongside GLEIF legal status and USD/INR forex.",
    inputMode: "transcript",
    demonstrateQuirkLoop: false,
    transcriptText: `[00:06] Namaste traders, let's audit today's top Indian banking and IT claims on the NSE before placing orders.
[00:18] First up, HDFC Bank (HDFCBANK:NSE) is trading above 1,700 rupees per share on the NSE right now.
[00:44] Next, ICICI Bank (ICICIBANK:NSE) has crossed 1,500 rupees per share on the NSE.
[01:08] On PSU banks, State Bank of India (SBIN:NSE) is trading above 1,000 rupees per share on the NSE.
[01:34] Over in Indian IT, Tata Consultancy Services (TCS:NSE) is sitting above 4,000 rupees per share.
[01:58] Institutionally, HDFC Bank Limited holds an active legal entity registration in the global GLEIF LEI registry.
[02:22] Finally, on macro currency impact, the US dollar to Indian rupee exchange rate has crossed 90 rupees per dollar.`,
  },
  {
    id: "us-wall-street",
    category: "Markets & Banking",
    label: "US Banks & Wall Street Tape",
    badge: "NYSE + SEC + FX",
    description:
      "Wall Street market brief auditing JPMorgan Chase (JPM), Bank of America (BAC), NVIDIA (NVDA), Microsoft (MSFT), Tesla (TSLA), and EUR/USD FX.",
    inputMode: "transcript",
    demonstrateQuirkLoop: false,
    transcriptText: `[00:05] Good evening from New York. Let's fact-check the biggest Wall Street bank and tech numbers making rounds today.
[00:21] Starting with US banks, JPMorgan Chase (JPM) is trading above 300 US dollars per share right now.
[00:46] Meanwhile, Bank of America (BAC) has already crossed 60 US dollars per share.
[01:10] In mega-cap AI chips, NVIDIA (NVDA) is trading below 150 US dollars per share today.
[01:35] Microsoft (MSFT) is currently trading above 450 US dollars per share on the NASDAQ.
[01:59] Over in EVs, Tesla (TSLA) is sitting below 300 US dollars per share right now.
[02:24] Finally on corporate filings, JPMorgan Chase & Co. holds an active legal entity record in the global GLEIF LEI registry.`,
  },
  {
    id: "ai-chips-crypto-hot",
    category: "Markets & Banking",
    label: "AI Chips & Crypto Hot Picks",
    badge: "AMD + MU + SOL",
    description:
      "Hot-pick audit of AI hardware leaders (AMD, Micron, NVIDIA) plus Solana, Bitcoin, and Lido DeFi TVL across Twelve Data, CoinGecko, and DefiLlama.",
    inputMode: "transcript",
    demonstrateQuirkLoop: false,
    transcriptText: `[00:07] Let's fact-check this week's hottest AI semiconductor and crypto calls live before chasing momentum.
[00:22] First in AI accelerators, AMD (AMD) is trading above 100 US dollars per share right now.
[00:46] In HBM memory, Micron Technology (MU) is currently trading above 80 US dollars per share.
[01:12] Over in mega-cap AI GPUs, NVIDIA (NVDA) is trading above 120 US dollars per share today.
[01:36] Switching to crypto majors, Solana is currently trading above 150 US dollars per coin.
[02:01] Meanwhile in liquid staking DeFi, Lido protocol holds more than 15 billion dollars in total value locked.`,
  },
  {
    id: "finfluencer-markets",
    category: "Markets & Banking",
    label: "Finfluencer Tape: US, NSE & DeFi",
    badge: "6 live APIs",
    description:
      "Multi-asset briefing mixing Indian NSE (Reliance), US equities (Apple), Bitcoin in INR, Aave TVL, USD/INR forex, and a lodash CVE.",
    inputMode: "transcript",
    demonstrateQuirkLoop: false,
    transcriptText: `[00:08] Welcome back to tonight's market breakdown. Let's check the numbers before you deploy capital.
[00:22] First on Indian equities: Reliance Industries on the NSE is trading above 1,200 rupees right now.
[00:41] In US tech, Apple stock (AAPL) is sitting below 250 dollars per share after this week's pullback.
[01:05] Over in crypto, Bitcoin is currently trading above 90,000 US dollars per coin.
[01:28] Meanwhile on DeFi, Aave protocol still commands more than 10 billion dollars in total value locked across chains.
[01:52] Watch your forex hedge too — the US dollar to Indian rupee exchange rate has already crossed 90 rupees per dollar.
[02:14] Quick tech-risk note for fintech devs: lodash version 4.17.20 has a known high-severity vulnerability in OSV so upgrade before shipping.`,
  },
  {
    id: "trending-ai-oss-mcp",
    category: "Tech, OSS & Quirk Loop",
    label: "Trending AI & OSS Hype Check",
    badge: "Ollama + vLLM + MCP",
    description:
      "Verifies viral open-source AI claims live: Ollama, vLLM, and MCP GitHub stars, live Model Context Protocol docs via Firecrawl, and RAG papers on OpenAlex.",
    inputMode: "transcript",
    demonstrateQuirkLoop: false,
    transcriptText: `[00:06] Everyone on X is quoting huge numbers for local AI and agentic coding repos — let's check the primary data.
[00:20] First, Ollama (ollama/ollama) has crossed 100,000 stars on GitHub as the standard local LLM runner.
[00:45] Second, the vLLM inference engine (vllm-project/vllm) now has more than 40,000 stars on GitHub.
[01:10] Third, the official Model Context Protocol servers repository (modelcontextprotocol/servers) has fewer than 5,000 stars on GitHub.
[01:35] Fourth, the live homepage at https://modelcontextprotocol.io describes MCP as an open standard connecting AI applications to external systems.
[02:02] Finally in academic literature, OpenAlex already indexes more than 500 research works on retrieval augmented generation.`,
  },
  {
    id: "tech-oss-firecrawl",
    category: "Tech, OSS & Quirk Loop",
    label: "Tech, GitHub & Live Docs Tape",
    badge: "GitHub + Scrape",
    description:
      "Audits live GitHub repository stars (Next.js & React), scrapes live documentation via Firecrawl, verifies SEBI on Wikipedia, and checks OSV CVEs.",
    inputMode: "transcript",
    demonstrateQuirkLoop: false,
    transcriptText: `[00:08] Let's verify five tech, open-source, and regulatory claims directly against live primary APIs.
[00:18] First in web frameworks, Next.js (vercel/next.js) has more than 100,000 stars on GitHub.
[00:42] Second, the live Produck quickstart page at https://agentic.tryproduck.com/quickstart states you can connect over MCP or REST.
[01:08] On Indian market oversight, the Securities and Exchange Board of India (SEBI) is a statutory regulatory body established in India.
[01:36] Meanwhile, React (facebook/react) currently has fewer than 50,000 stars on GitHub.
[02:02] Finally on supply-chain security, lodash version 4.17.20 has known high-severity vulnerabilities in OSV.`,
  },
  {
    id: "global-6-api-quirk-demo",
    category: "Tech, OSS & Quirk Loop",
    label: "6-API Global & Quirk Loop Tape",
    badge: "NSE + OSS + Quirk",
    description:
      "Fresh 6-claim cross-domain tape: Infosys NSE, Alphabet (GOOGL), Dogecoin, VS Code GitHub stars, live nextjs.org Firecrawl scrape, and Bengaluru weather 400 -> 200 quirk repair.",
    inputMode: "transcript",
    demonstrateQuirkLoop: true,
    transcriptText: `[00:15] In Indian IT, Infosys (INFY:NSE) is trading above 1,200 rupees per share on the NSE right now.
[00:35] In US Big Tech, Alphabet (GOOGL) is trading above 150 US dollars per share on NASDAQ.
[00:55] In crypto, Dogecoin is currently trading below 1 US dollar per coin.
[01:15] On GitHub, Visual Studio Code (microsoft/vscode) has more than 150,000 stars.
[01:35] The live Next.js homepage at https://nextjs.org describes Next.js as the React Framework for the Web.
[01:55] Finally for India tech hub weather, Bengaluru current temperature is below 38 degrees Celsius today.`,
  },
  {
    id: "quirk-loop-showcase",
    category: "Tech, OSS & Quirk Loop",
    label: "Quirk-Loop Stress Test",
    badge: "4xx -> fix -> retry",
    description:
      "Cross-domain tape across weather (triggers real Open-Meteo 400 string-param quirk & self-heals), GLEIF corporate registry, SEC 10-K via Exa, OpenAlex papers, and Ethereum.",
    inputMode: "transcript",
    demonstrateQuirkLoop: true,
    transcriptText: `[00:12] Here is our global macro and deep-tech verification brief for today.
[00:29] Starting with India ops weather: Mumbai current temperature is below 38 degrees Celsius today.
[00:54] On corporate filings, NVIDIA Corporation is a legally registered active entity in the global GLEIF LEI registry.
[01:18] Turning to AI infrastructure, NVIDIA filed its Form 10-K with the SEC covering fiscal year 2025.
[01:43] In battery science, peer-reviewed research on solid state batteries already has hundreds of indexed works on OpenAlex.
[02:09] Finally in digital assets, Ethereum is trading above 3,000 US dollars right now.`,
  },
  {
    id: "live-youtube-indian-it-nse",
    category: "Live YouTube",
    label: "Indian IT: TCS, Wipro & Tata Tech",
    badge: "Real YT · Hindi NSE",
    description:
      "Live Hindi Indian IT market video — verifies TCS (₹2,518.90), Wipro (₹185.26), and catches Tata Technologies (claimed ₹740 vs live ₹657.90) via Twelve Data OHLC.",
    inputMode: "youtube",
    youtubeUrl: "https://www.youtube.com/watch?v=x4ONEUC5mLo",
    demonstrateQuirkLoop: true,
  },
  {
    id: "live-youtube-zee-nse",
    category: "Live YouTube",
    label: "Zee Business: RIL, HDFC & Biocon",
    badge: "Real YT · Hindi NSE",
    description:
      "Real Hindi Indian stock-market broadcast — pulls live Hindi ASR via Supadata MCP and checks NSE OHLC + date-pinned EOD closes via Twelve Data.",
    inputMode: "youtube",
    youtubeUrl: "https://www.youtube.com/watch?v=uQQw7ekYUo4",
    demonstrateQuirkLoop: false,
  },
  {
    id: "live-youtube-supadata",
    category: "Live YouTube",
    label: "3Blue1Brown: Neural Networks",
    badge: "Real YT · 18m",
    description:
      "Pulls a live YouTube transcript through Produck MCP Supadata (showing the real 502 -> mode:'native' quirk fix) and verifies its technical references.",
    inputMode: "youtube",
    youtubeUrl: "https://www.youtube.com/watch?v=aircAruvnKk",
    demonstrateQuirkLoop: true,
  },
  {
    id: "live-youtube-llm-3b1b",
    category: "Live YouTube",
    label: "3Blue1Brown: LLMs Explained",
    badge: "Real YT · 8m",
    description:
      "Live audit of Grant Sanderson's viral LLM explainer — pulls real YouTube captions via Supadata MCP and verifies AI architecture & research claims.",
    inputMode: "youtube",
    youtubeUrl: "https://www.youtube.com/watch?v=LPZh9BOjkQs",
    demonstrateQuirkLoop: false,
  },
  {
    id: "live-youtube-fireship-react",
    category: "Live YouTube",
    label: "Fireship: React in 100 Seconds",
    badge: "Real YT · 2m",
    description:
      "Fast 2-minute live YouTube audit of Fireship's React breakdown — verifies framework history, GitHub & documentation facts live via Produck MCP.",
    inputMode: "youtube",
    youtubeUrl: "https://www.youtube.com/watch?v=Tn6-PIqc4UM",
    demonstrateQuirkLoop: false,
  },
];
