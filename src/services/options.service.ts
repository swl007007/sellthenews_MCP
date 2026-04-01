/**
 * options.service.ts
 * Service layer for the options domain.
 * Calls the options adapter, then normalizes raw upstream data into domain types.
 * Returns typed objects – formatting for MCP output happens in the MCP layer.
 */

import type { IOptionsChainAdapter } from "../adapters/options.adapters.js";
import type {
  OptionsChain,
  OptionsInsight,
  OptionsSummary,
  RawOptionsChainResponse,
  RawOptionsInsight,
} from "../domain/options.types.js";

function normalizeInsight(insight: RawOptionsInsight): OptionsInsight {
  return {
    type: insight.type,
    title: insight.title,
    text: insight.text,
  };
}

function normalizeOptionsChain(
  ticker: string,
  response: RawOptionsChainResponse,
): OptionsChain {
  if (!response.ok) {
    throw new Error("sellthenews options response reported ok=false");
  }

  const expiration = response.expiration;

  return {
    ticker,
    selectedExpiration: response.selected_exp,
    availableExpirations: response.expiration_dates,
    spot: expiration.spot,
    forwardPrice: expiration.forward_price,
    impliedMove: {
      absolute: expiration.implied_move_abs,
      percent: expiration.implied_move_pct,
    },
    atmIv: expiration.stm_iv,
    totalCallOi: expiration.total_call_oi,
    totalPutOi: expiration.total_put_oi,
    totalCallVol: expiration.total_call_vol,
    totalPutVol: expiration.total_put_vol,
    putCallOiRatio: expiration.pc_oi_ratio,
    callWall: {
      strike: expiration.call_wall,
      oi: expiration.call_wall_oi,
    },
    putWall: {
      strike: expiration.put_wall,
      oi: expiration.put_wall_oi,
    },
    maxPain: expiration.max_pain,
    gammaFlip: expiration.gamma_flip,
    netGex: expiration.net_gex,
    bullishScore: expiration.bullish_score,
    insights: expiration.insights.map(normalizeInsight),
    strikes: expiration.strikes,
    gexByStrike: expiration.gex_by_strike,
    callOiByStrike: expiration.call_oi_by_strike,
    putOiByStrike: expiration.put_oi_by_strike,
    callVolByStrike: expiration.call_vol_by_strike,
    putVolByStrike: expiration.put_vol_by_strike,
    updatedAt: expiration.updated_at,
  };
}

export class OptionsService {
  constructor(
    private readonly optionsChain: IOptionsChainAdapter,
  ) {}

  /**
   * Get the full options chain for a ticker, including per-strike data.
   * Returns an OptionsChain with all GEX, OI, and volume breakdowns.
   */
  async getOptionsChain(params: {
    ticker: string;
    expiration?: string;
    greeks?: string;
  }): Promise<OptionsChain> {
    const response = await this.optionsChain.fetchOptionsChain(params);
    return normalizeOptionsChain(params.ticker, response);
  }

  /**
   * Get a concise options exposure summary for a ticker.
   * Same upstream call as getOptionsChain, but strips per-strike data
   * to keep the response compact and LLM-friendly.
   */
  async getOptionsSummary(params: {
    ticker: string;
  }): Promise<OptionsSummary> {
    const chain = await this.getOptionsChain({ ticker: params.ticker });

    return {
      ticker: chain.ticker,
      selectedExpiration: chain.selectedExpiration,
      spot: chain.spot,
      impliedMove: chain.impliedMove,
      atmIv: chain.atmIv,
      totalCallOi: chain.totalCallOi,
      totalPutOi: chain.totalPutOi,
      totalCallVol: chain.totalCallVol,
      totalPutVol: chain.totalPutVol,
      putCallOiRatio: chain.putCallOiRatio,
      callWall: chain.callWall,
      putWall: chain.putWall,
      maxPain: chain.maxPain,
      gammaFlip: chain.gammaFlip,
      netGex: chain.netGex,
      bullishScore: chain.bullishScore,
      insights: chain.insights,
      updatedAt: chain.updatedAt,
    };
  }
}
