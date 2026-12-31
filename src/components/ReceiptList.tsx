"use client";

import { ChevronDown, ChevronUp, ExternalLink, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { ClaimReceipt, ExtractedClaim } from "@/lib/types";
import { formatTimestamp } from "@/lib/youtube";

interface ReceiptListProps {
  readonly claims: readonly ExtractedClaim[];
  readonly receipts: readonly ClaimReceipt[];
  readonly activeClaimId: string | null;
  readonly isRunning: boolean;
  readonly onSelectClaim: (claimId: string, sec: number) => void;
}

function verdictMeta(verdict: ClaimReceipt["verdict"]) {
  if (verdict === "matches") {
    return {
      label: "Matches data",
      dotClass: "bg-[var(--match)]",
      textClass: "text-[var(--match)]",
      railClass: "border-l-[var(--match)]",
    };
  }
  if (verdict === "diverges") {
    return {
      label: "Diverges",
      dotClass: "bg-[var(--diverge)]",
      textClass: "text-[var(--diverge)]",
      railClass: "border-l-[var(--diverge)]",
    };
  }
  return {
    label: "Unverifiable",
    dotClass: "bg-[var(--quirk)]",
    textClass: "text-[var(--quirk)]",
    railClass: "border-l-[var(--quirk)]",
  };
}

export function ReceiptList({
  claims,
  receipts,
  activeClaimId,
  isRunning,
  onSelectClaim,
}: ReceiptListProps) {
  const [expandedJson, setExpandedJson] = useState<Record<string, boolean>>({});
  const receiptById = new Map(receipts.map((r) => [r.claim.id, r]));

  useEffect(() => {
    setExpandedJson({});
  }, [claims]);

  if (claims.length === 0 && isRunning) {
    return (
      <div className="divide-y divide-[var(--line)]" aria-busy="true" aria-label="Extracting claims">
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="px-6 py-5 sm:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="skeleton-line h-3.5 w-11" />
                <div className="skeleton-line h-3.5 w-36" />
              </div>
              <div className="skeleton-line h-3.5 w-24" />
            </div>
            <div className="skeleton-line mt-3.5 h-3.5 w-4/5" />
            <div className="skeleton-line mt-2 h-3 w-2/5" />
          </div>
        ))}
      </div>
    );
  }

  if (claims.length === 0 && !isRunning) {
    return (
      <div className="px-6 py-16 sm:px-8">
        <p className="font-display text-3xl tracking-[-0.02em] text-[var(--ink)]">
          No audit tape loaded yet.
        </p>
        <p className="mt-2.5 max-w-[52ch] text-sm leading-relaxed text-[var(--muted)]">
          Select one of the sample tapes in the sidebar, paste any YouTube URL, or drop in a
          timestamped transcript above. VeritasCut extracts concrete claims and checks every number
          against live Produck APIs.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[var(--line)]">
      {claims.map((claim) => {
        const receipt = receiptById.get(claim.id);
        const isActive = activeClaimId === claim.id;
        const isExpanded = Boolean(expandedJson[claim.id]);
        const meta = receipt ? verdictMeta(receipt.verdict) : null;

        return (
          <article
            key={claim.id}
            className={`animate-row-enter border-l-2 px-6 py-5 transition-colors duration-150 sm:px-8 ${
              meta ? meta.railClass : "border-l-[var(--cobalt)]/40"
            } ${isActive ? "bg-[var(--paper)]" : "bg-[var(--surface)]"}`}
          >
            {/* Top row: timestamp + subject + verdict */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectClaim(claim.id, claim.timestampSec)}
                  className="btn-press font-mono-code text-xs font-semibold text-[var(--cobalt)] underline-offset-4 hover:underline"
                >
                  {formatTimestamp(claim.timestampSec)}
                </button>
                <span className="text-sm font-semibold tracking-[-0.01em] text-[var(--ink)]">
                  {claim.entity}
                </span>
                <span className="font-mono-code text-[11px] text-[var(--muted)]">
                  {claim.symbolOrId}
                </span>
              </div>

              <div className="flex items-center gap-3">
                {receipt?.quirkRecovered && (
                  <span className="font-mono-code text-[11px] font-medium text-[var(--quirk)]">
                    Quirk self-healed
                  </span>
                )}
                {meta ? (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${meta.textClass}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                    {meta.label}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 font-mono-code text-xs text-[var(--cobalt)]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Verifying via Produck MCP...
                  </span>
                )}
              </div>
            </div>

            {/* Speaker quote */}
            <p className="mt-2.5 max-w-[74ch] text-sm leading-relaxed text-[var(--ink)]">
              &ldquo;{claim.quote}&rdquo;
            </p>

            {/* Asymmetric Claimed vs Primary Proof Ledger */}
            {receipt && (
              <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[var(--line)] pt-3.5 sm:grid-cols-12 sm:items-baseline">
                <div className="sm:col-span-4">
                  <div className="text-[11px] text-[var(--muted)]">Speaker claimed</div>
                  <div className="mt-0.5 text-sm font-medium text-[var(--ink)]">
                    {claim.claimedValue}
                  </div>
                </div>

                <div className="sm:col-span-4">
                  <div className="text-[11px] text-[var(--muted)]">Primary API returned</div>
                  <div className="mt-0.5 font-mono-code text-base font-semibold tracking-[-0.02em] text-[var(--ink)]">
                    {receipt.primaryValue?.trim() || "Not present in response"}
                  </div>
                </div>

                <div className="sm:col-span-4">
                  <div className="text-[11px] text-[var(--muted)]">Produck route</div>
                  <div className="mt-0.5 font-mono-code text-xs text-[var(--muted)]">
                    {receipt.routeId} ({receipt.authStatus})
                  </div>
                </div>

                <div className="sm:col-span-12">
                  <p className="text-sm leading-relaxed text-[var(--muted)]">
                    {receipt.explanation}
                  </p>
                </div>
              </div>
            )}

            {/* Receipt controls */}
            {receipt && (
              <div className="mt-3 flex flex-wrap items-center gap-5 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedJson((prev) => ({ ...prev, [claim.id]: !prev[claim.id] }))
                  }
                  className="inline-flex items-center gap-1 font-medium text-[var(--ink)] hover:text-[var(--cobalt)]"
                >
                  {isExpanded ? (
                    <>
                      Hide raw JSON receipt <ChevronUp className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    <>
                      Inspect raw JSON receipt <ChevronDown className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>

                {receipt.sourceUrl && (
                  <a
                    href={receipt.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    Primary source <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}

            {receipt && isExpanded && (
              <pre className="studio-scroll mt-3 max-h-64 overflow-auto border-l-2 border-[var(--ink)] bg-[var(--obsidian)] p-4 font-mono-code text-[11px] leading-relaxed text-slate-200">
                {JSON.stringify(receipt.rawReceipt, null, 2)}
              </pre>
            )}
          </article>
        );
      })}
    </div>
  );
}
