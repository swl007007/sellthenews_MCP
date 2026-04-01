/**
 * news.types.ts
 * Types for the three news-related upstream APIs:
 *   - /api/live/recent  (latest news feed)
 *   - /api/wsb/latest   (Wall Street Bets daily analysis)
 *   - /api/search       (keyword search)
 *
 * "Raw" types mirror the upstream JSON exactly.
 * "Domain" types are the cleaned-up shapes our services return.
 */

import type { TickerMention } from "./shared.types.js";

// ═══════════════════════════════════════════════════════════════════
//  RAW upstream types (match the API JSON as-is)
// ═══════════════════════════════════════════════════════════════════

/** A single news item as returned by /api/live/recent or /api/search. */
export interface RawNewsItem {
  id: string;
  title: string;
  bodyHtml: string;
  time: string;                // e.g. "2026-03-31 16:42:29 ET"
  time_ts?: number;            // unix timestamp (present in live/recent, sometimes absent in search)
  url: string;
  source: string;              // e.g. "ft", "bloomberg", "wsj", "nyt"
  sourceLabel: string;         // e.g. "Financial Times"
  coverage: string;
  coverageSlug: string;
  tickers?: Array<{ symbol: string; direction: string }>;
}

/** Top-level response shape for /api/live/recent and /api/search. */
export interface RawNewsFeedResponse {
  ok: boolean;
  data: RawNewsItem[];
  etag: string;
  pinnedPosts: RawNewsItem[];
}

/** The data object inside /api/wsb/latest response. */
export interface RawWsbData {
  id: string;
  html: string;
  markdown: string;
  date: string;                // "YYYY-MM-DD"
  title: string;
  model: string;
  analysisCount: number;
  dataKey: string;
  cost: number;
  progressNew: number;
  progressThreshold: number;
  outputTokens: number;
  totalCost: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  updatedAt: string;
  offset: number;
  hasNewer: boolean;
  hasOlder: boolean;
  runIndex: number;
  totalRuns: number;
  runTimestamps: string[];
}

/** Top-level response shape for /api/wsb/latest. */
export interface RawWsbResponse {
  ok: boolean;
  data: RawWsbData;
}

// ═══════════════════════════════════════════════════════════════════
//  DOMAIN types (what services return to callers)
// ═══════════════════════════════════════════════════════════════════

/** A cleaned-up news story ready for consumers. */
export interface Story {
  id: string;
  title: string;
  bodyHtml: string;
  time: string;
  timestamp: number | null;    // unix ts, null if upstream didn't provide it
  url: string;
  source: string;
  sourceLabel: string;
  coverage: string;
  coverageSlug: string;
  tickers: TickerMention[];
}

/** A page of stories, including any pinned (editorially highlighted) stories. */
export interface StoryFeed {
  stories: Story[];
  pinnedStories: Story[];
  etag: string;
}

/** Cleaned-up WSB daily analysis snapshot. */
export interface WsbSnapshot {
  id: string;
  date: string;
  title: string;
  markdown: string;
  html: string;
  updatedAt: string;
  analysisCount: number;
  hasNewer: boolean;
  hasOlder: boolean;
}

/** A page of search results – same shape as StoryFeed, plus the original query. */
export interface SearchResultPage {
  query: string;
  stories: Story[];
  pinnedStories: Story[];
  etag: string;
}
