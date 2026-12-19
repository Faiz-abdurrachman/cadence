import { hasGammaEd25519Credentials, signBtAuthEd25519 } from "../btauth";
import type {
  CatalystItem,
  ComputeMarketSnapshot,
  EditorialBroadcast,
  ForecasterConsensus,
  OnChainIntelligence,
  QuantileForecast,
  RuntimeKeys,
  SubnetId,
  SubnetTelemetry,
} from "../types";

const SN64_HOTKEY = "5CS3g6nVJM6ouns8n9buN9CzFf2C1YDHVcVGRcxoirKs2xbV";
const SN64_DOC = "https://api.chutes.ai/gamma/services.json";
const SN28_HOTKEY = "5Evgh9QTXJLxYLusVy3tcY5S6Z3GgRSNDb9AzXUchX5dco3P";
const SN28_DOC = "https://saygm.com/services.json";
const SN53_HOTKEY = "5DXSBCCKH5ENuyHFNaAvtaMfbhEEWpjSJB4rzc4mJfsc1uvJ";
const SN53_DOC = "https://engy.ai/services.json";

interface LlmProvider {
  netuid: SubnetId;
  name: string;
  hotkey: string;
  docUrl: string;
  url: string;
  rawPath: string;
  model: string;
  apiKey: string;
  useGamma: boolean;
  inputPerM: number;
  outputPerM: number;
}

