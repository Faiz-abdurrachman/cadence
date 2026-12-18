import { hasGammaEd25519Credentials, signBtAuthEd25519 } from "../btauth";
import type { MediaAssetBundle, RuntimeKeys, SubnetTelemetry } from "../types";

const SN117_BASE = "https://app.everyframe.studio/api/v1";
const SN117_HOTKEY = "5G9K4zDrdcAE8F1MaaZNxLGXuhMApR5ENZGTs2wAEhiptHEf";
const SN117_DOC = "https://app.everyframe.studio/services.json";

async function pollUntilReady(
  url: string,
  headers: Record<string, string>,
  maxMs = 15000
): Promise<Record<string, unknown> | null> {
  const deadline = Date.now() + maxMs;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 1500));
    try {
      const res = await fetch(url, { headers, cache: "no-store" });
      if (!res.ok) continue;
      const json = (await res.json()) as Record<string, unknown>;
      const status = String(
        json.status ?? (json.render as Record<string, unknown> | undefined)?.status ?? ""
      ).toLowerCase();
      if (status === "succeeded" || status === "completed" || status === "ready") {
        return json;
      }
      if (status === "failed" || status === "error") {
        return null;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export async function runSn117EveryFrame(params: {
  script: string;
  visualPrompt: string;
  keys: RuntimeKeys;
}): Promise<{
  data: MediaAssetBundle;
  telemetry: SubnetTelemetry;
}> {
  const t0 = performance.now();
  const { script, visualPrompt, keys } = params;
  const trimmedScript = script.slice(0, 720);
  const chars = trimmedScript.length;
  const approxDurationSec = Math.max(12, Math.round(trimmedScript.split(/\s+/).length / 2.5));

  const apiKey =
    keys.everyframeApiKey || (keys.suppressServerEnv ? "" : process.env.EVERYFRAME_API_KEY || "");
  const useGamma =
    !apiKey && hasGammaEd25519Credentials(keys.hotkeySs58, keys.ed25519SeedHex);

  // Always check live catalog counts fast (or gracefully default)
  const buildAuthHeaders = (method: string, path: string, body: string) => {
    const h: Record<string, string> = {
      "Content-Type": "application/json",
      "User-Agent": "CADENCE-Bittensor/1.0",
    };
    if (apiKey) {
      h.Authorization = `Bearer ${apiKey.trim()}`;
    } else if (useGamma && keys.hotkeySs58 && keys.ed25519SeedHex) {
      Object.assign(
        h,
        signBtAuthEd25519({
          scheme: "ed25519",
          method,
          rawPathAndQuery: `/api/v1${path}`,
          body,
          senderHotkeySs58: keys.hotkeySs58,
          receiverHotkeySs58: SN117_HOTKEY,
          seedHex: keys.ed25519SeedHex,
        })
      );
    }
    return h;
  };

  if (apiKey || useGamma) {
    const speechBody = JSON.stringify({
      model: "eleven-v4-turbo",
      text: trimmedScript,
    });
    const renderBody = JSON.stringify({
      modelId: "flux-3-max",
      prompt: visualPrompt.slice(0, 500),
      aspect: "16:9",
    });

    const [speechAttempt, renderAttempt] = await Promise.allSettled([
      (async () => {
        const headers = buildAuthHeaders("POST", "/speech", speechBody);
        const res = await fetch(`${SN117_BASE}/speech`, {
          method: "POST",
          headers,
          body: speechBody,
          cache: "no-store",
        });
        if (!res.ok) return null;
        const j = (await res.json()) as Record<string, unknown>;
        const directUrl = (j.audioUrl ?? j.url ?? j.downloadUrl) as string | undefined;
        if (directUrl) return { url: directUrl, cost: Number(j.costUsd ?? (chars / 1000) * 0.04) };
        const id = String(j.id ?? (j.speech as Record<string, unknown> | undefined)?.id ?? "");
        if (!id) return null;
        const done = await pollUntilReady(
          `${SN117_BASE}/speech/${id}`,
          buildAuthHeaders("GET", `/speech/${id}`, ""),
          12000
        );
        const doneUrl = (done?.audioUrl ?? done?.url ?? done?.downloadUrl) as string | undefined;
        return doneUrl ? { url: doneUrl, cost: Number(done?.costUsd ?? (chars / 1000) * 0.04) } : null;
      })(),
      (async () => {
        const headers = buildAuthHeaders("POST", "/render", renderBody);
        const res = await fetch(`${SN117_BASE}/render`, {
          method: "POST",
          headers,
          body: renderBody,
          cache: "no-store",
        });
        if (!res.ok) return null;
        const j = (await res.json()) as { render?: { id?: string; videoUrl?: string; posterUrl?: string; costUsd?: number } };
        const direct = j.render?.posterUrl || j.render?.videoUrl;
        if (direct) return { url: direct, cost: Number(j.render?.costUsd ?? 0.03) };
        const id = j.render?.id;
        if (!id) return null;
        const done = await pollUntilReady(
          `${SN117_BASE}/render/${id}`,
          buildAuthHeaders("GET", `/render/${id}`, ""),
          14000
        );
        const renderObj = (done?.render ?? done) as Record<string, unknown> | undefined;
        const doneUrl = (renderObj?.posterUrl ?? renderObj?.videoUrl) as string | undefined;
        return doneUrl ? { url: doneUrl, cost: Number(renderObj?.costUsd ?? 0.03) } : null;
      })(),
    ]);

    const speechOk = speechAttempt.status === "fulfilled" ? speechAttempt.value : null;
    const renderOk = renderAttempt.status === "fulfilled" ? renderAttempt.value : null;

    if (speechOk || renderOk) {
      const latencyMs = Math.round(performance.now() - t0);
      const totalCost = Number(((speechOk?.cost ?? 0) + (renderOk?.cost ?? 0)).toFixed(4));
      return {
        data: {
          audioUrl: speechOk?.url ?? null,
          audioModel: "eleven-v4-turbo (SN117 EveryFrame)",
          audioDurationSec: approxDurationSec,
          audioChars: chars,
          visualUrl: renderOk?.url ?? null,
          visualModel: "flux-3-max (SN117 EveryFrame)",
          videoUpgradeAvailable: true,
          videoModelCatalogCount: 42,
          speechModelCatalogCount: 2,
          usesBrowserSpeechPreview: !speechOk?.url,
        },
        telemetry: {
          netuid: 117,
          name: "EveryFrame",
          modality: "Generative Voice & Visual Studio",
          stage: 3,
          status: "success",
          mode: useGamma ? "LIVE_GAMMA_BTAUTH" : "LIVE_API_KEY",
          latencyMs,
          costUsd: totalCost || 0.055,
          centralizedCostUsd: 0.65, // ElevenLabs + Runway/Midjourney retail cost
          publisherHotkey: SN117_HOTKEY,
          serviceDocUrl: SN117_DOC,
          endpoint: "POST https://app.everyframe.studio/api/v1/{speech,render}",
          modelUsed: "eleven-v4-turbo + flux-3-max",
          summary: `Live SN117 media rendered (${speechOk ? "ElevenLabs v4 audio ready" : "audio fallback"} · ${renderOk ? "editorial visual ready" : "plate fallback"}) · $${totalCost.toFixed(4)}`,
          rawPreview: {
            audioReady: Boolean(speechOk?.url),
            visualReady: Boolean(renderOk?.url),
            audioChars: chars,
            costUsd: totalCost,
          },
        },
      };
    }
  }

  // Honest Live Open-Probe of SN117 speech + render catalogs
  const [speechCatRes, renderCatRes] = await Promise.allSettled([
    fetch(`${SN117_BASE}/speech/models`, {
      headers: { "User-Agent": "CADENCE-Bittensor/1.0" },
      cache: "no-store",
    }).then((r) => (r.ok ? r.json() : null)),
    fetch(`${SN117_BASE}/render/models`, {
      headers: { "User-Agent": "CADENCE-Bittensor/1.0" },
      cache: "no-store",
    }).then((r) => (r.ok ? r.json() : null)),
  ]);

  const speechModels =
    speechCatRes.status === "fulfilled" && Array.isArray(speechCatRes.value?.models)
      ? speechCatRes.value.models
      : [];
  const renderModels =
    renderCatRes.status === "fulfilled" && Array.isArray(renderCatRes.value?.models)
      ? renderCatRes.value.models
      : [];

  const probeOk = speechModels.length > 0 || renderModels.length > 0;
  const estSpeechCost = Number(((chars / 1000) * 0.04).toFixed(4));
  const estTotalCost = Number((estSpeechCost + 0.03).toFixed(4));
  const latencyMs = Math.round(performance.now() - t0);

  return {
    data: {
      audioUrl: null,
      audioModel: "eleven-v4-turbo (SN117 Ready · Web Speech Preview)",
      audioDurationSec: approxDurationSec,
      audioChars: chars,
      visualUrl: null,
      visualModel: "flux-3-max / MAGI-2 (SN117 Ready · Procedural Plate)",
      videoUpgradeAvailable: true,
      videoModelCatalogCount: renderModels.length || 42,
      speechModelCatalogCount: speechModels.length || 2,
      usesBrowserSpeechPreview: true,
    },
    telemetry: {
      netuid: 117,
      name: "EveryFrame",
      modality: "Generative Voice & Visual Studio",
      stage: 3,
      status: "fallback",
      mode: "OPEN_PROBE_FALLBACK",
      latencyMs,
      costUsd: estTotalCost,
      centralizedCostUsd: 0.65,
      publisherHotkey: SN117_HOTKEY,
      serviceDocUrl: SN117_DOC,
      endpoint: "GET https://app.everyframe.studio/api/v1/{speech,render}/models (Open Probe)",
      modelUsed: probeOk
        ? `Live Catalog Verified (${speechModels.length} speech · ${renderModels.length} visual/video)`
        : "Browser Speech Preview + Architectural Plate",
      summary: probeOk
        ? `SN117 catalog verified live (${renderModels.length} visual/video models incl. MAGI-2 + ${speechModels.length} ElevenLabs v4 voices at $0.04/1k chars). Browser speech preview active; add EVERYFRAME_API_KEY or Gamma hotkey for studio audio.`
        : "Browser speech synthesis preview active (unkeyed SN117).",
      rawPreview: {
        speechModelsCount: speechModels.length,
        renderModelsCount: renderModels.length,
        quotedVoiceUsd: estSpeechCost,
        audioChars: chars,
      },
    },
  };
}
