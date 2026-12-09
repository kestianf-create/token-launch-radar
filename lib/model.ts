export interface SnapshotProtocol {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
}

export interface Snapshot {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: SnapshotProtocol[];
  watchlist: string[];
}

export interface ModelConstants {
  base_multiple: number;
  growth_weight: number;
  growth_floor: number;
  growth_cap: number;
  maturity_floor: number;
  maturity_range: number;
  maturity_days: number;
  unknown_age_days: number;
  peer_tvl_floor_usd: number;
  peer_ratio_min: number;
  peer_ratio_max: number;
  robust_c: number;
  robust_iterations: number;
  category_shrink_k: number;
  category_clamp_log10: number;
  momentum_weight: number;
  momentum_winsor_quantile: number;
  maturity_low: number;
  maturity_high: number;
  maturity_full_days: number;
  bootstrap_resamples: number;
  bootstrap_seed: number;
  propensity_ridge_lambda: number;
  propensity_cv_folds: number;
  propensity_survival_brier: number;
  valuation_ridge_lambda: number;
  valuation_survival_rmse: number;
  farm_deposit_cap_usd: number;
  farm_tvl_fraction: number;
  farm_drop_share: number;
  farm_horizon_weeks: number;
  farm_carry_rate: number;
  farm_hourly_threshold: number;
  farm_action_count: number;
  farm_crowding_multipliers: number[];
  farm_sensitivity_deposits: number[];
  farm_sensitivity_drop_shares: number[];
  farm_hands_on_min_hours: number;
  farm_hands_on_cap_hours: number;
  nearest_peer_count: number;
  nearest_peer_adjacent_penalty: number;
  nearest_peer_other_penalty: number;
}

export const MODEL: ModelConstants = {
  base_multiple: 0.25,
  growth_weight: 0.5,
  growth_floor: -60,
  growth_cap: 120,
  maturity_floor: 0.6,
  maturity_range: 0.4,
  maturity_days: 1095,
  unknown_age_days: 365,
  peer_tvl_floor_usd: 15_000_000,
  peer_ratio_min: 0.01,
  peer_ratio_max: 3,
  robust_c: 1.5,
  robust_iterations: 40,
  category_shrink_k: 2,
  category_clamp_log10: 0.2,
  momentum_weight: 0.3,
  momentum_winsor_quantile: 0.02,
  maturity_low: 0.94,
  maturity_high: 1.02,
  maturity_full_days: 1460,
  bootstrap_resamples: 240,
  bootstrap_seed: 2654435761,
  propensity_ridge_lambda: 1,
  propensity_cv_folds: 10,
  propensity_survival_brier: 0.0005,
  valuation_ridge_lambda: 1,
  valuation_survival_rmse: 0.002,
  farm_deposit_cap_usd: 10_000,
  farm_tvl_fraction: 0.0002,
  farm_drop_share: 0.1,
  farm_horizon_weeks: 12,
  farm_carry_rate: 0.01,
  farm_hourly_threshold: 25,
  farm_action_count: 14,
  farm_crowding_multipliers: [0.5, 1, 2],
  farm_sensitivity_deposits: [2_500, 10_000, 25_000],
  farm_sensitivity_drop_shares: [0.05, 0.1, 0.15],
  farm_hands_on_min_hours: 1,
  farm_hands_on_cap_hours: 40,
  nearest_peer_count: 4,
  nearest_peer_adjacent_penalty: 0.15,
  nearest_peer_other_penalty: 0.6,
};

export const MODEL_VERSION = 'radar-7-live-scenarios';

export const EARLY_ROWS = 400;
export const LIVE_ROWS = 32;

export interface FarmStep {
  text: string;
  cost: string;
  time: string;
}

export interface MomentumEvidence {
  raw_change_7d: number | null;
  snapshot_median_change_7d: number;
  relative_pct: number;
  winsorized_pct: number;
  winsorize_low_pct: number;
  winsorize_high_pct: number;
  multiplier: number;
  applied: boolean;
  note: string;
}

export interface MaturityEvidence {
  age_days: number | null;
  multiplier: number;
  applied: boolean;
  note: string;
}

export interface OffsetEvidence {
  category: string;
  relation: 'own' | 'adjacent';
  effective_n: number;
  residual_log10: number;
  weight: number;
}

export interface CategoryOffset {
  category: string | null;
  offset_log10: number;
  factor: number;
  effective_n: number;
  evidence: OffsetEvidence[];
}

export interface CategoryOffsetView {
  offset_log10: number;
  factor: number;
  effective_n: number;
  evidence: OffsetEvidence[];
}

export interface PeerCurveEvidence {
  intercept: number;
  slope: number;
  tvl_log10: number;
  predicted_log10_mcap: number;
}

export interface ValuationEvidence {
  method: string;
  conditional_value_statement: string;
  peer_curve: PeerCurveEvidence;
  category_offset: {
    offset_log10: number;
    factor: number;
    effective_n: number;
    evidence: OffsetEvidence[];
  };
  momentum: MomentumEvidence;
  maturity: MaturityEvidence;
  applied_terms: string[];
  combined_multiplier: number;
  base_value_usd: number;
  formula: string;
  validation_note: string;
}

export interface PropensityContribution {
  intercept: number;
  age: number;
  category: number;
  family: number;
  chain_count: number;
  chain_mix: number;
  age_curve: number;
  size: number;
  momentum: number;
  noise: number;
  total: number;
}

export interface TokenEvidence {
  model_version: string;
  label: string;
  propensity: number;
  odds: number;
  log_odds: number;
  contributions: PropensityContribution;
  band: 'low' | 'medium' | 'high';
  selected_features: string[];
  category_evidence: {
    category: string | null;
    token_rate: number | null;
    logit_coefficient: number;
    effective_n: number;
  };
  formula: string;
  note: string;
}

export interface FarmSensitivityCell {
  drop_share: number;
  requested_deposit_usd: number;
  deposit_usd: number;
  crowding_multiplier: number;
  net_after_carry_usd: number;
  net_per_hour_usd: number;
  verdict: 'FARM NOW' | 'MARGINAL' | 'SKIP';
}

export interface FarmEconomics {
  version: string;
  token_value_basis: 'risk-adjusted-token-claim-value';
  token_value_usd: number;
  deposit_cap_usd: number;
  deposit_usd: number;
  deposit_fraction_of_tvl: number;
  user_share_of_tvl: number;
  tvl_denominator_usd: number;
  tvl_fraction_cap: number;
  crowding_multiplier: number;
  drop_share: number;
  horizon_weeks: number;
  cheapest_chain: string | null;
  gas_per_action_usd: number;
  action_count: number;
  fees_usd: number;
  gross_drop_usd: number;
  net_of_fees_usd: number;
  carry_rate: number;
  carry_usd: number;
  net_after_carry_usd: number;
  hands_on_hours: number;
  net_per_hour_usd: number;
  verdict: 'FARM NOW' | 'MARGINAL' | 'SKIP';
  formula: string;
  note: string;
  sensitivity: {
    deposits_usd: number[];
    crowding_multipliers: number[];
    drop_shares: number[];
    cells: FarmSensitivityCell[];
    note: string;
  };
}

export interface Uncertainty {
  method: string;
  basis: 'risk-adjusted-token-claim-value';
  value_usd: [number, number];
  rank: [number, number];
  confidence: string;
}

export interface NearestPeerEvidence {
  slug: string;
  name: string;
  category: string | null;
  tvl_usd: number;
  mcap_usd: number;
  ratio: number;
  residual_log10: number;
  cv_predicted_log10_mcap: number | null;
  cv_error_log10: number | null;
  tvl_distance_log10: number;
  category_relation: 'same' | 'adjacent' | 'other';
  category_penalty: number;
  distance_score: number;
}

export interface BoardRow {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
  token_status: 'pre-token';
  age_days: number | null;
  conditional_launch_value_usd: number;
  implied_value_usd: number;
  implied_value_kind: 'risk-adjusted-token-claim-value';
  implied_value_formula: string;
  model: {
    age_days: number | null;
    chain_count: number;
    valuation_terms: string[];
    propensity_features: string[];
  };
  valuation: ValuationEvidence;
  nearest_peers: NearestPeerEvidence[];
  token_evidence: TokenEvidence;
  uncertainty: Uncertainty;
  farm_economics: FarmEconomics;
  farm_steps: string[];
}

export interface PropensityValidationRow {
  term: string;
  features: string[];
  selected: boolean;
  survives: boolean;
  cv_brier: number;
  cv_auc: number;
  walk_forward_brier: number;
  walk_forward_auc: number;
  delta_cv_brier: number | null;
  delta_walk_forward_brier: number | null;
  note: string;
}

export interface PropensityModelSpec {
  method: string;
  label: string;
  selected_features: string[];
  ridge_lambda: number;
  survival_brier_improvement: number;
  cv_folds: number;
  walk_forward: string;
  base_rate: number;
  token_evidence_rows: number;
  input_rows: number;
  validation: PropensityValidationRow[];
  coefficients: Record<string, number>;
  category_effects: Record<string, { token_rate: number; logit_coefficient: number; effective_n: number }>;
  formula: string;
  note: string;
}

export interface ValuationValidationRow {
  term: string;
  features: string[];
  selected: boolean;
  survives: boolean;
  cv_rmse_log10: number;
  cv_median_miss_multiple: number;
  walk_forward_rmse_log10: number;
  walk_forward_median_miss_multiple: number;
  delta_cv_rmse_log10: number | null;
  delta_walk_forward_rmse_log10: number | null;
  note: string;
}

export interface ValuationValidationSpec {
  method: string;
  selected_terms: string[];
  ridge_lambda: number;
  survival_rmse_improvement: number;
  cv_folds: number;
  walk_forward: string;
  terms: ValuationValidationRow[];
  range_honesty: {
    nominal_coverage: number;
    cv_coverage: number;
    cv_holdout_predictions: number;
    cv_median_interval_width_log10: number;
    walk_forward_coverage: number;
    walk_forward_holdout_predictions: number;
    walk_forward_median_interval_width_log10: number;
    note: string;
  };
  note: string;
}

export interface FarmEconomicsSpec {
  method: string;
  assumptions: {
    deposit_cap_usd: number;
    max_fraction_of_tvl: number;
    hypothetical_drop_share: number;
    horizon_weeks: number;
    carry_rate: number;
    hourly_threshold_usd: number;
    action_count: number;
    base_crowding_multiplier: number;
    crowding_multipliers: number[];
    sensitivity_deposits_usd: number[];
    sensitivity_drop_shares: number[];
    hands_on_min_hours: number;
    hands_on_cap_hours: number;
    gas_table: Record<string, number>;
  };
  formulas: {
    deposit: string;
    user_share_of_tvl: string;
    gross_drop: string;
    crowding: string;
    fees: string;
    carry: string;
    hands_on: string;
    net_after_carry: string;
    net_per_hour: string;
    verdict: string;
    sensitivity: string;
  };
  note: string;
}

export interface LiveRow {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  mcap_usd: number | null;
  change_7d: number | null;
}

export interface PeerRow {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  mcap_usd: number;
  ratio: number;
  log_tvl: number;
  log_mcap: number;
  residual_log10: number;
  weight: number;
  cv_fold: number | null;
  cv_predicted_log10_mcap: number | null;
  cv_error_log10: number | null;
}

function nearestPeersFor(
  candidate: { slug: string; category: string | null; tvl_usd: number },
  peers: PeerRow[],
  model: ModelConstants,
): NearestPeerEvidence[] {
  const x = Math.log10(Math.max(1, candidate.tvl_usd));
  return peers
    .filter((peer) => peer.slug !== candidate.slug)
    .map((peer) => {
      const tvlDistance = Math.abs(x - peer.log_tvl);
      const category = categoryRelationFor(candidate.category, peer.category, model);
      return {
        slug: peer.slug,
        name: peer.name,
        category: peer.category,
        tvl_usd: peer.tvl_usd,
        mcap_usd: peer.mcap_usd,
        ratio: peer.ratio,
        residual_log10: peer.residual_log10,
        cv_predicted_log10_mcap: peer.cv_predicted_log10_mcap,
        cv_error_log10: peer.cv_error_log10,
        tvl_distance_log10: roundTo(tvlDistance, 4),
        category_relation: category.relation,
        category_penalty: category.penalty,
        distance_score: roundTo(tvlDistance + category.penalty, 4),
      };
    })
    .sort((a, b) => (a.distance_score !== b.distance_score ? a.distance_score - b.distance_score : a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0))
    .slice(0, model.nearest_peer_count);
}

export interface RowLedgerEntry {
  slug: string;
  disposition: 'ranked' | 'excluded' | 'token-linked-peer';
  reason: string;
}

export interface RadarAudit {
  input_rows: number;
  ranked_rows: number;
  excluded_rows: number;
  token_linked_rows: number;
  watchlist_ranked: number;
  early_ranked: number;
  reconciliation_ok: boolean;
  exclusions_by_reason: Record<string, number>;
  token_linked_by_reason: Record<string, number>;
  peer_curve_peers: number;
  ledger: RowLedgerEntry[];
}

export interface ModelSpec {
  version: string;
  target: string;
  formula: string;
  semantics: {
    conditional_launch_value: string;
    token_evidence_propensity: string;
    implied_value: string;
    launch_probability: string;
  };
  fit: {
    method: string;
    peer_rule: string;
    peers: number;
    iterations: number;
    intercept: number;
    slope: number;
    residual_scale_log10: number;
  };
  category_offset: {
    method: string;
    shrinkage_k: number;
    clamp_log10: number;
    adjacency: Record<string, Array<[string, number]>>;
  };
  nearest_peers: {
    method: string;
    count: number;
    distance: string;
    category_penalty: { same: number; adjacent: number; other: number };
    holdout: string;
  };
  momentum: {
    method: string;
    median_change_7d: number;
    winsorize_low_pct: number;
    winsorize_high_pct: number;
    weight: number;
    formula: string;
  };
  maturity: {
    method: string;
    low: number;
    high: number;
    full_days: number;
    formula: string;
  };
  uncertainty: {
    method: string;
    resamples: number;
    seed: number;
    confidence: string;
  };
  propensity: PropensityModelSpec;
  valuation_validation: ValuationValidationSpec;
  farm_economics: FarmEconomicsSpec;
  farm_steps: {
    method: string;
    count: number;
    note: string;
  };
}

export interface RadarData {
  as_of: string;
  source: string;
  floor_usd: number;
  model: ModelConstants;
  model_version: string;
  watchlist_size: number;
  board_size: number;
  early_size: number;
  live_size: number;
  rows: BoardRow[];
  live: LiveRow[];
  peers: PeerRow[];
  audit: RadarAudit;
  model_spec: ModelSpec;
  category_offsets: Record<string, CategoryOffsetView>;
  farm_verdict_counts: Record<'FARM NOW' | 'MARGINAL' | 'SKIP', number>;
  board_rows_sha256: string;
  snapshot_sha256: string;
}

export class SnapshotError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SnapshotError';
  }
}

const DAY_MS = 86_400_000;
const WATCHLIST_REASON = 'watchlist';
const EARLY_REASON = 'early-radar';
const NULL_CATEGORY_KEY = '(uncategorized)';

function finite(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function clamp(value: number, low: number, high: number): number {
  return Math.max(low, Math.min(high, value));
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return quantile(sorted, 0.5);
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0]!;
  const position = (sorted.length - 1) * clamp(q, 0, 1);
  const low = Math.floor(position);
  const high = Math.ceil(position);
  if (low === high) return sorted[low]!;
  return sorted[low]! * (high - position) + sorted[high]! * (position - low);
}