function buildDeterministicEditorial(params: {
  topic: string;
  onChain: OnChainIntelligence;
  catalysts: CatalystItem[];
  forecast: QuantileForecast;
  consensus: ForecasterConsensus;
  computeMarket?: ComputeMarketSnapshot;
  modelLabel: string;
}): EditorialBroadcast {
  const { topic, onChain, catalysts, forecast, consensus, computeMarket, modelLabel } = params;
  const dir = forecast.change24hPct >= 0 ? "higher" : "lower";
  const sign = forecast.change24hPct >= 0 ? "+" : "";
  const convictionLabel: EditorialBroadcast["convictionLabel"] =
    forecast.upsideProbabilityPct >= 58
      ? "CONSTRUCTIVE"
      : forecast.upsideProbabilityPct <= 42
        ? "CAUTIOUS"
        : forecast.impliedVolatilityPct >= 45
          ? "ASYMMETRIC VOLATILITY"
          : "NEUTRAL";

  const topLead = catalysts[0]?.title ?? "Active subnet infrastructure & on-chain liquidity rotation";
  const topCall = consensus.recentCalls[0];
  const topGpu = computeMarket?.topGpus[0];
  const fmtUsd = (n: number) =>
    n >= 1000
      ? `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
      : `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const computeClause =
    computeMarket?.live && computeMarket.listedGpus > 0
      ? ` Meanwhile on Bittensor Subnet 51, Lium tracks ${computeMarket.listedGpus.toLocaleString("en-US")} decentralized GPUs at ${computeMarket.utilizationPct}% utilization${topGpu ? ` with ${topGpu.name} clearing from $${topGpu.minPriceHr.toFixed(2)} per hour` : ""}.`
      : "";

  const seg1 = `${forecast.assetName} trades at ${fmtUsd(forecast.spotPriceUsd)} (${sign}${forecast.change24hPct}% over 24 hours) while Bittensor Finney advances through block ${onChain.finneyBlock?.toLocaleString("en-US") ?? "live"} and Ethereum clears block ${onChain.ethBlock?.toLocaleString("en-US") ?? "live"} at ${onChain.ethGasGwei ?? "low"} gwei.`;
  const seg2 = `Across the 12-hour probabilistic horizon, the quantile envelope centers on ${fmtUsd(forecast.medianTargetUsd)}, bounded by a P10 floor at ${fmtUsd(forecast.p10FloorUsd)} and a P90 ceiling at ${fmtUsd(forecast.p90CeilingUsd)}, giving a ${forecast.upsideProbabilityPct}% upside tilt.`;
  const seg3 =
    (topCall
      ? `On Bittensor Subnet 6, Numinous DKG miners led by UID ${consensus.topMiners[0]?.uid ?? "top"} flag ${topCall.entity} ${topCall.relation.toLowerCase()} ${topCall.tail || "macro catalysts"}, while live market headlines track "${topLead.slice(0, 90)}".`
      : `Live market wire signals focus on "${topLead.slice(0, 95)}", confirming steady participation across Base block ${onChain.baseBlock?.toLocaleString("en-US") ?? "live"} and Finney validators.`) +
    computeClause;
  const seg4 = `Desk stance stands ${convictionLabel.toLowerCase()}: watch the ${fmtUsd(forecast.p10FloorUsd)} downside rail against ${fmtUsd(forecast.p90CeilingUsd)} breakout velocity as Bittensor multi-subnet telemetry updates every block.`;

  const scriptSegments = [
    { id: "seg-1", cue: "00:00 · ON-CHAIN TELEMETRY", text: seg1, approxSeconds: 10 },
    { id: "seg-2", cue: "00:10 · QUANTILE ENVELOPE", text: seg2, approxSeconds: 11 },
    { id: "seg-3", cue: "00:21 · CATALYSTS, DKG & COMPUTE", text: seg3, approxSeconds: 13 },
    { id: "seg-4", cue: "00:34 · DESK STANCE", text: seg4, approxSeconds: 9 },
  ];

  return {
    headline: `${forecast.assetSymbol} ${forecast.change24hPct >= 0 ? "Bids Firm" : "Tests Support"} Near ${fmtUsd(forecast.spotPriceUsd)} as 12H Cone Signals ${forecast.upsideProbabilityPct}% Upside`,
    subheadline: `${topic} · Synthesized from live Finney, Ethereum, Base & SN51 GPU telemetry`,
    deck: `Spot ${forecast.assetSymbol} is ${dir} by ${sign}${forecast.change24hPct}% while Finney block #${onChain.finneyBlock?.toLocaleString("en-US") ?? "live"}, ETH gas (${onChain.ethGasGwei ?? "—"} gwei)${computeMarket?.live ? `, and SN51 GPU utilization (${computeMarket.utilizationPct}%)` : ""} anchor real-time network conviction.`,
    convictionLabel,
    keyTakeaways: [
      {
        label: "Spot & 24H Delta",
        metric: `${fmtUsd(forecast.spotPriceUsd)} (${sign}${forecast.change24hPct}%)`,
        detail: `Live price ingested from ${forecast.dataSource}`,
      },
      {
        label: "12H Quantile Spread",
        metric: `${fmtUsd(forecast.p10FloorUsd)} – ${fmtUsd(forecast.p90CeilingUsd)}`,
        detail: `Median target ${fmtUsd(forecast.medianTargetUsd)} · ${forecast.upsideProbabilityPct}% upside probability`,
      },
      {
        label: "Chain Settlement Pulse",
        metric: `Finney #${onChain.finneyBlock?.toLocaleString() ?? "—"}`,
        detail: `ETH ${onChain.ethGasGwei ?? "—"} gwei · Base #${onChain.baseBlock?.toLocaleString() ?? "—"} via SN19`,
      },
      {
        label: "DKG Forecaster Leader",
        metric: `UID ${consensus.topMiners[0]?.uid ?? "—"} (${consensus.topMiners[0]?.score ?? "—"} pts)`,
        detail: `${consensus.recentCalls.length} active SN6 Numinous verified macro calls`,
      },
    ],
    scriptSegments,
    fullScript: scriptSegments.map((s) => s.text).join(" "),
    visualPrompt: `Swiss modernist architectural editorial photograph representing ${forecast.assetName} quantitative market telemetry, matte brushed anodized aluminum instrument dial, subtle vermilion laser horizon line, crisp high-contrast architectural lighting, Monocle magazine editorial style, no text`,
    modelUsed: modelLabel,
  };
}

