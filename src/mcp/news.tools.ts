/**
 * news.tools.ts
 * Registers all news-related MCP tools and resources on the server.
 *
 * Tools (on-demand queries):
 *   - get_recent_news   – latest news stories
 *   - get_wsb_snapshot  – WSB daily analysis
 *   - search_news       – keyword search
 *
 * Resources (ambient context):
 *   - sellthenews://news/recent  – latest news feed
 *   - sellthenews://wsb/latest   – latest WSB snapshot
 *
 * TODO [future]: If this file grows beyond ~200 lines, split resources into
 *   a separate news.resources.ts file.
 */

import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { NewsService } from "../services/news.service.js";

// ── Zod input schemas ────────────────────────────────────────────

const SourcesInput = z.union([
  z.string(),
  z.array(z.string()),
]);

const GetRecentNewsInput = z.object({
  limit: z.number().optional().describe("Max number of stories to return (default: 15)"),
  offset: z.number().optional().describe("Number of stories to skip for pagination"),
  lang: z.string().optional().describe("Language code, e.g. 'en' or 'zh'"),
  sources: SourcesInput.optional().describe("Source filter as a comma-separated string or string array"),
  marketOnly: z.boolean().optional().describe("Set to true to show only market-related news"),
});

const GetWsbSnapshotInput = z.object({
  lang: z.string().optional().describe("Language code, e.g. 'en' or 'zh'"),
});

const SearchNewsInput = z.object({
  query: z.string().describe("Keyword to search for in news articles"),
  limit: z.number().optional().describe("Max number of results (default: 15)"),
  offset: z.number().optional().describe("Number of results to skip for pagination"),
  lang: z.string().optional().describe("Language code, e.g. 'en' or 'zh'"),
  sources: SourcesInput.optional().describe("Source filter as a comma-separated string or string array"),
  sort: z.string().optional().describe("Sort order, e.g. 'time'"),
});

function toJsonText(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

function toToolResult(data: unknown) {
  return {
    content: [{ type: "text" as const, text: toJsonText(data) }],
  };
}

function toResourceResult(uri: URL, data: unknown) {
  return {
    contents: [{
      uri: uri.href,
      mimeType: "application/json",
      text: toJsonText(data),
    }],
  };
}

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// ── Registration function ────────────────────────────────────────

export function registerNewsToolsAndResources(
  server: McpServer,
  newsService: NewsService,
): void {
  // ── Tools ────────────────────────────────────────────────────

  server.tool(
    "get_recent_news",
    "Fetch the latest news stories from sellthenews.org, including editorially pinned stories",
    GetRecentNewsInput.shape,
    async (params) => {
      try {
        const result = await newsService.getRecentNews(params);
        return toToolResult(result);
      } catch (error) {
        throw new Error(`get_recent_news failed: ${toErrorMessage(error)}`);
      }
    },
  );

  server.tool(
    "get_wsb_snapshot",
    "Get the latest Wall Street Bets daily analysis snapshot",
    GetWsbSnapshotInput.shape,
    async (params) => {
      try {
        const result = await newsService.getWsbSnapshot(params);
        return toToolResult(result);
      } catch (error) {
        throw new Error(`get_wsb_snapshot failed: ${toErrorMessage(error)}`);
      }
    },
  );

  server.tool(
    "search_news",
    "Search news articles by keyword across multiple sources",
    SearchNewsInput.shape,
    async (params) => {
      try {
        const result = await newsService.searchNews(params);
        return toToolResult(result);
      } catch (error) {
        throw new Error(`search_news failed: ${toErrorMessage(error)}`);
      }
    },
  );

  // ── Resources ────────────────────────────────────────────────

  server.resource(
    "recent-news",
    "sellthenews://news/recent",
    { description: "Most recent news stories from sellthenews.org", mimeType: "application/json" },
    async (uri) => {
      try {
        const result = await newsService.getRecentNews({ limit: 15 });
        return toResourceResult(uri, result);
      } catch (error) {
        throw new Error(`sellthenews://news/recent failed: ${toErrorMessage(error)}`);
      }
    },
  );

  server.resource(
    "wsb-snapshot",
    "sellthenews://wsb/latest",
    { description: "Latest Wall Street Bets daily analysis snapshot", mimeType: "application/json" },
    async (uri) => {
      try {
        const result = await newsService.getWsbSnapshot();
        return toResourceResult(uri, result);
      } catch (error) {
        throw new Error(`sellthenews://wsb/latest failed: ${toErrorMessage(error)}`);
      }
    },
  );
}