export function ageDays(asOf: string, listedAt: string | null): number | null {
  if (listedAt === null) return null;
  const a = Date.parse(`${asOf}T00:00:00Z`);
  const b = Date.parse(`${listedAt}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.max(0, Math.floor((a - b) / DAY_MS));
}

export function hasTokenEvidence(p: SnapshotProtocol): boolean {
  return (
    (p.gecko_id !== null && p.gecko_id !== '') ||
    (p.symbol !== null && p.symbol !== '') ||
    p.mcap_usd !== null
  );
}

export function isPreToken(p: SnapshotProtocol): boolean {
  return !hasTokenEvidence(p);
}

const VERSIONED = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/;
const WRAPPED_OR_STAKED = /\b(wrapped|staked|staking)\b/i;
const EXCHANGE_PREFIX = /^(Binance|Coinbase|Bybit|Kraken|Bitget|OKX|Bitfinex|Gemini)\b/i;
const CUSTODY_WORD = /\bcustody\b/i;

const CATEGORY_EXCLUSION: Record<string, string> = {
  CEX: 'cex-custody',
  Bridge: 'bridge',
  'Canonical Bridge': 'canonical-bridge',
  'Cross Chain Bridge': 'cross-chain-bridge',
  'Liquid Staking': 'liquid-staking',
  'Liquid Restaking': 'liquid-restaking',
  'Restaked BTC': 'restaked-btc',
};

export function nonLaunchableReason(p: SnapshotProtocol): string | null {
  if (p.category !== null && CATEGORY_EXCLUSION[p.category] !== undefined) return CATEGORY_EXCLUSION[p.category]!;
  if (VERSIONED.test(p.name)) return 'versioned-deployment';
  if (WRAPPED_OR_STAKED.test(p.name)) return 'wrapped-staked-form';
  if (EXCHANGE_PREFIX.test(p.name)) return 'exchange-custody-name';
  if (CUSTODY_WORD.test(p.name)) return 'exchange-custody-name';
  return null;
}

export function isRankable(p: SnapshotProtocol): boolean {
  return !hasTokenEvidence(p) && nonLaunchableReason(p) === null;
}

interface ClassifiedProtocol {
  protocol: SnapshotProtocol;
  disposition: 'ranked' | 'excluded' | 'token-linked-peer';
  reason: string;
}

function peerReason(p: SnapshotProtocol, model: ModelConstants): string {
  if (p.mcap_usd === null || p.mcap_usd <= 0) return 'token-linked:no-usable-mcap';
  const nonLaunchable = nonLaunchableReason(p);
  if (nonLaunchable !== null) return `token-linked:non-launchable-${nonLaunchable}`;
  if (p.tvl_usd < model.peer_tvl_floor_usd) return 'token-linked:below-peer-tvl-floor';
  const ratio = p.mcap_usd / p.tvl_usd;
  if (ratio < model.peer_ratio_min || ratio > model.peer_ratio_max) return 'token-linked:ratio-outside-sane-band';
  return 'token-linked:fit-peer';
}

function classify(snapshot: Snapshot, model: ModelConstants): ClassifiedProtocol[] {
  const watchlist = new Set(snapshot.watchlist);
  return snapshot.protocols.map((protocol) => {
    if (hasTokenEvidence(protocol)) {
      return { protocol, disposition: 'token-linked-peer', reason: peerReason(protocol, model) };
    }
    if (watchlist.has(protocol.slug)) {
      return { protocol, disposition: 'ranked', reason: WATCHLIST_REASON };
    }
    const reason = nonLaunchableReason(protocol);
    if (reason !== null) {
      return { protocol, disposition: 'excluded', reason };
    }
    return { protocol, disposition: 'ranked', reason: EARLY_REASON };
  });
}

interface PeerSeed {
  slug: string;
  category: string | null;
  tvl_usd: number;
  mcap_usd: number;
  ratio: number;
  x: number;
  y: number;
}

function peerSeeds(protocols: SnapshotProtocol[], model: ModelConstants): PeerSeed[] {
  return protocols
    .filter((p) => hasTokenEvidence(p) && p.mcap_usd !== null && p.mcap_usd > 0 && p.tvl_usd >= model.peer_tvl_floor_usd)
    .filter((p) => nonLaunchableReason(p) === null)
    .filter((p) => {
      const ratio = p.mcap_usd! / p.tvl_usd;
      return ratio >= model.peer_ratio_min && ratio <= model.peer_ratio_max;
    })
    .map((p) => ({
      slug: p.slug,
      category: p.category,
      tvl_usd: p.tvl_usd,
      mcap_usd: p.mcap_usd!,
      ratio: p.mcap_usd! / p.tvl_usd,
      x: Math.log10(Math.max(1, p.tvl_usd)),
      y: Math.log10(Math.max(1, p.mcap_usd!)),
    }))
    .sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
}

interface FitRow extends PeerSeed {
  weight: number;
  residual: number;
}

interface CurveFit {
  intercept: number;
  slope: number;
  iterations: number;
  residual_center: number;
  residual_scale: number;
  rows: FitRow[];
}

function weightedLine(rows: FitRow[]): { a: number; b: number } {
  let sumW = 0;
  let sumX = 0;
  let sumY = 0;
  let sumXX = 0;
  let sumXY = 0;
  for (const row of rows) {
    const w = Math.max(0, row.weight);
    sumW += w;
    sumX += w * row.x;
    sumY += w * row.y;
    sumXX += w * row.x * row.x;
    sumXY += w * row.x * row.y;
  }
  if (!(sumW > 0)) return { a: Number.NaN, b: Number.NaN };
  const denominator = sumW * sumXX - sumX * sumX;
  if (Math.abs(denominator) < 1e-12) return { a: Number.NaN, b: Number.NaN };
  const b = (sumW * sumXY - sumX * sumY) / denominator;
  const a = (sumY - b * sumX) / sumW;
  return { a, b };
}

function robustFit(seeds: PeerSeed[], model: ModelConstants, maxIterations: number): CurveFit {
  const rows: FitRow[] = seeds.map((seed) => ({ ...seed, weight: 1, residual: 0 }));
  let line = weightedLine(rows);
  let iterations = 0;
  if (!Number.isFinite(line.a) || !Number.isFinite(line.b)) {
    return {
      intercept: 0,
      slope: 1,
      iterations: 0,
      residual_center: 0,
      residual_scale: 0.5,
      rows,
    };
  }
  for (let iteration = 0; iteration < maxIterations; iteration++) {
    iterations = iteration + 1;
    const residuals = rows.map((row) => row.y - (line.a + line.b * row.x));
    const center = median(residuals);
    const scale = Math.max(0.05, 1.4826 * median(residuals.map((value) => Math.abs(value - center))));
    for (let i = 0; i < rows.length; i++) {
      const z = Math.abs(residuals[i]! - center) / scale;
      rows[i]!.weight = z <= model.robust_c ? 1 : model.robust_c / z;
      rows[i]!.residual = residuals[i]!;
    }
    const next = weightedLine(rows);
    if (!Number.isFinite(next.a) || !Number.isFinite(next.b)) break;
    const stable = Math.abs(next.a - line.a) < 1e-9 && Math.abs(next.b - line.b) < 1e-9;
    line = next;
    if (stable && iteration > 2) break;
  }
  for (const row of rows) row.residual = row.y - (line.a + line.b * row.x);
  const residuals = rows.map((row) => row.residual);
  const center = median(residuals);
  const scale = Math.max(0.05, 1.4826 * median(residuals.map((value) => Math.abs(value - center))));
  return {
    intercept: line.a,
    slope: line.b,
    iterations,
    residual_center: center,
    residual_scale: scale,
    rows,
  };
}

interface CategoryStat {
  category: string | null;
  n: number;
  effective_n: number;
  residual_log10: number;
}

function categoryStats(fit: CurveFit): Map<string | null, CategoryStat> {
  const stats = new Map<string | null, CategoryStat>();
  for (const row of fit.rows) {
    let stat = stats.get(row.category);
    if (stat === undefined) {
      stat = { category: row.category, n: 0, effective_n: 0, residual_log10: 0 };
      stats.set(row.category, stat);
    }
    stat.n += 1;
    stat.effective_n += row.weight;
    stat.residual_log10 += row.weight * row.residual;
  }
  for (const stat of stats.values()) {
    stat.residual_log10 = stat.effective_n > 0 ? stat.residual_log10 / stat.effective_n : 0;
  }
  return stats;
}

const CATEGORY_ADJACENCY: Record<string, Array<[string, number]>> = {
  'Risk Curators': [
    ['Onchain Capital Allocator', 0.7],
    ['Yield Aggregator', 0.6],
    ['Yield', 0.5],
    ['Lending', 0.4],
    ['Farm', 0.4],
  ],
  'Onchain Capital Allocator': [
    ['Risk Curators', 0.6],
    ['Yield Aggregator', 0.6],
    ['Yield', 0.4],
    ['Lending', 0.4],
  ],
  Dexs: [
    ['Liquidity Manager', 0.6],
    ['Yield Aggregator', 0.4],
    ['Leveraged Farming', 0.4],
  ],
  RWA: [
    ['Indexes', 0.6],
    ['Lending', 0.4],
    ['CDP', 0.3],
    ['Yield', 0.3],
  ],
  Lending: [
    ['CDP', 0.5],
    ['CDP Manager', 0.5],
    ['Collateral Markets', 0.6],
    ['Uncollateralized Lending', 0.6],
    ['Yield', 0.3],
  ],
  Yield: [
    ['Yield Aggregator', 0.7],
    ['Farm', 0.6],
    ['Leveraged Farming', 0.5],
    ['Lending', 0.3],
  ],
  Derivatives: [
    ['Basis Trading', 0.7],
    ['Leveraged Farming', 0.6],
    ['Interest Rate Derivatives', 0.7],
    ['Dexs', 0.3],
  ],
  CDP: [
    ['Lending', 0.5],
    ['CDP Manager', 0.7],
    ['Stablecoin Wrapper', 0.5],
    ['Dual-Token Stablecoin', 0.5],
  ],
  'Yield Aggregator': [
    ['Yield', 0.7],
    ['Farm', 0.6],
    ['Risk Curators', 0.4],
    ['Liquidity Manager', 0.4],
  ],
  'Basis Trading': [
    ['Derivatives', 0.5],
    ['CeDeFi', 0.4],
    ['Leveraged Farming', 0.4],
  ],
  Chain: [
    ['Dexs', 0.5],
    ['Lending', 0.4],
    ['Onchain Capital Allocator', 0.3],
  ],
  'Staking Pool': [
    ['Restaking', 0.7],
    ['Liquid Staking', 0.5],
    ['Liquid Restaking', 0.4],
  ],
  'Liquidity Manager': [
    ['Dexs', 0.7],
    ['Yield Aggregator', 0.4],
    ['Leveraged Farming', 0.4],
  ],
  'Leveraged Farming': [
    ['Yield', 0.5],
    ['Dexs', 0.4],
    ['Derivatives', 0.4],
  ],
  Restaking: [
    ['Staking Pool', 0.7],
    ['Liquid Restaking', 0.5],
    ['Liquid Staking', 0.4],
  ],
  'Anchor BTC': [
    ['Decentralized BTC', 0.7],
    ['Restaking', 0.5],
    ['Liquid Staking', 0.4],
  ],
  'Decentralized BTC': [
    ['Anchor BTC', 0.7],
    ['Restaking', 0.5],
    ['Liquid Staking', 0.4],
  ],
  CeDeFi: [
    ['CEX', 0.6],
    ['Basis Trading', 0.4],
    ['Payments', 0.3],
  ],
  'Dual-Token Stablecoin': [
    ['CDP', 0.5],
    ['Stablecoin Wrapper', 0.5],
  ],
  Farm: [
    ['Yield', 0.6],
    ['Yield Aggregator', 0.5],
    ['Governance Incentives', 0.4],
  ],
  'Prediction Market': [
    ['Dexs', 0.4],
    ['Derivatives', 0.3],
  ],
  'Stablecoin Wrapper': [
    ['CDP', 0.5],
    ['Dual-Token Stablecoin', 0.5],
    ['Yield', 0.3],
  ],
  'Uncollateralized Lending': [
    ['Lending', 0.7],
    ['CDP', 0.4],
  ],
  'Interest Rate Derivatives': [
    ['Derivatives', 0.7],
    ['Basis Trading', 0.5],
  ],
  'CDP Manager': [
    ['CDP', 0.7],
    ['Lending', 0.5],
  ],
  'OTC Marketplace': [
    ['DOR', 0.6],
    ['Dexs', 0.4],
  ],
  Insurance: [
    ['Lending', 0.3],
    ['Prediction Market', 0.3],
  ],
  Payments: [
    ['CEX', 0.5],
    ['CeDeFi', 0.5],
    ['Crypto Card Issuer', 0.5],
  ],
  'Governance Incentives': [
    ['Yield', 0.5],
    ['Farm', 0.5],
  ],
  'Crypto Card Issuer': [
    ['Payments', 0.6],
    ['CeDeFi', 0.4],
  ],
  Indexes: [
    ['RWA', 0.5],
    ['Yield Aggregator', 0.3],
  ],
  'Collateral Markets': [
    ['Lending', 0.6],
    ['Restaking', 0.4],
    ['CDP', 0.3],
  ],
};

function categoryOffsetFor(
  category: string | null,
  stats: Map<string | null, CategoryStat>,
  model: ModelConstants,
): CategoryOffset {
  const evidence: OffsetEvidence[] = [];
  const own = stats.get(category);
  if (own !== undefined && own.effective_n > 0) {
    evidence.push({
      category: own.category ?? NULL_CATEGORY_KEY,
      relation: 'own',
      effective_n: roundTo(own.effective_n, 3),
      residual_log10: roundTo(own.residual_log10, 4),
      weight: roundTo(own.effective_n, 3),
    });
  }
  if (category !== null) {
    const neighbours = CATEGORY_ADJACENCY[category] ?? [];
    for (const [neighbour, adjacencyWeight] of neighbours) {
      const stat = stats.get(neighbour);
      if (stat !== undefined && stat.effective_n > 0) {
        evidence.push({
          category: neighbour,
          relation: 'adjacent',
          effective_n: roundTo(stat.effective_n, 3),
          residual_log10: roundTo(stat.residual_log10, 4),
          weight: roundTo(adjacencyWeight * stat.effective_n, 3),
        });
      }
    }
  }
  const effective = evidence.reduce((sum, item) => sum + item.weight, 0);
  const raw = effective > 0 ? evidence.reduce((sum, item) => sum + item.weight * item.residual_log10, 0) / effective : 0;
  const capped = Math.min(effective, 15);
  const shrink = capped / (capped + model.category_shrink_k);
  const offset = clamp(raw * shrink, -model.category_clamp_log10, model.category_clamp_log10);
  return {
    category,
    offset_log10: roundTo(offset, 4),
    factor: roundTo(10 ** offset, 4),
    effective_n: roundTo(effective, 3),
    evidence,
  };
}

function categoryRelationFor(
  candidate: string | null,
  peer: string | null,
  model: ModelConstants,
): { relation: 'same' | 'adjacent' | 'other'; penalty: number } {
  if (candidate === peer) return { relation: 'same', penalty: 0 };
  if (candidate === null || peer === null) return { relation: 'other', penalty: model.nearest_peer_other_penalty };
  const direct = (CATEGORY_ADJACENCY[candidate] ?? []).some(([name]) => name === peer);
  const reverse = (CATEGORY_ADJACENCY[peer] ?? []).some(([name]) => name === candidate);
  return direct || reverse
    ? { relation: 'adjacent', penalty: model.nearest_peer_adjacent_penalty }
    : { relation: 'other', penalty: model.nearest_peer_other_penalty };
}

interface MomentumStats {
  median_change_7d: number;
  low_relative_pct: number;
  high_relative_pct: number;
  count: number;
}

function momentumStats(protocols: SnapshotProtocol[], model: ModelConstants): MomentumStats {
  const changes = protocols
    .map((p) => p.change_7d)
    .filter((value): value is number => typeof value === 'number' && Number.isFinite(value))
    .sort((a, b) => a - b);
  const center = changes.length > 0 ? quantile(changes, 0.5) : 0;
  const relatives = changes.map((value) => value - center).sort((a, b) => a - b);
  const low = relatives.length > 0 ? quantile(relatives, model.momentum_winsor_quantile) : -20;
  const high = relatives.length > 0 ? quantile(relatives, 1 - model.momentum_winsor_quantile) : 20;
  return {
    median_change_7d: center,
    low_relative_pct: low,
    high_relative_pct: Math.max(high, low + 1),
    count: changes.length,
  };
}

function momentumFor(p: SnapshotProtocol, stats: MomentumStats, model: ModelConstants, applied = false): MomentumEvidence {
  if (p.change_7d === null) {
    return {
      raw_change_7d: null,
      snapshot_median_change_7d: roundTo(stats.median_change_7d, 4),
      relative_pct: 0,
      winsorized_pct: 0,
      winsorize_low_pct: roundTo(stats.low_relative_pct, 4),
      winsorize_high_pct: roundTo(stats.high_relative_pct, 4),
      multiplier: 1,
      applied,
      note: applied
        ? 'no 7-day TVL change recorded; momentum treated as neutral'
        : 'momentum is shown for context only and was not validated for final value',
    };
  }
  const relative = p.change_7d - stats.median_change_7d;
  const winsorized = clamp(relative, stats.low_relative_pct, stats.high_relative_pct);
  const multiplier = 1 + model.momentum_weight * (winsorized / 100);
  return {
    raw_change_7d: roundTo(p.change_7d, 4),
    snapshot_median_change_7d: roundTo(stats.median_change_7d, 4),
    relative_pct: roundTo(relative, 4),
    winsorized_pct: roundTo(winsorized, 4),
    winsorize_low_pct: roundTo(stats.low_relative_pct, 4),
    winsorize_high_pct: roundTo(stats.high_relative_pct, 4),
    multiplier: roundTo(multiplier, 6),
    applied,
    note: applied
      ? 'relative to the snapshot median, winsorized at the 2nd and 98th percentiles'
      : 'momentum is shown for context only and was not validated for final value',
  };
}

function maturityFor(age: number | null, model: ModelConstants, applied = false): MaturityEvidence {
  const position = age === null ? 0.5 : clamp(age / model.maturity_full_days, 0, 1);
  const multiplier = model.maturity_low + (model.maturity_high - model.maturity_low) * position;
  return {
    age_days: age,
    multiplier: roundTo(multiplier, 6),
    applied,
    note: applied
      ? age === null
        ? 'listed_at is missing; maturity factor uses the neutral midpoint'
        : 'modest seasoning curve: new listings slightly discounted, four-year records slightly premium'
      : 'age is shown for context only and was not validated for final value',
  };
}

function sizeCurveValue(p: SnapshotProtocol, fit: CurveFit, offsetLog10: number, momentumMultiplier: number, maturityMultiplier: number): number {
  const logTvl = Math.log10(Math.max(1, p.tvl_usd));
  const logMcap = fit.intercept + fit.slope * logTvl + offsetLog10;
  const base = 10 ** logMcap;
  const value = base * momentumMultiplier * maturityMultiplier;
  if (!Number.isFinite(value)) return 1;
  return clamp(value, 1, 100_000_000_000_000);
}


const VALUATION_EXTRA_TERMS = ['momentum', 'maturity', 'chain', 'noise'] as const;
type ValuationTerm = 'size' | 'category' | (typeof VALUATION_EXTRA_TERMS)[number];
type PropensityTerm =
  | 'age'
  | 'size'
  | 'momentum'
  | 'category'
  | 'family'
  | 'chain'
  | 'chain_mix'
  | 'age_curve'
  | 'noise';

interface ValuationExtra {
  age: number | null;
  momentum: number;
  chain_log1p: number;
  noise: number;
  year: string | null;
}

interface ValuationMetrics {
  rmse: number;
  median_miss: number;
  coverage: number;
  median_width: number;
  count: number;
  covered: number;
}

interface ConditionalValue {
  value: number;
  base_value: number;
  log10_prediction: number;
  offset: CategoryOffset;
  momentum: MomentumEvidence;
  maturity: MaturityEvidence;
  extra_log10: number;
  applied_terms: string[];
}

function mean(values: number[]): number {
  return values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;
}

function standardDeviation(values: number[], center = mean(values)): number {
  if (values.length === 0) return 1;
  const variance = values.reduce((sum, value) => sum + (value - center) ** 2, 0) / values.length;
  return Math.sqrt(variance) > 1e-9 ? Math.sqrt(variance) : 1;
}

function slugNoise(slug: string): number {
  let hash = 2166136261;
  for (let i = 0; i < slug.length; i++) {
    hash ^= slug.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967296;
}

function foldFor(slug: string, folds: number): number {
  return Math.abs(Math.floor(slugNoise(slug) * folds)) % folds;
}

function solveLinearSystem(matrix: number[][], vector: number[]): number[] | null {
  const n = vector.length;
  const augmented = matrix.map((row, i) => [...row, vector[i]!]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(augmented[row]![col]!) > Math.abs(augmented[pivot]![col]!)) pivot = row;
    }
    if (Math.abs(augmented[pivot]![col]!) < 1e-12) continue;
    if (pivot !== col) [augmented[col], augmented[pivot]] = [augmented[pivot]!, augmented[col]!];
    const divisor = augmented[col]![col]!;
    for (let row = col + 1; row < n; row++) {
      const factor = augmented[row]![col]! / divisor;
      if (factor === 0) continue;
      for (let c = col; c <= n; c++) augmented[row]![c]! -= factor * augmented[col]![c]!;
    }
  }
  const solution = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let value = augmented[i]![n]!;
    for (let j = i + 1; j < n; j++) value -= augmented[i]![j]! * solution[j]!;
    const divisor = augmented[i]![i]!;
    solution[i] = Math.abs(divisor) < 1e-12 ? 0 : value / divisor;
  }
  return solution;
}

function sigmoid(value: number): number {
  if (value >= 0) return 1 / (1 + Math.exp(-value));
  const exp = Math.exp(value);
  return exp / (1 + exp);
}

function fitRidgeLogistic(X: number[][], y: number[], lambda: number, maxIterations = 25): number[] {
  const columns = X[0]?.length ?? 0;
  const beta = new Array<number>(columns).fill(0);
  for (let iteration = 0; iteration < maxIterations; iteration++) {
    const hessian = Array.from({ length: columns }, () => new Array<number>(columns).fill(0));
    const gradient = new Array<number>(columns).fill(0);
    for (let i = 0; i < X.length; i++) {
      const row = X[i]!;
      let z = 0;
      for (let j = 0; j < columns; j++) z += row[j]! * beta[j]!;
      const p = sigmoid(z);
      const weight = Math.max(p * (1 - p), 1e-6);
      const residual = y[i]! - p;
      for (let j = 0; j < columns; j++) {
        const xj = row[j]!;
        gradient[j]! += xj * residual;
        for (let k = 0; k < columns; k++) hessian[j]![k]! += weight * xj * row[k]!;
      }
    }
    for (let j = 1; j < columns; j++) {
      gradient[j]! -= lambda * beta[j]!;
      hessian[j]![j]! += lambda;
    }
    const step = solveLinearSystem(hessian, gradient);
    if (step === null) break;
    let movement = 0;
    for (let j = 0; j < columns; j++) {
      beta[j]! += step[j]!;
      movement += Math.abs(step[j]!);
    }
    if (movement < 1e-7) break;
  }
  return beta;
}

function fitRidgeLinear(X: number[][], y: number[], lambda: number): number[] {
  const columns = X[0]?.length ?? 0;
  if (columns === 0) return [];
  const hessian = Array.from({ length: columns }, () => new Array<number>(columns).fill(0));
  const gradient = new Array<number>(columns).fill(0);
  for (let i = 0; i < X.length; i++) {
    const row = X[i]!;
    for (let j = 0; j < columns; j++) {
      gradient[j]! += row[j]! * y[i]!;
      for (let k = 0; k < columns; k++) hessian[j]![k]! += row[j]! * row[k]!;
    }
  }
  for (let j = 0; j < columns; j++) hessian[j]![j]! += lambda;
  return solveLinearSystem(hessian, gradient) ?? new Array<number>(columns).fill(0);
}

function aucScore(labels: number[], scores: number[]): number {
  const positives = labels.reduce((sum, label) => sum + label, 0);
  const negatives = labels.length - positives;
  if (positives === 0 || negatives === 0) return 0.5;
  const order = scores.map((score, index) => ({ score, index })).sort((a, b) => a.score - b.score);
  const ranks = new Array<number>(scores.length).fill(0);
  for (let i = 0; i < order.length; ) {
    let j = i + 1;
    while (j < order.length && order[j]!.score === order[i]!.score) j++;
    const average = (i + 1 + j) / 2;
    for (let k = i; k < j; k++) ranks[order[k]!.index] = average;
    i = j;
  }
  let positiveRankSum = 0;
  for (let i = 0; i < labels.length; i++) if (labels[i] === 1) positiveRankSum += ranks[i]!;
  return (positiveRankSum - (positives * (positives + 1)) / 2) / (positives * negatives);
}

interface PropensityRaw {
  protocols: SnapshotProtocol[];
  labels: number[];
  age_log1p: number[];
  age_missing: number[];
  size_log10: number[];
  momentum: number[];
  momentum_missing: number[];
  chain_log1p: number[];
  family_token_rate: number[];
  family_token_count_log1p: number[];
  family_size_log1p: number[];
  family_keys: string[];
  noise: number[];
  categories: Array<string | null>;
  category_keys: string[];
  chain_keys: string[];
  folds: number[];
  year: Array<string | null>;
}

function familyKey(name: string): string {
  const normalized = name
    .toLowerCase()
    .replace(/\s+v?\d+(\.\d+)?$/u, ' ')
    .replace(/[^a-z0-9]+/gu, ' ')
    .trim();
  return normalized.split(/\s+/u)[0] ?? normalized;
}

function buildPropensityRaw(snapshot: Snapshot, model: ModelConstants, momentum: MomentumStats): PropensityRaw {
  const protocols = snapshot.protocols;
  const labels = protocols.map((p) => (hasTokenEvidence(p) ? 1 : 0));
  const ageLog1p: number[] = [];
  const ageMissing: number[] = [];
  const sizeLog10: number[] = [];
  const momentumValues: number[] = [];
  const momentumMissing: number[] = [];
  const chainLog1p: number[] = [];
  const familyTokenRate: number[] = [];
  const familyTokenCountLog1p: number[] = [];
  const familySizeLog1p: number[] = [];
  const noise: number[] = [];
  const categories: Array<string | null> = [];
  const folds: number[] = [];
  const year: Array<string | null> = [];
  const familyOf = protocols.map((protocol) => familyKey(protocol.name));
  const familyStats = new Map<string, { rows: number; token_rows: number }>();
  for (let i = 0; i < protocols.length; i++) {
    const key = familyOf[i]!;
    const stat = familyStats.get(key) ?? { rows: 0, token_rows: 0 };
    stat.rows += 1;
    stat.token_rows += labels[i]!;
    familyStats.set(key, stat);
  }
  const chainFrequency = new Map<string, number>();
  for (const protocol of protocols) {
    for (const chain of new Set(protocol.chains)) chainFrequency.set(chain, (chainFrequency.get(chain) ?? 0) + 1);
  }
  const chainKeys = [...chainFrequency.entries()]
    .filter(([, count]) => count >= 20)
    .map(([chain]) => chain)
    .sort();
  for (let index = 0; index < protocols.length; index++) {
    const protocol = protocols[index]!;
    const age = ageDays(snapshot.as_of, protocol.listed_at);
    ageLog1p.push(age === null ? 0 : Math.log1p(age));
    ageMissing.push(age === null ? 1 : 0);
    sizeLog10.push(Math.log10(Math.max(1, protocol.tvl_usd)));
    const evidence = momentumFor(protocol, momentum, model, false);
    momentumValues.push(protocol.change_7d === null ? 0 : evidence.winsorized_pct / 100);
    momentumMissing.push(protocol.change_7d === null ? 1 : 0);
    chainLog1p.push(Math.log1p(protocol.chains.length));
    const family = familyStats.get(familyOf[index]!) ?? { rows: 1, token_rows: 0 };
    const otherRows = Math.max(0, family.rows - 1);
    const otherTokenRows = Math.max(0, family.token_rows - labels[index]!);
    familyTokenRate.push(otherRows === 0 ? 0 : otherTokenRows / otherRows);
    familyTokenCountLog1p.push(Math.log1p(otherTokenRows));
    familySizeLog1p.push(Math.log1p(family.rows));
    noise.push(slugNoise(protocol.slug));
    categories.push(protocol.category);
    folds.push(foldFor(protocol.slug, model.propensity_cv_folds));
    year.push(protocol.listed_at === null ? null : protocol.listed_at.slice(0, 4));
  }
  const categoryKeys = [...new Set(categories.map((category) => category ?? NULL_CATEGORY_KEY))].sort();
  return {
    protocols,
    labels,
    age_log1p: ageLog1p,
    age_missing: ageMissing,
    size_log10: sizeLog10,
    momentum: momentumValues,
    momentum_missing: momentumMissing,
    chain_log1p: chainLog1p,
    family_token_rate: familyTokenRate,
    family_token_count_log1p: familyTokenCountLog1p,
    family_size_log1p: familySizeLog1p,
    family_keys: familyOf,
    noise,
    categories,
    category_keys: categoryKeys,
    chain_keys: chainKeys,
    folds,
    year,
  };
}

function buildPropensityMatrix(
  raw: PropensityRaw,
  features: PropensityTerm[],
  trainIndices: Set<number>,
): { X: number[][]; names: string[] } {
  const X = raw.protocols.map(() => [1]);
  const names = ['intercept'];
  const train = [...trainIndices];
  for (const feature of features) {
    if (feature === 'age') {
      const values = train.filter((i) => raw.age_missing[i] === 0).map((i) => raw.age_log1p[i]!);
      const center = mean(values);
      const scale = standardDeviation(values, center);
      names.push('age_log1p_z', 'age_missing');
      for (let i = 0; i < X.length; i++) {
        X[i]!.push(raw.age_missing[i] === 1 ? 0 : (raw.age_log1p[i]! - center) / scale, raw.age_missing[i]!);
      }
    } else if (feature === 'size') {
      const values = train.map((i) => raw.size_log10[i]!);
      const center = mean(values);
      const scale = standardDeviation(values, center);
      names.push('size_log10_z');
      for (let i = 0; i < X.length; i++) X[i]!.push((raw.size_log10[i]! - center) / scale);
    } else if (feature === 'momentum') {
      const values = train.filter((i) => raw.momentum_missing[i] === 0).map((i) => raw.momentum[i]!);
      const center = mean(values);
      const scale = standardDeviation(values, center);
      names.push('momentum_z', 'momentum_missing');
      for (let i = 0; i < X.length; i++) {
        X[i]!.push(raw.momentum_missing[i] === 1 ? 0 : (raw.momentum[i]! - center) / scale, raw.momentum_missing[i]!);
      }
    } else if (feature === 'category') {
      for (const category of raw.category_keys) {
        names.push(`category:${category}`);
        for (let i = 0; i < X.length; i++) {
          const key = raw.categories[i] ?? NULL_CATEGORY_KEY;
          X[i]!.push(key === category ? 1 : 0);
        }
      }
    } else if (feature === 'family') {
      const trainFamilyStats = new Map<string, { rows: number; token_rows: number }>();
      for (const i of train) {
        const key = raw.family_keys[i]!;
        const stat = trainFamilyStats.get(key) ?? { rows: 0, token_rows: 0 };
        stat.rows += 1;
        stat.token_rows += raw.labels[i]!;
        trainFamilyStats.set(key, stat);
      }
      const trainLocal = {
        family_token_rate: new Array<number>(raw.protocols.length).fill(0),
        family_token_count_log1p: new Array<number>(raw.protocols.length).fill(0),
        family_size_log1p: new Array<number>(raw.protocols.length).fill(0),
      };
      for (let i = 0; i < raw.protocols.length; i++) {
        const stat = trainFamilyStats.get(raw.family_keys[i]!) ?? { rows: 0, token_rows: 0 };
        const inTrain = trainIndices.has(i) ? 1 : 0;
        const otherRows = Math.max(0, stat.rows - inTrain);
        const otherTokenRows = Math.max(0, stat.token_rows - (inTrain === 1 ? raw.labels[i]! : 0));
        trainLocal.family_token_rate[i] = otherRows === 0 ? 0 : otherTokenRows / otherRows;
        trainLocal.family_token_count_log1p[i] = Math.log1p(otherTokenRows);
        trainLocal.family_size_log1p[i] = Math.log1p(stat.rows);
      }
      const specs: Array<{ key: keyof typeof trainLocal; name: string }> = [
        { key: 'family_token_rate', name: 'family_other_token_rate_z' },
        { key: 'family_token_count_log1p', name: 'family_other_token_count_log1p_z' },
        { key: 'family_size_log1p', name: 'family_size_log1p_z' },
      ];
      for (const spec of specs) {
        const values = train.map((i) => trainLocal[spec.key][i]!);
        const center = mean(values);
        const scale = standardDeviation(values, center);
        names.push(spec.name);
        for (let i = 0; i < X.length; i++) X[i]!.push((trainLocal[spec.key][i]! - center) / scale);
      }
    } else if (feature === 'chain') {
      const values = train.map((i) => raw.chain_log1p[i]!);
      const center = mean(values);
      const scale = standardDeviation(values, center);
      names.push('chain_log1p_z');
      for (let i = 0; i < X.length; i++) X[i]!.push((raw.chain_log1p[i]! - center) / scale);
    } else if (feature === 'chain_mix') {
      for (const chain of raw.chain_keys) {
        names.push(`chain:${chain}`);
        for (let i = 0; i < X.length; i++) X[i]!.push(raw.protocols[i]!.chains.includes(chain) ? 1 : 0);
      }
    } else if (feature === 'age_curve') {
      const specs: Array<{ name: string; value: (i: number) => number }> = [
        { name: 'age_log1p_squared_z', value: (i) => raw.age_log1p[i]! ** 2 },
        { name: 'age_log1p_cubed_z', value: (i) => raw.age_log1p[i]! ** 3 },
        { name: 'age_x_size_z', value: (i) => raw.age_log1p[i]! * raw.size_log10[i]! },
      ];
      for (const spec of specs) {
        const values = train.map((i) => spec.value(i));
        const center = mean(values);
        const scale = standardDeviation(values, center);
        names.push(spec.name);
        for (let i = 0; i < X.length; i++) X[i]!.push((spec.value(i) - center) / scale);
      }
    } else {
      const values = train.map((i) => raw.noise[i]!);
      const center = mean(values);
      const scale = standardDeviation(values, center);
      names.push('noise_z');
      for (let i = 0; i < X.length; i++) X[i]!.push((raw.noise[i]! - center) / scale);
    }
  }
  return { X, names };
}

function evaluatePropensity(
  raw: PropensityRaw,
  features: PropensityTerm[],
  model: ModelConstants,
  mode: 'cv' | 'walk',
): { brier: number; auc: number; count: number } {
  const predictions = new Array<number>(raw.protocols.length).fill(Number.NaN);
  const testIndices: number[] = [];
  if (mode === 'cv') {
    for (let fold = 0; fold < model.propensity_cv_folds; fold++) {
      const trainIndices = new Set<number>();
      const foldTest: number[] = [];
      for (let i = 0; i < raw.protocols.length; i++) {
        if (raw.folds[i] === fold) foldTest.push(i);
        else trainIndices.add(i);
      }
      if (trainIndices.size < 10 || foldTest.length < 2) continue;
      const { X } = buildPropensityMatrix(raw, features, trainIndices);
      const beta = fitRidgeLogistic(X, raw.labels, model.propensity_ridge_lambda);
      for (const i of foldTest) {
        let z = 0;
        for (let j = 0; j < beta.length; j++) z += X[i]![j]! * beta[j]!;
        predictions[i] = sigmoid(z);
        testIndices.push(i);
      }
    }
  } else {
    const years = [...new Set(raw.year.filter((year): year is string => year !== null))].sort();
    for (const testYear of years) {
      if (testYear < '2023') continue;
      const trainIndices = new Set<number>();
      const foldTest: number[] = [];
      for (let i = 0; i < raw.protocols.length; i++) {
        const year = raw.year[i];
        if (year === null) continue;
        if (year < testYear) trainIndices.add(i);
        else if (year === testYear) foldTest.push(i);
      }
      if (trainIndices.size < 10 || foldTest.length < 2) continue;
      const { X } = buildPropensityMatrix(raw, features, trainIndices);
      const beta = fitRidgeLogistic(X, raw.labels, model.propensity_ridge_lambda);
      for (const i of foldTest) {
        let z = 0;
        for (let j = 0; j < beta.length; j++) z += X[i]![j]! * beta[j]!;
        predictions[i] = sigmoid(z);
        testIndices.push(i);
      }
    }
  }
  if (testIndices.length === 0) return { brier: 1, auc: 0.5, count: 0 };
  const actual = testIndices.map((i) => raw.labels[i]!);
  const predicted = testIndices.map((i) => predictions[i]!);
  const brier = mean(actual.map((value, index) => (value - predicted[index]!) ** 2));
  return { brier, auc: aucScore(actual, predicted), count: testIndices.length };
}

function propensityAnalysis(
  snapshot: Snapshot,
  model: ModelConstants,
  momentum: MomentumStats,
): { spec: PropensityModelSpec; bySlug: Map<string, { propensity: number; log_odds: number; contributions: PropensityContribution }> } {
  const raw = buildPropensityRaw(snapshot, model, momentum);
  const allIndices = new Set(raw.protocols.map((_, index) => index));
  const baseCv = evaluatePropensity(raw, [], model, 'cv');
  const baseWalk = evaluatePropensity(raw, [], model, 'walk');
  const validation: PropensityValidationRow[] = [
    {
      term: 'base rate',
      features: [],
      selected: true,
      survives: true,
      cv_brier: roundTo(baseCv.brier, 6),
      cv_auc: roundTo(baseCv.auc, 4),
      walk_forward_brier: roundTo(baseWalk.brier, 6),
      walk_forward_auc: roundTo(baseWalk.auc, 4),
      delta_cv_brier: null,
      delta_walk_forward_brier: null,
      note: 'constant token-evidence base rate',
    },
  ];
  let selected: PropensityTerm[] = [];
  let currentCv = baseCv;
  let currentWalk = baseWalk;
  for (const term of ['age', 'size', 'momentum', 'category', 'family', 'chain', 'chain_mix', 'age_curve', 'noise'] as PropensityTerm[]) {
    const attempted = [...selected, term];
    const cv = evaluatePropensity(raw, attempted, model, 'cv');
    const walk = evaluatePropensity(raw, attempted, model, 'walk');
    const deltaCv = cv.brier - currentCv.brier;
    const deltaWalk = walk.brier - currentWalk.brier;
    const survives =
      deltaCv <= -model.propensity_survival_brier &&
      deltaWalk <= -model.propensity_survival_brier &&
      cv.auc >= currentCv.auc - 0.002 &&
      walk.auc >= currentWalk.auc - 0.002;
    if (survives) {
      selected = attempted;
      currentCv = cv;
      currentWalk = walk;
    }
    validation.push({
      term,
      features: attempted,
      selected: survives,
      survives,
      cv_brier: roundTo(cv.brier, 6),
      cv_auc: roundTo(cv.auc, 4),
      walk_forward_brier: roundTo(walk.brier, 6),
      walk_forward_auc: roundTo(walk.auc, 4),
      delta_cv_brier: roundTo(deltaCv, 6),
      delta_walk_forward_brier: roundTo(deltaWalk, 6),
      note: survives
        ? 'retained: improves cross-sectional ranking out of sample in both validation schemes'
        : 'rejected: does not improve Brier score enough in both validation schemes without hurting AUC',
    });
  }
  const { X, names } = buildPropensityMatrix(raw, selected, allIndices);
  const beta = fitRidgeLogistic(X, raw.labels, model.propensity_ridge_lambda);
  const coefficients: Record<string, number> = {};
  for (let i = 0; i < names.length; i++) coefficients[names[i]!] = roundTo(beta[i]!, 6);
  const categoryEffects: PropensityModelSpec['category_effects'] = {};
  for (const category of raw.category_keys) {
    const indices = raw.protocols
      .map((_, index) => index)
      .filter((index) => (raw.categories[index] ?? NULL_CATEGORY_KEY) === category);
    const positives = indices.reduce((sum, index) => sum + raw.labels[index]!, 0);
    categoryEffects[category] = {
      token_rate: roundTo(positives / Math.max(1, indices.length), 4),
      logit_coefficient: coefficients[`category:${category}`] ?? 0,
      effective_n: indices.length,
    };
  }
  const bySlug = new Map<string, { propensity: number; log_odds: number; contributions: PropensityContribution }>();
  for (let i = 0; i < raw.protocols.length; i++) {
    let z = 0;
    const contributions: PropensityContribution = {
      intercept: 0,
      age: 0,
      category: 0,
      family: 0,
      chain_count: 0,
      chain_mix: 0,
      age_curve: 0,
      size: 0,
      momentum: 0,
      noise: 0,
      total: 0,
    };
    for (let j = 0; j < beta.length; j++) {
      const contribution = X[i]![j]! * beta[j]!;
      z += contribution;
      const name = names[j]!;
      if (name === 'intercept') contributions.intercept += contribution;
      else if (name.startsWith('category:')) contributions.category += contribution;
      else if (name.startsWith('family_')) contributions.family += contribution;
      else if (name.startsWith('chain:')) contributions.chain_mix += contribution;
      else if (name === 'chain_log1p_z') contributions.chain_count += contribution;
      else if (name === 'age_log1p_squared_z' || name === 'age_log1p_cubed_z' || name === 'age_x_size_z') contributions.age_curve += contribution;
      else if (name.startsWith('age_')) contributions.age += contribution;
      else if (name.startsWith('size_')) contributions.size += contribution;
      else if (name.startsWith('momentum_')) contributions.momentum += contribution;
      else if (name.startsWith('noise_')) contributions.noise += contribution;
    }
    for (const key of Object.keys(contributions) as Array<keyof PropensityContribution>) {
      contributions[key] = roundTo(contributions[key], 4);
    }
    contributions.total = roundTo(z, 4);
    bySlug.set(raw.protocols[i]!.slug, {
      propensity: clamp(sigmoid(z), 0.005, 0.995),
      log_odds: z,
      contributions,
    });
  }
  const positives = raw.labels.reduce((sum, label) => sum + label, 0);
  const spec: PropensityModelSpec = {
    method:
      'ridge-penalized logistic regression on snapshot cross-section with per-fold standardization, fold-local family-token evidence, chain-mix indicators and 10-fold cross-validation plus listed_at walk-forward cohorts',
    label: 'token-evidence propensity (prioritization odds, not a launch probability)',
    selected_features: selected,
    ridge_lambda: model.propensity_ridge_lambda,
    survival_brier_improvement: model.propensity_survival_brier,
    cv_folds: model.propensity_cv_folds,
    walk_forward: 'train on listed_at cohorts before the test year; test on 2023-2026 cohorts',
    base_rate: roundTo(positives / Math.max(1, raw.labels.length), 4),
    token_evidence_rows: positives,
    input_rows: raw.labels.length,
    validation,
    coefficients,
    category_effects: categoryEffects,
    formula:
      'propensity = sigmoid(intercept + selected feature terms); continuous features are standardized on each training fold; category and chain mix are ridge-shrunk indicators; family features use other same-name-family rows only and are recomputed inside each validation training fold',
    note:
      'the outcome is whether the snapshot already contains symbol, gecko_id or market cap evidence; it is a cross-sectional prioritization prior, not a promise or an exact launch-date probability',
  };
  return { spec, bySlug };
}

function buildValuationExtras(snapshot: Snapshot, model: ModelConstants, momentum: MomentumStats): Map<string, ValuationExtra> {
  const result = new Map<string, ValuationExtra>();
  for (const protocol of snapshot.protocols) {
    const age = ageDays(snapshot.as_of, protocol.listed_at);
    const evidence = momentumFor(protocol, momentum, model, false);
    result.set(protocol.slug, {
      age,
      momentum: protocol.change_7d === null ? 0 : evidence.winsorized_pct / 100,
      chain_log1p: Math.log1p(protocol.chains.length),
      noise: slugNoise(protocol.slug),
      year: protocol.listed_at === null ? null : protocol.listed_at.slice(0, 4),
    });
  }
  return result;
}

function valuationFeature(
  term: ValuationTerm,
  seed: PeerSeed,
  extras: Map<string, ValuationExtra>,
  chainMean: number,
  model: ModelConstants,
): number {
  const extra = extras.get(seed.slug);
  if (extra === undefined) return 0;
  if (term === 'momentum') return extra.momentum;
  if (term === 'maturity') {
    const position = extra.age === null ? 0.5 : clamp(extra.age / model.maturity_full_days, 0, 1);
    return position - 0.5;
  }
  if (term === 'chain') return extra.chain_log1p - chainMean;
  if (term === 'noise') return extra.noise - 0.5;
  return 0;
}

function flatCurveFit(seeds: PeerSeed[]): CurveFit {
  const offsets = seeds.map((seed) => seed.y - seed.x);
  const offset = median(offsets);
  const rows: FitRow[] = seeds.map((seed) => ({
    ...seed,
    weight: 1,
    residual: seed.y - (seed.x + offset),
  }));
  const residuals = rows.map((row) => row.residual);
  const center = median(residuals);
  return {
    intercept: offset,
    slope: 1,
    iterations: 0,
    residual_center: center,
    residual_scale: Math.max(0.05, 1.4826 * median(residuals.map((value) => Math.abs(value - center)))),
    rows,
  };
}

function evaluateValuation(
  seeds: PeerSeed[],
  terms: ValuationTerm[],
  model: ModelConstants,
  extras: Map<string, ValuationExtra>,
  mode: 'cv' | 'walk',
): ValuationMetrics {
  const sizeTerm = terms.includes('size');
  const categoryTerm = terms.includes('category');
  const extraTerms = terms.filter((term): term is (typeof VALUATION_EXTRA_TERMS)[number] =>
    (VALUATION_EXTRA_TERMS as readonly string[]).includes(term),
  );
  const actual: number[] = [];
  const predicted: number[] = [];
  const coveredFlags: number[] = [];
  const widths: number[] = [];
  const years = [...new Set(seeds.map((seed) => extras.get(seed.slug)?.year ?? null).filter((year): year is string => year !== null))].sort();
  const foldSets: Array<{ train: number[]; test: number[] }> = [];
  if (mode === 'cv') {
    for (let fold = 0; fold < model.propensity_cv_folds; fold++) {
      const train: number[] = [];
      const test: number[] = [];
      for (let i = 0; i < seeds.length; i++) {
        if (foldFor(seeds[i]!.slug, model.propensity_cv_folds) === fold) test.push(i);
        else train.push(i);
      }
      if (train.length >= 10 && test.length >= 2) foldSets.push({ train, test });
    }
  } else {
    for (const testYear of years) {
      if (testYear < '2023') continue;
      const train: number[] = [];
      const test: number[] = [];
      for (let i = 0; i < seeds.length; i++) {
        const year = extras.get(seeds[i]!.slug)?.year ?? null;
        if (year === null) continue;
        if (year < testYear) train.push(i);
        else if (year === testYear) test.push(i);
      }
      if (train.length >= 10 && test.length >= 2) foldSets.push({ train, test });
    }
  }
  for (const { train, test } of foldSets) {
    const trainSeeds = train.map((index) => seeds[index]!);
    const testSeeds = test.map((index) => seeds[index]!);
    const fit = sizeTerm ? robustFit(trainSeeds, model, Math.min(model.robust_iterations, 18)) : flatCurveFit(trainSeeds);
    const usableFit =
      Number.isFinite(fit.intercept) && Number.isFinite(fit.slope) && Number.isFinite(fit.residual_scale)
        ? fit
        : flatCurveFit(trainSeeds);
    const stats = categoryTerm ? categoryStats(usableFit) : null;
    const chainMean = mean(trainSeeds.map((seed) => extras.get(seed.slug)?.chain_log1p ?? 0));
    const basePrediction = (seed: PeerSeed): number => {
      const curve = sizeTerm ? usableFit.intercept + usableFit.slope * seed.x : seed.x + usableFit.intercept;
      const offset = stats === null ? 0 : categoryOffsetFor(seed.category, stats, model).offset_log10;
      return curve + offset;
    };
    let beta: number[] = [];
    if (extraTerms.length > 0) {
      const trainX = trainSeeds.map((seed) => extraTerms.map((term) => valuationFeature(term, seed, extras, chainMean, model)));
      const trainResiduals = trainSeeds.map((seed, index) => seed.y - basePrediction(seed));
      beta = fitRidgeLinear(trainX, trainResiduals, model.valuation_ridge_lambda);
    }
    const predict = (seed: PeerSeed): number => {
      let value = basePrediction(seed);
      for (let j = 0; j < extraTerms.length; j++) {
        value += beta[j]! * valuationFeature(extraTerms[j]!, seed, extras, chainMean, model);
      }
      return value;
    };
    const trainResiduals = trainSeeds.map((seed) => seed.y - predict(seed));
    const low = quantile([...trainResiduals].sort((a, b) => a - b), 0.1);
    const high = quantile([...trainResiduals].sort((a, b) => a - b), 0.9);
    for (const seed of testSeeds) {
      const prediction = predict(seed);
      const residual = seed.y - prediction;
      actual.push(seed.y);
      predicted.push(prediction);
      coveredFlags.push(residual >= low && residual <= high ? 1 : 0);
      widths.push(high - low);
    }
  }
  if (actual.length === 0) {
    return { rmse: 1, median_miss: 10, coverage: 0, median_width: 0, count: 0, covered: 0 };
  }
  const errors = actual.map((value, index) => value - predicted[index]!);
  return {
    rmse: Math.sqrt(mean(errors.map((error) => error ** 2))),
    median_miss: median(errors.map((error) => 10 ** Math.abs(error))),
    coverage: mean(coveredFlags),
    median_width: median([...widths].sort((a, b) => a - b)),
    count: actual.length,
    covered: coveredFlags.reduce((sum, value) => sum + value, 0),
  };
}

interface PeerHoldout {
  fold: number;
  predicted_log10_mcap: number;
  error_log10: number;
}

function peerCrossValidation(
  seeds: PeerSeed[],
  terms: ValuationTerm[],
  model: ModelConstants,
  extras: Map<string, ValuationExtra>,
): Map<string, PeerHoldout> {
  const result = new Map<string, PeerHoldout>();
  const sizeTerm = terms.includes('size');
  const categoryTerm = terms.includes('category');
  const extraTerms = terms.filter((term): term is (typeof VALUATION_EXTRA_TERMS)[number] =>
    (VALUATION_EXTRA_TERMS as readonly string[]).includes(term),
  );
  for (let fold = 0; fold < model.propensity_cv_folds; fold++) {
    const train: PeerSeed[] = [];
    const test: PeerSeed[] = [];
    for (const seed of seeds) {
      if (foldFor(seed.slug, model.propensity_cv_folds) === fold) test.push(seed);
      else train.push(seed);
    }
    if (train.length < 10 || test.length < 1) continue;
    const fit = sizeTerm ? robustFit(train, model, Math.min(model.robust_iterations, 18)) : flatCurveFit(train);
    const usableFit =
      Number.isFinite(fit.intercept) && Number.isFinite(fit.slope) && Number.isFinite(fit.residual_scale)
        ? fit
        : flatCurveFit(train);
    const stats = categoryTerm ? categoryStats(usableFit) : null;
    const chainMean = mean(train.map((seed) => extras.get(seed.slug)?.chain_log1p ?? 0));
    const basePrediction = (seed: PeerSeed): number => {
      const curve = sizeTerm ? usableFit.intercept + usableFit.slope * seed.x : seed.x + usableFit.intercept;
      const offset = stats === null ? 0 : categoryOffsetFor(seed.category, stats, model).offset_log10;
      return curve + offset;
    };
    let beta: number[] = [];
    if (extraTerms.length > 0) {
      const trainX = train.map((seed) => extraTerms.map((term) => valuationFeature(term, seed, extras, chainMean, model)));
      const trainResiduals = train.map((seed) => seed.y - basePrediction(seed));
      beta = fitRidgeLinear(trainX, trainResiduals, model.valuation_ridge_lambda);
    }
    for (const seed of test) {
      let predicted = basePrediction(seed);
      for (let j = 0; j < extraTerms.length; j++) {
        predicted += beta[j]! * valuationFeature(extraTerms[j]!, seed, extras, chainMean, model);
      }
      result.set(seed.slug, {
        fold,
        predicted_log10_mcap: roundTo(predicted, 4),
        error_log10: roundTo(seed.y - predicted, 4),
      });
    }
  }
  return result;
}

function valuationValidationAnalysis(
  seeds: PeerSeed[],
  model: ModelConstants,
  extras: Map<string, ValuationExtra>,
): ValuationValidationSpec {
  const flatCv = evaluateValuation(seeds, [], model, extras, 'cv');
  const flatWalk = evaluateValuation(seeds, [], model, extras, 'walk');
  const sizeCv = evaluateValuation(seeds, ['size'], model, extras, 'cv');
  const sizeWalk = evaluateValuation(seeds, ['size'], model, extras, 'walk');
  const sizeSurvives =
    sizeCv.rmse - flatCv.rmse <= -model.valuation_survival_rmse &&
    sizeWalk.rmse - flatWalk.rmse <= -model.valuation_survival_rmse;
  const terms: ValuationValidationRow[] = [
    {
      term: 'flat TVL multiple',
      features: [],
      selected: false,
      survives: false,
      cv_rmse_log10: roundTo(flatCv.rmse, 4),
      cv_median_miss_multiple: roundTo(flatCv.median_miss, 3),
      walk_forward_rmse_log10: roundTo(flatWalk.rmse, 4),
      walk_forward_median_miss_multiple: roundTo(flatWalk.median_miss, 3),
      delta_cv_rmse_log10: null,
      delta_walk_forward_rmse_log10: null,
      note: 'baseline: one median mcap/TVL multiple for every peer',
    },
    {
      term: 'robust size curve',
      features: ['size'],
      selected: sizeSurvives,
      survives: sizeSurvives,
      cv_rmse_log10: roundTo(sizeCv.rmse, 4),
      cv_median_miss_multiple: roundTo(sizeCv.median_miss, 3),
      walk_forward_rmse_log10: roundTo(sizeWalk.rmse, 4),
      walk_forward_median_miss_multiple: roundTo(sizeWalk.median_miss, 3),
      delta_cv_rmse_log10: roundTo(sizeCv.rmse - flatCv.rmse, 4),
      delta_walk_forward_rmse_log10: roundTo(sizeWalk.rmse - flatWalk.rmse, 4),
      note: sizeSurvives
        ? 'retained: robust log-log peer curve beats the flat multiple out of sample'
        : 'rejected: no meaningful out-of-sample improvement over the flat multiple',
    },
  ];
  let selected: ValuationTerm[] = sizeSurvives ? ['size'] : [];
  let currentCv = sizeSurvives ? sizeCv : flatCv;
  let currentWalk = sizeSurvives ? sizeWalk : flatWalk;
  for (const term of ['category', 'momentum', 'maturity', 'chain', 'noise'] as ValuationTerm[]) {
    const attempted = [...selected, term];
    const cv = evaluateValuation(seeds, attempted, model, extras, 'cv');
    const walk = evaluateValuation(seeds, attempted, model, extras, 'walk');
    const deltaCv = cv.rmse - currentCv.rmse;
    const deltaWalk = walk.rmse - currentWalk.rmse;
    const survives =
      deltaCv <= -model.valuation_survival_rmse &&
      deltaWalk <= -model.valuation_survival_rmse;
    if (survives) {
      selected = attempted;
      currentCv = cv;
      currentWalk = walk;
    }
    terms.push({
      term: term === 'category' ? 'category offsets' : term,
      features: attempted,
      selected: survives,
      survives,
      cv_rmse_log10: roundTo(cv.rmse, 4),
      cv_median_miss_multiple: roundTo(cv.median_miss, 3),
      walk_forward_rmse_log10: roundTo(walk.rmse, 4),
      walk_forward_median_miss_multiple: roundTo(walk.median_miss, 3),
      delta_cv_rmse_log10: roundTo(deltaCv, 4),
      delta_walk_forward_rmse_log10: roundTo(deltaWalk, 4),
      note: survives
        ? 'retained: improves log10 holdout error in both validation schemes by at least the 0.002 gate'
        : 'rejected: fails the 0.002 log10 RMSE improvement gate in at least one validation scheme',
    });
  }
  return {
    method:
      'forward feature validation with 10-fold cross-validation and listed_at walk-forward cohorts; each fold refits the robust size curve, category offsets and any extra terms',
    selected_terms: selected,
    ridge_lambda: model.valuation_ridge_lambda,
    survival_rmse_improvement: model.valuation_survival_rmse,
    cv_folds: model.propensity_cv_folds,
    walk_forward: 'train on peers listed before the test year; test on 2023-2026 cohorts',
    terms,
    range_honesty: {
      nominal_coverage: 0.8,
      cv_coverage: roundTo(currentCv.coverage, 4),
      cv_holdout_predictions: currentCv.count,
      cv_median_interval_width_log10: roundTo(currentCv.median_width, 4),
      walk_forward_coverage: roundTo(currentWalk.coverage, 4),
      walk_forward_holdout_predictions: currentWalk.count,
      walk_forward_median_interval_width_log10: roundTo(currentWalk.median_width, 4),
      note:
        'empirical p10-p90 training-residual interval applied to holdout peers; nominal 80% coverage is a diagnostic, not a calibrated guarantee',
    },
    note:
      'only terms that improve both validation schemes are applied to conditional launch value; momentum, maturity, chain and noise are shown for context when rejected',
  };
}

interface FullValuationModel {
  fit: CurveFit;
  stats: Map<string | null, CategoryStat> | null;
  selected_terms: ValuationTerm[];
  extra_terms: Array<(typeof VALUATION_EXTRA_TERMS)[number]>;
  extra_beta: number[];
  chain_mean: number;
  extras: Map<string, ValuationExtra>;
  valueFor: (protocol: SnapshotProtocol, age: number | null) => ConditionalValue;
}

function buildValuationModel(
  snapshot: Snapshot,
  seeds: PeerSeed[],
  model: ModelConstants,
  validation: ValuationValidationSpec,
  momentum: MomentumStats,
): FullValuationModel {
  const fit = robustFit(seeds, model, model.robust_iterations);
  const stats = validation.selected_terms.includes('category') ? categoryStats(fit) : null;
  const extras = buildValuationExtras(snapshot, model, momentum);
  const chainMean = mean(seeds.map((seed) => extras.get(seed.slug)?.chain_log1p ?? 0));
  const extraTerms = validation.selected_terms.filter((term): term is (typeof VALUATION_EXTRA_TERMS)[number] =>
    (VALUATION_EXTRA_TERMS as readonly string[]).includes(term),
  );
  const basePrediction = (seed: PeerSeed): number => {
    const curve = fit.intercept + fit.slope * seed.x;
    const offset = stats === null ? 0 : categoryOffsetFor(seed.category, stats, model).offset_log10;
    return curve + offset;
  };
  let extraBeta: number[] = [];
  if (extraTerms.length > 0) {
    const X = seeds.map((seed) => extraTerms.map((term) => valuationFeature(term, seed, extras, chainMean, model)));
    const residuals = seeds.map((seed) => seed.y - basePrediction(seed));
    extraBeta = fitRidgeLinear(X, residuals, model.valuation_ridge_lambda);
  }
  const valueFor = (protocol: SnapshotProtocol, age: number | null): ConditionalValue => {
    const x = Math.log10(Math.max(1, protocol.tvl_usd));
    const offset = stats === null
      ? { category: protocol.category, offset_log10: 0, factor: 1, effective_n: 0, evidence: [] }
      : categoryOffsetFor(protocol.category, stats, model);
    const baseLog10 = fit.intercept + fit.slope * x + offset.offset_log10;
    const extra = extras.get(protocol.slug);
    let extraLog10 = 0;
    for (let i = 0; i < extraTerms.length; i++) {
      const term = extraTerms[i]!;
      const feature = extra === undefined ? 0 : valuationFeature(term, {
        slug: protocol.slug,
        category: protocol.category,
        tvl_usd: protocol.tvl_usd,
        mcap_usd: 0,
        ratio: 0,
        x,
        y: 0,
      }, extras, chainMean, model);
      extraLog10 += extraBeta[i]! * feature;
    }
    const momentumEvidence = momentumFor(protocol, momentum, model, extraTerms.includes('momentum'));
    const maturityEvidence = maturityFor(age, model, extraTerms.includes('maturity'));
    if (extraTerms.includes('momentum') && extra !== undefined) {
      const index = extraTerms.indexOf('momentum');
      momentumEvidence.multiplier = roundTo(10 ** (extraBeta[index]! * extra.momentum), 6);
    }
    if (extraTerms.includes('maturity') && extra !== undefined) {
      const index = extraTerms.indexOf('maturity');
      const feature = extra.age === null ? 0 : clamp(extra.age / model.maturity_full_days, 0, 1) - 0.5;
      maturityEvidence.multiplier = roundTo(10 ** (extraBeta[index]! * feature), 6);
    }
    const value = clamp(10 ** (baseLog10 + extraLog10), 1, 100_000_000_000_000);
    return {
      value,
      base_value: clamp(10 ** baseLog10, 1, 100_000_000_000_000),
      log10_prediction: baseLog10 + extraLog10,
      offset,
      momentum: momentumEvidence,
      maturity: maturityEvidence,
      extra_log10: extraLog10,
      applied_terms: validation.selected_terms,
    };
  };
  return {
    fit,
    stats,
    selected_terms: validation.selected_terms,
    extra_terms: extraTerms,
    extra_beta: extraBeta,
    chain_mean: chainMean,
    extras,
    valueFor,
  };
}

const FARM_GAS_TABLE: Record<string, number> = {
  solana: 0.05,
  base: 0.15,
  arbitrum: 0.2,
  optimism: 0.2,
  polygon: 0.15,
  unichain: 0.2,
  plasma: 0.2,
  monad: 0.2,
  berachain: 0.3,
  sonic: 0.3,
  katana: 0.3,
  avalanche: 0.4,
  mantle: 0.3,
  scroll: 0.5,
  linea: 0.5,
  ethereum: 8,
  default: 1,
};

function cheapestChain(chains: string[]): { chain: string | null; gas: number } {
  let best: { chain: string | null; gas: number } = { chain: null, gas: FARM_GAS_TABLE.default! };
  for (const chain of chains) {
    const gas = FARM_GAS_TABLE[chain.toLowerCase()];
    if (gas !== undefined && gas < best.gas) best = { chain, gas };
  }
  return best;
}

function activeHoursFromStep(time: string, horizonWeeks: number): number | null {
  const match = time.match(/(\d+(?:\.\d+)?)(?:\s*[–-]\s*(\d+(?:\.\d+)?))?\s*(minutes?|mins?|hours?|hrs?|days?|weeks?|months?)/i);
  if (match === null) return null;
  const low = Number(match[1]);
  const high = match[2] === undefined ? low : Number(match[2]);
  const unit = match[3]!.toLowerCase();
  const midpoint = (low + high) / 2;
  if (unit.startsWith('min')) {
    const hours = midpoint / 60;
    return /week|weekly/i.test(time) ? hours * horizonWeeks : hours;
  }
  if (unit.startsWith('hour') || unit.startsWith('hr')) {
    return /week|weekly/i.test(time) ? midpoint * horizonWeeks : midpoint;
  }
  return null;
}

function handsOnHoursFromSteps(steps: FarmStep[], model: ModelConstants): number {
  let hours = 0;
  let parsed = 0;
  for (const step of steps) {
    const active = activeHoursFromStep(step.time, model.farm_horizon_weeks);
    if (active !== null) {
      hours += active;
      parsed += 1;
    }
  }
  if (parsed === 0) hours = steps.length * 0.25;
  return roundTo(clamp(hours, model.farm_hands_on_min_hours, model.farm_hands_on_cap_hours), 2);
}

function farmVerdict(netAfterCarry: number, hours: number, model: ModelConstants): FarmEconomics['verdict'] {
  const netPerHour = netAfterCarry / Math.max(0.01, hours);
  return netAfterCarry > 0 && netPerHour >= model.farm_hourly_threshold
    ? 'FARM NOW'
    : netAfterCarry > 0 && netPerHour >= model.farm_hourly_threshold / 2
      ? 'MARGINAL'
      : 'SKIP';
}

function farmEconomicsFor(protocol: SnapshotProtocol, impliedValue: number, age: number | null, model: ModelConstants): FarmEconomics {
  const deposit = Math.max(1, Math.min(model.farm_deposit_cap_usd, protocol.tvl_usd * model.farm_tvl_fraction));
  const steps = farmSteps(protocol, age, deposit);
  const handsOnHours = handsOnHoursFromSteps(steps, model);
  const userShare = deposit / Math.max(1, protocol.tvl_usd + deposit);
  const cheapest = cheapestChain(protocol.chains);
  const fees = cheapest.gas * model.farm_action_count;
  const carry = deposit * model.farm_carry_rate * (model.farm_horizon_weeks / 52);
  const gross = (impliedValue * model.farm_drop_share * userShare) / 1;
  const netAfterCarry = gross - fees - carry;
  const netPerHour = netAfterCarry / handsOnHours;
  const verdict = farmVerdict(netAfterCarry, handsOnHours, model);
  const cells: FarmSensitivityCell[] = [];
  for (const dropShare of model.farm_sensitivity_drop_shares) {
    for (const requested of model.farm_sensitivity_deposits) {
      const sensitivityDeposit = Math.max(1, Math.min(requested, protocol.tvl_usd * model.farm_tvl_fraction));
      const share = sensitivityDeposit / Math.max(1, protocol.tvl_usd + sensitivityDeposit);
      for (const crowding of model.farm_crowding_multipliers) {
        const scenarioGross = (impliedValue * dropShare * share) / crowding;
        const scenarioCarry = sensitivityDeposit * model.farm_carry_rate * (model.farm_horizon_weeks / 52);
        const scenarioNet = scenarioGross - fees - scenarioCarry;
        cells.push({
          drop_share: dropShare,
          requested_deposit_usd: Math.round(requested),
          deposit_usd: Math.round(sensitivityDeposit),
          crowding_multiplier: crowding,
          net_after_carry_usd: roundTo(scenarioNet, 2),
          net_per_hour_usd: roundTo(scenarioNet / handsOnHours, 2),
          verdict: farmVerdict(scenarioNet, handsOnHours, model),
        });
      }
    }
  }
  return {
    version: 'farm-economics-2',
    token_value_basis: 'risk-adjusted-token-claim-value',
    token_value_usd: Math.round(impliedValue),
    deposit_cap_usd: model.farm_deposit_cap_usd,
    deposit_usd: Math.round(deposit),
    deposit_fraction_of_tvl: roundTo(deposit / Math.max(1, protocol.tvl_usd), 8),
    user_share_of_tvl: roundTo(userShare, 10),
    tvl_denominator_usd: Math.round(protocol.tvl_usd + deposit),
    tvl_fraction_cap: model.farm_tvl_fraction,
    crowding_multiplier: 1,
    drop_share: model.farm_drop_share,
    horizon_weeks: model.farm_horizon_weeks,
    cheapest_chain: cheapest.chain,
    gas_per_action_usd: roundTo(cheapest.gas, 4),
    action_count: model.farm_action_count,
    fees_usd: roundTo(fees, 2),
    gross_drop_usd: roundTo(gross, 2),
    net_of_fees_usd: roundTo(gross - fees, 2),
    carry_rate: model.farm_carry_rate,
    carry_usd: roundTo(carry, 2),
    net_after_carry_usd: roundTo(netAfterCarry, 2),
    hands_on_hours: handsOnHours,
    net_per_hour_usd: roundTo(netPerHour, 2),
    verdict,
    formula:
      'user_share_of_tvl = deposit_usd / (TVL + deposit_usd); gross_drop_usd = implied_value_usd * drop_share * user_share_of_tvl / crowding_multiplier; net_after_carry = gross - fees - carry',
    note:
      'scenario economics, not a prediction or a promised airdrop: the base case assumes a 10% hypothetical drop shared pro-rata by TVL, a deposit capped at $10k and 0.02% of TVL, net capital carry of 1% a year after native position yield, and base crowding 1x; hands-on hours are midpoints of active time ranges in the final farm steps, with passive holding days excluded; drop-share and crowding sensitivities show how the verdict moves',
    sensitivity: {
      deposits_usd: model.farm_sensitivity_deposits.map((value) => Math.round(value)),
      crowding_multipliers: model.farm_crowding_multipliers,
      drop_shares: model.farm_sensitivity_drop_shares,
      cells,
      note: 'scenario grid: 5% / 10% / 15% drop share crossed with deposits capped by the same 0.02% TVL fraction and 0.5x / 1x / 2x crowding; 0.5x crowding doubles the pro-rata drop and 2x halves it',
    },
  };
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Candidate {
  protocol: SnapshotProtocol;
  age: number | null;
  conditional: ConditionalValue;
  propensity: number;
  log_odds: number;
  contributions: PropensityContribution;
  implied_value: number;
  farm: FarmEconomics;
}

interface UncertaintyResult {
  value_low: number;
  value_high: number;
  rank_low: number;
  rank_high: number;
}

function bootstrapUncertainty(
  candidates: Candidate[],
  seeds: PeerSeed[],
  model: ModelConstants,
  valuation: FullValuationModel,
  propensityBySlug: Map<string, { propensity: number; log_odds: number; contributions: PropensityContribution }>,
): Map<string, UncertaintyResult> {
  const values = new Map<string, number[]>();
  const ranks = new Map<string, number[]>();
  for (const candidate of candidates) {
    values.set(candidate.protocol.slug, []);
    ranks.set(candidate.protocol.slug, []);
  }
  const rng = mulberry32(model.bootstrap_seed);
  const count = seeds.length;
  const resamples = model.bootstrap_resamples;
  if (count > 0) {
    for (let b = 0; b < resamples; b++) {
      const sample: PeerSeed[] = [];
      for (let i = 0; i < count; i++) sample.push(seeds[Math.floor(rng() * count)]!);
      const fit = robustFit(sample, model, 18);
      const usableFit =
        Number.isFinite(fit.intercept) && Number.isFinite(fit.slope) && Number.isFinite(fit.residual_scale)
          ? fit
          : valuation.fit;
      const stats = categoryStats(usableFit);
      const sampleChainMean = mean(sample.map((seed) => valuation.extras.get(seed.slug)?.chain_log1p ?? 0));
      const basePrediction = (seed: PeerSeed): number => {
        const curve = usableFit.intercept + usableFit.slope * seed.x;
        const offset = valuation.selected_terms.includes('category') ? categoryOffsetFor(seed.category, stats, model).offset_log10 : 0;
        return curve + offset;
      };
      let extraBeta: number[] = [];
      if (valuation.extra_terms.length > 0) {
        const X = sample.map((seed) => valuation.extra_terms.map((term) => valuationFeature(term, seed, valuation.extras, sampleChainMean, model)));
        const residuals = sample.map((seed) => seed.y - basePrediction(seed));
        extraBeta = fitRidgeLinear(X, residuals, model.valuation_ridge_lambda);
      }
      const offsetCache = new Map<string | null, CategoryOffset>();
      const scored = candidates.map((candidate) => {
        const protocol = candidate.protocol;
        const x = Math.log10(Math.max(1, protocol.tvl_usd));
        let offsetLog10 = 0;
        if (valuation.selected_terms.includes('category')) {
          let offset = offsetCache.get(protocol.category);
          if (offset === undefined) {
            offset = categoryOffsetFor(protocol.category, stats, model);
            offsetCache.set(protocol.category, offset);
          }
          offsetLog10 = offset.offset_log10;
        }
        const baseLog = usableFit.intercept + usableFit.slope * x + offsetLog10;
        let extraLog10 = 0;
        for (let j = 0; j < valuation.extra_terms.length; j++) {
          const term = valuation.extra_terms[j]!;
          const feature = valuationFeature(term, {
            slug: protocol.slug,
            category: protocol.category,
            tvl_usd: protocol.tvl_usd,
            mcap_usd: 0,
            ratio: 0,
            x,
            y: 0,
          }, valuation.extras, sampleChainMean, model);
          extraLog10 += extraBeta[j]! * feature;
        }
        const propensity = propensityBySlug.get(protocol.slug)?.propensity ?? 1;
        const value = clamp(10 ** (baseLog + extraLog10) * propensity, 1, 100_000_000_000_000);
        return { slug: protocol.slug, value };
      });
      scored.sort((a, b) => (b.value !== a.value ? b.value - a.value : a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
      for (let i = 0; i < scored.length; i++) {
        const item = scored[i]!;
        values.get(item.slug)!.push(item.value);
        ranks.get(item.slug)!.push(i + 1);
      }
    }
  }
  const result = new Map<string, UncertaintyResult>();
  for (const candidate of candidates) {
    const slug = candidate.protocol.slug;
    const valueSeries = values.get(slug)!;
    const rankSeries = ranks.get(slug)!;
    if (valueSeries.length === 0) {
      result.set(slug, {
        value_low: candidate.implied_value,
        value_high: candidate.implied_value,
        rank_low: 1,
        rank_high: candidates.length,
      });
      continue;
    }
    valueSeries.sort((a, b) => a - b);
    rankSeries.sort((a, b) => a - b);
    const valueLow = Math.max(1, Math.round(quantile(valueSeries, 0.1)));
    const valueHigh = Math.max(valueLow, Math.round(quantile(valueSeries, 0.9)));
    const rankLow = clamp(Math.round(quantile(rankSeries, 0.1)), 1, candidates.length);
    const rankHigh = clamp(Math.round(quantile(rankSeries, 0.9)), rankLow, candidates.length);
    result.set(slug, { value_low: valueLow, value_high: valueHigh, rank_low: rankLow, rank_high: rankHigh });
  }
  return result;
}

function capitalRange(tvl: number): string {
  if (tvl >= 5_000_000_000) return '$250-$750';
  if (tvl >= 1_000_000_000) return '$150-$400';
  if (tvl >= 250_000_000) return '$100-$250';
  if (tvl >= 50_000_000) return '$50-$150';
  return '$25-$100';
}

function gasRange(chains: string[]): string {
  const lower = chains.map((chain) => chain.toLowerCase());
  if (lower.includes('ethereum')) return '$3-$25';
  if (lower.includes('solana')) return '$0.05-$1';
  if (lower.some((chain) => ['base', 'arbitrum', 'optimism', 'polygon', 'monad', 'plasma', 'unichain', 'katana', 'berachain', 'sonic', 'scroll', 'linea', 'mantle', 'avalanche'].includes(chain))) {
    return '$0.20-$3';
  }
  return '$1-$10';
}

function chainLabel(chains: string[]): string {
  if (chains.length === 0) return 'its main chain';
  const text = chains.slice(0, 2).join(' and ');
  return text.length > 40 ? `${text.slice(0, 39)}…` : text;
}

function displayName(name: string): string {
  return name.length > 48 ? `${name.slice(0, 47)}…` : name;
}

function holdDays(age: number | null): number {
  if (age === null) return 45;
  if (age < 180) return 90;
  if (age < 365) return 60;
  if (age < 730) return 45;
  return 30;
}

function categoryAction(category: string | null, name: string, chain: string, capital: string, gas: string): string {
  const lower = (category ?? '').toLowerCase();
  if (
    lower.includes('risk curator') ||
    lower.includes('allocator') ||
    lower.includes('yield aggregator') ||
    lower.includes('farm') ||
    lower.includes('governance incentives') ||
    lower.includes('liquidity manager')
  ) {
    return `Deposit ${capital} into ${name}'s curated vault or managed strategy on ${chain}, confirm the vault's fee and lock terms, and keep the receipt token. Capital at risk: ${capital}; gas: ${gas}; time: 20-30 minutes.`;
  }
  if (lower.includes('lend') || lower.includes('cdp') || lower.includes('collateral') || lower.includes('stablecoin wrapper')) {
    return `Supply ${capital} of USDC or the chain's major stablecoin to ${name} on ${chain}, then borrow no more than 25% of the deposit so liquidation risk stays contained. Capital at risk: ${capital}; gas: ${gas}; time: 20-30 minutes.`;
  }
  if (lower.includes('dex') || lower.includes('liquidity')) {
    return `Provide ${capital} of a 50/50 stable or blue-chip pair to ${name}'s deepest pool on ${chain}, stake the LP receipt if offered, and check impermanent-loss terms. Capital at risk: ${capital}; gas: ${gas}; time: 20-30 minutes.`;
  }
  if (lower.includes('staking') || lower.includes('restak') || lower.includes('anchor btc') || lower.includes('decentralized btc')) {
    return `Stake or restake ${capital} of the chain's staking asset through ${name} on ${chain}, keep the liquid receipt, and accept slashing or lock-up risk. Capital at risk: ${capital}; gas: ${gas}; time: 20-30 minutes.`;
  }
  if (
    lower.includes('derivative') ||
    lower.includes('basis') ||
    lower.includes('option') ||
    lower.includes('synthetic') ||
    lower.includes('interest rate')
  ) {
    return `Deposit ${capital} of margin or collateral into ${name} on ${chain} and open one small hedged position with leverage capped at 2x. Capital at risk: ${capital}; gas: ${gas}; time: 20-30 minutes.`;
  }
  if (lower.includes('rwa') || lower.includes('index')) {
    return `Mint or buy ${capital} of ${name}'s yield-bearing asset on ${chain}, then verify the issuer, custodian and redemption terms before holding. Capital at risk: ${capital}; gas: ${gas}; time: 20-30 minutes.`;
  }
  if (lower.includes('prediction')) {
    return `Fund ${capital} to ${name} on ${chain} and place one small position in a market you understand, then withdraw winnings promptly. Capital at risk: ${capital}; gas: ${gas}; time: 20-30 minutes.`;
  }
  if (lower.includes('insurance')) {
    return `Buy ${capital} of cover from ${name} on ${chain}, read the claims process, and keep the policy receipt. Capital at risk: ${capital}; gas: ${gas}; time: 20-30 minutes.`;
  }
  if (lower.includes('payment') || lower.includes('card') || lower.includes('cedefi') || lower.includes('otc')) {
    return `Move ${capital} of USDC through ${name} on ${chain}, test a small transaction first, and keep counterparty exposure short. Capital at risk: ${capital}; gas: ${gas}; time: 20-30 minutes.`;
  }
  if (lower.includes('chain')) {
    return `Bridge or deposit ${capital} of USDC into ${name}'s ecosystem on ${chain}, use one native app for a week, and keep the activity small until the venue is proven. Capital at risk: ${capital}; gas: ${gas}; time: 20-30 minutes.`;
  }
  return `Deposit ${capital} of USDC into ${name} on ${chain}, confirm the withdrawal terms, and keep the position open. Capital at risk: ${capital}; gas: ${gas}; time: 20-30 minutes.`;
}

