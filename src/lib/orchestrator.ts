import crypto from "node:crypto";
import { resolveBeat } from "./beats";
import { discoverLiveSubnets } from "./discovery";
import {
  computeServerKeyFingerprint,
  dailyBudgetLedger,
  hasByokPaidCredentials,
  isValidJudgeToken,
  PRESET_CACHE_TTL_MS,
  presetDispatchCache,
  sanitizeCustomTopic,
  stripInternalKeyFlags,
} from "./guards";
import { runSn19Blockmachine } from "./subnets/sn19-blockmachine";
import { runSn22Desearch } from "./subnets/sn22-desearch";
import { runSn91Ephemeris } from "./subnets/sn91-ephemeris";
import { runSn6Numinous } from "./subnets/sn6-numinous";
import { runSn51Lium } from "./subnets/sn51-lium";
import { runSn64SynthesisWithFailover } from "./subnets/sn64-chutes";
import { runSn117EveryFrame } from "./subnets/sn117-everyframe";
import type {
  DailyBudgetStatus,
  DispatchEconomics,
  DispatchPayload,
  RuntimeKeys,
  StreamEvent,
  SubnetId,
  SubnetTelemetry,
} from "./types";

export { sanitizeCustomTopic };

const CENTRALIZED_LABELS: Record<SubnetId, string> = {
  19: "Alchemy / QuickNode Multi-Chain RPC",
  22: "Perplexity Search + X API Pro",
  91: "Institutional Time-Series Forecast API",
  6: "Proprietary Geopolitical Forecast Feed",
  51: "GPU Cloud Spot Index (AWS / Lambda)",
  64: "Anthropic Claude Sonnet 4.6",
  28: "Anthropic Claude Sonnet 4.6",
  53: "OpenAI GPT-4.1",
  117: "ElevenLabs Pro + Runway / Midjourney",
};

const dispatchArchive = new Map<string, DispatchPayload>();
const MAX_ARCHIVE = 25;

export function saveDispatch(d: DispatchPayload): void {
  dispatchArchive.set(d.id, d);
  if (dispatchArchive.size > MAX_ARCHIVE) {
    const oldestKey = dispatchArchive.keys().next().value;
    if (oldestKey) dispatchArchive.delete(oldestKey);
  }
}

export function getDispatch(id: string): DispatchPayload | undefined {
  return dispatchArchive.get(id);
}

export function listDispatches(): DispatchPayload[] {
  return Array.from(dispatchArchive.values()).reverse();
}

export function getOperationalStatus(): {
  dailyBudget: DailyBudgetStatus;
  cache: { ttlSeconds: number; cachedBeats: string[]; hits: number };
} {
  return {
    dailyBudget: dailyBudgetLedger.status(),
    cache: presetDispatchCache.stats(),
  };
}

export function computeMultiSubnetBonus(distinctCount: number): number {
  if (distinctCount >= 5) return 10;
  if (distinctCount === 4) return 8;
  if (distinctCount === 3) return 6;
  if (distinctCount === 2) return 3;
  return 0;
}

export function computeEconomics(subnets: SubnetTelemetry[]): DispatchEconomics {
  const distinct = new Set(subnets.map((s) => s.netuid));
  const liveVerifiedCount = subnets.filter(
    (s) =>
      s.mode === "LIVE_KEYLESS" ||
      s.mode === "LIVE_GAMMA_BTAUTH" ||
      s.mode === "LIVE_API_KEY"
  ).length;

  const totalBittensorUsd = Number(
    subnets.reduce((sum, s) => sum + s.costUsd, 0).toFixed(5)
  );
  const totalCentralizedUsd = Number(
    subnets.reduce((sum, s) => sum + s.centralizedCostUsd, 0).toFixed(2)
  );
  const savingsPct =
    totalCentralizedUsd > 0
      ? Number((((totalCentralizedUsd - totalBittensorUsd) / totalCentralizedUsd) * 100).toFixed(1))
      : 0;

  return {
    totalBittensorUsd,
    totalCentralizedUsd,
    savingsPct,
    gammaEquivalent: totalBittensorUsd, // 1 Gamma = $1 USD per Bittensor Runtime v498
    distinctSubnetsCount: distinct.size,
    liveVerifiedCount,
    bonusPointsUnlocked: computeMultiSubnetBonus(distinct.size),
    breakdown: subnets.map((s) => ({
      netuid: s.netuid,
      name: s.name,
      modality: s.modality,
      bittensorUsd: s.costUsd,
      centralizedEquivalent: CENTRALIZED_LABELS[s.netuid] ?? "Centralized Cloud AI",
      centralizedUsd: s.centralizedCostUsd,
    })),
  };
}

