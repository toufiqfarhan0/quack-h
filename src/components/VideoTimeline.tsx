"use client";

import { useEffect, useRef } from "react";
import type { ClaimReceipt, ExtractedClaim } from "@/lib/types";
import { formatTimestamp } from "@/lib/youtube";

interface VideoTimelineProps {
  readonly youtubeId: string | null;
  readonly durationSec: number;
  readonly claims: readonly ExtractedClaim[];
  readonly receipts: readonly ClaimReceipt[];
  readonly activeClaimId: string | null;
  readonly isRunning?: boolean;
  readonly seekRequest: { readonly sec: number; readonly nonce: number } | null;
  readonly onSelectClaim: (claimId: string, sec: number) => void;
  readonly variant?: "horizontal" | "monitor";
}

export function VideoTimeline({
  youtubeId,
  durationSec,
  claims,
  receipts,
  activeClaimId,
  isRunning = false,
  seekRequest,
  onSelectClaim,
  variant = "horizontal",
}: VideoTimelineProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!seekRequest || !youtubeId || !iframeRef.current?.contentWindow) return;
    try {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({
          event: "command",
          func: "seekTo",
          args: [seekRequest.sec, true],
        }),
        "https://www.youtube.com"
      );
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: "command", func: "playVideo", args: [] }),
        "https://www.youtube.com"
      );
    } catch {
      // Ignore cross-origin frame message errors if player is still booting
    }
  }, [seekRequest, youtubeId]);

  const receiptById = new Map(receipts.map((r) => [r.claim.id, r]));
  const safeDuration = Math.max(durationSec, ...claims.map((c) => c.timestampSec + 10), 60);
  const isMonitor = variant === "monitor";
  const activeClaim = claims.find((c) => c.id === activeClaimId) ?? null;
  const activePct = activeClaim
    ? Math.min(97, Math.max(3, (activeClaim.timestampSec / safeDuration) * 100))
    : null;
  const verifiedRatio = claims.length > 0 ? (receipts.length / claims.length) * 100 : 0;

  return (
    <section
      aria-label="Video and forensic timeline"
      className={
        isMonitor
          ? "flex h-full flex-col border-b border-[var(--line)] bg-[var(--paper)] xl:border-r xl:border-b-0"
          : "shrink-0 border-b border-[var(--line)] bg-[var(--surface)]"
      }
    >
      {youtubeId ? (
        <div className="shrink-0 bg-[var(--obsidian)]">
          <div
            className={
              isMonitor
                ? "aspect-video w-full"
                : "mx-auto aspect-video max-h-[240px] w-full max-w-[426px]"
            }
          >
            <iframe
              ref={iframeRef}
              title="Audited YouTube video"
              src={`https://www.youtube.com/embed/${youtubeId}?enablejsapi=1&rel=0`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      ) : null}

      {/* Forensic timeline scrubber — clickable verdict pins */}
      <div className={`px-5 py-4 sm:px-6 ${isMonitor ? "min-h-0 flex-1 overflow-y-auto studio-scroll" : ""}`}>
        <div className="flex items-center justify-between text-xs text-[var(--muted)]">
          <span className="inline-flex items-center gap-2 font-medium text-[var(--ink)]">
            Timeline scrubber
            {isRunning && (
              <span className="font-mono-code text-[11px] font-normal text-[var(--cobalt)]">
                scanning...
              </span>
            )}
            {!isRunning && claims.length > 0 ? ` (${claims.length} pinned)` : ""}
          </span>
          <span className="font-mono-code">
            {activeClaim ? formatTimestamp(activeClaim.timestampSec) : "00:00"} /{" "}
            {formatTimestamp(safeDuration)}
          </span>
        </div>

        <div className="relative mt-4 h-8 select-none">
          {/* Base track */}
          <div className="absolute top-1/2 right-0 left-0 h-[2px] -translate-y-1/2 overflow-hidden bg-[var(--line-strong)]">
            {/* Resolved verification progress fill */}
            {claims.length > 0 && (
              <div
                style={{ width: `${verifiedRatio}%` }}
                className="h-full bg-[var(--ink)]/35 transition-[width] duration-300 ease-out"
              />
            )}
            {/* Active scanning beam while audit is running */}
            {isRunning && (
              <div className="animate-timeline-scan absolute inset-y-0 left-0 w-1/4 bg-[var(--cobalt)]" />
            )}
          </div>

          {/* Smooth gliding playhead line to active clicked claim */}
          {activePct !== null && (
            <div
              style={{ left: `${activePct}%` }}
              className="pointer-events-none absolute top-0.5 bottom-0.5 w-[2px] -translate-x-1/2 bg-[var(--cobalt)]/45 transition-[left] duration-300 ease-out"
            />
          )}

          {claims.map((claim, idx) => {
            const pct = Math.min(97, Math.max(3, (claim.timestampSec / safeDuration) * 100));
            const receipt = receiptById.get(claim.id);
            const isActive = activeClaimId === claim.id;
            const isPending = isRunning && !receipt;

            let pinColor = "bg-[var(--cobalt)]";
            if (receipt?.verdict === "matches") pinColor = "bg-[var(--match)]";
            else if (receipt?.verdict === "diverges") pinColor = "bg-[var(--diverge)]";
            else if (receipt?.verdict === "unverifiable") pinColor = "bg-[var(--quirk)]";

            return (
              <button
                key={claim.id}
                type="button"
                onClick={() => onSelectClaim(claim.id, claim.timestampSec)}
                style={{ left: `${pct}%`, animationDelay: `${idx * 45}ms` }}
                title={`${formatTimestamp(claim.timestampSec)} — ${claim.entity}: ${claim.claimedValue}`}
                className="btn-press animate-pin-pop group absolute top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center focus-visible:outline-2 focus-visible:outline-[var(--cobalt)]"
              >
                {/* Sonar pulse halo while pending verification or selected */}
                {(isPending || isActive) && (
                  <span
                    className={`animate-pin-sonar pointer-events-none absolute h-3 w-3 rounded-full ${pinColor}`}
                  />
                )}
                <span
                  className={`relative block rounded-full transition-[transform,background-color] duration-200 ease-out ${pinColor} ${
                    isActive
                      ? "h-3.5 w-3.5 ring-4 ring-[var(--ink)]/15"
                      : "h-2.5 w-2.5 group-hover:scale-125"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {claims.length > 0 && (
          <div
            className={
              isMonitor
                ? "mt-3 divide-y divide-[var(--line)] border-t border-[var(--line)]"
                : "mt-1.5 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[var(--muted)]"
            }
          >
            {claims.map((claim) => {
              const receipt = receiptById.get(claim.id);
              const isActive = activeClaimId === claim.id;

              let dotColor = "bg-[var(--cobalt)]";
              if (receipt?.verdict === "matches") dotColor = "bg-[var(--match)]";
              else if (receipt?.verdict === "diverges") dotColor = "bg-[var(--diverge)]";
              else if (receipt?.verdict === "unverifiable") dotColor = "bg-[var(--quirk)]";

              if (isMonitor) {
                return (
                  <button
                    key={claim.id}
                    type="button"
                    onClick={() => onSelectClaim(claim.id, claim.timestampSec)}
                    className={`flex w-full items-center justify-between gap-3 py-2.5 text-left text-xs transition-colors duration-150 hover:text-[var(--ink)] ${
                      isActive ? "font-semibold text-[var(--ink)]" : "text-[var(--muted)]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`} />
                      <span className="font-mono-code shrink-0 text-[11px] text-[var(--cobalt)]">
                        {formatTimestamp(claim.timestampSec)}
                      </span>
                      <span className="truncate">{claim.entity}</span>
                    </span>
                    {receipt && (
                      <span className="font-mono-code shrink-0 text-[11px] text-[var(--ink)]">
                        {receipt.primaryValue}
                      </span>
                    )}
                  </button>
                );
              }

              return (
                <button
                  key={claim.id}
                  type="button"
                  onClick={() => onSelectClaim(claim.id, claim.timestampSec)}
                  className={`inline-flex items-center gap-1.5 py-0.5 transition-colors duration-150 hover:text-[var(--ink)] ${
                    isActive ? "font-semibold text-[var(--ink)]" : ""
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                  <span className="font-mono-code text-[11px]">
                    {formatTimestamp(claim.timestampSec)}
                  </span>
                  <span className="max-w-[155px] truncate">{claim.entity}</span>
                  {receipt?.quirkRecovered && (
                    <span className="font-mono-code text-[10px] text-[var(--quirk)]">
                      [healed]
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