function clipStep(text: string): string {
  let result = text.trim();
  if (result.length > 600) result = `${result.slice(0, 596).trimEnd()}...`;
  if (result.length < 20) result = `${result} Budget at least 5 minutes and $0.`;
  return result;
}

function riskTerms(category: string | null): string {
  const lower = (category || '').toLowerCase();
  if (lower.includes('dex') || lower.includes('liquidity')) return 'pool composition, impermanent-loss, oracle and withdrawal terms';
  if (lower.includes('lend') || lower.includes('cdp') || lower.includes('collateral')) return 'liquidation, oracle, utilization and withdrawal terms';
  if (lower.includes('staking') || lower.includes('restak') || lower.includes('btc')) return 'slashing, validator, lock-up and receipt-depeg terms';
  if (lower.includes('derivative') || lower.includes('basis') || lower.includes('option') || lower.includes('synthetic')) return 'funding, liquidation, margin and oracle terms';
  if (lower.includes('rwa') || lower.includes('index')) return 'issuer, custodian, redemption and liquidity terms';
  if (lower.includes('prediction')) return 'market-resolution, oracle and settlement terms';
  if (lower.includes('insurance')) return 'claims, cover-wording and capital-pool terms';
  return 'contract, admin-key, withdrawal and liquidity terms';
}

