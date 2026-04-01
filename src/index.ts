/**
 * index.ts
 * Entry point for the sellthenews MCP server.
 * Wires up all layers (infra → adapters → services → MCP) and starts listening.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { HttpClient } from "./infra/http-client.js";
import { LiveRecentAdapter, WsbLatestAdapter, SearchAdapter } from "./adapters/news.adapters.js";
import { OptionsChainAdapter } from "./adapters/options.adapters.js";
import { NewsService } from "./services/news.service.js";
import { OptionsService } from "./services/options.service.js";
import { registerNewsToolsAndResources } from "./mcp/news.tools.js";
import { registerOptionsTools } from "./mcp/options.tools.js";

// ── Configuration ────────────────────────────────────────────────

const BASE_URL = process.env.SELLTHENEWS_BASE_URL ?? "https://sellthenews.org";

// ── Wiring ───────────────────────────────────────────────────────

const http = new HttpClient(BASE_URL);

const newsService = new NewsService(
  new LiveRecentAdapter(http),
  new WsbLatestAdapter(http),
  new SearchAdapter(http),
);

const optionsService = new OptionsService(
  new OptionsChainAdapter(http),
);

const server = new McpServer({
  name: "sellthenews-mcp",
  version: "0.1.0",
});

registerNewsToolsAndResources(server, newsService);
registerOptionsTools(server, optionsService);

// ── Start ────────────────────────────────────────────────────────

const transport = new StdioServerTransport();
await server.connect(transport);
