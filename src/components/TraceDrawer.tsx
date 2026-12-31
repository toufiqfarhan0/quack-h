"use client";

import { ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { useState } from "react";
import type { ProduckTraceEvent } from "@/lib/types";

interface TraceDrawerProps {
  readonly traces: readonly ProduckTraceEvent[];
  readonly isRunning: boolean;
}

function phaseStyle(phase: ProduckTraceEvent["phase"], mcpTool: ProduckTraceEvent["mcpTool"]) {
  if (mcpTool === "fallback") {
    return { tag: "FAILOVER · direct", color: "text-[var(--quirk)]", dot: "bg-[var(--quirk)]" };
  }
  switch (phase) {
    case "find":
      return { tag: "FIND · search()", color: "text-[var(--cobalt)]", dot: "bg-[var(--cobalt)]" };
    case "call":
      return { tag: "CALL · execute()", color: "text-[var(--ink)]", dot: "bg-[var(--ink)]" };
    case "quirk_fix":
      return { tag: "LEARN · quirk fix", color: "text-[var(--quirk)]", dot: "bg-[var(--quirk)]" };
    case "retry":
      return { tag: "RETRY · execute()", color: "text-[var(--match)]", dot: "bg-[var(--match)]" };
    case "cache_hit":
      return { tag: "REPLAY · cache", color: "text-[var(--muted)]", dot: "bg-[var(--muted)]" };
  }
}

export function TraceDrawer({ traces, isRunning }: TraceDrawerProps) {
  const [openCode, setOpenCode] = useState<Record<string, boolean>>({});

  if (traces.length === 0 && !isRunning) {
    return (
      <div className="px-6 py-16 sm:px-8">
        <p className="font-display text-2xl text-[var(--ink)]">
          Produck MCP trace is idle.
        </p>
        <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-[var(--muted)]">
          Run an audit to watch every live <code className="font-mono-code">search(&#123; code &#125;)</code>{" "}
          discovery, <code className="font-mono-code">execute(&#123; code &#125;)</code> proxy call,
          and <code className="font-mono-code">4xx/5xx -&gt; fix -&gt; retry</code> quirk repair
          stream in real time.
        </p>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 sm:px-8">
      <div className="relative border-l border-[var(--line-strong)] pl-6">
        {traces.map((tr) => {
          const style = phaseStyle(tr.phase, tr.mcpTool);
          const isOpen = Boolean(openCode[tr.id]);
          const isErrorStatus = typeof tr.status === "number" && tr.status >= 400;

          return (
            <div key={tr.id} className="animate-row-enter relative pb-7 last:pb-2">
              <span
                className={`absolute top-1.5 -left-[29px] h-2.5 w-2.5 rounded-full ring-4 ring-[var(--surface)] ${style.dot}`}
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className={`font-mono-code text-[11px] font-semibold ${style.color}`}>
                    {style.tag}
                  </span>
                  <span className="text-sm font-medium text-[var(--ink)]">{tr.title}</span>
                </div>

                <div className="flex items-center gap-3 font-mono-code text-[11px] text-[var(--muted)]">
                  {typeof tr.status === "number" && (
                    <span className={isErrorStatus ? "font-semibold text-[var(--diverge)]" : "text-[var(--match)]"}>
                      HTTP {tr.status}
                    </span>
                  )}
                  <span>{tr.latencyMs}ms</span>
                </div>
              </div>

              <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{tr.summary}</p>

              {/* Discovered candidates strip for FIND events */}
              {tr.candidates && tr.candidates.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono-code text-[11px] text-[var(--muted)]">
                  {tr.candidates.map((c) => (
                    <span
                      key={c.routeId}
                      className={
                        c.routeId === tr.routeId ? "font-semibold text-[var(--ink)]" : ""
                      }
                    >
                      {c.routeId} [{c.authStatus}]
                    </span>
                  ))}
                </div>
              )}

              {/* Live network learned_quirks returned by Produck getRoute() */}
              {tr.learnedQuirks && tr.learnedQuirks.length > 0 && (
                <div className="mt-2.5 border-l-2 border-[var(--cobalt)] bg-[var(--paper)] px-3 py-2 text-xs">
                  <div className="font-mono-code text-[10px] font-semibold text-[var(--cobalt)]">
                    Produck network learned_quirks ({tr.learnedQuirksCount ?? tr.learnedQuirks.length})
                  </div>
                  <ul className="mt-1 space-y-1 font-mono-code text-[11px] text-[var(--ink)]">
                    {tr.learnedQuirks.map((q, idx) => (
                      <li key={idx} className="leading-snug">
                        • {q}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Before / After Quirk Repair Diff */}
              {tr.quirkDetail && (
                <div className="mt-3 border-l-2 border-[var(--quirk)] bg-[var(--quirk-soft)] px-4 py-3 text-xs">
                  <div className="font-mono-code text-[11px] font-semibold text-[var(--quirk)]">
                    Quirk diff — {tr.quirkDetail.originalError}
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div>
                      <div className="font-mono-code text-[10px] text-[var(--diverge)]">
                        - before (failed)
                      </div>
                      <pre className="mt-1 overflow-auto bg-white/80 p-2 font-mono-code text-[11px] text-[var(--ink)]">
                        {JSON.stringify(tr.quirkDetail.beforePayload, null, 2)}
                      </pre>
                    </div>
                    <div>
                      <div className="font-mono-code text-[10px] text-[var(--match)]">
                        + after (repaired)
                      </div>
                      <pre className="mt-1 overflow-auto bg-white/80 p-2 font-mono-code text-[11px] text-[var(--ink)]">
                        {JSON.stringify(tr.quirkDetail.afterPayload, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              {tr.codeSnippet && (
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => setOpenCode((p) => ({ ...p, [tr.id]: !p[tr.id] }))}
                    className="inline-flex items-center gap-1 font-mono-code text-[11px] text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    {isOpen ? (
                      <>
                        Hide Code Mode JS <ChevronUp className="h-3 w-3" />
                      </>
                    ) : (
                      <>
                        View Code Mode JS <ChevronDown className="h-3 w-3" />
                      </>
                    )}
                  </button>
                  {isOpen && (
                    <pre className="mt-2 overflow-auto bg-[var(--obsidian)] p-3 font-mono-code text-[11px] text-slate-200">
                      {tr.codeSnippet}
                    </pre>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {isRunning && (
          <div className="relative pt-1 pb-2">
            <span className="animate-pin-sonar absolute top-2 -left-[29px] h-2.5 w-2.5 rounded-full bg-[var(--cobalt)]" />
            <span className="absolute top-2 -left-[29px] h-2.5 w-2.5 rounded-full bg-[var(--cobalt)] ring-4 ring-[var(--surface)]" />
            <div className="inline-flex items-center gap-2 font-mono-code text-xs text-[var(--cobalt)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Streaming next Produck MCP event...
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