function shortUsd(value: number): string {
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
  if (value >= 1e3) return `$${Math.round(value / 1e3)}K`;
  return `$${Math.round(value)}`;
}

export function farmSteps(p: SnapshotProtocol, age: number | null, depositUsd?: number): FarmStep[] {
  const name = displayName(p.name);
  const cheapest = cheapestChain(p.chains);
  const chain = cheapest.chain ?? chainLabel(p.chains);
  const capital = depositUsd === undefined ? capitalRange(p.tvl_usd) : `$${Math.round(depositUsd).toLocaleString('en-US')}`;
  const gas = cheapest.gas < 1 ? `$${cheapest.gas.toFixed(2)}` : `$${cheapest.gas.toFixed(0)}`;
  const hold = holdDays(age);
  const action = categoryAction(p.category, name, chain, capital, gas);
  const exitLevel = shortUsd(p.tvl_usd * 0.7);
  const currentTvl = shortUsd(p.tvl_usd);
  const steps: FarmStep[] = [
    {
      text: `Verify ${name}'s official app, docs, contract addresses and social accounts from its own website and DefiLlama page before connecting a wallet; ignore links in replies or ads. Capital at risk: $0; time: 10-15 minutes.`,
      cost: '$0',
      time: '10-15 minutes',
    },
    {
      text: `Size the position at ${capital}, fund a wallet on ${chain} with enough gas for entry, weekly actions and exit (about ${gas} per action), do not add leverage, and keep at least 20% of the farm bankroll in stable reserve. Capital at risk: ${capital}; time: 10-15 minutes.`,
      cost: capital,
      time: '10-15 minutes',
    },
    { text: action, cost: capital, time: '20-30 minutes' },
    {
      text: `Read ${name}'s ${riskTerms(p.category)} before increasing size, then make one qualifying action every 7 days for 4-12 weeks so activity spans multiple snapshots; use only the official app and skip weeks when gas spikes. Cost: ${gas} per action; time: 8-12 minutes a week.`,
      cost: gas,
      time: '8-12 minutes a week',
    },
    {
      text: `Hold the position for ${hold} days before withdrawing, with an exit alert at ${exitLevel} TVL (30% below the snapshot's ${currentTvl}); exit early if that level breaks or rewards terms change, and do not chase a token that has not been officially announced. Capital at risk: ${capital}; time: ${hold} days.`,
      cost: capital,
      time: `${hold} days`,
    },
    {
      text: `Check ${name}'s official docs and rewards page for a points or token program; no token or airdrop is promised, and never pay to claim or share a seed phrase. Cost: $0-$5 of gas if a claim exists; time: 10-15 minutes.`,
      cost: '$0-$5',
      time: '10-15 minutes',
    },
    {
      text: `Exit in one transaction, revoke token approvals on a block explorer, and log wallet, dates, amounts and transaction hashes so a later claim can be verified. Cost: ${gas} for exit and revocations; time: 20-30 minutes.`,
      cost: gas,
      time: '20-30 minutes',
    },
  ];
  return steps;
}

