import type {
  ForecasterConsensus,
  NuminousCallItem,
  SubnetTelemetry,
} from "../types";

const BASE = "https://api.numinouslabs.io";
const SN6_HOTKEY = "5E2b2DcMd5W8MBhzTCFt63t2ZEN8RsRgL7oDd7BFYL9aMQux";
const SN6_DOC = "https://api.numinouslabs.io/api/openapi.json";

async function fetchJson(path: string): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 7000);
  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "CADENCE-Bittensor/1.0",
      },
      signal: ctrl.signal,
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Numinous HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function runSn6Numinous(question: string): Promise<{
  data: ForecasterConsensus;
  telemetry: SubnetTelemetry;
}> {
  const t0 = performance.now();

  const [roundsRes, boardRes, callsRes, deepRes] = await Promise.allSettled([
    fetchJson("/api/v3/dkg/rounds"),
    fetchJson("/api/v3/dkg/board"),
    fetchJson("/api/v3/dkg/calls?limit=6"),
    fetchJson(`/api/v1/deep-research/?question=${encodeURIComponent(question)}`),
  ]);

  let activeRoundId: string | null = null;
  let activeRoundStatus: string | null = null;
  let questionCount = 0;

  if (roundsRes.status === "fulfilled") {
    const r = roundsRes.value as {
      rounds?: Array<{ id?: string; status?: string; questions?: number; question_count?: number }>;
    };
    const rounds = r?.rounds ?? [];
    const current = rounds.find((x) => x.status === "accepting") ?? rounds[0];
    if (current) {
      activeRoundId = current.id ?? null;
      activeRoundStatus = current.status ?? null;
      questionCount = Number(current.questions ?? current.question_count ?? 0);
    }
  }

  let topMiners: ForecasterConsensus["topMiners"] = [];
  if (boardRes.status === "fulfilled") {
    const b = boardRes.value as {
      miners?: Array<{
        rank?: number;
        uid?: number;
        score?: number;
        forecasts?: number;
        hotkey?: string;
      }>;
    };
    topMiners = (b?.miners ?? []).slice(0, 5).map((m, idx) => ({
      rank: Number(m.rank ?? idx + 1),
      uid: Number(m.uid ?? 0),
      score: Number(Number(m.score ?? 0).toFixed(2)),
      forecasts: Number(m.forecasts ?? 0),
      hotkey: String(m.hotkey ?? ""),
    }));
  }

  const recentCalls: NuminousCallItem[] = [];
  if (callsRes.status === "fulfilled") {
    const c = callsRes.value as {
      events?: Array<{
        event?: { description?: string; reported_at?: string };
        calls?: Array<{
          miner_uid?: number;
          question?: { entity?: string };
          statement?: { head?: string; relation?: string; tail?: string };
        }>;
      }>;
    };
    for (const ev of (c?.events ?? []).slice(0, 5)) {
      const firstCall = ev.calls?.[0];
      if (!firstCall) continue;
      recentCalls.push({
        eventDescription: String(ev.event?.description ?? "").slice(0, 180),
        entity: String(firstCall.statement?.head ?? firstCall.question?.entity ?? "Global"),
        relation: String(firstCall.statement?.relation ?? "SIGNALS"),
        tail: String(firstCall.statement?.tail ?? ""),
        minerUid: Number(firstCall.miner_uid ?? 0),
        reportedAt: String(ev.event?.reported_at ?? ""),
      });
    }
  }

  let deepResearchMatched = false;
  let deepResearchSummary =
    "No exact entity storyline match in current Numinous deep-research index; using live DKG round & recent miner calls.";
  if (deepRes.status === "fulfilled") {
    const d = deepRes.value as {
      found?: boolean;
      storyline_name?: string;
      topic?: string;
      summary?: string;
    };
    if (d?.found === true) {
      deepResearchMatched = true;
      deepResearchSummary =
        d.summary ??
        `Matched Numinous storyline "${d.storyline_name ?? "Active"}" (${d.topic ?? "macro"}).`;
    }
  }

  const anyLive =
    roundsRes.status === "fulfilled" ||
    boardRes.status === "fulfilled" ||
    callsRes.status === "fulfilled";

  const latencyMs = Math.round(performance.now() - t0);

  const data: ForecasterConsensus = {
    activeRoundId,
    activeRoundStatus,
    questionCount,
    topMiners,
    recentCalls,
    deepResearchMatched,
    deepResearchSummary,
  };

  const telemetry: SubnetTelemetry = {
    netuid: 6,
    name: "Numinous",
    modality: "DKG Forecaster Consensus",
    stage: 1,
    status: anyLive ? "success" : "error",
    mode: anyLive ? "LIVE_KEYLESS" : "DEGRADED_ERROR",
    latencyMs,
    costUsd: 0,
    centralizedCostUsd: 0.15, // Metaculus / institutional forecast feed proxy
    publisherHotkey: SN6_HOTKEY,
    serviceDocUrl: SN6_DOC,
    endpoint: "GET https://api.numinouslabs.io/api/v3/dkg/{rounds,board,calls}",
    modelUsed: `DKG v3 (${topMiners.length} top miners scored)`,
    summary: anyLive
      ? `Live DKG round ${activeRoundId?.slice(0, 8) ?? "active"} (${activeRoundStatus ?? "live"}) · #1 UID ${topMiners[0]?.uid ?? "—"} (score ${topMiners[0]?.score ?? "—"}) · ${recentCalls.length} verified calls`
      : "Numinous SN6 DKG API unreachable",
    rawPreview: {
      activeRoundId,
      activeRoundStatus,
      topMinerUid: topMiners[0]?.uid,
      callsCount: recentCalls.length,
      deepResearchMatched,
    },
    error: anyLive ? undefined : "All SN6 Numinous endpoints timed out",
  };

  return { data, telemetry };
}
