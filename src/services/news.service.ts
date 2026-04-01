/**
 * news.service.ts
 * Service layer for the news domain.
 * Calls news adapters, then normalizes raw upstream data into domain types.
 * Returns typed objects – formatting for MCP output happens in the MCP layer.
 */

import type { ILiveRecentAdapter, IWsbLatestAdapter, ISearchAdapter } from "../adapters/news.adapters.js";
import type {
  RawNewsFeedResponse,
  RawNewsItem,
  RawWsbResponse,
  SearchResultPage,
  Story,
  StoryFeed,
  WsbSnapshot,
} from "../domain/news.types.js";
import type { TickerMention } from "../domain/shared.types.js";

function normalizeTickerMentions(
  tickers?: Array<{ symbol: string; direction: string }>,
): TickerMention[] {
  return (tickers ?? []).map((ticker) => ({
    symbol: ticker.symbol,
    direction: ticker.direction,
  }));
}

function normalizeStory(item: RawNewsItem): Story {
  return {
    id: item.id,
    title: item.title,
    bodyHtml: item.bodyHtml,
    time: item.time,
    timestamp: item.time_ts ?? null,
    url: item.url,
    source: item.source,
    sourceLabel: item.sourceLabel,
    coverage: item.coverage,
    coverageSlug: item.coverageSlug,
    tickers: normalizeTickerMentions(item.tickers),
  };
}

function normalizeStoryFeed(response: RawNewsFeedResponse): StoryFeed {
  if (!response.ok) {
    throw new Error("sellthenews news feed response reported ok=false");
  }

  return {
    stories: response.data.map(normalizeStory),
    pinnedStories: response.pinnedPosts.map(normalizeStory),
    etag: response.etag,
  };
}

function normalizeWsbSnapshot(response: RawWsbResponse): WsbSnapshot {
  if (!response.ok) {
    throw new Error("sellthenews WSB response reported ok=false");
  }

  return {
    id: response.data.id,
    date: response.data.date,
    title: response.data.title,
    markdown: response.data.markdown,
    html: response.data.html,
    updatedAt: response.data.updatedAt,
    analysisCount: response.data.analysisCount,
    hasNewer: response.data.hasNewer,
    hasOlder: response.data.hasOlder,
  };
}

export class NewsService {
  constructor(
    private readonly liveRecent: ILiveRecentAdapter,
    private readonly wsbLatest: IWsbLatestAdapter,
    private readonly search: ISearchAdapter,
  ) {}

  /**
   * Get the latest news stories, including editorially pinned stories.
   * Returns a StoryFeed with both stories[] and pinnedStories[].
   */
  async getRecentNews(params?: {
    limit?: number;
    offset?: number;
    lang?: string;
    sources?: string | string[];
    marketOnly?: boolean;
  }): Promise<StoryFeed> {
    const response = await this.liveRecent.fetchRecentNews(params);
    return normalizeStoryFeed(response);
  }

  /**
   * Get the latest Wall Street Bets daily analysis snapshot.
   * Returns a WsbSnapshot with the markdown report and metadata.
   */
  async getWsbSnapshot(params?: {
    lang?: string;
  }): Promise<WsbSnapshot> {
    const response = await this.wsbLatest.fetchLatestWsb(params);
    return normalizeWsbSnapshot(response);
  }

  /**
   * Search news articles by keyword.
   * Returns a SearchResultPage with matching stories and the original query.
   */
  async searchNews(params: {
    query: string;
    limit?: number;
    offset?: number;
    lang?: string;
    sources?: string | string[];
    sort?: string;
  }): Promise<SearchResultPage> {
    const response = await this.search.searchNews(params);
    const feed = normalizeStoryFeed(response);

    return {
      query: params.query,
      stories: feed.stories,
      pinnedStories: feed.pinnedStories,
      etag: feed.etag,
    };
  }
}
