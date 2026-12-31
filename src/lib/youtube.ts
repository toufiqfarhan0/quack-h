import type { TranscriptSegment } from "./types";

const MAX_TRANSCRIPT_CHARS = 8_500;

export function extractYoutubeId(input: string): string | null {
  const trimmed = input.trim();
  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = url.pathname.slice(1).split("/")[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      const v = url.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split("/").filter(Boolean);
      if ((parts[0] === "shorts" || parts[0] === "embed" || parts[0] === "live") && parts[1]) {
        return /^[a-zA-Z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function formatTimestamp(totalSec: number): string {
  const clamped = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function parseTimestampToSec(token: string): number | null {
  const parts = token.split(":").map((n) => Number(n));
  if (parts.some((n) => Number.isNaN(n) || n < 0)) return null;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
}

/**
 * Parses manual transcripts with optional `[00:42]` or `01:15 -` timestamp prefixes
 * into structured segments. Falls back to 12-second synthetic beats if un-timestamped.
 */
export function parseManualTranscript(raw: string): readonly TranscriptSegment[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const segments: TranscriptSegment[] = [];
  let cursorSec = 0;

  for (const line of lines) {
    const match = line.match(/^\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s*[-–—]?\s*(.+)$/);
    if (match) {
      const parsed = parseTimestampToSec(match[1]);
      const sec = parsed ?? cursorSec;
      segments.push({
        offsetMs: sec * 1000,
        durationMs: 12_000,
        text: match[2].trim(),
      });
      cursorSec = sec + 12;
    } else {
      segments.push({
        offsetMs: cursorSec * 1000,
        durationMs: 12_000,
        text: line,
      });
      cursorSec += 12;
    }
  }

  return segments;
}

/**
 * Formats timestamped transcript text within a safe character budget so Groq
 * never exceeds its 8,000 TPM free-tier limit.
 */
export function buildCompactTranscriptText(
  segments: readonly TranscriptSegment[],
  maxChars: number = MAX_TRANSCRIPT_CHARS
): string {
  const formatted = segments.map(
    (s) => `[${formatTimestamp(s.offsetMs / 1000)}] ${s.text.replace(/\s+/g, " ").trim()}`
  );
  const full = formatted.join("\n");
  if (full.length <= maxChars) return full;

  // Prefer segments whose SPOKEN TEXT (excluding the [MM:SS] timestamp) contains numbers,
  // currency symbols, or domain keywords when compacting long videos.
  const denseSegments = segments.filter((s) =>
    /[\d$₹€%]|CVE|TVL|NSE|API|paper|billion|million|thousand|star|price|rate|lei|sec\b/i.test(
      s.text
    )
  );
  const denseLines = denseSegments.map(
    (s) => `[${formatTimestamp(s.offsetMs / 1000)}] ${s.text.replace(/\s+/g, " ").trim()}`
  );
  const candidate = denseLines.length >= 6 ? denseLines.join("\n") : full;
  return candidate.slice(0, maxChars);
}

export function getTranscriptDurationSec(segments: readonly TranscriptSegment[]): number {
  if (segments.length === 0) return 60;
  const last = segments[segments.length - 1];
  return Math.max(30, Math.ceil((last.offsetMs + last.durationMs) / 1000));
}