function stepText(step: FarmStep): string {
  return clipStep(step.text);
}

export function liveRows(snapshot: Snapshot): LiveRow[] {
  return snapshot.protocols
    .filter((p) => hasTokenEvidence(p) && p.category !== 'CEX')
    .sort((a, b) => (b.mcap_usd ?? 0) - (a.mcap_usd ?? 0) || b.tvl_usd - a.tvl_usd || (a.slug < b.slug ? -1 : 1))
    .slice(0, LIVE_ROWS)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      chains: p.chains,
      tvl_usd: p.tvl_usd,
      mcap_usd: p.mcap_usd,
      change_7d: p.change_7d,
    }));
}

function auditFor(classified: ClassifiedProtocol[], rankedCount: number, watchlistSize: number): RadarAudit {
  const ledger: RowLedgerEntry[] = classified.map((item) => ({
    slug: item.protocol.slug,
    disposition: item.disposition,
    reason: item.reason,
  }));
  const exclusions: Record<string, number> = {};
  const tokenLinked: Record<string, number> = {};
  let ranked = 0;
  let excluded = 0;
  let tokenLinkedCount = 0;
  let watchlistRanked = 0;
  let earlyRanked = 0;
  for (const item of classified) {
    if (item.disposition === 'ranked') {
      ranked += 1;
      if (item.reason === WATCHLIST_REASON) watchlistRanked += 1;
      if (item.reason === EARLY_REASON) earlyRanked += 1;
    } else if (item.disposition === 'excluded') {
      excluded += 1;
      exclusions[item.reason] = (exclusions[item.reason] ?? 0) + 1;
    } else {
      tokenLinkedCount += 1;
      tokenLinked[item.reason] = (tokenLinked[item.reason] ?? 0) + 1;
    }
  }
  return {
    input_rows: classified.length,
    ranked_rows: ranked,
    excluded_rows: excluded,
    token_linked_rows: tokenLinkedCount,
    watchlist_ranked: watchlistRanked,
    early_ranked: earlyRanked,
    reconciliation_ok:
      ranked === rankedCount &&
      watchlistRanked === watchlistSize &&
      ranked + excluded + tokenLinkedCount === classified.length,
    exclusions_by_reason: exclusions,
    token_linked_by_reason: tokenLinked,
    peer_curve_peers: 0,
    ledger,
  };
}

