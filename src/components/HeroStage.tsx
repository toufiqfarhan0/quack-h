"use client";

import { useState } from "react";

type StageTab = "receipts" | "quirk" | "mcp";

export function HeroStage() {
  const [tab, setTab] = useState<StageTab>("receipts");

  return (
    <div
      data-hero-enter
      className="mt-12 overflow-hidden border border-[var(--obsidian-line)] bg-[var(--obsidian)] text-slate-100"
    >
      {/* Top instrument chrome */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--obsidian-line)] bg-[var(--obsidian-elevated)] px-5 py-3 text-xs sm:px-6">
        <div className="flex items-center gap-5">
          {(
            [
              ["receipts", "Live receipts"],
              ["quirk", "Quirk loop diff"],
              ["mcp", "Produck MCP"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`border-b py-1 text-xs font-medium transition-colors duration-150 ${
                tab === id
                  ? "border-white text-white"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="hidden items-center gap-4 font-mono-code text-[11px] sm:flex">
          <span className="text-sky-400">search(&#123; code &#125;)</span>
          <span className="text-slate-600">/</span>
          <span className="text-emerald-400">execute(&#123; code &#125;)</span>
          <span className="text-slate-600">/</span>
          <span className="text-amber-400">4xx -&gt; fix -&gt; retry</span>
        </div>
      </div>

      {/* Tab 1: Real verified cross-market receipts */}
      {tab === "receipts" && (
        <div className="divide-y divide-[var(--obsidian-line)]">
          <div className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-12 sm:items-center sm:px-6">
            <span className="font-mono-code text-xs text-slate-400 sm:col-span-1">00:18</span>
            <div className="sm:col-span-5">
              <p className="text-sm text-slate-100">
                &ldquo;HDFC Bank is trading above ₹1,700 on the NSE right now.&rdquo;
              </p>
              <p className="mt-0.5 font-mono-code text-[11px] text-slate-400">
                twelve-data:get:/price (instant)
              </p>
            </div>
            <div className="font-mono-code text-xs text-slate-300 sm:col-span-4">
              HDFCBANK:NSE -&gt; <span className="text-white">₹835.75</span>
            </div>
            <div className="sm:col-span-2 sm:text-right">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-400">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                Diverges
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-12 sm:items-center sm:px-6">
            <span className="font-mono-code text-xs text-slate-400 sm:col-span-1">00:21</span>
            <div className="sm:col-span-5">
              <p className="text-sm text-slate-100">
                &ldquo;JPMorgan Chase (JPM) is trading above $300 per share.&rdquo;
              </p>
              <p className="mt-0.5 font-mono-code text-[11px] text-slate-400">
                finnhub:get:/quote (instant)
              </p>
            </div>
            <div className="font-mono-code text-xs text-slate-300 sm:col-span-4">
              JPM -&gt; <span className="text-white">$308.32</span>
            </div>
            <div className="sm:col-span-2 sm:text-right">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Matches data
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-12 sm:items-center sm:px-6">
            <span className="font-mono-code text-xs text-slate-400 sm:col-span-1">01:28</span>
            <div className="sm:col-span-5">
              <p className="text-sm text-slate-100">
                &ldquo;Aave protocol commands over $10B in total value locked.&rdquo;
              </p>
              <p className="mt-0.5 font-mono-code text-[11px] text-slate-400">
                defillama:get:/protocol/&#123;protocol&#125; (public)
              </p>
            </div>
            <div className="font-mono-code text-xs text-slate-300 sm:col-span-4">
              totalActiveTvl -&gt; <span className="text-white">$14.12B</span>
            </div>
            <div className="sm:col-span-2 sm:text-right">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Matches data
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Live Quirk Repair Diff */}
      {tab === "quirk" && (
        <div className="grid grid-cols-1 divide-y divide-[var(--obsidian-line)] md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="p-5 sm:p-6">
            <div className="flex items-center justify-between font-mono-code text-[11px]">
              <span className="text-rose-400">- initial call (HTTP 502 / 400)</span>
              <span className="text-slate-500">bare OpenAPI spec</span>
            </div>
            <pre className="mt-3 overflow-x-auto font-mono-code text-xs leading-relaxed text-slate-300">
{`// Supadata returns 502 composio_tool_failed
{ "route_id": "supadata:get:/transcript",
  "query": { "url": "https://youtube.com/watch?v=aircAruvnKk" } }

// Open-Meteo returns 400 preflight_failed
{ "route_id": "open-meteo:get:/v1/forecast",
  "query": { "latitude": 19.076, "longitude": 72.8777 } }`}
            </pre>
          </div>

          <div className="p-5 sm:p-6">
            <div className="flex items-center justify-between font-mono-code text-[11px]">
              <span className="text-emerald-400">+ repaired retry (HTTP 200 OK)</span>
              <span className="text-amber-400">healed automatically</span>
            </div>
            <pre className="mt-3 overflow-x-auto font-mono-code text-xs leading-relaxed text-emerald-200">
{`// Injects mode:"native" + 25s REST retry
{ "route_id": "supadata:get:/transcript",
  "query": { "url": "...", "mode": "native", "lang": "en" } }

// Coerces coordinates to string from field error
{ "route_id": "open-meteo:get:/v1/forecast",
  "query": { "latitude": "19.076", "longitude": "72.8777" } }`}
            </pre>
          </div>
        </div>
      )}

      {/* Tab 3: Produck MCP 2-tool setup */}
      {tab === "mcp" && (
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between font-mono-code text-[11px] text-slate-400">
            <span>https://agentic.tryproduck.com/mcp</span>
            <span className="text-emerald-400">Streamable HTTP · 55 indexed services</span>
          </div>
          <pre className="mt-3 overflow-x-auto font-mono-code text-xs leading-relaxed text-slate-200">
{`// Step 1 — FIND: hybrid provider search + route schema & learned quirks
await mcp.search(\`async () => {
  const ranked = await produck.search("indian stock latest price", { limit: 4 });
  const detail = await produck.getRoute("twelve-data:get:/price");
  return { ranked, learnedQuirks: detail.learned_quirks };
}\`);

// Step 2 — CALL: proxied live execution with instant auth
await mcp.execute(\`async () =>
  await produck.call({ route_id: "twelve-data:get:/price", query: { symbol: "HDFCBANK:NSE" } })
\`);`}
          </pre>
        </div>
      )}
    </div>
  );
}