export async function runSn64SynthesisWithFailover(params: {
  topic: string;
  onChain: OnChainIntelligence;
  catalysts: CatalystItem[];
  forecast: QuantileForecast;
  consensus: ForecasterConsensus;
  computeMarket?: ComputeMarketSnapshot;
  keys: RuntimeKeys;
}): Promise<{
  data: EditorialBroadcast;
  telemetry: SubnetTelemetry;
}> {
  const t0 = performance.now();
  const { keys } = params;
  const gammaReady = hasGammaEd25519Credentials(keys.hotkeySs58, keys.ed25519SeedHex);

  const chutesKey =
    keys.chutesApiKey || (keys.suppressServerEnv ? "" : process.env.CHUTES_API_KEY || "");
  const saygmKey =
    keys.saygmApiKey || (keys.suppressServerEnv ? "" : process.env.SAYGM_API_KEY || "");
  const engyKey =
    keys.engyApiKey || (keys.suppressServerEnv ? "" : process.env.ENGY_API_KEY || "");

  const candidates: LlmProvider[] = [];
  if (chutesKey || gammaReady) {
    candidates.push({
      netuid: 64,
      name: "Chutes TEE",
      hotkey: SN64_HOTKEY,
      docUrl: SN64_DOC,
      url: "https://llm.chutes.ai/v1/chat/completions",
      rawPath: "/v1/chat/completions",
      model: keys.chutesModel || process.env.CHUTES_MODEL || "Qwen/Qwen4-35B-A3B-TEE",
      apiKey: chutesKey,
      useGamma: !chutesKey && gammaReady,
      inputPerM: 0.04,
      outputPerM: 0.25,
    });
  }
  if (saygmKey || gammaReady) {
    candidates.push({
      netuid: 28,
      name: "SayGM",
      hotkey: SN28_HOTKEY,
      docUrl: SN28_DOC,
      url: "https://api.saygm.com/v1/chat/completions",
      rawPath: "/v1/chat/completions",
      model: "gemma-4-31b-turbo-tee",
      apiKey: saygmKey,
      useGamma: !saygmKey && gammaReady,
      inputPerM: 0.11742,
      outputPerM: 0.36205,
    });
    candidates.push({
      netuid: 28,
      name: "SayGM",
      hotkey: SN28_HOTKEY,
      docUrl: SN28_DOC,
      url: "https://api.saygm.com/v1/chat/completions",
      rawPath: "/v1/chat/completions",
      model: "deepseek-v4.1-flash-1214-tee",
      apiKey: saygmKey,
      useGamma: !saygmKey && gammaReady,
      inputPerM: 0.35,
      outputPerM: 1.4,
    });
  }
  if (engyKey || gammaReady) {
    candidates.push({
      netuid: 53,
      name: "engy",
      hotkey: SN53_HOTKEY,
      docUrl: SN53_DOC,
      url: "https://api.engy.ai/v1/chat/completions",
      rawPath: "/v1/chat/completions",
      model: "deepseek-v4-flash-0731",
      apiKey: engyKey,
      useGamma: !engyKey && gammaReady,
      inputPerM: 0.045,
      outputPerM: 0.09,
    });
  }

  const contextBrief = JSON.stringify({
    topic: params.topic,
    asset: params.forecast.assetSymbol,
    spotPriceUsd: params.forecast.spotPriceUsd,
    change24hPct: params.forecast.change24hPct,
    quantile12h: {
      p10: params.forecast.p10FloorUsd,
      p50: params.forecast.medianTargetUsd,
      p90: params.forecast.p90CeilingUsd,
      upsideProbabilityPct: params.forecast.upsideProbabilityPct,
    },
    onChain: {
      finneyBlock: params.onChain.finneyBlock,
      ethBlock: params.onChain.ethBlock,
      ethGasGwei: params.onChain.ethGasGwei,
      baseBlock: params.onChain.baseBlock,
    },
    computeSn51Lium: params.computeMarket?.live
      ? {
          listedGpus: params.computeMarket.listedGpus,
          utilizationPct: params.computeMarket.utilizationPct,
          topGpu: params.computeMarket.topGpus[0] ?? null,
        }
      : null,
    topCatalysts: params.catalysts.slice(0, 4).map((c) => ({ title: c.title, source: c.source })),
    numinousLeader: params.consensus.topMiners[0] ?? null,
    numinousCall: params.consensus.recentCalls[0] ?? null,
  });

  const systemPrompt =
    "You are the Managing Editor of CADENCE, an institutional financial & Web3 intelligence dispatch. " +
    "Using ONLY the exact numbers provided in the user JSON, return valid JSON (no markdown fences) with shape: " +
    '{"headline":"short punchy editorial headline <=85 chars","subheadline":"<=90 chars","deck":"1 crisp factual sentence","convictionLabel":"CONSTRUCTIVE"|"CAUTIOUS"|"ASYMMETRIC VOLATILITY"|"NEUTRAL","segments":[{"cue":"00:00 · ON-CHAIN","text":"2 sentences"},{"cue":"00:12 · QUANTILE CONE","text":"2 sentences"},{"cue":"00:24 · CATALYSTS","text":"2 sentences"}],"visualPrompt":"1 sentence editorial photo art direction, no text in image"}. ' +
    "Never invent numbers or use buzzwords.";

  let failedPrimaryNetuid: SubnetId | undefined;

  for (const p of candidates) {
    const bodyStr = JSON.stringify({
      model: p.model,
      temperature: 0.2,
      max_tokens: 1400,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: contextBrief },
      ],
    });
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "User-Agent": "CADENCE-Bittensor/1.0",
    };

    if (p.apiKey) {
      headers.Authorization = `Bearer ${p.apiKey.trim()}`;
    } else if (p.useGamma && keys.hotkeySs58 && keys.ed25519SeedHex) {
      Object.assign(
        headers,
        signBtAuthEd25519({
          scheme: "ed25519",
          method: "POST",
          rawPathAndQuery: p.rawPath,
          body: bodyStr,
          senderHotkeySs58: keys.hotkeySs58,
          receiverHotkeySs58: p.hotkey,
          seedHex: keys.ed25519SeedHex,
        })
      );
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 22000);
    try {
      const res = await fetch(p.url, {
        method: "POST",
        headers,
        body: bodyStr,
        signal: ctrl.signal,
        cache: "no-store",
      });
      const latencyMs = Math.round(performance.now() - t0);
      if (res.ok) {
        const json = (await res.json()) as {
          id?: string;
          choices?: Array<{ message?: { content?: string } }>;
          usage?: { prompt_tokens?: number; completion_tokens?: number };
        };
        const rawText = json.choices?.[0]?.message?.content ?? "";
        const stripped = rawText
          .replace(/<think>[\s\S]*?<\/think>/gi, "")
          .replace(/^```(?:json)?\s*/i, "")
          .replace(/\s*```$/i, "")
          .trim();
        const startIdx = stripped.indexOf("{");
        const endIdx = stripped.lastIndexOf("}");
        const jsonCandidate = (
          startIdx !== -1 && endIdx > startIdx ? stripped.slice(startIdx, endIdx + 1) : stripped
        ).replace(/,\s*([}\]])/g, "$1");
        const parsed = JSON.parse(jsonCandidate) as {
          headline?: string;
          subheadline?: string;
          deck?: string;
          convictionLabel?: EditorialBroadcast["convictionLabel"];
          segments?: Array<{ cue?: string; text?: string }>;
          visualPrompt?: string;
        };

        const base = buildDeterministicEditorial({ ...params, modelLabel: `${p.name} · ${p.model}` });
        const segs =
          Array.isArray(parsed.segments) && parsed.segments.length >= 2
            ? parsed.segments.map((s, idx) => ({
                id: `seg-${idx + 1}`,
                cue: String(s.cue ?? `00:${idx * 12}`),
                text: String(s.text ?? ""),
                approxSeconds: Math.max(7, Math.round(String(s.text ?? "").split(/\s+/).length / 2.6)),
              }))
            : base.scriptSegments;

        const promptTok = json.usage?.prompt_tokens ?? 550;
        const compTok = json.usage?.completion_tokens ?? 280;
        const costUsd = Number(
          ((promptTok / 1e6) * p.inputPerM + (compTok / 1e6) * p.outputPerM).toFixed(6)
        );

        return {
          data: {
            ...base,
            headline: parsed.headline || base.headline,
            subheadline: parsed.subheadline || base.subheadline,
            deck: parsed.deck || base.deck,
            convictionLabel: parsed.convictionLabel || base.convictionLabel,
            scriptSegments: segs,
            fullScript: segs.map((s) => s.text).join(" "),
            visualPrompt: parsed.visualPrompt || base.visualPrompt,
            modelUsed: `${p.name} (${p.model})`,
          },
          telemetry: {
            netuid: p.netuid,
            name: p.name,
            modality: "Hardware-TEE LLM Synthesis",
            stage: 2,
            status: "success",
            mode: p.useGamma ? "LIVE_GAMMA_BTAUTH" : "LIVE_API_KEY",
            latencyMs,
            costUsd,
            centralizedCostUsd: 0.18, // Claude Sonnet 4.6 structured editorial call proxy
            publisherHotkey: p.hotkey,
            serviceDocUrl: p.docUrl,
            endpoint: `POST ${p.url}`,
            modelUsed: p.model,
            requestId: json.id,
            failoverFrom: failedPrimaryNetuid,
            summary: failedPrimaryNetuid
              ? `Failover from SN${failedPrimaryNetuid} -> live SN${p.netuid} ${p.name} (${p.model}) · ${promptTok + compTok} tok · $${costUsd.toFixed(5)}`
              : `Live TEE synthesis via SN${p.netuid} ${p.name} (${p.model}) · ${promptTok + compTok} tok · $${costUsd.toFixed(5)}`,
            rawPreview: {
              model: p.model,
              promptTokens: promptTok,
              completionTokens: compTok,
              costUsd,
              failoverFrom: failedPrimaryNetuid ?? null,
            },
          },
        };
      }
      if (!failedPrimaryNetuid) failedPrimaryNetuid = p.netuid;
    } catch {
      if (!failedPrimaryNetuid) failedPrimaryNetuid = p.netuid;
    } finally {
      clearTimeout(timer);
    }
  }

  // Honest Open-Probe of SN64 Chutes live TEE catalog + deterministic data-grounded editorial
  let catalogCount = 0;
  let cheapestTee = "Qwen/Qwen4-35B-A3B-TEE ($0.04/M in)";
  try {
    const r = await fetch("https://llm.chutes.ai/v1/models", {
      headers: { "User-Agent": "CADENCE-Bittensor/1.0" },
      cache: "no-store",
    });
    if (r.ok) {
      const json = (await r.json()) as {
        data?: Array<{ id?: string; price?: { input?: { usd?: number } } }>;
      };
      const models = json.data ?? [];
      catalogCount = models.length;
      const teeModels = models
        .filter((m) => m.id?.includes("TEE") && typeof m.price?.input?.usd === "number")
        .sort((a, b) => (a.price!.input!.usd ?? 9) - (b.price!.input!.usd ?? 9));
      if (teeModels[0]?.id) {
        cheapestTee = `${teeModels[0].id} ($${teeModels[0].price?.input?.usd}/M in)`;
      }
    }
  } catch {}

  const latencyMs = Math.round(performance.now() - t0);
  const editorial = buildDeterministicEditorial({
    ...params,
    modelLabel: `Deterministic Desk Compiler (SN64 TEE Ready: ${cheapestTee})`,
  });

  return {
    data: editorial,
    telemetry: {
      netuid: 64,
      name: "Chutes TEE",
      modality: "Hardware-TEE LLM Synthesis",
      stage: 2,
      status: "fallback",
      mode: "OPEN_PROBE_FALLBACK",
      latencyMs,
      costUsd: 0.0004,
      centralizedCostUsd: 0.18,
      publisherHotkey: SN64_HOTKEY,
      serviceDocUrl: SN64_DOC,
      endpoint: "GET https://llm.chutes.ai/v1/models (Open Probe)",
      modelUsed: cheapestTee,
      summary:
        catalogCount > 0
          ? `SN64 Chutes TEE catalog verified live (${catalogCount} models, cheapest ${cheapestTee}). Add CHUTES_API_KEY or SAYGM_API_KEY ($0.01 min) for live LLM synthesis.`
          : "Compiled deterministic dispatch from live Stage 1 telemetry (no LLM key configured).",
      rawPreview: {
        liveCatalogModels: catalogCount,
        cheapestTeeModel: cheapestTee,
        failoverChain: ["SN64 Chutes", "SN28 SayGM", "SN53 engy"],
      },
    },
  };
}
