/**
 * news.adapters.ts
 * Adapter interfaces and stub implementations for the three news-related APIs:
 *   - /api/live/recent  → LiveRecentAdapter
 *   - /api/wsb/latest   → WsbLatestAdapter
 *   - /api/search       → SearchAdapter
 *
 * Adapters are responsible ONLY for fetching raw upstream data.
 * They do NOT normalize or reshape – that is the service layer's job.
 *
 * TODO [future]: If this file grows beyond ~150 lines after full implementation,
 *   split each adapter into its own file under src/adapters/news/.
 */

import type { HttpClient } from "../infra/http-client.js";
import type { RawNewsFeedResponse, RawWsbResponse } from "../domain/news.types.js";

type SourcesInput = string | string[];

function serializeSources(sources?: SourcesInput): string | undefined {
  if (sources === undefined) {
    return undefined;
  }

  return Array.isArray(sources) ? sources.join(",") : sources;
}

// ── Interfaces ───────────────────────────────────────────────────

export interface ILiveRecentAdapter {
  /** Fetch the latest news feed from /api/live/recent. */
  fetchRecentNews(params?: {
    limit?: number;
    offset?: number;
    lang?: string;
    sources?: SourcesInput;
    marketOnly?: boolean;
  }): Promise<RawNewsFeedResponse>;
}

export interface IWsbLatestAdapter {
  /** Fetch the latest WSB analysis snapshot from /api/wsb/latest. */
  fetchLatestWsb(params?: {
    lang?: string;
  }): Promise<RawWsbResponse>;
}

export interface ISearchAdapter {
  /** Search news by keyword via /api/search. */
  searchNews(params: {
    query: string;
    limit?: number;
    offset?: number;
    lang?: string;
    sources?: SourcesInput;
    sort?: string;
  }): Promise<RawNewsFeedResponse>;
}

// ── Stub implementations ─────────────────────────────────────────

export class LiveRecentAdapter implements ILiveRecentAdapter {
  constructor(private readonly http: HttpClient) {}

  async fetchRecentNews(params?: {
    limit?: number;
    offset?: number;
    lang?: string;
    sources?: SourcesInput;
    marketOnly?: boolean;
  }): Promise<RawNewsFeedResponse> {
    return this.http.get<RawNewsFeedResponse>("/api/live/recent", {
      limit: params?.limit,
      offset: params?.offset,
      lang: params?.lang,
      // sellthenews expects a single comma-separated query value.
      sources: serializeSources(params?.sources),
      marketOnly: params?.marketOnly === true ? 1 : undefined,
    });
  }
}

export class WsbLatestAdapter implements IWsbLatestAdapter {
  constructor(private readonly http: HttpClient) {}

  async fetchLatestWsb(params?: {
    lang?: string;
  }): Promise<RawWsbResponse> {
    return this.http.get<RawWsbResponse>("/api/wsb/latest", {
      lang: params?.lang,
    });
  }
}

export class SearchAdapter implements ISearchAdapter {
  constructor(private readonly http: HttpClient) {}

  async searchNews(params: {
    query: string;
    limit?: number;
    offset?: number;
    lang?: string;
    sources?: SourcesInput;
    sort?: string;
  }): Promise<RawNewsFeedResponse> {
    return this.http.get<RawNewsFeedResponse>("/api/search", {
      q: params.query,
      limit: params.limit,
      offset: params.offset,
      lang: params.lang,
      sources: serializeSources(params.sources),
      sort: params.sort,
    });
  }
}
