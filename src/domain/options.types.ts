/**
 * options.types.ts
 * Types for the options chain upstream API:
 *   - /api/options/chain?ticker=MU&greeks=gamma
 *
 * "Raw" types mirror the upstream JSON exactly.
 * "Domain" types are the cleaned-up shapes our services return.
 */

// ═══════════════════════════════════════════════════════════════════
//  RAW upstream types (match the API JSON as-is)
// ═══════════════════════════════════════════════════════════════════

/** One human-readable insight from the upstream options analysis. */
export interface RawOptionsInsight {
  type: string;      // e.g. "GAMMA", "DEALER FLOW", "KEY LEVELS", "VOL STATUS"
  color: string;     // hex color for UI rendering
  title: string;
  text: string;
}

/** The greeks exposure breakdown for a single greek (e.g. gamma). */
export interface RawGreeksExposure {
  positive: Record<string, number>;
  negative: Record<string, number>;
  net: Record<string, number>;
}

/** The "expiration" object inside the options chain response. */
export interface RawExpiration {
  spot: number;
  forward_price: number;
  implied_move_abs: number;
  implied_move_pct: number;
  stm_iv: number;
  dns_sm: number;
  total_call_oi: number;
  total_put_oi: number;
  total_call_vol: number;
  total_put_vol: number;
  pc_oi_ratio: number;
  call_wall: number;
  call_wall_oi: number;
  put_wall: number;
  put_wall_oi: number;
  max_pain: number;
  gamma_flip: number;
  min_iv_strike: number;
  net_gex: number;
  bullish_score: number;
  oi_source: string;
  insights: RawOptionsInsight[];
  strikes: number[];
  gex_by_strike: Record<string, number>;
  cum_call_gex_by_strike: Record<string, number>;
  cum_put_gex_by_strike: Record<string, number>;
  greeks_exposure: Record<string, RawGreeksExposure>;
  call_oi_by_strike: Record<string, number>;
  put_oi_by_strike: Record<string, number>;
  call_vol_by_strike: Record<string, number>;
  put_vol_by_strike: Record<string, number>;
  updated_at: string;
}

/** Top-level response shape for /api/options/chain. */
export interface RawOptionsChainResponse {
  ok: boolean;
  expiration_dates: string[];
  selected_exp: string;
  expiration: RawExpiration;
}

// ═══════════════════════════════════════════════════════════════════
//  DOMAIN types (what services return to callers)
// ═══════════════════════════════════════════════════════════════════

/** A single human-readable options insight. */
export interface OptionsInsight {
  type: string;
  title: string;
  text: string;
}

/** Full options chain result for a given ticker and expiration date. */
export interface OptionsChain {
  ticker: string;
  selectedExpiration: string;
  availableExpirations: string[];
  spot: number;
  forwardPrice: number;
  impliedMove: { absolute: number; percent: number };
  atmIv: number;
  totalCallOi: number;
  totalPutOi: number;
  totalCallVol: number;
  totalPutVol: number;
  putCallOiRatio: number;
  callWall: { strike: number; oi: number };
  putWall: { strike: number; oi: number };
  maxPain: number;
  gammaFlip: number;
  netGex: number;
  bullishScore: number;
  insights: OptionsInsight[];
  strikes: number[];
  gexByStrike: Record<string, number>;
  callOiByStrike: Record<string, number>;
  putOiByStrike: Record<string, number>;
  callVolByStrike: Record<string, number>;
  putVolByStrike: Record<string, number>;
  updatedAt: string;
}

/**
 * A lighter summary of options exposure – used by the get_options_summary tool.
 * Same upstream data as OptionsChain, but strips per-strike breakdowns to keep it concise.
 */
export interface OptionsSummary {
  ticker: string;
  selectedExpiration: string;
  spot: number;
  impliedMove: { absolute: number; percent: number };
  atmIv: number;
  totalCallOi: number;
  totalPutOi: number;
  totalCallVol: number;
  totalPutVol: number;
  putCallOiRatio: number;
  callWall: { strike: number; oi: number };
  putWall: { strike: number; oi: number };
  maxPain: number;
  gammaFlip: number;
  netGex: number;
  bullishScore: number;
  insights: OptionsInsight[];
  updatedAt: string;
}