function categoryOffsetRecord(categories: Array<string | null>, stats: Map<string | null, CategoryStat>, model: ModelConstants): Record<string, CategoryOffsetView> {
  const seen = new Set<string>();
  const record: Record<string, CategoryOffsetView> = {};
  for (const category of categories) {
    const key = category ?? NULL_CATEGORY_KEY;
    if (seen.has(key)) continue;
    seen.add(key);
    const offset = categoryOffsetFor(category, stats, model);
    record[key] = {
      offset_log10: offset.offset_log10,
      factor: offset.factor,
      effective_n: offset.effective_n,
      evidence: offset.evidence,
    };
  }
  return record;
}

function modelSpec(
  fit: CurveFit,
  momentum: MomentumStats,
  model: ModelConstants,
  peers: number,
  propensity: PropensityModelSpec,
  valuationValidation: ValuationValidationSpec,
): ModelSpec {
  return {
    version: MODEL_VERSION,
    target:
      'implied_value_usd is a risk-adjusted token-claim value: conditional launch value multiplied by empirical token-evidence propensity, not a probability-weighted promise or exact launch-date forecast',
    formula:
      'implied_value_usd = conditional_launch_value_usd * token_evidence_propensity; conditional value uses only validation-surviving peer terms',
    semantics: {
      conditional_launch_value:
        'value if a token launched with the protocol current TVL, estimated from the robust peer size curve plus validation-surviving category offsets',
      token_evidence_propensity:
        'ridge-logistic cross-sectional odds that a snapshot row already has token evidence; a prioritization prior, not a launch guarantee',
      implied_value:
        'conditional launch value discounted by token-evidence propensity; used only to rank pre-token watchlist protocols',
      launch_probability:
        'not estimated; the propensity is not an exact probability and the conditional value is not a forecast of a specific launch',
    },
    fit: {
      method:
        'weighted least squares of log10(mcap_usd) on log10(tvl_usd), iteratively reweighted with a Huber loss whose scale is 1.4826 times the median absolute residual',
      peer_rule: `token-bearing rows with mcap_usd > 0, tvl_usd >= $${model.peer_tvl_floor_usd / 1_000_000}m and mcap_usd/tvl_usd in [${model.peer_ratio_min}x, ${model.peer_ratio_max}x], excluding custody, bridge, liquid-staking, wrapped/staked and versioned rows`,
      peers,
      iterations: fit.iterations,
      intercept: roundTo(fit.intercept, 4),
      slope: roundTo(fit.slope, 4),
      residual_scale_log10: roundTo(fit.residual_scale, 4),
    },
    category_offset: {
      method:
        'per-category mean peer residual, blended with economically adjacent categories and shrunk toward zero by effective sample size; clamped to +/-0.6 log10; applied only when validation retains it',
      shrinkage_k: model.category_shrink_k,
      clamp_log10: model.category_clamp_log10,
      adjacency: CATEGORY_ADJACENCY,
    },
    nearest_peers: {
      method:
        'transparent comparable search over the priced peer set: distance_score = |log10(candidate TVL) - log10(peer TVL)| + category penalty',
      count: model.nearest_peer_count,
      distance: 'absolute log10 TVL distance plus 0 same-category, 0.15 direct-adjacency or 0.6 other-category penalty; ties sorted by slug',
      category_penalty: {
        same: 0,
        adjacent: model.nearest_peer_adjacent_penalty,
        other: model.nearest_peer_other_penalty,
      },
      holdout:
        'peers carry deterministic 10-fold out-of-fold predictions and log10 errors from the selected valuation terms; holdout fields are null when a fold is too small',
    },
    momentum: {
      method: '7-day TVL change minus the snapshot median, winsorized; candidate valuation term only if it survives validation',
      median_change_7d: roundTo(momentum.median_change_7d, 4),
      winsorize_low_pct: roundTo(momentum.low_relative_pct, 4),
      winsorize_high_pct: roundTo(momentum.high_relative_pct, 4),
      weight: model.momentum_weight,
      formula: 'legacy heuristic multiplier = 1 + weight * (winsorized_relative_pct / 100)',
    },
    maturity: {
      method: 'days since listed_at with missing dates neutral; candidate valuation term only if it survives validation',
      low: model.maturity_low,
      high: model.maturity_high,
      full_days: model.maturity_full_days,
      formula: 'legacy heuristic multiplier = low + (high - low) * clamp(age_days / full_days, 0, 1)',
    },
    uncertainty: {
      method:
        'deterministic bootstrap: resample the traded peers with replacement, refit the robust size curve, category offsets and any surviving extra terms, multiply by each row token-evidence propensity, then recompute value and rank',
      resamples: model.bootstrap_resamples,
      seed: model.bootstrap_seed,
      confidence: 'p10-p90 interval',
    },
    propensity,
    valuation_validation: valuationValidation,
    farm_economics: {
      method:
        'transparent 12-week TVL-pro-rata scenario using the risk-adjusted token-claim value, capped deposit, crowding sensitivity and hands-on time parsed from the final farm steps',
      assumptions: {
        deposit_cap_usd: model.farm_deposit_cap_usd,
        max_fraction_of_tvl: model.farm_tvl_fraction,
        hypothetical_drop_share: model.farm_drop_share,
        horizon_weeks: model.farm_horizon_weeks,
        carry_rate: model.farm_carry_rate,
        hourly_threshold_usd: model.farm_hourly_threshold,
        action_count: model.farm_action_count,
        base_crowding_multiplier: 1,
        crowding_multipliers: model.farm_crowding_multipliers,
        sensitivity_deposits_usd: model.farm_sensitivity_deposits,
        sensitivity_drop_shares: model.farm_sensitivity_drop_shares,
        hands_on_min_hours: model.farm_hands_on_min_hours,
        hands_on_cap_hours: model.farm_hands_on_cap_hours,
        gas_table: FARM_GAS_TABLE,
      },
      formulas: {
        deposit: 'deposit_usd = max(1, min($10,000, TVL * 0.0002))',
        user_share_of_tvl: 'user_share_of_tvl = deposit_usd / (TVL + deposit_usd)',
        gross_drop:
          'gross_drop_usd = implied_value_usd * hypothetical_drop_share * user_share_of_tvl / crowding_multiplier',
        crowding: 'base crowding_multiplier = 1; sensitivity uses 0.5x, 1x and 2x',
        fees: 'fees_usd = cheapest_chain_gas_per_action_usd * action_count',
        carry: 'carry_usd = deposit_usd * carry_rate * horizon_weeks / 52',
        hands_on:
          'hands_on_hours = clamp(sum of midpoints of active minute/hour ranges in final farm_steps, with weekly cadence multiplied by horizon_weeks, 1h, 40h); passive holding days excluded',
        net_after_carry: 'net_after_carry_usd = gross_drop_usd - fees_usd - carry_usd',
        net_per_hour: 'net_per_hour_usd = net_after_carry_usd / hands_on_hours',
        verdict: 'FARM NOW if net_after_carry_usd > 0 and net_per_hour_usd >= $25; MARGINAL at >= $12.50/hour; otherwise SKIP',
        sensitivity:
          'scenario grid: 5% / 10% / 15% drop share crossed with deposits of $2,500 / $10,000 / $25,000 (capped by 0.02% of TVL) and 0.5x / 1x / 2x crowding',
      },
      note:
        'scenario economics, not a prediction: the 10% base drop share, crowding and gas are planning assumptions; the token claim itself is not promised',
    },
    farm_steps: {
      method:
        'category-, chain- and size-aware plan with numeric capital-at-risk and time estimates plus verification, weekly onchain activity, sizing and exit controls',
      count: 7,
      note: 'no plan promises an airdrop; every plan starts with official-channel verification and ends with an exit and approval-revocation step',
    },
  };
}

