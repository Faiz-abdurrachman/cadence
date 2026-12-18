import crypto from "node:crypto";
import type {
  DailyBudgetStatus,
  DispatchCacheInfo,
  DispatchPayload,
  RuntimeKeys,
} from "./types";

export const DEFAULT_DAILY_BUDGET_USD = 2.5;
export const PRESET_CACHE_TTL_MS = 300_000; // 5 minutes

export function safeHttpUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeCustomTopic(raw?: string): string | undefined {
  if (!raw || typeof raw !== "string") return undefined;
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
  return cleaned || undefined;
}

export function isValidJudgeToken(
  provided?: string,
  expected: string | undefined = process.env.CADENCE_JUDGE_TOKEN
): boolean {
  if (!expected || !provided) return false;
  const bufA = Buffer.from(provided.trim());
  const bufB = Buffer.from(expected.trim());
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function stripInternalKeyFlags(keys?: RuntimeKeys): RuntimeKeys {
  if (!keys) return {};
  return {
    desearchApiKey: keys.desearchApiKey?.trim() || undefined,
    ephemerisApiKey: keys.ephemerisApiKey?.trim() || undefined,
    chutesApiKey: keys.chutesApiKey?.trim() || undefined,
    chutesModel: keys.chutesModel?.trim() || undefined,
    saygmApiKey: keys.saygmApiKey?.trim() || undefined,
    engyApiKey: keys.engyApiKey?.trim() || undefined,
    everyframeApiKey: keys.everyframeApiKey?.trim() || undefined,
    hotkeySs58: keys.hotkeySs58?.trim() || undefined,
    ed25519SeedHex: keys.ed25519SeedHex?.trim() || undefined,
  };
}

export function hasByokPaidCredentials(keys?: RuntimeKeys): boolean {
  if (!keys) return false;
  return Boolean(
    keys.desearchApiKey?.trim() ||
      keys.ephemerisApiKey?.trim() ||
      keys.chutesApiKey?.trim() ||
      keys.saygmApiKey?.trim() ||
      keys.engyApiKey?.trim() ||
      keys.everyframeApiKey?.trim() ||
      (keys.hotkeySs58?.trim() && keys.ed25519SeedHex?.trim())
  );
}

export function computeServerKeyFingerprint(
  env: Record<string, string | undefined> = process.env
): string {
  const flags = [
    env.DESEARCH_API_KEY ? "22" : "-",
    env.EPHEMERIS_API_KEY ? "91" : "-",
    env.CHUTES_API_KEY ? "64" : "-",
    env.SAYGM_API_KEY ? "28" : "-",
    env.ENGY_API_KEY ? "53" : "-",
    env.EVERYFRAME_API_KEY ? "117" : "-",
    env.BITTENSOR_HOTKEY_SS58 && env.BITTENSOR_ED25519_SEED_HEX ? "gamma" : "-",
  ];
  return flags.join(":");
}

interface CacheEntry {
  dispatch: DispatchPayload;
  storedAtMs: number;
  beatId: string;
}

export class PresetDispatchCache {
  private readonly store = new Map<string, CacheEntry>();
  private readonly ttlMs: number;
  private hits = 0;

  constructor(ttlMs = PRESET_CACHE_TTL_MS) {
    this.ttlMs = ttlMs;
  }

  private keyFor(beatId: string, fingerprint: string): string {
    return `${beatId}::${fingerprint}`;
  }

  get(
    beatId: string,
    fingerprint: string,
    nowMs = Date.now()
  ): { dispatch: DispatchPayload; cache: DispatchCacheInfo } | null {
    const key = this.keyFor(beatId, fingerprint);
    const entry = this.store.get(key);
    if (!entry) return null;
    const ageMs = nowMs - entry.storedAtMs;
    if (ageMs < 0 || ageMs >= this.ttlMs) {
      this.store.delete(key);
      return null;
    }
    this.hits += 1;
    const cache: DispatchCacheInfo = {
      hit: true,
      ageSeconds: Math.max(0, Math.round(ageMs / 1000)),
      ttlSeconds: Math.round(this.ttlMs / 1000),
    };
    return {
      dispatch: { ...entry.dispatch, cache },
      cache,
    };
  }

  set(
    beatId: string,
    fingerprint: string,
    dispatch: DispatchPayload,
    nowMs = Date.now()
  ): void {
    const key = this.keyFor(beatId, fingerprint);
    this.store.set(key, {
      beatId,
      dispatch: {
        ...dispatch,
        cache: {
          hit: false,
          ageSeconds: 0,
          ttlSeconds: Math.round(this.ttlMs / 1000),
        },
      },
      storedAtMs: nowMs,
    });
  }

  stats(nowMs = Date.now()): {
    ttlSeconds: number;
    cachedBeats: string[];
    hits: number;
  } {
    const activeBeats: string[] = [];
    for (const [k, entry] of this.store.entries()) {
      if (nowMs - entry.storedAtMs >= this.ttlMs) {
        this.store.delete(k);
      } else {
        activeBeats.push(entry.beatId);
      }
    }
    return {
      ttlSeconds: Math.round(this.ttlMs / 1000),
      cachedBeats: Array.from(new Set(activeBeats)),
      hits: this.hits,
    };
  }

  clear(): void {
    this.store.clear();
    this.hits = 0;
  }
}

export function resolveDailyBudgetCapUsd(
  env: Record<string, string | undefined> = process.env
): number {
  const raw = env.CADENCE_DAILY_BUDGET_USD;
  if (!raw) return DEFAULT_DAILY_BUDGET_USD;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return DEFAULT_DAILY_BUDGET_USD;
  return Number(parsed.toFixed(4));
}

function utcDateKey(now: Date): string {
  return now.toISOString().slice(0, 10);
}

export class DailyBudgetLedger {
  private dateUtc = utcDateKey(new Date());
  private spentUsd = 0;
  private paidDispatches = 0;

  private ensureDate(now: Date): void {
    const today = utcDateKey(now);
    if (today !== this.dateUtc) {
      this.dateUtc = today;
      this.spentUsd = 0;
      this.paidDispatches = 0;
    }
  }

  status(capUsd = resolveDailyBudgetCapUsd(), now = new Date()): DailyBudgetStatus {
    this.ensureDate(now);
    const spent = Number(this.spentUsd.toFixed(5));
    const remaining = Number(Math.max(0, capUsd - spent).toFixed(5));
    return {
      dateUtc: this.dateUtc,
      spentUsd: spent,
      capUsd,
      remainingUsd: remaining,
      paidDispatches: this.paidDispatches,
      capReached: capUsd > 0 ? spent >= capUsd : true,
    };
  }

  canUseServerPaidKeys(params: {
    hasJudgeBypass: boolean;
    hasByokKeys: boolean;
    capUsd?: number;
    now?: Date;
  }): { allowed: boolean; reason?: string; status: DailyBudgetStatus } {
    const st = this.status(params.capUsd, params.now);
    if (params.hasJudgeBypass || params.hasByokKeys) {
      return { allowed: true, status: st };
    }
    if (st.capReached) {
      return {
        allowed: false,
        reason: `Daily server demo budget cap ($${st.capUsd.toFixed(2)} UTC) reached. Running keyless SN19/SN6 + Open Probe; supply BYOK keys or Judge Token for unlimited live paid execution.`,
        status: st,
      };
    }
    return { allowed: true, status: st };
  }

  recordSpend(usd: number, now = new Date()): void {
    if (!Number.isFinite(usd) || usd <= 0) return;
    this.ensureDate(now);
    this.spentUsd = Number((this.spentUsd + usd).toFixed(5));
    this.paidDispatches += 1;
  }

  reset(now = new Date()): void {
    this.dateUtc = utcDateKey(now);
    this.spentUsd = 0;
    this.paidDispatches = 0;
  }
}

export const presetDispatchCache = new PresetDispatchCache();
export const dailyBudgetLedger = new DailyBudgetLedger();
