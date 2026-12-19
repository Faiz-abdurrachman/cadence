import type { ComputeGpuQuote, ComputeMarketSnapshot, SubnetTelemetry } from "../types";

const SN51_PRICING_URL = "https://lium.io/pricing.json";
const SN51_HOTKEY = "5FTVrwEpjvpNeKwczFtYjs62GHKKLHLCdqCThtj2unZouKg1";
const SN51_DOC = "https://lium.io/api/gamma/service.json";

interface LiumPricingResponse {
  generated_at?: string;
  fleet?: {
    listed_gpus?: number;
    rented_gpus?: number;
    idle_gpus?: number;
    available_gpus?: number;
    available_nodes?: number;
  };
  models?: Array<{
    model?: string;
    gpu_model?: string;
    name?: string;
    architecture?: string;
    vram_gb?: number;
    available_gpus?: number;
    available_nodes?: number;
    min_price_usd_per_gpu_hour?: number;
    reference_price_usd_per_gpu_hour?: number;
    browse_url?: string;
    url?: string;
  }>;
}

const PRIORITY_NAMES = ["B300", "B200", "H200", "H100", "RTX 5090", "RTX 4090"];

function priorityRank(name: string): number {
  const upper = name.toUpperCase();
  const idx = PRIORITY_NAMES.findIndex((p) => upper.includes(p));
  return idx === -1 ? 99 : idx;
}

export async function runSn51Lium(): Promise<{
  data: ComputeMarketSnapshot;
  telemetry: SubnetTelemetry;
}> {
  const t0 = performance.now();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6500);

  try {
    const res = await fetch(SN51_PRICING_URL, {
      signal: ctrl.signal,
      headers: { "User-Agent": "CADENCE-Bittensor/1.0" },
      cache: "no-store",
    });
    const latencyMs = Math.round(performance.now() - t0);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const json = (await res.json()) as LiumPricingResponse;
    const fleet = json.fleet ?? {};
    const listedGpus = Number(fleet.listed_gpus ?? 0);
    const rentedGpus = Number(fleet.rented_gpus ?? 0);
    const availableGpus = Number(fleet.available_gpus ?? 0);
    const availableNodes = Number(fleet.available_nodes ?? 0);
    const utilizationPct =
      listedGpus > 0 ? Number(((rentedGpus / listedGpus) * 100).toFixed(1)) : 0;

    const parsedModels: ComputeGpuQuote[] = (json.models ?? [])
      .filter((m) => (m.available_gpus ?? 0) > 0 && typeof m.reference_price_usd_per_gpu_hour === "number")
      .map((m) => ({
        model: String(m.model ?? m.gpu_model ?? m.name ?? "GPU"),
        name: String(m.name ?? m.gpu_model ?? m.model ?? "GPU"),
        architecture: String(m.architecture ?? "gpu"),
        vramGb: Number(m.vram_gb ?? 0),
        availableGpus: Number(m.available_gpus ?? 0),
        availableNodes: Number(m.available_nodes ?? 0),
        minPriceHr: Number((m.min_price_usd_per_gpu_hour ?? m.reference_price_usd_per_gpu_hour ?? 0).toFixed(2)),
        referencePriceHr: Number((m.reference_price_usd_per_gpu_hour ?? 0).toFixed(2)),
        browseUrl:
          typeof m.browse_url === "string" && /^https?:\/\//i.test(m.browse_url)
            ? m.browse_url
            : typeof m.url === "string" && /^https?:\/\//i.test(m.url)
              ? m.url
              : "https://lium.io",
      }))
      .sort((a, b) => {
        const rankDiff = priorityRank(a.model) - priorityRank(b.model);
        if (rankDiff !== 0) return rankDiff;
        return b.availableGpus - a.availableGpus;
      })
      .slice(0, 5);

    const flagship = parsedModels[0];
    const consumer = parsedModels.find((m) => /4090|5090/i.test(m.model)) ?? parsedModels[1];
    const summaryParts = [
      `${listedGpus.toLocaleString("en-US")} GPUs listed on SN51 Lium (${utilizationPct}% rented across ${availableNodes} live nodes)`,
    ];
    if (flagship) {
      summaryParts.push(`${flagship.name} $${flagship.minPriceHr.toFixed(2)}–$${flagship.referencePriceHr.toFixed(2)}/hr`);
    }
    if (consumer && consumer.model !== flagship?.model) {
      summaryParts.push(`${consumer.name} $${consumer.minPriceHr.toFixed(2)}–$${consumer.referencePriceHr.toFixed(2)}/hr`);
    }

    const data: ComputeMarketSnapshot = {
      listedGpus,
      rentedGpus,
      availableGpus,
      availableNodes,
      utilizationPct,
      topGpus: parsedModels,
      capturedAt: json.generated_at ?? new Date().toISOString(),
      live: listedGpus > 0 || parsedModels.length > 0,
    };

    return {
      data,
      telemetry: {
        netuid: 51,
        name: "Lium",
        modality: "Decentralized GPU Compute Index",
        stage: 1,
        status: data.live ? "success" : "fallback",
        mode: data.live ? "LIVE_KEYLESS" : "OPEN_PROBE_FALLBACK",
        latencyMs,
        costUsd: 0,
        centralizedCostUsd: 0.12,
        publisherHotkey: SN51_HOTKEY,
        serviceDocUrl: SN51_DOC,
        endpoint: "GET https://lium.io/pricing.json",
        modelUsed: `Live Finney GPU Fleet (${parsedModels.length} flagship classes)`,
        summary: summaryParts.join(" · "),
        rawPreview: {
          listedGpus,
          rentedGpus,
          availableGpus,
          availableNodes,
          utilizationPct,
          topModel: flagship?.model ?? null,
        },
      },
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - t0);
    return {
      data: {
        listedGpus: 0,
        rentedGpus: 0,
        availableGpus: 0,
        availableNodes: 0,
        utilizationPct: 0,
        topGpus: [],
        capturedAt: new Date().toISOString(),
        live: false,
      },
      telemetry: {
        netuid: 51,
        name: "Lium",
        modality: "Decentralized GPU Compute Index",
        stage: 1,
        status: "fallback",
        mode: "OPEN_PROBE_FALLBACK",
        latencyMs,
        costUsd: 0,
        centralizedCostUsd: 0.12,
        publisherHotkey: SN51_HOTKEY,
        serviceDocUrl: SN51_DOC,
        endpoint: "GET https://lium.io/pricing.json",
        summary: `SN51 Lium GPU fleet telemetry temporarily unreachable (${err instanceof Error ? err.message : "timeout"}).`,
        error: err instanceof Error ? err.message : "SN51 request failed",
      },
    };
  } finally {
    clearTimeout(timer);
  }
}