export function buildRadar(snapshot: Snapshot, model: ModelConstants = MODEL): { board: BoardRow[]; radar: RadarData } {
  const classified = classify(snapshot, model);
  const rankedProtocols = classified
    .filter((item) => item.disposition === 'ranked')
    .map((item) => item.protocol)
    .sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
  const seeds = peerSeeds(snapshot.protocols, model);
  const fit = robustFit(seeds, model, model.robust_iterations);
  const stats = categoryStats(fit);
  const momentum = momentumStats(snapshot.protocols, model);
  const { spec: propensitySpec, bySlug: propensityBySlug } = propensityAnalysis(snapshot, model, momentum);
  const valuationExtras = buildValuationExtras(snapshot, model, momentum);
  const valuationValidation = valuationValidationAnalysis(seeds, model, valuationExtras);
  const valuation = buildValuationModel(snapshot, seeds, model, valuationValidation, momentum);

  const candidates: Candidate[] = rankedProtocols.map((protocol) => {
    const age = ageDays(snapshot.as_of, protocol.listed_at);
    const conditional = valuation.valueFor(protocol, age);
    const token = propensityBySlug.get(protocol.slug) ?? {
      propensity: propensitySpec.base_rate,
      log_odds: 0,
      contributions: {
        intercept: 0,
        age: 0,
        category: 0,
        family: 0,
        chain_count: 0,
        chain_mix: 0,
        age_curve: 0,
        size: 0,
        momentum: 0,
        noise: 0,
        total: 0,
      },
    };
    const implied = Math.max(1, Math.round(conditional.value * token.propensity));
    return {
      protocol,
      age,
      conditional,
      propensity: token.propensity,
      log_odds: token.log_odds,
      contributions: token.contributions,
      implied_value: implied,
      farm: farmEconomicsFor(protocol, implied, age, model),
    };
  });

  candidates.sort((a, b) => {
    if (b.implied_value !== a.implied_value) return b.implied_value - a.implied_value;
    if (b.conditional.value !== a.conditional.value) return b.conditional.value - a.conditional.value;
    if (b.propensity !== a.propensity) return b.propensity - a.propensity;
    if (b.protocol.tvl_usd !== a.protocol.tvl_usd) return b.protocol.tvl_usd - a.protocol.tvl_usd;
    return a.protocol.slug < b.protocol.slug ? -1 : a.protocol.slug > b.protocol.slug ? 1 : 0;
  });

  const uncertainty = bootstrapUncertainty(candidates, seeds, model, valuation, propensityBySlug);
  const peerHoldout = peerCrossValidation(seeds, valuationValidation.selected_terms, model, valuationExtras);
  const protocolBySlug = new Map(snapshot.protocols.map((p) => [p.slug, p]));
  const peerRows: PeerRow[] = fit.rows
    .map((row) => {
      const source = protocolBySlug.get(row.slug);
      const holdout = peerHoldout.get(row.slug);
      return {
        slug: row.slug,
        name: source?.name ?? row.slug,
        category: row.category,
        chains: source?.chains ?? [],
        tvl_usd: row.tvl_usd,
        mcap_usd: row.mcap_usd,
        ratio: roundTo(row.ratio, 4),
        log_tvl: roundTo(row.x, 4),
        log_mcap: roundTo(row.y, 4),
        residual_log10: roundTo(row.residual, 4),
        weight: roundTo(row.weight, 4),
        cv_fold: holdout?.fold ?? null,
        cv_predicted_log10_mcap: holdout?.predicted_log10_mcap ?? null,
        cv_error_log10: holdout?.error_log10 ?? null,
      };
    })
    .sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));

  const board: BoardRow[] = candidates.map((candidate, index) => {
    const p = candidate.protocol;
    const bounds = uncertainty.get(p.slug) ?? {
      value_low: candidate.implied_value,
      value_high: candidate.implied_value,
      rank_low: index + 1,
      rank_high: index + 1,
    };
    const conditionalValue = Math.max(1, Math.round(candidate.conditional.value));
    const categoryKey = p.category ?? NULL_CATEGORY_KEY;
    const categoryEvidence = propensitySpec.category_effects[categoryKey];
    const band: TokenEvidence['band'] =
      candidate.propensity < 0.3 ? 'low' : candidate.propensity >= 0.6 ? 'high' : 'medium';
    const valuationTerms = candidate.conditional.applied_terms;
    const conditionalFormula = valuationTerms.includes('size')
      ? `10^(intercept + slope*log10(tvl_usd)${valuationTerms.includes('category') ? ' + category_offset_log10' : ''})${valuationTerms.some((term) => term !== 'size' && term !== 'category') ? ' plus validated extra terms' : ''}`
      : 'flat peer TVL multiple';
    const combined = conditionalValue > 0 ? candidate.conditional.value / candidate.conditional.base_value : 1;
    return {
      rank: index + 1,
      slug: p.slug,
      name: p.name,
      category: p.category,
      chains: p.chains,
      tvl_usd: p.tvl_usd,
      change_7d: p.change_7d,
      mcap_usd: p.mcap_usd,
      listed_at: p.listed_at,
      gecko_id: p.gecko_id,
      symbol: p.symbol,
      token_status: 'pre-token',
      age_days: candidate.age,
      conditional_launch_value_usd: conditionalValue,
      implied_value_usd: candidate.implied_value,
      implied_value_kind: 'risk-adjusted-token-claim-value',
      implied_value_formula: 'conditional_launch_value_usd * token_evidence_propensity',
      model: {
        age_days: candidate.age,
        chain_count: p.chains.length,
        valuation_terms: valuationTerms,
        propensity_features: propensitySpec.selected_features,
      },
      valuation: {
        method: `robust log-log peer size curve plus validation-surviving terms: ${valuationTerms.length > 0 ? valuationTerms.join(', ') : 'none'}`,
        conditional_value_statement:
          'value if a token launched with the protocol current TVL; not multiplied by any launch probability',
        peer_curve: {
          intercept: roundTo(valuation.fit.intercept, 4),
          slope: roundTo(valuation.fit.slope, 4),
          tvl_log10: roundTo(Math.log10(Math.max(1, p.tvl_usd)), 4),
          predicted_log10_mcap: roundTo(candidate.conditional.log10_prediction, 4),
        },
        category_offset: {
          offset_log10: candidate.conditional.offset.offset_log10,
          factor: candidate.conditional.offset.factor,
          effective_n: candidate.conditional.offset.effective_n,
          evidence: candidate.conditional.offset.evidence,
        },
        momentum: candidate.conditional.momentum,
        maturity: candidate.conditional.maturity,
        applied_terms: valuationTerms,
        combined_multiplier: roundTo(combined, 6),
        base_value_usd: Math.max(1, Math.round(candidate.conditional.base_value)),
        formula: `${conditionalFormula} * token_evidence_propensity`,
        validation_note: valuationValidation.note,
      },
      nearest_peers: nearestPeersFor(p, peerRows, model),
      token_evidence: {
        model_version: MODEL_VERSION,
        label: 'token-evidence propensity (prioritization odds, not a launch probability)',
        propensity: roundTo(candidate.propensity, 6),
        odds: roundTo(candidate.propensity / Math.max(1e-9, 1 - candidate.propensity), 4),
        log_odds: roundTo(candidate.log_odds, 4),
        contributions: candidate.contributions,
        band,
        selected_features: propensitySpec.selected_features,
        category_evidence: {
          category: p.category,
          token_rate: categoryEvidence?.token_rate ?? null,
          logit_coefficient: categoryEvidence?.logit_coefficient ?? 0,
          effective_n: categoryEvidence?.effective_n ?? 0,
        },
        formula: propensitySpec.formula,
        note: propensitySpec.note,
      },
      uncertainty: {
        method: 'deterministic bootstrap of the peer size curve, category offsets, surviving extra terms and propensity',
        basis: 'risk-adjusted-token-claim-value',
        value_usd: [bounds.value_low, bounds.value_high],
        rank: [bounds.rank_low, bounds.rank_high],
        confidence: 'p10-p90',
      },
      farm_economics: candidate.farm,
      farm_steps: farmSteps(p, candidate.age, candidate.farm.deposit_usd).map(stepText),
    };
  });

  const audit = auditFor(classified, board.length, snapshot.watchlist.length);
  audit.peer_curve_peers = seeds.length;

  const allCategories: Array<string | null> = [
    ...rankedProtocols.map((p) => p.category),
    ...fit.rows.map((row) => row.category),
  ];
  const categoryOffsets = categoryOffsetRecord(allCategories, stats, model);
  const farmVerdictCounts: Record<'FARM NOW' | 'MARGINAL' | 'SKIP', number> = { 'FARM NOW': 0, MARGINAL: 0, SKIP: 0 };
  for (const row of board) farmVerdictCounts[row.farm_economics.verdict] += 1;

  const radar: RadarData = {
    as_of: snapshot.as_of,
    source: snapshot.source,
    floor_usd: snapshot.floor_usd,
    model,
    model_version: MODEL_VERSION,
    watchlist_size: snapshot.watchlist.length,
    board_size: board.length,
    early_size: audit.early_ranked,
    live_size: 0,
    rows: board,
    live: liveRows(snapshot),
    peers: peerRows,
    audit,
    model_spec: modelSpec(fit, momentum, model, seeds.length, propensitySpec, valuationValidation),
    category_offsets: categoryOffsets,
    farm_verdict_counts: farmVerdictCounts,
    board_rows_sha256: '',
    snapshot_sha256: '',
  };
  radar.live_size = radar.live.length;
  return { board, radar };
}

