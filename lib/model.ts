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
  peer_tvl_floor_usd: 20_000_000,
  peer_ratio_min: 0.005,
  peer_ratio_max: 10,
  robust_c: 1.5,
  robust_iterations: 40,
  category_shrink_k: 3,
  category_clamp_log10: 0.6,
  momentum_weight: 0.3,
  momentum_winsor_quantile: 0.02,
  maturity_low: 0.94,
  maturity_high: 1.02,
  maturity_full_days: 1460,
  bootstrap_resamples: 240,
  bootstrap_seed: 2654435761,
};

export const MODEL_VERSION = 'radar-2-robust-peer-curve';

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
  note: string;
}

export interface MaturityEvidence {
  age_days: number | null;
  multiplier: number;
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
  combined_multiplier: number;
  base_value_usd: number;
  formula: string;
}

export interface LaunchSignal {
  label: string;
  score_0_100: number;
  band: 'elevated' | 'moderate' | 'speculative';
  timing: string;
  drivers: string[];
  note: string;
}

export interface Uncertainty {
  method: string;
  value_usd: [number, number];
  rank: [number, number];
  confidence: string;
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
  implied_value_usd: number;
  implied_value_kind: 'conditional-launch-valuation';
  model: {
    base_multiple: number;
    growth_pct: number;
    growth_multiplier: number;
    maturity_multiplier: number;
    age_days: number | null;
  };
  valuation: ValuationEvidence;
  launch_signal: LaunchSignal;
  uncertainty: Uncertainty;
  farm_steps: string[];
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
  launch_signal: {
    method: string;
    weights: { size: number; momentum: number; age: number; category: number };
    note: string;
  };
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

function compactUsd(value: number): string {
  if (value >= 1_000_000_000) return `$${roundTo(value / 1_000_000_000, 2)}B`;
  if (value >= 1_000_000) return `$${roundTo(value / 1_000_000, 1)}M`;
  if (value >= 1_000) return `$${Math.round(value / 1_000)}K`;
  return `$${Math.round(value)}`;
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

function momentumFor(p: SnapshotProtocol, stats: MomentumStats, model: ModelConstants): MomentumEvidence {
  if (p.change_7d === null) {
    return {
      raw_change_7d: null,
      snapshot_median_change_7d: roundTo(stats.median_change_7d, 4),
      relative_pct: 0,
      winsorized_pct: 0,
      winsorize_low_pct: roundTo(stats.low_relative_pct, 4),
      winsorize_high_pct: roundTo(stats.high_relative_pct, 4),
      multiplier: 1,
      note: 'no 7-day TVL change recorded; momentum treated as neutral',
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
    note: 'relative to the snapshot median, winsorized at the 2nd and 98th percentiles',
  };
}

function maturityFor(age: number | null, model: ModelConstants): MaturityEvidence {
  const position = age === null ? 0.5 : clamp(age / model.maturity_full_days, 0, 1);
  const multiplier = model.maturity_low + (model.maturity_high - model.maturity_low) * position;
  return {
    age_days: age,
    multiplier: roundTo(multiplier, 6),
    note:
      age === null
        ? 'listed_at is missing; maturity factor uses the neutral midpoint'
        : 'modest seasoning curve: new listings slightly discounted, four-year records slightly premium',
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
  momentum: MomentumEvidence;
  maturity: MaturityEvidence;
  offset: CategoryOffset;
  base_value_usd: number;
  implied_value: number;
  launch_score: number;
  launch_band: 'elevated' | 'moderate' | 'speculative';
  launch_timing: string;
  launch_drivers: string[];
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
  baseFit: CurveFit,
  model: ModelConstants,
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
          : baseFit;
      const stats = categoryStats(usableFit);
      const offsetCache = new Map<string | null, CategoryOffset>();
      const scored = candidates.map((candidate) => {
        const category = candidate.protocol.category;
        let offset = offsetCache.get(category);
        if (offset === undefined) {
          offset = categoryOffsetFor(category, stats, model);
          offsetCache.set(category, offset);
        }
        const value = sizeCurveValue(candidate.protocol, usableFit, offset.offset_log10, candidate.momentum.multiplier, candidate.maturity.multiplier);
        return { slug: candidate.protocol.slug, value };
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

function categoryLaunchScore(category: string | null): number {
  if (category === null) return 0.5;
  const table: Record<string, number> = {
    Dexs: 0.9,
    Chain: 0.88,
    Lending: 0.85,
    'Risk Curators': 0.84,
    'Onchain Capital Allocator': 0.82,
    CDP: 0.8,
    Yield: 0.8,
    'Yield Aggregator': 0.8,
    RWA: 0.76,
    Derivatives: 0.75,
    'Basis Trading': 0.72,
    'Collateral Markets': 0.72,
    'Prediction Market': 0.7,
    Restaking: 0.7,
    'Staking Pool': 0.68,
    'Liquidity Manager': 0.66,
    'Leveraged Farming': 0.66,
    CeDeFi: 0.66,
    Payments: 0.64,
    'CDP Manager': 0.64,
    'Decentralized BTC': 0.62,
    'Anchor BTC': 0.62,
    Indexes: 0.62,
    'Governance Incentives': 0.6,
    Insurance: 0.6,
    'Interest Rate Derivatives': 0.6,
    'OTC Marketplace': 0.6,
    'Dual-Token Stablecoin': 0.58,
    Farm: 0.58,
    'Stablecoin Wrapper': 0.55,
    'Crypto Card Issuer': 0.54,
    'Uncollateralized Lending': 0.7,
  };
  if (table[category] !== undefined) return table[category]!;
  const lower = category.toLowerCase();
  if (lower.includes('lend') || lower.includes('credit')) return 0.72;
  if (lower.includes('dex') || lower.includes('exchange')) return 0.72;
  if (lower.includes('yield') || lower.includes('farm')) return 0.68;
  if (lower.includes('stak') || lower.includes('restak')) return 0.64;
  if (lower.includes('stable')) return 0.56;
  if (lower.includes('derivative') || lower.includes('option') || lower.includes('synthetic')) return 0.62;
  return 0.5;
}

function ageLaunchScore(age: number | null): number {
  if (age === null) return 0.5;
  if (age < 90) return 0.35;
  if (age < 365) return 0.55 + ((age - 90) / 275) * 0.2;
  if (age < 1095) return 0.75 + ((age - 365) / 730) * 0.2;
  if (age < 1825) return 0.95 - ((age - 1095) / 730) * 0.15;
  return 0.72;
}

function launchSignal(
  candidate: Candidate,
  sizePercentile: number,
  momentumPercentile: number,
  momentumStatsValue: MomentumStats,
): { score: number; band: 'elevated' | 'moderate' | 'speculative'; timing: string; drivers: string[] } {
  const p = candidate.protocol;
  const ageScore = ageLaunchScore(candidate.age);
  const categoryScore = categoryLaunchScore(p.category);
  const score = Math.round(
    100 * (0.34 * sizePercentile + 0.24 * momentumPercentile + 0.2 * ageScore + 0.22 * categoryScore),
  );
  const band = score >= 72 ? 'elevated' : score >= 52 ? 'moderate' : 'speculative';
  const timing =
    score >= 72
      ? 'watch next 6-12 months (heuristic)'
      : score >= 52
        ? 'watch next 12-24 months (heuristic)'
        : 'longer-horizon watch (heuristic)';
  const drivers = [
    `TVL ${compactUsd(p.tvl_usd)} sits at the ${Math.round(sizePercentile * 100)}th percentile of the ranked board`,
    p.change_7d === null
      ? 'No 7-day TVL change is recorded, so momentum is treated as neutral'
      : `7-day TVL change ${roundTo(p.change_7d, 2)}% versus a snapshot median of ${roundTo(momentumStatsValue.median_change_7d, 2)}%`,
    candidate.age === null
      ? 'listed_at is missing, so the age factor is neutral'
      : `${candidate.age} days since listing with no token evidence in the snapshot`,
    `Category ${p.category ?? 'unknown'} scores ${Math.round(categoryScore * 100)}/100 for launch-readiness`,
  ];
  return { score, band, timing, drivers };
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

export function farmSteps(p: SnapshotProtocol, age: number | null): FarmStep[] {
  const name = displayName(p.name);
  const chain = chainLabel(p.chains);
  const capital = capitalRange(p.tvl_usd);
  const gas = gasRange(p.chains);
  const hold = holdDays(age);
  const action = categoryAction(p.category, name, chain, capital, gas);
  const steps: FarmStep[] = [
    {
      text: `Verify ${name}'s official app, docs and social accounts from its own website and DefiLlama page before connecting a wallet; ignore links in replies or ads. Capital at risk: $0; time: 10-15 minutes.`,
      cost: '$0',
      time: '10-15 minutes',
    },
    {
      text: `Size the position at ${capital} and never exceed 5% of a $10,000 farm bankroll; keep a 20% stable reserve for gas and exits. Capital at risk: ${capital}; time: 5-10 minutes.`,
      cost: capital,
      time: '5-10 minutes',
    },
    { text: action, cost: capital, time: '20-30 minutes' },
    {
      text: `Make one qualifying action, such as a deposit, borrow, swap or vote, every 7 days for 4-12 weeks so activity spans multiple snapshots; skip weeks when gas spikes. Cost: ${gas} per action; time: 10-15 minutes a week.`,
      cost: gas,
      time: '10-15 minutes a week',
    },
    {
      text: `Hold the position for ${hold} days before withdrawing, and do not chase a token that has not been officially announced. Capital at risk: ${capital}; time: ${hold} days.`,
      cost: capital,
      time: `${hold} days`,
    },
    {
      text: `Check ${name}'s official docs and rewards page for a points or token program; no token or airdrop is promised, and never pay to claim or share a seed phrase. Cost: $0-$5 of gas if a claim exists; time: 10-15 minutes.`,
      cost: '$0-$5',
      time: '10-15 minutes',
    },
    {
      text: `Exit in one transaction, revoke token approvals on a block explorer, and log wallet, dates, amounts and transaction hashes. Cost: ${gas} for exit and revocations; time: 20-30 minutes.`,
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

function percentileBy<T>(items: T[], key: (item: T) => number): Map<T, number> {
  const sorted = [...items].sort((a, b) => {
    const ka = key(a);
    const kb = key(b);
    return ka !== kb ? ka - kb : 0;
  });
  const result = new Map<T, number>();
  if (sorted.length <= 1) {
    for (const item of sorted) result.set(item, 1);
    return result;
  }
  for (let i = 0; i < sorted.length; i++) result.set(sorted[i]!, i / (sorted.length - 1));
  return result;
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
): ModelSpec {
  return {
    version: MODEL_VERSION,
    target:
      'implied_value_usd is a conditional launch valuation: what the protocol token would be worth if launched with its current TVL, not a probability-weighted expected value',
    formula:
      'implied_value_usd = 10^(intercept + slope*log10(tvl_usd) + category_offset_log10) * momentum_multiplier * maturity_multiplier',
    fit: {
      method:
        'weighted least squares of log10(mcap_usd) on log10(tvl_usd), iteratively reweighted with a Huber loss whose scale is 1.4826 times the median absolute residual',
      peer_rule: `token-bearing rows with mcap_usd > 0, tvl_usd >= $${model.peer_tvl_floor_usd / 1_000_000}m and mcap_usd/tvl_usd in [${model.peer_ratio_min}x, ${model.peer_ratio_max}x]`,
      peers,
      iterations: fit.iterations,
      intercept: roundTo(fit.intercept, 4),
      slope: roundTo(fit.slope, 4),
      residual_scale_log10: roundTo(fit.residual_scale, 4),
    },
    category_offset: {
      method:
        'per-category mean peer residual, blended with economically adjacent categories and shrunk toward zero by effective sample size; clamped to +/-0.6 log10',
      shrinkage_k: model.category_shrink_k,
      clamp_log10: model.category_clamp_log10,
      adjacency: CATEGORY_ADJACENCY,
    },
    momentum: {
      method: '7-day TVL change minus the snapshot median, winsorized then applied with a modest weight',
      median_change_7d: roundTo(momentum.median_change_7d, 4),
      winsorize_low_pct: roundTo(momentum.low_relative_pct, 4),
      winsorize_high_pct: roundTo(momentum.high_relative_pct, 4),
      weight: model.momentum_weight,
      formula: 'momentum_multiplier = 1 + weight * (winsorized_relative_pct / 100)',
    },
    maturity: {
      method: 'modest seasoning curve on days since listed_at; missing dates use the midpoint',
      low: model.maturity_low,
      high: model.maturity_high,
      full_days: model.maturity_full_days,
      formula: 'maturity_multiplier = low + (high - low) * clamp(age_days / full_days, 0, 1)',
    },
    uncertainty: {
      method:
        'deterministic bootstrap: resample the traded peers with replacement, refit the robust size curve and category offsets, and recompute each candidate value and rank',
      resamples: model.bootstrap_resamples,
      seed: model.bootstrap_seed,
      confidence: 'p10-p90 interval',
    },
    launch_signal: {
      method:
        'separate prioritization heuristic from size, winsorized momentum, age and category; it never multiplies implied_value_usd',
      weights: { size: 0.34, momentum: 0.24, age: 0.2, category: 0.22 },
      note: 'the score is an attention and timing aid, not a launch probability and not a promise of any token or airdrop',
    },
    farm_steps: {
      method:
        'category-, chain- and size-aware plan with numeric capital-at-risk and time estimates plus verification and risk controls',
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
  const offsetCache = new Map<string | null, CategoryOffset>();
  const offsetFor = (category: string | null): CategoryOffset => {
    let offset = offsetCache.get(category);
    if (offset === undefined) {
      offset = categoryOffsetFor(category, stats, model);
      offsetCache.set(category, offset);
    }
    return offset;
  };

  const provisional: Candidate[] = rankedProtocols.map((protocol) => {
    const age = ageDays(snapshot.as_of, protocol.listed_at);
    const momentumEvidence = momentumFor(protocol, momentum, model);
    const maturityEvidence = maturityFor(age, model);
    const offset = offsetFor(protocol.category);
    const base = sizeCurveValue(protocol, fit, offset.offset_log10, 1, 1);
    const implied = Math.max(1, Math.round(sizeCurveValue(protocol, fit, offset.offset_log10, momentumEvidence.multiplier, maturityEvidence.multiplier)));
    return {
      protocol,
      age,
      momentum: momentumEvidence,
      maturity: maturityEvidence,
      offset,
      base_value_usd: Math.round(base),
      implied_value: implied,
      launch_score: 0,
      launch_band: 'speculative',
      launch_timing: 'longer-horizon watch (heuristic)',
      launch_drivers: [],
    };
  });

  const sizePercentiles = percentileBy(provisional, (candidate) => Math.log10(Math.max(1, candidate.protocol.tvl_usd)));
  const momentumPercentiles = percentileBy(provisional, (candidate) => candidate.momentum.winsorized_pct);
  for (const candidate of provisional) {
    const sizePercentile = sizePercentiles.get(candidate) ?? 0.5;
    const momentumPercentile = momentumPercentiles.get(candidate) ?? 0.5;
    const signal = launchSignal(candidate, sizePercentile, momentumPercentile, momentum);
    candidate.launch_score = signal.score;
    candidate.launch_band = signal.band;
    candidate.launch_timing = signal.timing;
    candidate.launch_drivers = signal.drivers;
  }

  provisional.sort((a, b) => {
    if (b.implied_value !== a.implied_value) return b.implied_value - a.implied_value;
    if (b.launch_score !== a.launch_score) return b.launch_score - a.launch_score;
    if (b.protocol.tvl_usd !== a.protocol.tvl_usd) return b.protocol.tvl_usd - a.protocol.tvl_usd;
    return a.protocol.slug < b.protocol.slug ? -1 : a.protocol.slug > b.protocol.slug ? 1 : 0;
  });

  const uncertainty = bootstrapUncertainty(provisional, seeds, fit, model);

  const board: BoardRow[] = provisional.map((candidate, index) => {
    const p = candidate.protocol;
    const bounds = uncertainty.get(p.slug) ?? {
      value_low: candidate.implied_value,
      value_high: candidate.implied_value,
      rank_low: index + 1,
      rank_high: index + 1,
    };
    const combined = candidate.momentum.multiplier * candidate.maturity.multiplier;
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
      implied_value_usd: candidate.implied_value,
      implied_value_kind: 'conditional-launch-valuation',
      model: {
        base_multiple: model.base_multiple,
        growth_pct: candidate.momentum.winsorized_pct,
        growth_multiplier: candidate.momentum.multiplier,
        maturity_multiplier: candidate.maturity.multiplier,
        age_days: candidate.age,
      },
      valuation: {
        method: 'robust log-log peer size curve plus shrunken category value-capture offset, momentum and maturity',
        conditional_value_statement:
          'value if a token launched with the protocol current TVL; not multiplied by any launch probability',
        peer_curve: {
          intercept: roundTo(fit.intercept, 4),
          slope: roundTo(fit.slope, 4),
          tvl_log10: roundTo(Math.log10(Math.max(1, p.tvl_usd)), 4),
          predicted_log10_mcap: roundTo(fit.intercept + fit.slope * Math.log10(Math.max(1, p.tvl_usd)) + candidate.offset.offset_log10, 4),
        },
        category_offset: {
          offset_log10: candidate.offset.offset_log10,
          factor: candidate.offset.factor,
          effective_n: candidate.offset.effective_n,
          evidence: candidate.offset.evidence,
        },
        momentum: candidate.momentum,
        maturity: candidate.maturity,
        combined_multiplier: roundTo(combined, 6),
        base_value_usd: candidate.base_value_usd,
        formula:
          '10^(intercept + slope*log10(tvl_usd) + category_offset_log10) * momentum_multiplier * maturity_multiplier',
      },
      launch_signal: {
        label: 'prioritization heuristic only; not part of implied_value_usd and not a launch probability',
        score_0_100: candidate.launch_score,
        band: candidate.launch_band,
        timing: candidate.launch_timing,
        drivers: candidate.launch_drivers,
        note: 'uses age, size, category and momentum to flag attention and timing; it makes no promise of a token or airdrop',
      },
      uncertainty: {
        method: 'deterministic bootstrap of the peer size curve and category offsets',
        value_usd: [bounds.value_low, bounds.value_high],
        rank: [bounds.rank_low, bounds.rank_high],
        confidence: 'p10-p90',
      },
      farm_steps: farmSteps(p, candidate.age).map(stepText),
    };
  });

  const audit = auditFor(classified, board.length, snapshot.watchlist.length);
  audit.peer_curve_peers = seeds.length;

  const peerRows: PeerRow[] = fit.rows
    .map((row) => ({
      slug: row.slug,
      name: '',
      category: row.category,
      chains: [],
      tvl_usd: row.tvl_usd,
      mcap_usd: row.mcap_usd,
      ratio: roundTo(row.ratio, 4),
      log_tvl: roundTo(row.x, 4),
      log_mcap: roundTo(row.y, 4),
      residual_log10: roundTo(row.residual, 4),
      weight: roundTo(row.weight, 4),
    }))
    .sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
  const protocolBySlug = new Map(snapshot.protocols.map((p) => [p.slug, p]));
  for (const peer of peerRows) {
    const source = protocolBySlug.get(peer.slug);
    if (source !== undefined) {
      peer.name = source.name;
      peer.chains = source.chains;
    }
  }

  const allCategories: Array<string | null> = [
    ...rankedProtocols.map((p) => p.category),
    ...fit.rows.map((row) => row.category),
  ];
  const categoryOffsets = categoryOffsetRecord(allCategories, stats, model);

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
    model_spec: modelSpec(fit, momentum, model, seeds.length),
    category_offsets: categoryOffsets,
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
