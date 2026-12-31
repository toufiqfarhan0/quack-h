export type ClaimDomain =
  | "us_stock"
  | "india_stock"
  | "crypto"
  | "defi"
  | "fx"
  | "security_cve"
  | "github_repo"
  | "webpage_url"
  | "encyclopedia"
  | "company_entity"
  | "research_paper"
  | "weather"
  | "web_fact";

export type VerdictStatus = "matches" | "diverges" | "unverifiable";

export interface TranscriptSegment {
  readonly offsetMs: number;
  readonly durationMs: number;
  readonly text: string;
}

export interface ExtractedClaim {
  readonly id: string;
  readonly timestampSec: number;
  readonly quote: string;
  readonly domain: ClaimDomain;
  readonly entity: string;
  readonly symbolOrId: string;
  readonly claimedValue: string;
  readonly referenceDate?: string;
  readonly searchIntent: string;
}

export type TracePhase = "find" | "call" | "quirk_fix" | "retry" | "cache_hit";

export interface ProduckTraceEvent {
  readonly id: string;
  readonly claimId: string | null;
  readonly phase: TracePhase;
  readonly mcpTool: "search" | "execute" | "cache" | "fallback";
  readonly title: string;
  readonly provider?: string;
  readonly routeId?: string;
  readonly status?: number;
  readonly latencyMs: number;
  readonly discoveredCount?: number;
  readonly learnedQuirksCount?: number;
  readonly learnedQuirks?: readonly string[];
  readonly rankedProviders?: readonly string[];
  readonly candidates?: readonly {
    readonly routeId: string;
    readonly authStatus: string;
  }[];
  readonly quirkDetail?: {
    readonly originalError: string;
    readonly beforePayload: Record<string, unknown>;
    readonly afterPayload: Record<string, unknown>;
    readonly fixSummary: string;
  };
  readonly codeSnippet?: string;
  readonly summary: string;
  readonly timestamp: string;
}

export interface ClaimReceipt {
  readonly claim: ExtractedClaim;
  readonly verdict: VerdictStatus;
  readonly confidence: "high" | "medium" | "low";
  readonly headline: string;
  readonly primaryValue: string;
  readonly explanation: string;
  readonly provider: string;
  readonly routeId: string;
  readonly authStatus: string;
  readonly quirkRecovered: boolean;
  readonly sourceUrl?: string;
  readonly rawReceipt: unknown;
}

export interface AuditSummary {
  readonly totalClaims: number;
  readonly matches: number;
  readonly diverges: number;
  readonly unverifiable: number;
  readonly providersUsed: readonly string[];
  readonly routesDiscovered: number;
  readonly quirkRecoveries: number;
  readonly mcpCalls: number;
  readonly cacheHits: number;
  readonly elapsedMs: number;
  readonly groqModelUsed: string;
  readonly mode: "live" | "replay";
}

export type SampleCategory =
  | "Markets & Banking"
  | "Tech, OSS & Quirk Loop"
  | "Live YouTube";

export interface SamplePreset {
  readonly id: string;
  readonly category: SampleCategory;
  readonly label: string;
  readonly badge: string;
  readonly description: string;
  readonly youtubeUrl?: string;
  readonly inputMode: "youtube" | "transcript";
  readonly transcriptText?: string;
  readonly demonstrateQuirkLoop?: boolean;
}

export type AuditStreamEvent =
  | { readonly type: "stage"; readonly stage: string; readonly message: string }
  | {
      readonly type: "transcript";
      readonly source: "supadata_mcp" | "manual_transcript" | "cache";
      readonly youtubeId: string | null;
      readonly durationSec: number;
      readonly segmentCount: number;
      readonly segments: readonly TranscriptSegment[];
    }
  | { readonly type: "claims"; readonly claims: readonly ExtractedClaim[] }
  | { readonly type: "trace"; readonly trace: ProduckTraceEvent }
  | { readonly type: "receipt"; readonly receipt: ClaimReceipt }
  | { readonly type: "summary"; readonly summary: AuditSummary }
  | { readonly type: "error"; readonly message: string }
  | { readonly type: "done" };