// Bounded in-memory IP rate limiter protecting live paid keys during judging
const rateBuckets = new Map<string, number[]>();
const MAX_RATE_BUCKETS = 2000;

export function checkRateLimit(
  ip: string,
  judgeToken?: string,
  maxPerWindow = 24,
  windowMs = 3_600_000,
  byokKeys?: RuntimeKeys
): { allowed: boolean; remaining: number } {
  if (isValidJudgeToken(judgeToken) || hasByokPaidCredentials(byokKeys)) {
    return { allowed: true, remaining: 999 };
  }
  const now = Date.now();
  const hits = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < windowMs);
  if (hits.length >= maxPerWindow) {
    return { allowed: false, remaining: 0 };
  }
  hits.push(now);
  rateBuckets.set(ip, hits);
  if (rateBuckets.size > MAX_RATE_BUCKETS) {
    const oldestIp = rateBuckets.keys().next().value;
    if (oldestIp) rateBuckets.delete(oldestIp);
  }
  return { allowed: true, remaining: maxPerWindow - hits.length };
}

export async function runDispatchPipeline(params: {
  beatId?: string;
  customTopic?: string;
  keys?: RuntimeKeys;
  forceRefresh?: boolean;
  judgeBypass?: boolean;
  onEvent?: (ev: StreamEvent) => void;
}): Promise<DispatchPayload> {
  const tStart = performance.now();
  const emit = params.onEvent ?? (() => {});
  const safeTopic = sanitizeCustomTopic(params.customTopic);
  const beat = resolveBeat(params.beatId, safeTopic);
  const clientKeys = stripInternalKeyFlags(params.keys);
  const hasByok = hasByokPaidCredentials(clientKeys);
  const hasJudgeBypass = Boolean(params.judgeBypass);
  const keyFingerprint = computeServerKeyFingerprint();

  // Step 0: Live Finney Service Discovery (cached 3m)
  const discovery = await discoverLiveSubnets(false);
  emit({
    type: "discovery",
    manifests: discovery.manifests,
    finneyRegistryTotal: discovery.finneyRegistryTotal,
  });

  // Fast Path: 5-minute preset cache for uncustomized preset beats (saves paid credits)
  if (!safeTopic && !params.forceRefresh && !hasByok) {
    const cached = presetDispatchCache.get(beat.id, keyFingerprint);
    if (cached) {
      for (const tel of cached.dispatch.subnets) {
        emit({ type: "step_complete", telemetry: tel });
      }
      emit({ type: "dispatch_ready", dispatch: cached.dispatch });
      return cached.dispatch;
    }
  }

  // Daily UTC server-key budget cap guard (downgrades gracefully to keyless + open probe)
  const budgetCheck = dailyBudgetLedger.canUseServerPaidKeys({
    hasJudgeBypass,
    hasByokKeys: hasByok,
  });

  const keys: RuntimeKeys = budgetCheck.allowed
    ? {
        desearchApiKey: clientKeys.desearchApiKey || process.env.DESEARCH_API_KEY,
        ephemerisApiKey: clientKeys.ephemerisApiKey || process.env.EPHEMERIS_API_KEY,
        chutesApiKey: clientKeys.chutesApiKey || process.env.CHUTES_API_KEY,
        chutesModel: clientKeys.chutesModel || process.env.CHUTES_MODEL,
        saygmApiKey: clientKeys.saygmApiKey || process.env.SAYGM_API_KEY,
        engyApiKey: clientKeys.engyApiKey || process.env.ENGY_API_KEY,
        everyframeApiKey: clientKeys.everyframeApiKey || process.env.EVERYFRAME_API_KEY,
        hotkeySs58: clientKeys.hotkeySs58 || process.env.BITTENSOR_HOTKEY_SS58,
        ed25519SeedHex: clientKeys.ed25519SeedHex || process.env.BITTENSOR_ED25519_SEED_HEX,
        suppressServerEnv: false,
      }
    : {
        ...clientKeys,
        suppressServerEnv: true,
      };

  // Stage 1: 5-way Parallel Intelligence Fan-Out (SN19, SN22, SN91, SN6, SN51)
  emit({ type: "step_start", netuid: 19, name: "blockmachine", stage: 1, modality: "Multi-Chain JSON-RPC" });
  emit({ type: "step_start", netuid: 22, name: "Desearch", stage: 1, modality: "Real-Time Web & X Search" });
  emit({ type: "step_start", netuid: 91, name: "Ephemeris", stage: 1, modality: "Time-Series Foundation Models" });
  emit({ type: "step_start", netuid: 6, name: "Numinous", stage: 1, modality: "DKG Forecaster Consensus" });
  emit({ type: "step_start", netuid: 51, name: "Lium", stage: 1, modality: "Decentralized GPU Compute Index" });

  const [sn19Out, sn22Out, sn91Out, sn6Out, sn51Out] = await Promise.all([
    runSn19Blockmachine().then((r) => {
      emit({ type: "step_complete", telemetry: r.telemetry });
      return r;
    }),
    runSn22Desearch(beat.searchQuery, keys).then((r) => {
      emit({ type: "step_complete", telemetry: r.telemetry });
      return r;
    }),
    runSn91Ephemeris(beat.assetSymbol, beat.coingeckoId, keys).then((r) => {
      emit({ type: "step_complete", telemetry: r.telemetry });
      return r;
    }),
    runSn6Numinous(beat.numinousQuery).then((r) => {
      emit({ type: "step_complete", telemetry: r.telemetry });
      return r;
    }),
    runSn51Lium().then((r) => {
      emit({ type: "step_complete", telemetry: r.telemetry });
      return r;
    }),
  ]);

  // Stage 2: Hardware-TEE Synthesis (SN64 Chutes + SN28/SN53 failover)
  emit({ type: "step_start", netuid: 64, name: "Chutes TEE", stage: 2, modality: "Hardware-TEE LLM Synthesis" });
  const sn64Out = await runSn64SynthesisWithFailover({
    topic: beat.topic,
    onChain: sn19Out.data,
    catalysts: sn22Out.data,
    forecast: sn91Out.data,
    consensus: sn6Out.data,
    computeMarket: sn51Out.data,
    keys,
  });
  emit({ type: "step_complete", telemetry: sn64Out.telemetry });

  // Stage 3: Generative Studio Voice + Editorial Visual (SN117 EveryFrame)
  emit({ type: "step_start", netuid: 117, name: "EveryFrame", stage: 3, modality: "Generative Voice & Visual Studio" });
  const sn117Out = await runSn117EveryFrame({
    script: sn64Out.data.fullScript,
    visualPrompt: sn64Out.data.visualPrompt,
    keys,
  });
  emit({ type: "step_complete", telemetry: sn117Out.telemetry });

  const subnets: SubnetTelemetry[] = [
    sn19Out.telemetry,
    sn22Out.telemetry,
    sn91Out.telemetry,
    sn6Out.telemetry,
    sn51Out.telemetry,
    sn64Out.telemetry,
    sn117Out.telemetry,
  ];

  // Record actual server-side paid spend only when server credentials executed paid hops
  if (!hasByok && !keys.suppressServerEnv) {
    const actualServerPaidUsd = subnets
      .filter((s) => s.mode === "LIVE_API_KEY" || s.mode === "LIVE_GAMMA_BTAUTH")
      .reduce((sum, s) => sum + s.costUsd, 0);
    if (actualServerPaidUsd > 0) {
      dailyBudgetLedger.recordSpend(actualServerPaidUsd);
    }
  }

  const payload: DispatchPayload = {
    id: `cad-${crypto.randomBytes(4).toString("hex")}`,
    beatId: beat.id,
    topic: beat.topic,
    assetSymbol: beat.assetSymbol,
    createdAt: new Date().toISOString(),
    totalLatencyMs: Math.round(performance.now() - tStart),
    onChain: sn19Out.data,
    catalysts: sn22Out.data,
    forecast: sn91Out.data,
    forecasterConsensus: sn6Out.data,
    computeMarket: sn51Out.data,
    editorial: sn64Out.data,
    media: sn117Out.data,
    subnets,
    economics: computeEconomics(subnets),
    cache: {
      hit: false,
      ageSeconds: 0,
      ttlSeconds: Math.round(PRESET_CACHE_TTL_MS / 1000),
    },
    ...(budgetCheck.reason ? { budgetNotice: budgetCheck.reason } : {}),
  };

  saveDispatch(payload);
  if (!safeTopic && !hasByok && budgetCheck.allowed) {
    presetDispatchCache.set(beat.id, keyFingerprint, payload);
  }
  emit({ type: "dispatch_ready", dispatch: payload });
  return payload;
}
