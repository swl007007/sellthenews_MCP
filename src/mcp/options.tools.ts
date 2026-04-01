/**
 * options.tools.ts
 * Registers all options-related MCP tools on the server.
 *
 * Tools:
 *   - get_options_chain   – full options chain with per-strike GEX/OI/volume
 *   - get_options_summary – concise exposure summary (no per-strike data)
 *
 * No resources for options – options data always requires a ticker parameter,
 * so tools are the right abstraction.
 */

import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OptionsService } from "../services/options.service.js";

// ── Zod input schemas ────────────────────────────────────────────

const GetOptionsChainInput = z.object({
  ticker: z.string().describe("Stock ticker symbol, e.g. 'MU', 'AAPL', 'TSLA'"),
  expiration: z.string().optional().describe("Expiration date filter, e.g. '2026-04-17'"),
  greeks: z.string().optional().describe("Greek to analyze, e.g. 'gamma'"),
});

const GetOptionsSummaryInput = z.object({
  ticker: z.string().describe("Stock ticker symbol, e.g. 'MU', 'AAPL', 'TSLA'"),
});

function toJsonText(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

function toToolResult(data: unknown) {
  return {
    content: [{ type: "text" as const, text: toJsonText(data) }],
  };
}

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// ── Registration function ────────────────────────────────────────

export function registerOptionsTools(
  server: McpServer,
  optionsService: OptionsService,
): void {
  server.tool(
    "get_options_chain",
    "Get full options chain data for a ticker, including GEX, OI, and volume by strike",
    GetOptionsChainInput.shape,
    async (params) => {
      try {
        const result = await optionsService.getOptionsChain(params);
        return toToolResult(result);
      } catch (error) {
        throw new Error(`get_options_chain failed: ${toErrorMessage(error)}`);
      }
    },
  );

  server.tool(
    "get_options_summary",
    "Get a concise options exposure summary for a ticker (no per-strike breakdown)",
    GetOptionsSummaryInput.shape,
    async (params) => {
      try {
        const result = await optionsService.getOptionsSummary(params);
        return toToolResult(result);
      } catch (error) {
        throw new Error(`get_options_summary failed: ${toErrorMessage(error)}`);
      }
    },
  );
}
