/**
 * options.adapters.ts
 * Adapter interface and stub implementation for the options chain API:
 *   - /api/options/chain → OptionsChainAdapter
 *
 * Responsible ONLY for fetching raw upstream data. No normalization.
 *
 * TODO [future]: If additional options endpoints are added (e.g. /api/options/flow),
 *   split each adapter into its own file under src/adapters/options/.
 */

import type { HttpClient } from "../infra/http-client.js";
import type { RawOptionsChainResponse } from "../domain/options.types.js";

// ── Interface ────────────────────────────────────────────────────

export interface IOptionsChainAdapter {
  /** Fetch options chain data from /api/options/chain. */
  fetchOptionsChain(params: {
    ticker: string;
    expiration?: string;
    greeks?: string;
  }): Promise<RawOptionsChainResponse>;
}

// ── Stub implementation ──────────────────────────────────────────

export class OptionsChainAdapter implements IOptionsChainAdapter {
  constructor(private readonly http: HttpClient) {}

  async fetchOptionsChain(params: {
    ticker: string;
    expiration?: string;
    greeks?: string;
  }): Promise<RawOptionsChainResponse> {
    return this.http.get<RawOptionsChainResponse>("/api/options/chain", {
      ticker: params.ticker,
      expiration: params.expiration,
      greeks: params.greeks,
    });
  }
}
