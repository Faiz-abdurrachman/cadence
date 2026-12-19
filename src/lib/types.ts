export type SubnetId = 19 | 22 | 91 | 6 | 51 | 64 | 117 | 28 | 53;

export type ExecutionMode =
  | "LIVE_KEYLESS"
  | "LIVE_GAMMA_BTAUTH"
  | "LIVE_API_KEY"
  | "OPEN_PROBE_FALLBACK"
  | "DEGRADED_ERROR";

export type StepStatus = "idle" | "running" | "success" | "fallback" | "error";

export interface RuntimeKeys {
  desearchApiKey?: string;
  ephemerisApiKey?: string;
  chutesApiKey?: string;
  chutesModel?: string;
  saygmApiKey?: string;
  engyApiKey?: string;
  everyframeApiKey?: string;
  hotkeySs58?: string;
  ed25519SeedHex?: string;
  suppressServerEnv?: boolean;
}

export interface SubnetManifestInfo {
  netuid: SubnetId;
  name: string;
  modality: string;
  stage: 1 | 2 | 3;
  publisherHotkey: string;
  serviceDocUrl: string;
  apiBaseUrl: string;
  gammaSupported: boolean;
  keylessSupported: boolean;
  liveReachable: boolean;
  probeLatencyMs: number | null;
  checkedAt: string;
  pricingNote: string;
  activeModelsCount?: number;
}

export interface SubnetTelemetry {
  netuid: SubnetId;
  name: string;
  modality: string;
  stage: 1 | 2 | 3;
  status: StepStatus;
  mode: ExecutionMode;
  latencyMs: number;
  costUsd: number;
  centralizedCostUsd: number;
  publisherHotkey: string;
  serviceDocUrl: string;
  endpoint: string;
  modelUsed?: string;
  requestId?: string;
  failoverFrom?: SubnetId;
  summary: string;
  rawPreview?: Record<string, unknown>;
  error?: string;
}

export interface OnChainChainSnapshot {
  chain: "Bittensor Finney" | "Ethereum Mainnet" | "Base Mainnet";
  rpcUrl: string;
  blockNumber: number | null;
  blockHash?: string;
  gasGwei?: number | null;
  latencyMs: number;
  live: boolean;
}

export interface OnChainIntelligence {
  chains: OnChainChainSnapshot[];
  finneyBlock: number | null;
  ethBlock: number | null;
  baseBlock: number | null;
  ethGasGwei: number | null;
  baseGasGwei: number | null;
  capturedAt: string;
}

export interface CatalystItem {
  title: string;
  source: string;
  url: string;
  snippet: string;
  publishedAt?: string;
  channel: "x" | "web" | "registry";
}

export interface ForecastPoint {
  step: number;
  label: string;
  timestamp: string;
  actual?: number;
  p10?: number;
  p25?: number;
  p50?: number;
  p75?: number;
  p90?: number;
}

export interface QuantileForecast {
  assetSymbol: string;
  assetName: string;
  spotPriceUsd: number;
  change24hPct: number;
  horizonLabel: string;
  modelsUsed: string[];
  upsideProbabilityPct: number;
  medianTargetUsd: number;
  p10FloorUsd: number;
  p90CeilingUsd: number;
  impliedVolatilityPct: number;
  points: ForecastPoint[];
  dataSource: string;
}

export interface NuminousCallItem {
  eventDescription: string;
  entity: string;
  relation: string;
  tail: string;
  minerUid: number;
  reportedAt: string;
}

export interface ForecasterConsensus {
  activeRoundId: string | null;
  activeRoundStatus: string | null;
  questionCount: number;
  topMiners: Array<{
    rank: number;
    uid: number;
    score: number;
    forecasts: number;
    hotkey: string;
  }>;
  recentCalls: NuminousCallItem[];
  deepResearchMatched: boolean;
  deepResearchSummary: string;
}

export interface EditorialBroadcast {
  headline: string;
  subheadline: string;
  deck: string;
  convictionLabel: "CONSTRUCTIVE" | "CAUTIOUS" | "ASYMMETRIC VOLATILITY" | "NEUTRAL";
  keyTakeaways: Array<{
    label: string;
    metric: string;
    detail: string;
  }>;
  scriptSegments: Array<{
    id: string;
    cue: string;
    text: string;
    approxSeconds: number;
  }>;
  fullScript: string;
  visualPrompt: string;
  modelUsed: string;
}

export interface MediaAssetBundle {
  audioUrl: string | null;
  audioModel: string;
  audioDurationSec: number;
  audioChars: number;
  visualUrl: string | null;
  visualModel: string;
  videoUpgradeAvailable: boolean;
  videoModelCatalogCount: number;
  speechModelCatalogCount: number;
  usesBrowserSpeechPreview: boolean;
}

export interface DispatchEconomics {
  totalBittensorUsd: number;
  totalCentralizedUsd: number;
  savingsPct: number;
  gammaEquivalent: number;
  distinctSubnetsCount: number;
  liveVerifiedCount: number;
  bonusPointsUnlocked: number;
  breakdown: Array<{
    netuid: SubnetId;
    name: string;
    modality: string;
    bittensorUsd: number;
    centralizedEquivalent: string;
    centralizedUsd: number;
  }>;
}

export interface DispatchCacheInfo {
  hit: boolean;
  ageSeconds: number;
  ttlSeconds: number;
}

export interface DailyBudgetStatus {
  dateUtc: string;
  spentUsd: number;
  capUsd: number;
  remainingUsd: number;
  paidDispatches: number;
  capReached: boolean;
}

export interface ComputeGpuQuote {
  model: string;
  name: string;
  architecture: string;
  vramGb: number;
  availableGpus: number;
  availableNodes: number;
  minPriceHr: number;
  referencePriceHr: number;
  browseUrl: string;
}

export interface ComputeMarketSnapshot {
  listedGpus: number;
  rentedGpus: number;
  availableGpus: number;
  availableNodes: number;
  utilizationPct: number;
  topGpus: ComputeGpuQuote[];
  capturedAt: string;
  live: boolean;
}

export interface DispatchPayload {
  id: string;
  beatId: string;
  topic: string;
  assetSymbol: string;
  createdAt: string;
  totalLatencyMs: number;
  onChain: OnChainIntelligence;
  catalysts: CatalystItem[];
  forecast: QuantileForecast;
  forecasterConsensus: ForecasterConsensus;
  computeMarket?: ComputeMarketSnapshot;
  editorial: EditorialBroadcast;
  media: MediaAssetBundle;
  subnets: SubnetTelemetry[];
  economics: DispatchEconomics;
  cache?: DispatchCacheInfo;
  budgetNotice?: string;
}

export interface BeatPreset {
  id: string;
  code: string;
  label: string;
  assetSymbol: "TAO" | "ETH" | "BTC";
  coingeckoId: string;
  topic: string;
  searchQuery: string;
  numinousQuery: string;
  tagline: string;
}

export type StreamEvent =
  | {
      type: "discovery";
      manifests: SubnetManifestInfo[];
      finneyRegistryTotal: number;
    }
  | {
      type: "step_start";
      netuid: SubnetId;
      name: string;
      stage: 1 | 2 | 3;
      modality: string;
    }
  | {
      type: "step_complete";
      telemetry: SubnetTelemetry;
    }
  | {
      type: "dispatch_ready";
      dispatch: DispatchPayload;
    }
  | {
      type: "error";
      message: string;
    };
