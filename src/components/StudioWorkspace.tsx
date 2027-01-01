"use client";

import gsap from "gsap";
import {
  Download,
  FileText,
  Loader2,
  Menu,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Video,
  X,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { SAMPLE_PRESETS } from "@/lib/samples";
import type {
  AuditStreamEvent,
  AuditSummary,
  ClaimReceipt,
  ExtractedClaim,
  ProduckTraceEvent,
  SamplePreset,
  TranscriptSegment,
} from "@/lib/types";
import { ReceiptList } from "./ReceiptList";
import { TraceDrawer } from "./TraceDrawer";
import { VideoTimeline } from "./VideoTimeline";

export function StudioWorkspace() {
  const searchParams = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [inputMode, setInputMode] = useState<"youtube" | "transcript">("youtube");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [transcriptText, setTranscriptText] = useState("");
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const [runMode, setRunMode] = useState<"live" | "replay">("live");
  const [demonstrateQuirkLoop, setDemonstrateQuirkLoop] = useState(true);

  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [stageMessage, setStageMessage] = useState<string>("Ready to audit.");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"receipts" | "trace">("receipts");
  const [youtubeId, setYoutubeId] = useState<string | null>(null);
  const [durationSec, setDurationSec] = useState(150);
  const [segments, setSegments] = useState<readonly TranscriptSegment[]>([]);
  const [claims, setClaims] = useState<readonly ExtractedClaim[]>([]);
  const [receipts, setReceipts] = useState<readonly ClaimReceipt[]>([]);
  const [traces, setTraces] = useState<readonly ProduckTraceEvent[]>([]);
  const [summary, setSummary] = useState<AuditSummary | null>(null);

  const [activeClaimId, setActiveClaimId] = useState<string | null>(null);
  const [seekRequest, setSeekRequest] = useState<{ sec: number; nonce: number } | null>(null);
  const [showSourceEditor, setShowSourceEditor] = useState(false);

  const workspaceRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const autoStartedRef = useRef(false);
  const replayCacheRef = useRef<
    Map<
      string,
      {
        youtubeId: string | null;
        durationSec: number;
        segments: readonly TranscriptSegment[];
        claims: readonly ExtractedClaim[];
        receipts: readonly ClaimReceipt[];
        traces: readonly ProduckTraceEvent[];
        summary: AuditSummary;
      }
    >
  >(new Map());

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !workspaceRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-studio-fade]", {
        opacity: 0,
        y: 8,
        duration: 0.35,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }, workspaceRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    const t0 = Date.now();
    setElapsedSec(0);
    const id = setInterval(() => {
      setElapsedSec(Number(((Date.now() - t0) / 1000).toFixed(1)));
    }, 100);
    return () => clearInterval(id);
  }, [isRunning]);

  const runAudit = useCallback(
    async (overrides?: {
      inputMode?: "youtube" | "transcript";
      youtubeUrl?: string;
      transcriptText?: string;
      demonstrateQuirkLoop?: boolean;
      mode?: "live" | "replay";
    }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const effectiveInputMode = overrides?.inputMode ?? inputMode;
      const effectiveUrl = overrides?.youtubeUrl ?? youtubeUrl;
      const effectiveText = overrides?.transcriptText ?? transcriptText;
      const effectiveQuirk = overrides?.demonstrateQuirkLoop ?? demonstrateQuirkLoop;
      const effectiveRunMode = overrides?.mode ?? runMode;

      const replayKey = `${effectiveInputMode}:${(effectiveInputMode === "youtube"
        ? effectiveUrl
        : effectiveText
      ).trim()}`;

      if (effectiveRunMode === "replay") {
        let cached = replayCacheRef.current.get(replayKey);
        if (!cached && typeof window !== "undefined") {
          try {
            const raw = window.sessionStorage.getItem(`veritascut:replay:${replayKey.slice(0, 120)}`);
            if (raw) {
              const parsed = JSON.parse(raw) as { key: string; data: typeof cached };
              if (parsed.key === replayKey && parsed.data) {
                cached = parsed.data;
                replayCacheRef.current.set(replayKey, cached);
              }
            }
          } catch {
            // Ignore storage quota or private-browsing errors
          }
        }
        if (cached) {
          setIsRunning(false);
          setErrorMessage(null);
          setShowSourceEditor(false);
          setYoutubeId(cached.youtubeId);
          setDurationSec(cached.durationSec);
          setSegments(cached.segments);
          setClaims(cached.claims);
          setReceipts(cached.receipts);
          setTraces(cached.traces.map((t) => ({ ...t, fromCache: true })));
          const replaySummary: AuditSummary = {
            ...cached.summary,
            mode: "replay",
            mcpCalls: 0,
            elapsedMs: 0,
          };
          setSummary(replaySummary);
          setStageMessage(
            `Replay complete — ${replaySummary.totalClaims} claims restored across ${replaySummary.providersUsed.length} providers in 0.0s (0 MCP credits, 0 Groq tokens).`
          );
          return;
        }
      }

      setIsRunning(true);
      setErrorMessage(null);
      setStageMessage("Connecting to Produck MCP router...");
      setClaims([]);
      setReceipts([]);
      setTraces([]);
      setSummary(null);
      setActiveClaimId(null);
      setShowSourceEditor(false);

      let capturedYoutubeId: string | null = null;
      let capturedDurationSec = 150;
      let capturedSegments: readonly TranscriptSegment[] = [];
      let capturedClaims: readonly ExtractedClaim[] = [];
      const capturedReceipts: ClaimReceipt[] = [];
      const capturedTraces: ProduckTraceEvent[] = [];

      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            inputMode: effectiveInputMode,
            youtubeUrl: effectiveInputMode === "youtube" ? effectiveUrl : undefined,
            transcriptText: effectiveInputMode === "transcript" ? effectiveText : undefined,
            mode: effectiveRunMode,
            demonstrateQuirkLoop: effectiveQuirk,
          }),
        });

        if (!response.ok) {
          const errJson = (await response.json().catch(() => ({}))) as { error?: string };
          throw new Error(errJson.error ?? `Request failed with HTTP ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error("Response stream unavailable.");

        const decoder = new TextDecoder();
        let buffer = "";
        let sawTerminalEvent = false;

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (abortRef.current !== controller) break;
            buffer += decoder.decode(value, { stream: true });

            const chunks = buffer.split(/\r?\n\r?\n/);
            buffer = chunks.pop() ?? "";

            for (const chunk of chunks) {
              const dataLines = chunk
                .split(/\r?\n/)
                .filter((l) => l.startsWith("data:"))
                .map((l) => l.slice("data:".length).trim())
                .filter(Boolean);
              if (dataLines.length === 0) continue;
              const jsonStr = dataLines.join("\n");

              let event: AuditStreamEvent;
              try {
                event = JSON.parse(jsonStr) as AuditStreamEvent;
              } catch {
                continue;
              }
              if (event.type === "stage") {
                setStageMessage(event.message);
              } else if (event.type === "transcript") {
                capturedYoutubeId = event.youtubeId;
                capturedDurationSec = event.durationSec;
                capturedSegments = event.segments;
                setYoutubeId(event.youtubeId);
                setDurationSec(event.durationSec);
                setSegments(event.segments);
              } else if (event.type === "claims") {
                capturedClaims = event.claims;
                setClaims(event.claims);
              } else if (event.type === "trace") {
                capturedTraces.push(event.trace);
                setTraces((prev) => [...prev, event.trace]);
              } else if (event.type === "receipt") {
                capturedReceipts.push(event.receipt);
                setReceipts((prev) => [...prev, event.receipt]);
              } else if (event.type === "summary") {
                sawTerminalEvent = true;
                setSummary(event.summary);
                setStageMessage(
                  `Audit complete — ${event.summary.totalClaims} claims verified across ${event.summary.providersUsed.length} providers in ${(event.summary.elapsedMs / 1000).toFixed(1)}s.`
                );
                const snapshot = {
                  youtubeId: capturedYoutubeId,
                  durationSec: capturedDurationSec,
                  segments: capturedSegments,
                  claims: capturedClaims,
                  receipts: capturedReceipts,
                  traces: capturedTraces,
                  summary: event.summary,
                };
                replayCacheRef.current.set(replayKey, snapshot);
                if (typeof window !== "undefined") {
                  try {
                    window.sessionStorage.setItem(
                      `veritascut:replay:${replayKey.slice(0, 120)}`,
                      JSON.stringify({ key: replayKey, data: snapshot })
                    );
                  } catch {
                    // Ignore storage quota errors
                  }
                }
              } else if (event.type === "error") {
                sawTerminalEvent = true;
                setErrorMessage(event.message);
                setStageMessage("Audit stopped.");
              } else if (event.type === "done") {
                sawTerminalEvent = true;
              }
            }
          }
          if (!sawTerminalEvent && abortRef.current === controller) {
            setErrorMessage(
              "Audit stream ended unexpectedly before completion. Click Run audit to retry."
            );
            setStageMessage("Audit interrupted.");
          }
        } finally {
          reader.cancel().catch(() => {});
        }
      } catch (err) {
        if (abortRef.current === controller && (err as Error).name !== "AbortError") {
          const rawMsg = err instanceof Error ? err.message : "Unexpected error during audit.";
          const friendlyMsg = /input stream|network|failed to fetch|body stream/i.test(rawMsg)
            ? "Stream connection interrupted (server restarted or network reset). Click Run audit to retry."
            : rawMsg;
          setErrorMessage(friendlyMsg);
          setStageMessage("Audit interrupted.");
        }
      } finally {
        if (abortRef.current === controller) {
          setIsRunning(false);
        }
      }
    },
    [inputMode, youtubeUrl, transcriptText, demonstrateQuirkLoop, runMode]
  );

  const selectPreset = useCallback(
    (preset: SamplePreset, autoRun: boolean) => {
      abortRef.current?.abort();
      setIsRunning(false);
      setActivePresetId(preset.id);
      setInputMode(preset.inputMode);
      if (preset.youtubeUrl) setYoutubeUrl(preset.youtubeUrl);
      if (preset.transcriptText) setTranscriptText(preset.transcriptText);
      const quirkFlag = preset.demonstrateQuirkLoop ? true : demonstrateQuirkLoop;
      setDemonstrateQuirkLoop(quirkFlag);
      setSidebarOpen(false);
      setShowSourceEditor(false);

      // Clear prior audit state so stale receipts never linger on tape switch
      if (!autoRun) {
        setClaims([]);
        setReceipts([]);
        setTraces([]);
        setSummary(null);
        setYoutubeId(null);
        setSegments([]);
        setErrorMessage(null);
        setActiveClaimId(null);
        setActiveTab("receipts");
        setStageMessage(`Loaded "${preset.label}" — ready to audit.`);
      } else {
        void runAudit({
          inputMode: preset.inputMode,
          youtubeUrl: preset.youtubeUrl,
          transcriptText: preset.transcriptText,
          demonstrateQuirkLoop: quirkFlag,
        });
      }
    },
    [runAudit, demonstrateQuirkLoop]
  );

  const resetToComposer = useCallback(() => {
    abortRef.current?.abort();
    setIsRunning(false);
    setActivePresetId(null);
    setInputMode("youtube");
    setYoutubeUrl("");
    setTranscriptText("");
    setDemonstrateQuirkLoop(true);
    setClaims([]);
    setReceipts([]);
    setTraces([]);
    setSummary(null);
    setYoutubeId(null);
    setSegments([]);
    setErrorMessage(null);
    setActiveClaimId(null);
    setActiveTab("receipts");
    setShowSourceEditor(false);
    setStageMessage("Ready to audit.");
  }, []);

  // Respect `?preset=...&autostart=1` deep links from Landing Page
  useEffect(() => {
    if (autoStartedRef.current) return;
    const presetParam = searchParams.get("preset");
    const autostart = searchParams.get("autostart") === "1";
    if (!presetParam) return;
    const found = SAMPLE_PRESETS.find((p) => p.id === presetParam);
    if (found) {
      autoStartedRef.current = true;
      selectPreset(found, autostart);
    }
  }, [searchParams, selectPreset]);

  const handleSelectClaim = (claimId: string, sec: number) => {
    setActiveClaimId(claimId);
    setActiveTab("receipts");
    setSeekRequest({ sec, nonce: Date.now() });
  };

  const handleExportReport = () => {
    if (!summary) return;
    const dossier = {
      tool: "VeritasCut",
      generatedAt: new Date().toISOString(),
      source: inputMode === "youtube" ? youtubeUrl : "transcript",
      summary,
      receipts,
      produckTrace: traces,
    };
    const blob = new Blob([JSON.stringify(dossier, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `veritascut-dossier-${Date.now()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1_000);
  };

  const quirkCount = traces.filter(
    (t) => t.phase === "retry" && typeof t.status === "number" && t.status >= 200 && t.status < 300
  ).length;

  const hasActiveSession =
    isRunning || claims.length > 0 || receipts.length > 0 || traces.length > 0 || summary !== null;

  const activePreset = SAMPLE_PRESETS.find((p) => p.id === activePresetId) ?? null;
  const activeSessionTitle =
    activePreset?.label ??
    (inputMode === "youtube"
      ? youtubeUrl.trim() || "YouTube video audit"
      : "Custom timestamped transcript");

  return (
    <div
      ref={workspaceRef}
      className="flex min-h-screen bg-[var(--surface)] text-[var(--ink)] lg:h-screen lg:overflow-hidden"
    >
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SLEEK LEFT SIDEBAR — flat surface, single right hairline, zero box-spam */}
      <aside
        aria-label="Studio controls"
        className={`fixed inset-y-0 left-0 z-50 flex w-[272px] shrink-0 flex-col border-r border-[var(--line)] bg-[var(--sidebar)] transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-[var(--line)] px-6">
          <Link href="/" className="text-base font-semibold tracking-[-0.03em] text-[var(--ink)]">
            VeritasCut
          </Link>
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="p-1 text-[var(--muted)] hover:text-[var(--ink)] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="studio-scroll flex-1 overflow-y-auto px-5 py-6">
          {/* Categorized live sample tapes */}
          <div>
            <div className="text-xs font-medium text-[var(--muted)]">Live sample categories</div>
            <div className="mt-3 space-y-5">
              {(["Markets & Banking", "Tech, OSS & Quirk Loop", "Live YouTube"] as const).map(
                (category) => {
                  const items = SAMPLE_PRESETS.filter((p) => p.category === category);
                  return (
                    <div key={category}>
                      <div className="font-mono-code text-[10px] font-semibold tracking-wide text-[var(--muted)] uppercase">
                        {category}
                      </div>
                      <div className="mt-1.5 divide-y divide-[var(--line)] border-t border-[var(--line)]">
                        {items.map((preset) => {
                          const isSelected = activePresetId === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => selectPreset(preset, false)}
                              className={`group block w-full border-l-2 py-2.5 pl-3 text-left transition-colors duration-150 ${
                                isSelected
                                  ? "border-l-[var(--cobalt)] bg-[var(--surface)]/80 text-[var(--ink)]"
                                  : "border-l-transparent text-[var(--muted)] hover:border-l-[var(--line-strong)] hover:text-[var(--ink)]"
                              }`}
                            >
                              <div className="flex items-baseline justify-between gap-2">
                                <span
                                  className={`text-xs font-medium leading-snug ${
                                    isSelected ? "text-[var(--cobalt)]" : ""
                                  }`}
                                >
                                  {preset.label}
                                </span>
                                <span className="shrink-0 whitespace-nowrap font-mono-code text-[10px] text-[var(--muted)]">
                                  {preset.badge}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          {/* Execution controls */}
          <div className="mt-6 border-t border-[var(--line)] pt-6 space-y-4">
            <div className="text-xs font-medium text-[var(--muted)]">Router controls</div>

            <label className="flex cursor-pointer items-start justify-between gap-3">
              <span>
                <span className="block text-xs font-medium text-[var(--ink)]">
                  Live Produck MCP
                </span>
                <span className="block text-[11px] text-[var(--muted)]">
                  Turn off to replay local cache (0 credits)
                </span>
              </span>
              <input
                id="live-mcp-toggle"
                name="liveMcpMode"
                type="checkbox"
                checked={runMode === "live"}
                onChange={(e) => setRunMode(e.target.checked ? "live" : "replay")}
                className="mt-0.5 h-4 w-4 accent-[var(--ink)]"
              />
            </label>

            <label className="flex cursor-pointer items-start justify-between gap-3">
              <span>
                <span className="block text-xs font-medium text-[var(--ink)]">
                  Demonstrate Quirk Loop
                </span>
                <span className="block text-[11px] text-[var(--muted)]">
                  Show live 400/502 -&gt; fix -&gt; retry diffs on YouTube &amp; Weather
                </span>
              </span>
              <input
                id="quirk-loop-toggle"
                name="demonstrateQuirkLoop"
                type="checkbox"
                checked={demonstrateQuirkLoop}
                onChange={(e) => setDemonstrateQuirkLoop(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--ink)]"
              />
            </label>
          </div>

          {/* Flat telemetry ledger */}
          <div className="mt-6 border-t border-[var(--line)] pt-6">
            <div className="text-xs font-medium text-[var(--muted)]">Run telemetry</div>
            <dl className="mt-2.5 divide-y divide-[var(--line)] text-xs">
              <div className="flex justify-between py-2">
                <dt className="text-[var(--muted)]">MCP calls</dt>
                <dd className="font-mono-code font-medium text-[var(--ink)]">
                  {summary?.mcpCalls ?? traces.filter((t) => t.mcpTool !== "cache").length}
                </dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-[var(--muted)]">Providers hit</dt>
                <dd className="font-mono-code font-medium text-[var(--ink)]">
                  {summary?.providersUsed.length ??
                    new Set(traces.map((t) => t.provider).filter(Boolean)).size}
                </dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-[var(--muted)]">Quirks healed</dt>
                <dd className="font-mono-code font-medium text-[var(--quirk)]">
                  {summary?.quirkRecoveries ?? quirkCount}
                </dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-[var(--muted)]">Mode</dt>
                <dd className="font-mono-code text-[var(--ink)]">{summary?.mode ?? runMode}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="border-t border-[var(--line)] px-5 py-3.5 text-[11px] text-[var(--muted)]">
          <Link href="/" className="editorial-link hover:text-[var(--ink)]">
            Back to overview
          </Link>
        </div>
      </aside>

      {/* MAIN FORENSICS DESK — locked viewport shell on desktop; only inner content pane scrolls */}
      <div id="main-content" className="flex min-w-0 flex-1 flex-col lg:h-screen lg:overflow-hidden">
        {/* Quiet Utility Top Bar (never holds raw inputs — keeps workspace chrome distinct from the composer) */}
        <header
          data-studio-fade
          className="sticky top-0 z-20 shrink-0 border-b border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-sm lg:static"
        >
          <div className="flex min-h-14 flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-8">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                aria-label="Open sidebar"
                onClick={() => setSidebarOpen(true)}
                className="p-1.5 text-[var(--ink)] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <span className="font-mono-code text-[11px] font-medium tracking-wide text-[var(--muted)] uppercase">
                Studio
              </span>
              {hasActiveSession && (
                <>
                  <span className="text-[var(--line-strong)]">/</span>
                  <span className="truncate text-sm font-medium text-[var(--ink)]">
                    {activeSessionTitle}
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hasActiveSession && !isRunning && (
                <>
                  <button
                    type="button"
                    onClick={resetToComposer}
                    className="btn-press inline-flex h-8 items-center gap-1.5 border border-[var(--line-strong)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    New audit
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSourceEditor((s) => !s)}
                    className={`btn-press inline-flex h-8 items-center gap-1.5 border px-3 text-xs font-medium transition-colors ${
                      showSourceEditor
                        ? "border-[var(--cobalt)] text-[var(--cobalt)]"
                        : "border-[var(--line-strong)] text-[var(--muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    {showSourceEditor ? "Hide source" : "Edit source"}
                  </button>
                </>
              )}

              {isRunning && (
                <button
                  type="button"
                  onClick={() => abortRef.current?.abort()}
                  className="btn-press inline-flex h-8 items-center gap-1.5 border border-[var(--diverge)] px-3.5 text-xs font-medium text-[var(--diverge)]"
                >
                  Stop
                </button>
              )}

              {summary && !isRunning && (
                <>
                  <button
                    type="button"
                    onClick={() => void runAudit({ mode: "replay" })}
                    title="Replay instantaneously from local cache (0 credits)"
                    className="btn-press inline-flex h-8 items-center gap-1.5 border border-[var(--line-strong)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Replay
                  </button>
                  <button
                    type="button"
                    onClick={handleExportReport}
                    title="Download complete forensic receipts + Produck MCP trace JSON"
                    className="btn-press inline-flex h-8 items-center gap-1.5 bg-[var(--ink)] px-3 text-xs font-medium text-white hover:bg-[#1e293b]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export JSON
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Live status ribbon (only shown when an audit is running, finished, or errored) */}
          {(hasActiveSession || errorMessage) && (
            <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] bg-[var(--paper)] px-6 py-2 text-xs sm:px-8">
              <div className="flex items-center gap-2 text-[var(--muted)]">
                {isRunning ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--cobalt)]" />
                ) : (
                  <span
                    className={`h-2 w-2 rounded-full ${
                      errorMessage
                        ? "bg-[var(--diverge)]"
                        : summary
                          ? "bg-[var(--match)]"
                          : "bg-[var(--line-strong)]"
                    }`}
                  />
                )}
                <span className={errorMessage ? "font-medium text-[var(--diverge)]" : ""}>
                  {errorMessage ?? stageMessage}
                </span>
                {isRunning && (
                  <span className="font-mono-code text-[11px] text-[var(--cobalt)]">
                    {elapsedSec.toFixed(1)}s
                  </span>
                )}
              </div>

              {summary ? (
                <div className="flex items-center gap-4 font-mono-code text-[11px]">
                  <span className="text-[var(--match)]">{summary.matches} match</span>
                  <span className="text-[var(--diverge)]">{summary.diverges} diverge</span>
                  <span className="text-[var(--quirk)]">{summary.unverifiable} unverifiable</span>
                </div>
              ) : isRunning ? (
                <div className="hidden items-center gap-3 font-mono-code text-[11px] sm:flex">
                  <span
                    className={
                      traces.some((t) => t.phase === "find")
                        ? "text-[var(--cobalt)]"
                        : "text-[var(--muted)]"
                    }
                  >
                    01 Find
                  </span>
                  <span className="text-[var(--line-strong)]">/</span>
                  <span
                    className={
                      traces.some((t) => t.phase === "call")
                        ? "text-[var(--ink)]"
                        : "text-[var(--muted)]"
                    }
                  >
                    02 Call
                  </span>
                  <span className="text-[var(--line-strong)]">/</span>
                  <span
                    className={
                      traces.some((t) => t.phase === "quirk_fix" || t.phase === "retry")
                        ? "text-[var(--quirk)]"
                        : "text-[var(--muted)]"
                    }
                  >
                    03 Learn
                  </span>
                </div>
              ) : null}

              {/* Indeterminate progress sweep while audit runs */}
              {isRunning && (
                <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] overflow-hidden bg-transparent">
                  <div className="animate-timeline-scan h-full w-1/4 bg-[var(--cobalt)]" />
                </div>
              )}
            </div>
          )}
        </header>

        {/* Collapsible Inset Source Editor (when user clicks "Edit source" during an active session) */}
        {hasActiveSession && showSourceEditor && (
          <div className="shrink-0 border-b border-[var(--line)] bg-[var(--paper)] px-6 py-4 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-4 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setInputMode("youtube")}
                  className={`inline-flex items-center gap-1.5 border-b-2 pb-1 transition-colors ${
                    inputMode === "youtube"
                      ? "border-[var(--ink)] text-[var(--ink)]"
                      : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <Video className="h-3.5 w-3.5" />
                  YouTube URL
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode("transcript")}
                  className={`inline-flex items-center gap-1.5 border-b-2 pb-1 transition-colors ${
                    inputMode === "transcript"
                      ? "border-[var(--ink)] text-[var(--ink)]"
                      : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  Timestamped transcript
                </button>
              </div>
              <button
                type="button"
                onClick={() => void runAudit()}
                className="btn-press inline-flex h-8 items-center gap-1.5 bg-[var(--ink)] px-4 text-xs font-medium text-white hover:bg-[#1e293b]"
              >
                <Play className="h-3 w-3 fill-current" />
                Re-run audit
              </button>
            </div>

            {inputMode === "youtube" ? (
              <input
                id="edit-youtube-url-input"
                name="editYoutubeUrl"
                type="url"
                value={youtubeUrl}
                onChange={(e) => {
                  setYoutubeUrl(e.target.value);
                  setActivePresetId(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && youtubeUrl.trim()) void runAudit();
                }}
                placeholder="https://www.youtube.com/watch?v=..."
                aria-label="Edit YouTube video URL"
                className="mt-3 h-10 w-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--cobalt)] focus:outline-none"
              />
            ) : (
              <textarea
                id="edit-transcript-input"
                name="editTranscriptText"
                rows={4}
                value={transcriptText}
                onChange={(e) => {
                  setTranscriptText(e.target.value);
                  setActivePresetId(null);
                }}
                placeholder="[00:15] Paste timestamped transcript lines..."
                aria-label="Edit timestamped transcript"
                className="studio-scroll mt-3 w-full border border-[var(--line-strong)] bg-[var(--surface)] p-3 font-mono-code text-xs leading-relaxed text-[var(--ink)] focus:border-[var(--cobalt)] focus:outline-none"
              />
            )}
          </div>
        )}

        {/* IDLE LANDING CANVAS: Centered Inset Audit Composer */}
        {!hasActiveSession ? (
          <div className="studio-scroll flex min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto my-auto w-full max-w-[780px] px-6 py-12 sm:px-10">
              <div className="font-mono-code text-[11px] font-medium tracking-wide text-[var(--cobalt)] uppercase">
                Produck Hosted MCP · 16 Live APIs · Find · Call · Learn
              </div>
              <h1 className="mt-2 font-display text-4xl tracking-[-0.025em] text-[var(--ink)] sm:text-[42px]">
                Audit any YouTube video or transcript.
              </h1>
              <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-[var(--muted)]">
                Nothing is pre-loaded. Paste a public YouTube link or a timestamped transcript
                below, or pick a categorized sample from the sidebar to verify live.
              </p>

              {/* Grounded Inset Audit Composer — clearly framed inside the workspace, never mistaken for a navbar */}
              <div className="mt-7 border border-[var(--line-strong)] bg-[var(--paper)] transition-colors focus-within:border-[var(--cobalt)]">
                {/* Composer mode header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface)] px-4 pt-2.5 sm:px-5">
                  <div className="flex items-center gap-6">
                    <button
                      type="button"
                      onClick={() => {
                        setInputMode("youtube");
                        if (activePreset?.inputMode !== "youtube") setActivePresetId(null);
                      }}
                      className={`inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-xs font-medium transition-colors ${
                        inputMode === "youtube"
                          ? "border-[var(--ink)] text-[var(--ink)]"
                          : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]"
                      }`}
                    >
                      <Video className="h-3.5 w-3.5" />
                      YouTube URL
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInputMode("transcript");
                        if (activePreset?.inputMode !== "transcript") setActivePresetId(null);
                      }}
                      className={`inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-xs font-medium transition-colors ${
                        inputMode === "transcript"
                          ? "border-[var(--ink)] text-[var(--ink)]"
                          : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]"
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Timestamped transcript
                    </button>
                  </div>

                  <span className="pb-2.5 font-mono-code text-[11px] text-[var(--muted)]">
                    {activePreset
                      ? `Loaded: ${activePreset.label}`
                      : inputMode === "youtube"
                        ? "English · Hindi · Hinglish"
                        : "Format: [MM:SS] Claim quote"}
                  </span>
                </div>

                {/* Composer input body */}
                {inputMode === "youtube" ? (
                  <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
                    <input
                      id="youtube-url-input"
                      name="youtubeUrl"
                      type="url"
                      value={youtubeUrl}
                      onChange={(e) => {
                        setYoutubeUrl(e.target.value);
                        setActivePresetId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && youtubeUrl.trim()) {
                          void runAudit();
                        }
                      }}
                      placeholder="https://www.youtube.com/watch?v=..."
                      aria-label="YouTube video URL"
                      className="h-11 min-w-0 flex-1 border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--cobalt)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void runAudit()}
                      className="btn-press inline-flex h-11 shrink-0 items-center justify-center gap-2 bg-[var(--ink)] px-6 text-xs font-medium text-white hover:bg-[#1e293b]"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Run audit
                    </button>
                  </div>
                ) : (
                  <div className="p-4 sm:p-5">
                    <textarea
                      id="transcript-input"
                      name="transcriptText"
                      rows={5}
                      value={transcriptText}
                      onChange={(e) => {
                        setTranscriptText(e.target.value);
                        setActivePresetId(null);
                      }}
                      placeholder="[00:15] Paste timestamped transcript lines with financial, crypto, OSS, or research claims..."
                      aria-label="Timestamped transcript"
                      className="studio-scroll w-full border border-[var(--line-strong)] bg-[var(--surface)] p-3.5 font-mono-code text-xs leading-relaxed text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--cobalt)] focus:outline-none"
                    />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono-code text-[11px] text-[var(--muted)]">
                        {transcriptText.trim()
                          ? `${transcriptText.trim().split("\n").length} lines ready`
                          : "Paste any transcript or pick a sample from the sidebar"}
                      </span>
                      <button
                        type="button"
                        onClick={() => void runAudit()}
                        className="btn-press inline-flex h-10 items-center gap-2 bg-[var(--ink)] px-6 text-xs font-medium text-white hover:bg-[#1e293b]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        Run audit
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* ACTIVE / COMPLETED AUDIT DESK: Asymmetric Broadcast Split + Independent Scroll */
          <div className={`flex min-h-0 flex-1 flex-col ${youtubeId ? "xl:flex-row" : ""}`}>
            <div className={youtubeId ? "shrink-0 xl:w-[430px] xl:min-h-0" : "shrink-0"}>
              <VideoTimeline
                youtubeId={youtubeId}
                durationSec={durationSec}
                claims={claims}
                receipts={receipts}
                activeClaimId={activeClaimId}
                isRunning={isRunning}
                seekRequest={seekRequest}
                onSelectClaim={handleSelectClaim}
                variant={youtubeId ? "monitor" : "horizontal"}
              />
            </div>

            {/* Right Forensic Ledger (full viewport height when side-by-side) */}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              {/* Underlined Tab Bar */}
              <div
                role="tablist"
                aria-label="Audit views"
                className="flex shrink-0 items-center justify-between border-b border-[var(--line)] px-6 sm:px-8"
              >
                <div className="flex items-center gap-7">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "receipts"}
                    onClick={() => setActiveTab("receipts")}
                    className={`border-b-2 py-3.5 text-sm font-medium transition-colors duration-150 ${
                      activeTab === "receipts"
                        ? "border-[var(--ink)] text-[var(--ink)]"
                        : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    Claim receipts
                    {claims.length > 0 && (
                      <span className="ml-2 font-mono-code text-xs text-[var(--muted)]">
                        {receipts.length}/{claims.length}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "trace"}
                    onClick={() => setActiveTab("trace")}
                    className={`border-b-2 py-3.5 text-sm font-medium transition-colors duration-150 ${
                      activeTab === "trace"
                        ? "border-[var(--ink)] text-[var(--ink)]"
                        : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    Produck Find · Call · Learn trace
                    {traces.length > 0 && (
                      <span className="ml-2 font-mono-code text-xs text-[var(--muted)]">
                        {traces.length}
                      </span>
                    )}
                  </button>
                </div>

                {segments.length > 0 && (
                  <span className="hidden font-mono-code text-[11px] text-[var(--muted)] sm:inline">
                    {segments.length} segments indexed
                  </span>
                )}
              </div>

              {/* Independent scrollable tab content pane */}
              <div className="studio-scroll min-h-0 flex-1 lg:overflow-y-auto">
                {activeTab === "receipts" ? (
                  <ReceiptList
                    claims={claims}
                    receipts={receipts}
                    activeClaimId={activeClaimId}
                    isRunning={isRunning}
                    onSelectClaim={handleSelectClaim}
                  />
                ) : (
                  <TraceDrawer traces={traces} isRunning={isRunning} />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
