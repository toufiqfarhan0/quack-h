"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

const TOTAL_SLIDES = 9;

const SLIDE_GROUNDS = [
  "bg-[#FFDC8B]",
  "bg-[#C0F7FE]",
  "bg-[#F7CB46]",
  "bg-[#FFFDF5]",
  "bg-[#99E885]",
  "bg-[#FE90E8]",
  "bg-[#F7CB46]",
  "bg-[#FFFDF5]",
  "bg-[#000000]",
] as const;

const REVEAL_STARS = [
  { char: "★", className: "top-[4%] left-[8%]", delay: "0.05s" },
  { char: "✦", className: "top-0 left-[42%]", delay: "0.12s" },
  { char: "★", className: "top-[6%] right-[10%]", delay: "0.18s" },
  { char: "✧", className: "top-[46%] left-0", delay: "0.24s" },
  { char: "★", className: "top-[48%] right-0", delay: "0.30s" },
  { char: "✦", className: "bottom-[8%] left-[12%]", delay: "0.36s" },
  { char: "✧", className: "bottom-0 left-[48%]", delay: "0.42s" },
  { char: "★", className: "bottom-[10%] right-[8%]", delay: "0.48s" },
] as const;

export default function PitchPage() {
  const [slide, setSlide] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const next = useCallback(() => {
    setSlide((s) => (s + 1) % TOTAL_SLIDES);
  }, []);

  const prev = useCallback(() => {
    setSlide((s) => (s - 1 + TOTAL_SLIDES) % TOTAL_SLIDES);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "BUTTON" || tag === "A" || tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (delta < -50) next();
    else if (delta > 50) prev();
  };

  const isDark = slide === 8;

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className={`relative flex min-h-[100dvh] w-full flex-col justify-between overflow-x-hidden transition-colors duration-200 ${SLIDE_GROUNDS[slide]} text-black`}
    >
      {/* Top quiet chrome bar — Back to VeritasCut + Open Studio */}
      <header className="relative z-20 flex items-center justify-between gap-3 px-5 pt-5 sm:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 border-[3px] border-black bg-white px-3.5 py-1.5 font-mono-code text-xs font-bold tracking-[0.06em] text-black uppercase shadow-[4px_4px_0_#000] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000]"
        >
          ← VeritasCut
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            href="/studio"
            className="inline-flex items-center gap-1.5 border-[3px] border-black bg-[#F7CB46] px-4 py-1.5 font-mono-code text-xs font-bold tracking-[0.06em] text-black uppercase shadow-[4px_4px_0_#000] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000]"
          >
            Open Studio →
          </Link>
        </div>
      </header>

      {/* Main BlockFrame Slide Canvas */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-8 pb-24 sm:px-12">
        {/* SLIDE 1: Cover Hero Frame (BlockFrame Slide 1 — Cream ground + Offwhite frame + corner brackets) */}
        {slide === 0 && (
          <section className="relative w-full max-w-[940px] border-[4px] border-black bg-[#FFFDF5] p-8 shadow-[8px_8px_0_#000] sm:p-14">
            {/* Corner brackets */}
            <span className="pointer-events-none absolute -top-2 -left-2 h-5 w-5 border-t-[4px] border-l-[4px] border-black" />
            <span className="pointer-events-none absolute -top-2 -right-2 h-5 w-5 border-t-[4px] border-r-[4px] border-black" />
            <span className="pointer-events-none absolute -bottom-2 -left-2 h-5 w-5 border-b-[4px] border-l-[4px] border-black" />
            <span className="pointer-events-none absolute -right-2 -bottom-2 h-5 w-5 border-r-[4px] border-b-[4px] border-black" />

            {/* Decorative tilted pink square & green circle */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-5 -right-5 hidden h-12 w-12 rotate-12 border-[3px] border-black bg-[#FE90E8] shadow-[4px_4px_0_#000] sm:block"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-5 -left-5 hidden h-11 w-11 rounded-full border-[3px] border-black bg-[#99E885] shadow-[4px_4px_0_#000] sm:block"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-block border-[3px] border-black bg-[#C0F7FE] px-4 py-1.5 font-mono-code text-xs font-bold tracking-[0.08em] uppercase shadow-[4px_4px_0_#000]">
                QUACKATHON 2026–27 · PRODUCK HOSTED MCP
              </span>
              <span className="font-mono-code text-xs font-bold tracking-[0.08em] text-black/75 uppercase">
                16 Live APIs · 2 MCP Tools · 0 Extra Keys
              </span>
            </div>

            <h1 className="mt-7 text-[clamp(44px,7.5vw,92px)] leading-[0.94] font-black tracking-[-0.03em] text-black uppercase">
              VERITASCUT
            </h1>

            <p className="mt-5 max-w-[34ch] text-[clamp(18px,2.2vw,26px)] leading-[1.35] font-semibold text-black">
              Paste any YouTube video or transcript. Check every spoken number against live primary
              APIs through Produck MCP.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-black pt-5 font-mono-code text-xs font-bold uppercase">
              <span>Raw JSON receipts beside every timestamp</span>
              <span className="inline-block -rotate-2 border-[3px] border-black bg-[#F7CB46] px-3.5 py-1 shadow-[4px_4px_0_#000]">
                Press → or Space to read
              </span>
            </div>
          </section>
        )}

        {/* SLIDE 2: Two-Column Problem Split (BlockFrame Slide 2 — Blue ground + 3 stacked intro cards) */}
        {slide === 1 && (
          <section className="grid w-full max-w-[1140px] grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-6">
              <span className="inline-block border-[3px] border-black bg-[#FE90E8] px-4 py-1.5 font-mono-code text-xs font-bold tracking-[0.08em] uppercase shadow-[4px_4px_0_#000]">
                THE REAL PROBLEM
              </span>
              <h2 className="mt-5 text-[clamp(32px,4.2vw,58px)] leading-[0.98] font-black tracking-[-0.025em] uppercase">
                LLMs guess from memory. Primary APIs hold the receipt.
              </h2>
              <p className="mt-5 text-[clamp(15px,1.25vw,19px)] leading-[1.55] font-medium text-black/85">
                A 10-minute finance or tech video drops half a dozen confident numbers — NSE share
                prices, Wall Street quotes, DeFi TVL, GitHub stars, and npm CVEs. Generic YouTube
                fact-checkers only ask an LLM to summarize the transcript.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <span className="border-[3px] border-black bg-[#F7CB46] px-3.5 py-1.5 font-mono-code text-xs font-bold uppercase shadow-[4px_4px_0_#000]">
                  ₹546 Cr SEBI crackdown
                </span>
                <span className="border-[3px] border-black bg-white px-3.5 py-1.5 font-mono-code text-xs font-bold uppercase shadow-[4px_4px_0_#000]">
                  3.26M+ GLEIF LEIs
                </span>
                <span className="border-[3px] border-black bg-[#99E885] px-3.5 py-1.5 font-mono-code text-xs font-bold uppercase shadow-[4px_4px_0_#000]">
                  EN · Hindi · Hinglish
                </span>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-6">
              {[
                {
                  tag: "MARKETS · INDIA & US",
                  title: "Unregistered finfluencers",
                  body: "SEBI ordered ₹546 crore impounded in the Avadhut Sathe case, yet viewers still have no 1-click way to check spoken NSE/NYSE prices against live exchange feeds.",
                  bg: "bg-[#FFFDF5]",
                },
                {
                  tag: "DEV · OSS & SECURITY",
                  title: "Repo hype & outdated packages",
                  body: "Viral tech videos inflate GitHub stars or recommend packages with real CVEs like lodash@4.17.20 (CVE-2021-23337, CVSS 7.2 High in OSV).",
                  bg: "bg-[#FFDC8B]",
                },
                {
                  tag: "INTEGRATION GLUE",
                  title: "16 silos in one video",
                  body: "Wiring 16 separate APIs, keys, schemas, and error quirks by hand breaks before you start. Produck MCP replaces all of it with 2 tools.",
                  bg: "bg-white",
                },
              ].map((card) => (
                <article
                  key={card.title}
                  className={`border-[4px] border-black ${card.bg} p-6 shadow-[8px_8px_0_#000]`}
                >
                  <div className="font-mono-code text-[11px] font-bold tracking-[0.08em] uppercase">
                    {card.tag}
                  </div>
                  <h3 className="mt-1.5 text-xl font-extrabold uppercase">{card.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed font-medium text-black/80">
                    {card.body}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* SLIDE 3 (NEW): "That's why we built VeritasCut" reveal slide */}
        {slide === 2 && (
          <section className="relative flex w-full max-w-[920px] flex-col items-center justify-center border-[4px] border-black bg-[#FFFDF5] px-8 py-14 text-center shadow-[8px_8px_0_#000] sm:px-16 sm:py-20">
            <span className="pointer-events-none absolute -top-2 -left-2 h-5 w-5 border-t-[4px] border-l-[4px] border-black" />
            <span className="pointer-events-none absolute -top-2 -right-2 h-5 w-5 border-t-[4px] border-r-[4px] border-black" />
            <span className="pointer-events-none absolute -bottom-2 -left-2 h-5 w-5 border-b-[4px] border-l-[4px] border-black" />
            <span className="pointer-events-none absolute -right-2 -bottom-2 h-5 w-5 border-r-[4px] border-b-[4px] border-black" />

            <p className="font-mono-code text-[clamp(15px,2vw,22px)] font-bold tracking-[-0.01em] text-black">
              That’s why we built
            </p>

            <div className="relative mt-4 inline-flex items-center justify-center px-10 py-7 sm:px-14 sm:py-9">
              <span className="pointer-events-none absolute inset-0" aria-hidden="true">
                {REVEAL_STARS.map((star, idx) => (
                  <span
                    key={idx}
                    style={{ animationDelay: star.delay }}
                    className={`animate-pitch-star absolute text-lg leading-none text-black sm:text-xl ${star.className}`}
                  >
                    {star.char}
                  </span>
                ))}
              </span>

              <h2 className="relative border-[4px] border-black bg-[#C0F7FE] px-6 py-3 text-[clamp(38px,7vw,84px)] leading-[0.95] font-black tracking-[-0.03em] text-black uppercase shadow-[6px_6px_0_#000] sm:px-10 sm:py-4">
                VeritasCut
              </h2>
            </div>

            <p className="mt-6 max-w-[40ch] text-[clamp(15px,1.5vw,20px)] leading-[1.6] font-semibold text-black/80">
              Produck MCP is the live router.
              <br />
              Two tools discover, chain, and self-heal 16 primary APIs — end to end.
            </p>
          </section>
        )}

        {/* SLIDE 4: Find · Call · Learn 3-Card Feature Row (BlockFrame Slide 3 — Offwhite + protruding yellow notches) */}
        {slide === 3 && (
          <section className="w-full max-w-[1160px]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-block border-[3px] border-black bg-[#F7CB46] px-4 py-1.5 font-mono-code text-xs font-bold tracking-[0.08em] uppercase shadow-[4px_4px_0_#000]">
                  PRODUCK SLIDE 3/6 · LIVE RUNTIME ENGINE
                </span>
                <h2 className="mt-4 text-[clamp(32px,4.2vw,58px)] leading-[0.98] font-black tracking-[-0.025em] uppercase">
                  Find. Call. Learn. — Inside the app.
                </h2>
              </div>
              <span className="font-mono-code text-xs font-bold uppercase">
                https://agentic.tryproduck.com/mcp
              </span>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-7 md:grid-cols-3">
              {[
                {
                  letter: "F",
                  iconBg: "bg-[#FE90E8]",
                  tool: "search({ code })",
                  title: "Hybrid discovery",
                  body: "Ranks compatible providers across 55 indexed APIs, reads full endpoint schemas, and pulls live Produck network learned_quirks (OSV: 6, Frankfurter: 2).",
                },
                {
                  letter: "C",
                  iconBg: "bg-[#C0F7FE]",
                  tool: "execute({ code })",
                  title: "4 Code Mode chains",
                  body: "Proxies instant & public auth with 0 custom keys and chains multi-route calls in 1 sandbox: Finnhub quote+profile, Twelve Data OHLC+EOD, Open-Meteo geo+forecast, HN stories.",
                },
                {
                  letter: "L",
                  iconBg: "bg-[#99E885]",
                  tool: "4xx / 502 / 402 -> retry",
                  title: "Live Quirk Loop",
                  body: "Diffs failing payloads against real API errors, applies prompt-injection-safe repairs or zero-credit public failovers, retries on the same session, and streams the diff.",
                },
              ].map((card) => (
                <article
                  key={card.letter}
                  className="relative border-[4px] border-black bg-white p-7 shadow-[8px_8px_0_#000]"
                >
                  {/* Protruding yellow top-right notch */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-3 -right-3 h-10 w-10 border-[3px] border-black bg-[#F7CB46]"
                  />
                  <div
                    className={`flex h-14 w-14 items-center justify-center border-[3px] border-black ${card.iconBg} text-2xl font-black shadow-[4px_4px_0_#000]`}
                  >
                    {card.letter}
                  </div>
                  <div className="mt-5 font-mono-code text-xs font-bold text-black/70">
                    {card.tool}
                  </div>
                  <h3 className="mt-1 text-xl font-extrabold uppercase">{card.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed font-medium text-black/80">
                    {card.body}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* SLIDE 5: Data & Reuse Lift Chart Frame (BlockFrame Slide 4 — Green ground + SVG bar chart + Cream stat column) */}
        {slide === 4 && (
          <section className="w-full max-w-[1160px] border-[4px] border-black bg-[#FFFDF5] p-6 shadow-[8px_8px_0_#000] sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b-[3px] border-black pb-4">
              <div>
                <span className="inline-block border-[3px] border-black bg-[#C0F7FE] px-3 py-1 font-mono-code text-xs font-bold uppercase shadow-[4px_4px_0_#000]">
                  EMPIRICAL COVERAGE · ALL 5 SLIDE 6/6 ROWS
                </span>
                <h2 className="mt-3 text-[clamp(24px,3.2vw,42px)] leading-tight font-black uppercase">
                  Verified live across 16 Produck providers
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-4 font-mono-code text-xs font-bold uppercase">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3.5 w-3.5 border-2 border-black bg-[#FE90E8]" /> Instant Auth
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3.5 w-3.5 border-2 border-black bg-[#C0F7FE]" /> Public (0 Credit)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3.5 w-3.5 border-2 border-black bg-[#99E885]" /> Chained
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_260px] lg:items-center">
              {/* Crisp Neobrutalist SVG Bar Chart — Providers & Speed */}
              <div className="overflow-x-auto border-[3px] border-black bg-white p-4">
                <svg
                  viewBox="0 0 720 280"
                  className="h-auto w-full min-w-[460px]"
                  role="img"
                  aria-label="Verified providers by Slide 6/6 category"
                >
                  {/* Grid lines */}
                  <line x1="60" y1="230" x2="690" y2="230" stroke="#000" strokeWidth="3" />
                  <line x1="60" y1="180" x2="690" y2="180" stroke="#000" strokeWidth="1" strokeDasharray="4 4" opacity="0.25" />
                  <line x1="60" y1="130" x2="690" y2="130" stroke="#000" strokeWidth="1" strokeDasharray="4 4" opacity="0.25" />
                  <line x1="60" y1="80" x2="690" y2="80" stroke="#000" strokeWidth="1" strokeDasharray="4 4" opacity="0.25" />

                  {/* Bars: Markets(5), Research(3), Search(3), Dev(2), Company+Media+Geo(3) */}
                  {[
                    { label: "MARKETS", sub: "5 APIs", h: 175, fill: "#99E885", x: 95 },
                    { label: "SEARCH", sub: "3 APIs", h: 115, fill: "#FE90E8", x: 215 },
                    { label: "RESEARCH", sub: "3 APIs", h: 115, fill: "#C0F7FE", x: 335 },
                    { label: "DEV", sub: "2 APIs", h: 85, fill: "#F7CB46", x: 455 },
                    { label: "CO / MEDIA", sub: "3 APIs", h: 115, fill: "#FFDC8B", x: 575 },
                  ].map((bar) => (
                    <g key={bar.label}>
                      <rect
                        x={bar.x + 5}
                        y={230 - bar.h + 5}
                        width="72"
                        height={bar.h}
                        fill="#000"
                      />
                      <rect
                        x={bar.x}
                        y={230 - bar.h}
                        width="72"
                        height={bar.h}
                        fill={bar.fill}
                        stroke="#000"
                        strokeWidth="3"
                      />
                      <text
                        x={bar.x + 36}
                        y={220 - bar.h}
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="800"
                        fill="#000"
                      >
                        {bar.sub}
                      </text>
                      <text
                        x={bar.x + 36}
                        y="254"
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="800"
                        fill="#000"
                      >
                        {bar.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              {/* Right cream data boxes */}
              <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
                {[
                  { num: "16", label: "Live Produck APIs (5/5 rows)" },
                  { num: "0.0s", label: "Local Replay (0 credits · 0 tokens)" },
                  { num: "154", label: "Logged Produck App Tool Runs" },
                ].map((box) => (
                  <div
                    key={box.label}
                    className="border-[3px] border-black bg-[#FFDC8B] p-4 shadow-[4px_4px_0_#000]"
                  >
                    <div className="text-[clamp(26px,3vw,40px)] leading-none font-black">
                      {box.num}
                    </div>
                    <div className="mt-1.5 font-mono-code text-[11px] font-bold uppercase">
                      {box.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SLIDE 6: Real Live Hindi YouTube Proof Quote (BlockFrame Slide 5 — Pink ground + Quote Frame) */}
        {slide === 5 && (
          <section className="relative w-full max-w-[1000px] border-[4px] border-black bg-[#FFFDF5] p-8 shadow-[8px_8px_0_#000] sm:p-14">
            <span className="pointer-events-none absolute -top-2 -left-2 h-5 w-5 border-t-[4px] border-l-[4px] border-black" />
            <span className="pointer-events-none absolute -top-2 -right-2 h-5 w-5 border-t-[4px] border-r-[4px] border-black" />
            <span className="pointer-events-none absolute -bottom-2 -left-2 h-5 w-5 border-b-[4px] border-l-[4px] border-black" />
            <span className="pointer-events-none absolute -right-2 -bottom-2 h-5 w-5 border-r-[4px] border-b-[4px] border-black" />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-block border-[3px] border-black bg-[#99E885] px-4 py-1.5 font-mono-code text-xs font-bold uppercase shadow-[4px_4px_0_#000]">
                REAL UNSCRIPTED HINDI YOUTUBE TEST · DEC 31
              </span>
              <span className="font-mono-code text-xs font-bold uppercase">
                youtube.com/watch?v=x4ONEUC5mLo
              </span>
            </div>

            <blockquote className="mt-7 text-[clamp(22px,3.1vw,42px)] leading-[1.15] font-black tracking-[-0.02em] uppercase">
              “We pasted a 1-hour-old Hindi IT market video. VeritasCut verified TCS at ₹2,518.90
              and Wipro at ₹185.26 — and caught Tata Tech claimed at ₹740 when live NSE was ₹657.90.”
            </blockquote>

            <div className="mt-8 grid grid-cols-1 gap-3 border-t-[3px] border-black pt-5 sm:grid-cols-3">
              <div className="border-[3px] border-black bg-[#99E885] px-4 py-2.5 font-mono-code text-xs font-bold">
                01:33 TCS:NSE → ₹2,518.90 (MATCH)
              </div>
              <div className="border-[3px] border-black bg-[#FE90E8] px-4 py-2.5 font-mono-code text-xs font-bold">
                02:06 TATATECH → ₹657.90 (DIVERGES)
              </div>
              <div className="border-[3px] border-black bg-[#C0F7FE] px-4 py-2.5 font-mono-code text-xs font-bold">
                04:40 WIPRO:NSE → ₹185.26 (MATCH)
              </div>
            </div>
          </section>
        )}

        {/* SLIDE 7: Full-Bleed 50/50 Quirk Loop Split (BlockFrame Slide 6 — Dark visual left + Offwhite numbered list right) */}
        {slide === 6 && (
          <section className="grid w-full max-w-[1160px] grid-cols-1 border-[4px] border-black bg-[#FFFDF5] shadow-[8px_8px_0_#000] lg:grid-cols-2">
            {/* Left dark visual */}
            <div className="relative flex flex-col justify-between bg-black p-7 text-white sm:p-10">
              <span className="inline-block w-fit -rotate-2 border-[3px] border-white bg-[#99E885] px-3 py-1 font-mono-code text-xs font-bold text-black uppercase shadow-[4px_4px_0_#F7CB46]">
                LIVE SELF-HEALING DIFF
              </span>

              <div className="my-6 space-y-4 font-mono-code text-xs">
                <div className="border-[3px] border-[#FE90E8] bg-[#141414] p-4">
                  <div className="font-bold text-[#FE90E8]">- BEFORE (HTTP 400 preflight_failed)</div>
                  <pre className="mt-2 overflow-x-auto text-white/90">
{`{
  "route_id": "open-meteo:get:/v1/forecast",
  "query": { "latitude": 12.9716, "longitude": 77.5946 }
}`}
                  </pre>
                </div>

                <div className="border-[3px] border-[#99E885] bg-[#141414] p-4">
                  <div className="font-bold text-[#99E885]">+ AFTER (HTTP 200 OK · 24.70°C)</div>
                  <pre className="mt-2 overflow-x-auto text-white/90">
{`{
  "route_id": "open-meteo:get:/v1/forecast",
  "query": { "latitude": "12.9716", "longitude": "77.5946" }
}`}
                  </pre>
                </div>
              </div>

              <div className="font-mono-code text-[11px] text-white/70">
                Strict sanitizeRepairedPayload() locks route_id &amp; strips headers/__proto__
              </div>
            </div>

            {/* Right numbered list */}
            <div className="flex flex-col justify-between border-t-[4px] border-black bg-[#FFFDF5] p-7 sm:p-10 lg:border-t-0 lg:border-l-[4px]">
              <div>
                <span className="inline-block border-[3px] border-black bg-[#C0F7FE] px-3 py-1 font-mono-code text-xs font-bold uppercase shadow-[4px_4px_0_#000]">
                  4 REAL QUIRKS HANDLED LIVE
                </span>
                <h2 className="mt-4 text-[clamp(24px,3vw,38px)] leading-tight font-black uppercase">
                  Specs lie. Our router recovers.
                </h2>

                <ol className="mt-6 space-y-4">
                  {[
                    ["1", "Supadata 502 → mode='native' + 25s REST failover + direct caption fallback"],
                    ["2", "Open-Meteo 400 → numeric lat/lon coerced to strings on same session"],
                    ["3", "DefiLlama 2.27MB truncation → header extraction yields clean TVL receipt"],
                    ["4", "402 out_of_credits → zero-credit public Produck route (Wikipedia / OpenAlex)"],
                  ].map(([n, text]) => (
                    <li key={n} className="flex items-start gap-3.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center border-[3px] border-black bg-[#F7CB46] font-mono-code text-sm font-black shadow-[3px_3px_0_#000]">
                        {n}
                      </span>
                      <span className="pt-0.5 text-sm leading-snug font-semibold text-black/85">
                        {text}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-6">
                <Link
                  href="/studio?preset=global-6-api-quirk-demo&autostart=1"
                  className="inline-flex items-center gap-2 border-[3px] border-black bg-[#F7CB46] px-5 py-2.5 font-mono-code text-xs font-bold uppercase shadow-[4px_4px_0_#000] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000]"
                >
                  Run 6-API Quirk Tape Live →
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* SLIDE 8: 4-Step Connected Horizontal Timeline (BlockFrame Slide 7 — Shared borders + 4 pastel fills) */}
        {slide === 7 && (
          <section className="w-full max-w-[1160px]">
            <span className="inline-block border-[3px] border-black bg-[#FE90E8] px-4 py-1.5 font-mono-code text-xs font-bold uppercase shadow-[4px_4px_0_#000]">
              END-TO-END PIPELINE · STREAMING SSE
            </span>
            <h2 className="mt-4 text-[clamp(30px,4vw,54px)] leading-[0.98] font-black uppercase">
              From raw video link to signed JSON proof.
            </h2>

            <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-4 md:gap-0">
              {[
                {
                  num: "01",
                  bg: "bg-[#C0F7FE]",
                  title: "Ingest & Extract",
                  body: "Supadata MCP pulls timestamped captions. Groq extracts 3–6 concrete claims in EN/HI/Hinglish (ignoring analogies & opinions) with exact trading dates.",
                },
                {
                  num: "02",
                  bg: "bg-[#FE90E8]",
                  title: "Find via MCP",
                  body: "Produck search({ code }) ranks compatible providers, inspects full OpenAPI schemas, and surfaces live network learned_quirks.",
                },
                {
                  num: "03",
                  bg: "bg-[#99E885]",
                  title: "Chain & Heal",
                  body: "Produck execute({ code }) runs single or chained multi-route calls (OHLC + date-pinned EOD, quote + profile) and repairs 400/502/402 live.",
                },
                {
                  num: "04",
                  bg: "bg-[#F7CB46]",
                  title: "Receipts & Replay",
                  body: "Streams clickable video scrubber pins, neutral Matches/Diverges verdicts, raw JSON receipts, 0.0s zero-credit Replay, and Export JSON.",
                },
              ].map((step, idx) => (
                <div
                  key={step.num}
                  className={`flex flex-col justify-between border-[4px] border-black ${step.bg} p-6 shadow-[6px_6px_0_#000] md:shadow-[8px_8px_0_#000] ${
                    idx > 0 ? "md:-ml-[4px]" : ""
                  }`}
                >
                  <div className="text-4xl font-black text-black/55">{step.num}</div>
                  <div className="mt-6">
                    <h3 className="text-lg font-extrabold uppercase">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed font-medium text-black/85">
                      {step.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SLIDE 9: Inverted Black Close Slide (BlockFrame Slide 10 — Black ground, white 4px frame, 12px yellow shadow) */}
        {slide === 8 && (
          <section className="w-full max-w-[960px] border-[4px] border-white bg-black p-8 text-white shadow-[12px_12px_0_#F7CB46] sm:p-14">
            <span className="inline-block border-[3px] border-white bg-[#FE90E8] px-4 py-1.5 font-mono-code text-xs font-bold text-black uppercase shadow-[4px_4px_0_#FFF]">
              JUDGE VERITASCUT IN 90 SECONDS
            </span>

            <h2 className="mt-7 text-[clamp(36px,6vw,76px)] leading-[0.95] font-black tracking-[-0.03em] text-white uppercase">
              TRY IT LIVE RIGHT NOW.
            </h2>

            <p className="mt-5 max-w-[50ch] text-[clamp(16px,1.5vw,21px)] leading-relaxed text-white/80">
              Open the Studio with zero pre-loaded clutter. Paste any public YouTube URL — or launch
              one of 13 categorized live tapes covering NSE, Wall Street, crypto, GitHub, Firecrawl,
              GLEIF, OSV, and live Hindi broadcasts.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 border-[3px] border-white bg-[#F7CB46] px-6 py-3.5 font-mono-code text-sm font-black text-black uppercase shadow-[6px_6px_0_#FFF] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                Open Studio <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/studio?preset=live-youtube-indian-it-nse&autostart=1"
                className="inline-flex items-center gap-2 border-[3px] border-white bg-[#99E885] px-5 py-3.5 font-mono-code text-xs font-black text-black uppercase shadow-[6px_6px_0_#FFF] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                Run Live Hindi NSE Video →
              </Link>

              <Link
                href="/"
                className="inline-flex items-center gap-2 border-[3px] border-white bg-black px-5 py-3.5 font-mono-code text-xs font-bold text-white uppercase hover:bg-white/10"
              >
                Landing Overview
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t-[2px] border-white/25 pt-5 font-mono-code text-xs text-white/75 uppercase">
              <span>16 Live Produck APIs · 4 Code Mode Chains · 13 Live Tapes</span>
              <span>12/12 Vitest Tests · 0 Console Errors</span>
            </div>
          </section>
        )}
      </main>

      {/* Fixed Bottom-Left Slide Counter + Bottom-Right Prev/Next Controls (Exact BlockFrame Chrome) */}
      <div className="fixed bottom-5 left-5 z-30 border-[3px] border-black bg-white px-4 py-2 font-mono-code text-xs font-bold tracking-[0.1em] text-black uppercase shadow-[4px_4px_0_#000]">
        {String(slide + 1).padStart(2, "0")} / {String(TOTAL_SLIDES).padStart(2, "0")}
      </div>

      <div className="fixed right-5 bottom-5 z-30 flex items-center gap-2.5">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous slide"
          className={`flex h-11 w-11 cursor-pointer items-center justify-center border-[3px] ${
            isDark
              ? "border-white bg-black text-white shadow-[4px_4px_0_#F7CB46]"
              : "border-black bg-white text-black shadow-[4px_4px_0_#000]"
          } transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5`}
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next slide"
          className={`flex h-11 w-11 cursor-pointer items-center justify-center border-[3px] ${
            isDark
              ? "border-white bg-[#F7CB46] text-black shadow-[4px_4px_0_#FFF]"
              : "border-black bg-[#F7CB46] text-black shadow-[4px_4px_0_#000]"
          } transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5`}
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