export function parseSnapshot(text: string): Snapshot {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new SnapshotError('snapshot.json is not JSON');
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new SnapshotError('snapshot.json is not a JSON object');
  const o = raw as Record<string, unknown>;
  if (typeof o.as_of !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.as_of)) throw new SnapshotError('snapshot.json has no as_of date');
  if (typeof o.source !== 'string') throw new SnapshotError('snapshot.json has no source');
  if (typeof o.floor_usd !== 'number' || !Number.isSafeInteger(o.floor_usd) || o.floor_usd <= 0) throw new SnapshotError('snapshot.json has no floor_usd');
  if (!Array.isArray(o.protocols)) throw new SnapshotError('snapshot.json has no protocols array');
  if (!Array.isArray(o.watchlist) || o.watchlist.some((s) => typeof s !== 'string')) throw new SnapshotError('snapshot.json has no watchlist of slugs');
  const protocols = o.protocols.map((value, index) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new SnapshotError(`snapshot.json's protocol ${index} is not an object`);
    const p = value as Record<string, unknown>;
    if (typeof p.slug !== 'string' || p.slug.length === 0 || typeof p.name !== 'string' || p.name.length === 0) {
      throw new SnapshotError(`snapshot.json's protocol ${index} lacks a slug or a name`);
    }
    if (typeof p.tvl_usd !== 'number' || !Number.isFinite(p.tvl_usd) || p.tvl_usd < 0) {
      throw new SnapshotError(`snapshot.json's protocol ${index} lacks a TVL`);
    }
    return {
      slug: p.slug,
      name: p.name,
      category: typeof p.category === 'string' && p.category.length > 0 ? p.category : null,
      chains: Array.isArray(p.chains) ? p.chains.filter((c): c is string => typeof c === 'string') : [],
      tvl_usd: p.tvl_usd,
      change_7d: typeof p.change_7d === 'number' && Number.isFinite(p.change_7d) ? p.change_7d : null,
      mcap_usd: typeof p.mcap_usd === 'number' && Number.isFinite(p.mcap_usd) ? p.mcap_usd : null,
      listed_at: typeof p.listed_at === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.listed_at) ? p.listed_at : null,
      gecko_id: typeof p.gecko_id === 'string' && p.gecko_id.length > 0 ? p.gecko_id : null,
      symbol: typeof p.symbol === 'string' && p.symbol.length > 0 && p.symbol !== '-' ? p.symbol : null,
    };
  });
  return {
    as_of: o.as_of,
    source: o.source,
    floor_usd: o.floor_usd,
    protocols,
    watchlist: o.watchlist as string[],
  };
}

export function boardIssue(board: BoardRow[], snapshot: Snapshot, audit?: RadarAudit): string | null {
  if (board.length < 100) return `the board has ${board.length} rows, fewer than the 100 the gate requires`;
  if (board.length > 4000) return `the board has ${board.length} rows, more than the 4,000 the gate allows`;
  const snapshotSlugs = new Set(snapshot.protocols.map((p) => p.slug));
  const seen = new Set<string>();
  const missingWatchlist: string[] = [];
  const rowBySlug = new Map(board.map((row) => [row.slug, row]));
  for (const slug of snapshot.watchlist) if (!rowBySlug.has(slug)) missingWatchlist.push(slug);
  if (missingWatchlist.length > 0) {
    return `the board misses ${missingWatchlist.length} watchlist slug${missingWatchlist.length === 1 ? '' : 's'}: ${missingWatchlist.slice(0, 5).join(', ')}`;
  }
  const ranks = board.map((row) => row.rank).sort((a, b) => a - b);
  for (let i = 0; i < ranks.length; i++) {
    if (ranks[i] !== i + 1) return `rank ${i + 1} is ${ranks[i]}`;
  }
  for (let i = 0; i < board.length; i++) {
    const row = board[i]!;
    if (!snapshotSlugs.has(row.slug)) return `${row.slug} is not one of the snapshot's protocols`;
    if (seen.has(row.slug)) return `${row.slug} appears twice`;
    seen.add(row.slug);
    if (row.name.length === 0) return `${row.slug} has an empty name`;
    if (!Number.isSafeInteger(row.implied_value_usd) || row.implied_value_usd <= 0 || row.implied_value_usd > 100_000_000_000_000) {
      return `${row.slug} has implied value ${row.implied_value_usd}`;
    }
    if (!Number.isSafeInteger(row.conditional_launch_value_usd) || row.conditional_launch_value_usd <= 0 || row.conditional_launch_value_usd > 100_000_000_000_000) {
      return `${row.slug} has conditional launch value ${row.conditional_launch_value_usd}`;
    }
    if (!Number.isFinite(row.token_evidence.propensity) || row.token_evidence.propensity <= 0 || row.token_evidence.propensity >= 1) {
      return `${row.slug} has token-evidence propensity ${row.token_evidence.propensity}`;
    }
    if (!['FARM NOW', 'MARGINAL', 'SKIP'].includes(row.farm_economics.verdict)) {
      return `${row.slug} has farm verdict ${row.farm_economics.verdict}`;
    }
    if (!Number.isFinite(row.farm_economics.net_after_carry_usd) || !Number.isFinite(row.farm_economics.net_per_hour_usd)) {
      return `${row.slug} has a non-finite farm economics result`;
    }
    if (i > 0 && row.implied_value_usd > board[i - 1]!.implied_value_usd) {
      return `row ${i + 1} outranks row ${i} on implied value`;
    }
    const steps = row.farm_steps;
    if (steps.length < 3 || steps.length > 12) return `${row.slug} has ${steps.length} farm steps`;
    for (const step of steps) {
      const trimmed = step.trim();
      if (trimmed.length < 20 || trimmed.length > 600) return `${row.slug} has a farm step of ${trimmed.length} characters`;
    }
  }
  if (board.length >= 2 && board[0]!.implied_value_usd === board[board.length - 1]!.implied_value_usd) {
    return `all ${board.length} rows share the same implied value $${board[0]!.implied_value_usd}: a board that ranks nothing by value is not a ranking`;
  }
  if (audit !== undefined) {
    if (!audit.reconciliation_ok) return 'the audit does not reconcile every input row';
    if (audit.ranked_rows !== board.length) return `the audit counts ${audit.ranked_rows} ranked rows but the board has ${board.length}`;
    if (audit.watchlist_ranked !== snapshot.watchlist.length) return `the audit counts ${audit.watchlist_ranked} watchlist rows but the watchlist has ${snapshot.watchlist.length}`;
  }
  return null;
}

export function dataScript(radar: RadarData): string {
  return `window.RADAR=${JSON.stringify(radar)};\n`;
}
