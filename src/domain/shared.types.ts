/**
 * shared.types.ts
 * Common types reused across both the news and options domains.
 * Includes the generic raw API response wrapper, source metadata, and ticker mentions.
 */

// ── Source metadata ──────────────────────────────────────────────

/** Describes where and when an upstream API response was fetched. */
export interface SourceInfo {
  url: string;
  fetchedAt: Date;
  httpStatus: number;
}

/** Generic wrapper returned by every adapter – raw upstream JSON + fetch metadata. */
export interface RawApiResponse<T> {
  data: T;
  source: SourceInfo;
}

// ── Shared small types ───────────────────────────────────────────

/** A ticker symbol mentioned in a news story, with a directional signal. */
export interface TickerMention {
  symbol: string;
  direction: "up" | "down" | string; // API may return other values in the future
}
