"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  KeyRound,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import { BEAT_PRESETS } from "@/lib/beats";
import type {
  DispatchPayload,
  RuntimeKeys,
  StepStatus,
  StreamEvent,
  SubnetId,
  SubnetManifestInfo,
  SubnetTelemetry,
} from "@/lib/types";
import {
  JELLY_GENTLE,
  JELLY_SPRING,
  JELLY_TAB_SLIDE,
  jellyButtonProps,
  jellyCardHoverProps,
  jellyPillProps,
  jellyTileProps,
} from "@/lib/jelly";
import { SubnetPipelineGraph } from "./SubnetPipelineGraph";
import { QuantileFanChart } from "./QuantileFanChart";
import { AudioBroadcastPlayer } from "./AudioBroadcastPlayer";
import { ProvenanceDrawer } from "./ProvenanceDrawer";
import { KeysConfigModal } from "./KeysConfigModal";

type ActiveTab = "briefing" | "subnets" | "receipts";
type SignalSubTab = "catalysts" | "forecasters" | "compute" | "onchain";

const PIPELINE_NETUIDS: Array<{ netuid: SubnetId; label: string }> = [
  { netuid: 19, label: "SN19 RPC" },
  { netuid: 22, label: "SN22 Search" },
  { netuid: 91, label: "SN91 Forecast" },
  { netuid: 6, label: "SN6 DKG" },
  { netuid: 51, label: "SN51 Compute" },
  { netuid: 64, label: "SN64 TEE" },
  { netuid: 117, label: "SN117 Media" },
];

export function CadenceStudio() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("briefing");
  const [signalTab, setSignalTab] = useState<SignalSubTab>("catalysts");
  const [selectedBeatId, setSelectedBeatId] = useState<string>(BEAT_PRESETS[0].id);
  const [customTopic, setCustomTopic] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [stepStates, setStepStates] = useState<Record<number, StepStatus>>({});
  const [telemetryByNetuid, setTelemetryByNetuid] = useState<Record<number, SubnetTelemetry>>({});
  const [selectedNetuid, setSelectedNetuid] = useState<SubnetId | null>(19);
  const [dispatch, setDispatch] = useState<DispatchPayload | null>(null);
  const [manifests, setManifests] = useState<SubnetManifestInfo[]>([]);
  const [finneyTotal, setFinneyTotal] = useState<number>(134);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [keysOpen, setKeysOpen] = useState<boolean>(false);
  const [keys, setKeys] = useState<RuntimeKeys>({});
  const [judgeToken, setJudgeToken] = useState<string>("");
  const [visualLoadError, setVisualLoadError] = useState<boolean>(false);
  const bootedRef = useRef(false);

  const runLiveDispatch = useCallback(
    async (beatId: string, topicOverride?: string, forceRefresh = false) => {
      setIsStreaming(true);
      setErrorMsg(null);
      setVisualLoadError(false);
      setStepStates({
        19: "idle",
        22: "idle",
        91: "idle",
        6: "idle",
        51: "idle",
        64: "idle",
        117: "idle",
      });
      setTelemetryByNetuid({});

      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (judgeToken.trim()) {
          headers["x-cadence-judge-token"] = judgeToken.trim();
        }
        const res = await fetch("/api/dispatch/stream", {
          method: "POST",
          headers,
          body: JSON.stringify({
            beatId,
            customTopic: topicOverride?.trim() || undefined,
            forceRefresh,
            keys,
          }),
        });

        if (!res.ok || !res.body) {
          const errJson = await res.json().catch(() => ({}));
          throw new Error(errJson.error || `Dispatch stream HTTP ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split("\n\n");
          buffer = frames.pop() ?? "";

          for (const frame of frames) {
            const line = frame.trim();
            if (!line.startsWith("data:")) continue;
            const rawJson = line.slice(5).trim();
            if (!rawJson) continue;
            try {
              const ev = JSON.parse(rawJson) as StreamEvent;
              if (ev.type === "discovery") {
                setManifests(ev.manifests);
                setFinneyTotal(ev.finneyRegistryTotal);
              } else if (ev.type === "step_start") {
                setStepStates((prev) => ({ ...prev, [ev.netuid]: "running" }));
              } else if (ev.type === "step_complete") {
                const t = ev.telemetry;
                const mappedNode = t.netuid === 28 || t.netuid === 53 ? 64 : t.netuid;
                setStepStates((prev) => ({ ...prev, [mappedNode]: t.status }));
                setTelemetryByNetuid((prev) => ({ ...prev, [t.netuid]: t }));
              } else if (ev.type === "dispatch_ready") {
                setDispatch(ev.dispatch);
                setVisualLoadError(false);
                if (ev.dispatch.catalysts.length === 0) {
                  setSignalTab("forecasters");
                } else {
                  setSignalTab("catalysts");
                }
              } else if (ev.type === "error") {
                setErrorMsg(ev.message);
              }
            } catch {
              // skip malformed chunk
            }
          }
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Failed to run live dispatch");
      } finally {
        setIsStreaming(false);
      }
    },
    [keys, judgeToken]
  );

  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    runLiveDispatch(BEAT_PRESETS[0].id, undefined, false);
  }, [runLiveDispatch]);

  const activeKeysCount =
    Object.values(keys).filter((v) => typeof v === "string" && Boolean(v.trim())).length +
    (judgeToken.trim() ? 1 : 0);

  const fmtUsd = (val: number) =>
    val >= 1000
      ? `$${val.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
      : `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const navTabs = [
    { id: "briefing" as const, label: "Briefing", mobileLabel: "Briefing" },
    { id: "subnets" as const, label: "Subnets (7)", mobileLabel: "Subnets (7)" },
    { id: "receipts" as const, label: "Receipts & API", mobileLabel: "Receipts" },
  ];

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Ambient Sunlit Pastel Orbs behind Liquid Glass for True Refraction */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
      >
        <div
          className="orb-float-a absolute -top-28 -left-24 w-[480px] h-[480px] rounded-full blur-[95px]"
          style={{ background: "radial-gradient(circle, rgba(139,124,255,0.34), rgba(139,124,255,0) 70%)" }}
        />
        <div
          className="orb-float-b absolute top-16 -right-24 w-[460px] h-[460px] rounded-full blur-[95px]"
          style={{ background: "radial-gradient(circle, rgba(56,226,200,0.30), rgba(56,226,200,0) 70%)" }}
        />
        <div
          className="orb-float-c absolute bottom-12 left-1/3 w-[520px] h-[420px] rounded-full blur-[105px]"
          style={{ background: "radial-gradient(circle, rgba(255,164,212,0.24), rgba(108,196,255,0.16) 55%, transparent 75%)" }}
        />
      </div>

      {/* Frosted Liquid Glass Sticky Navigation Bar */}
      <header className="sticky top-0 z-30 liquid-nav">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Squishy Brand Jelly Drop + Sliding Liquid Tab Bar */}
          <div className="flex items-center gap-7">
            <motion.button
              type="button"
              onClick={() => setActiveTab("briefing")}
              {...jellyPillProps}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <span className="jelly-btn-primary w-9 h-9 rounded-full flex items-center justify-center">
                <svg viewBox="0 0 20 20" className="w-4 h-4 relative z-10" fill="none">
                  <rect x="3" y="7" width="2.4" height="6" rx="1.2" fill="currentColor" />
                  <rect x="8.8" y="3.5" width="2.4" height="13" rx="1.2" fill="currentColor" />
                  <rect x="14.6" y="6" width="2.4" height="8" rx="1.2" fill="currentColor" />
                </svg>
              </span>
              <span className="text-[18px] font-semibold tracking-[-0.03em] text-[#121521]">
                cadence
              </span>
            </motion.button>

            <nav className="hidden md:flex items-center gap-1 liquid-well p-1 rounded-full">
              {navTabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <motion.button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    whileTap={{ scaleX: 1.07, scaleY: 0.9 }}
                    transition={JELLY_SPRING}
                    className={`relative px-4 py-1.5 rounded-full text-[13px] font-medium cursor-pointer transition-colors ${
                      active ? "text-[#121521]" : "text-[#4F566B] hover:text-[#121521]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="mainNavBubble"
                        transition={JELLY_TAB_SLIDE}
                        className="liquid-tab-bubble absolute inset-0 rounded-full"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </motion.button>
                );
              })}
            </nav>
          </div>

          {/* Right: Frosted Finney Pill + Squishy Keys & New Dispatch Jelly CTAs */}
          <div className="flex items-center gap-2.5">
            <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-full jelly-btn-glass text-[12px] text-[#4F566B]">
              <span className="w-2 h-2 rounded-full bg-[#0D9488] shadow-[0_0_8px_rgba(13,148,136,0.75)]" />
              <span>Finney</span>
              <span className="font-mono-num font-semibold text-[#121521]">
                #{dispatch?.onChain.finneyBlock?.toLocaleString() ?? "syncing"}
              </span>
            </div>

            <motion.button
              type="button"
              onClick={() => setKeysOpen(true)}
              {...jellyButtonProps}
              className="jelly-btn-glass inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-full text-[13px] font-semibold text-[#121521] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#635BFF]" />
              <span>Keys</span>
              {activeKeysCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-[#635BFF] text-white text-[11px] flex items-center justify-center">
                  {activeKeysCount}
                </span>
              )}
            </motion.button>

            <motion.button
              type="button"
              onClick={() => runLiveDispatch(selectedBeatId, customTopic, true)}
              disabled={isStreaming}
              {...jellyButtonProps}
              className="jelly-btn-primary inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full disabled:opacity-65 text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 relative z-10 ${isStreaming ? "animate-spin" : ""}`} />
              {isStreaming ? (
                <span className="relative z-10">Running…</span>
              ) : (
                <>
                  <span className="sm:hidden relative z-10">New</span>
                  <span className="hidden sm:inline relative z-10">New Dispatch</span>
                </>
              )}
            </motion.button>
          </div>
        </div>

        {/* Mobile Sliding Liquid Tab Switcher */}
        <div className="md:hidden px-5 pb-3">
          <div className="liquid-well p-1 rounded-full flex items-center gap-1">
            {navTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  whileTap={{ scaleX: 1.06, scaleY: 0.9 }}
                  transition={JELLY_SPRING}
                  className={`relative flex-1 py-1.5 rounded-full text-[12.5px] font-medium cursor-pointer ${
                    active ? "text-[#121521]" : "text-[#4F566B]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobileNavBubble"
                      transition={JELLY_TAB_SLIDE}
                      className="liquid-tab-bubble absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10">{tab.mobileLabel}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Container — Calm, Centered 1200px Canvas */}
      <main className="max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-8 space-y-6 flex-1">
        {/* Squishy Beat Pills & Liquid Glass Search Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {BEAT_PRESETS.map((b) => {
              const active = selectedBeatId === b.id && !customTopic.trim();
              return (
                <motion.button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setSelectedBeatId(b.id);
                    setCustomTopic("");
                    runLiveDispatch(b.id, "");
                  }}
                  {...jellyButtonProps}
                  className={`px-4 py-2 rounded-full text-[13px] font-semibold cursor-pointer ${
                    active ? "jelly-btn-dark" : "jelly-btn-glass text-[#4F566B] hover:text-[#121521]"
                  }`}
                >
                  <span className="relative z-10 font-mono-num opacity-75 mr-1.5">
                    {b.assetSymbol}
                  </span>
                  <span className="relative z-10">
                    {b.id === "tao-dtao-pulse"
                      ? "Bittensor Pulse"
                      : b.id === "eth-base-l2"
                        ? "ETH & Base"
                        : "Bitcoin Macro"}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runLiveDispatch(selectedBeatId, customTopic);
            }}
            className="liquid-well focus-within:border-[#635BFF]/60 flex items-center rounded-full pl-4 pr-1.5 py-1.5 w-full lg:w-[390px] transition-colors"
          >
            <Search className="w-4 h-4 text-[#7C849B] shrink-0" />
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              maxLength={180}
              placeholder="Ask about any asset or macro topic…"
              className="flex-1 bg-transparent px-3 text-[13.5px] text-[#121521] placeholder:text-[#7C849B] focus:outline-none"
            />
            <motion.button
              type="submit"
              disabled={isStreaming}
              {...jellyPillProps}
              className="jelly-btn-primary px-4 py-1.5 rounded-full text-[12.5px] font-semibold cursor-pointer"
            >
              <span className="relative z-10">Ask</span>
            </motion.button>
          </form>
        </div>

        {/* Liquid Glass 7-Subnet Pulse Pill Strip */}
        <div className="liquid-glass rounded-[22px] flex flex-wrap xl:flex-nowrap items-center justify-between gap-2 px-3.5 py-2">
          <div className="relative z-10 flex flex-wrap xl:flex-nowrap items-center gap-1 min-w-0">
            <span className="text-[11px] font-semibold text-[#4F566B] mr-0.5 whitespace-nowrap shrink-0">
              Subnets:
            </span>
            {PIPELINE_NETUIDS.map((item) => {
              const t =
                telemetryByNetuid[item.netuid] ??
                (item.netuid === 64 ? telemetryByNetuid[28] ?? telemetryByNetuid[53] : undefined);
              const st = stepStates[item.netuid] ?? t?.status ?? "idle";
              const dotClass =
                st === "running"
                  ? "bg-[#635BFF] shadow-[0_0_8px_rgba(99,91,255,0.8)] animate-pulse"
                  : st === "success"
                    ? "bg-[#0D9488] shadow-[0_0_7px_rgba(13,148,136,0.75)]"
                    : st === "fallback"
                      ? "bg-[#D97706] shadow-[0_0_7px_rgba(217,119,6,0.65)]"
                      : "bg-[#B8C2D8]";

              return (
                <motion.button
                  key={item.netuid}
                  type="button"
                  onClick={() => {
                    setSelectedNetuid(item.netuid);
                    setActiveTab("subnets");
                  }}
                  {...jellyPillProps}
                  className="jelly-btn-glass inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10.5px] font-semibold text-[#2E3446] whitespace-nowrap cursor-pointer shrink-0"
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />
                  <span>
                    {item.netuid === 64 && t && t.netuid !== 64
                      ? `SN${t.netuid} ${t.name}`
                      : item.label}
                  </span>
                  {t && (
                    <span className="font-mono-num text-[9.5px] text-[#7C849B]">
                      {t.latencyMs}ms
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          <motion.button
            type="button"
            onClick={() => setActiveTab("receipts")}
            {...jellyPillProps}
            className="relative z-10 text-[11.5px] font-semibold text-[#635BFF] hover:text-[#4D44DF] whitespace-nowrap cursor-pointer shrink-0"
          >
            {dispatch
              ? `$${dispatch.economics.totalBittensorUsd.toFixed(3)} · ${dispatch.economics.savingsPct}% cheaper →`
              : `${finneyTotal} Finney subnets · +10 bonus`}
          </motion.button>
        </div>

        {errorMsg && (
          <div className="px-4 py-3 rounded-2xl bg-[#FEF2F2]/80 backdrop-blur-md border border-[#FECACA] text-[13px] text-[#B91C1C]">
            {errorMsg}
          </div>
        )}

        {/* Bouncy Liquid Glass Loading Skeleton on First Boot */}
        {!dispatch && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={JELLY_GENTLE}
            className="liquid-glass p-10 text-center space-y-3"
          >
            <div className="jelly-badge-indigo w-12 h-12 rounded-full mx-auto flex items-center justify-center">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <h2 className="text-[18px] font-semibold text-[#121521]">
              Synthesizing Live 7-Subnet Dispatch…
            </h2>
            <p className="text-[13.5px] text-[#4F566B] max-w-md mx-auto">
              Querying Finney RPC (SN19), web catalysts (SN22), quantile models (SN91), Numinous DKG (SN6), and Lium GPU compute (SN51) in parallel.
            </p>
          </motion.div>
        )}

        {/* TAB 1: BRIEFING (Calm, Translucent, Squishy!) */}
        {dispatch && activeTab === "briefing" && (
          <motion.div
            key={`brief-${dispatch.id}`}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={JELLY_GENTLE}
            className="space-y-6"
          >
            {/* Primary Liquid Glass Hero Dispatch Card */}
            <section className="liquid-glass p-6 sm:p-7 space-y-6">
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="jelly-badge-indigo text-[12px] font-semibold px-3 py-1 rounded-full">
                    {dispatch.editorial.convictionLabel}
                  </span>
                  <span
                    className={`text-[11.5px] font-semibold px-2.5 py-1 rounded-full ${
                      dispatch.economics.liveVerifiedCount >= 5
                        ? "jelly-badge-mint"
                        : "jelly-btn-glass text-[#4F566B]"
                    }`}
                  >
                    {dispatch.economics.liveVerifiedCount}/{dispatch.economics.distinctSubnetsCount} Live Mainnet
                  </span>
                  <span className="text-[12px] text-[#7C849B]">
                    Updated {new Date(dispatch.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ·{" "}
                    {(dispatch.totalLatencyMs / 1000).toFixed(1)}s across {dispatch.economics.distinctSubnetsCount} subnets
                  </span>
                  {dispatch.cache?.hit && (
                    <button
                      type="button"
                      onClick={() => runLiveDispatch(selectedBeatId, customTopic, true)}
                      disabled={isStreaming}
                      className="jelly-btn-glass text-[11px] font-semibold text-[#4F566B] hover:text-[#635BFF] px-2.5 py-0.5 rounded-full cursor-pointer transition-colors"
                      title="Served from 5-minute preset cache to protect API credits. Click to run fresh."
                    >
                      Cached ({dispatch.cache.ageSeconds}s) · Refresh
                    </button>
                  )}
                </div>
                <span className="jelly-badge-mint text-[12px] font-semibold px-3 py-1 rounded-full">
                  ${dispatch.economics.totalBittensorUsd.toFixed(3)} / dispatch ({dispatch.economics.savingsPct}% saved)
                </span>
              </div>

              {dispatch.budgetNotice && (
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#FEF3C7]/75 border border-[#FCD34D]/60 text-[12.5px] text-[#92400E]">
                  <span>{dispatch.budgetNotice}</span>
                  <button
                    type="button"
                    onClick={() => setKeysOpen(true)}
                    className="font-semibold underline underline-offset-2 cursor-pointer shrink-0"
                  >
                    Add Keys / Judge Token
                  </button>
                </div>
              )}

              {(() => {
                const safeVisualUrl =
                  dispatch.media.visualUrl && /^https?:\/\//i.test(dispatch.media.visualUrl) && !visualLoadError
                    ? dispatch.media.visualUrl
                    : null;

                if (safeVisualUrl) {
                  return (
                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                      <div className="lg:col-span-7">
                        <h1 className="text-[26px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-[1.18] text-[#121521]">
                          {dispatch.editorial.headline}
                        </h1>
                        <p className="text-[15px] text-[#4F566B] mt-2.5 leading-relaxed">
                          {dispatch.editorial.deck}
                        </p>
                      </div>
                      <figure className="lg:col-span-5 relative overflow-hidden rounded-[22px] border border-white/85 shadow-[0_18px_40px_-16px_rgba(32,42,88,0.22)] bg-white/50 aspect-[16/9]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={safeVisualUrl}
                          alt={`Editorial visual generated by SN117 EveryFrame for ${dispatch.topic}`}
                          onError={() => setVisualLoadError(true)}
                          className="w-full h-full object-cover"
                        />
                        <figcaption className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-[#121521]/72 backdrop-blur-md text-[10.5px] font-semibold text-white tracking-wide">
                          SN117 · flux-3-max
                        </figcaption>
                      </figure>
                    </div>
                  );
                }

                return (
                  <div className="relative z-10">
                    <h1 className="text-[26px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-[1.18] text-[#121521]">
                      {dispatch.editorial.headline}
                    </h1>
                    <p className="text-[15px] text-[#4F566B] mt-2.5 max-w-3xl leading-relaxed">
                      {dispatch.editorial.deck}
                    </p>
                  </div>
                );
              })()}

              {/* 3 Squishy Liquid Jelly Stat Cushions */}
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <motion.div {...jellyTileProps} className="liquid-subcard p-4 cursor-default">
                  <div className="text-[12px] text-[#4F566B]">{dispatch.forecast.assetSymbol} Spot Price</div>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-mono-num text-[22px] font-semibold text-[#121521]">
                      {fmtUsd(dispatch.forecast.spotPriceUsd)}
                    </span>
                    <span
                      className={`font-mono-num text-[12.5px] font-semibold ${
                        dispatch.forecast.change24hPct >= 0 ? "text-[#0D9488]" : "text-[#DC2626]"
                      }`}
                    >
                      {dispatch.forecast.change24hPct >= 0 ? "+" : ""}
                      {dispatch.forecast.change24hPct}%
                    </span>
                  </div>
                </motion.div>

                <motion.div {...jellyTileProps} className="liquid-subcard p-4 cursor-default">
                  <div className="text-[12px] text-[#4F566B]">12H Median Target (P50)</div>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-mono-num text-[22px] font-semibold text-[#635BFF]">
                      {fmtUsd(dispatch.forecast.medianTargetUsd)}
                    </span>
                    <span className="font-mono-num text-[12px] text-[#7C849B]">
                      {fmtUsd(dispatch.forecast.p10FloorUsd)}–{fmtUsd(dispatch.forecast.p90CeilingUsd)}
                    </span>
                  </div>
                </motion.div>

                <motion.div {...jellyTileProps} className="liquid-subcard p-4 cursor-default">
                  <div className="text-[12px] text-[#4F566B]">12H Upside Probability</div>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-mono-num text-[22px] font-semibold text-[#0D9488]">
                      {dispatch.forecast.upsideProbabilityPct}%
                    </span>
                    <span className="text-[12px] text-[#7C849B]">
                      SN91 quantile model
                    </span>
                  </div>
                </motion.div>
              </div>

              {/* Integrated Liquid Glass Audio Player */}
              <div className="relative z-10">
                <AudioBroadcastPlayer editorial={dispatch.editorial} media={dispatch.media} />
              </div>
            </section>

            {/* Clean 2-Column Analytical Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Forecast Fan Chart */}
              <div className="lg:col-span-7">
                <QuantileFanChart forecast={dispatch.forecast} />
              </div>

              {/* Right: Tabbed Liquid Glass Live Signals Card */}
              <motion.div {...jellyCardHoverProps} className="lg:col-span-5 liquid-glass p-6">
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-5">
                  <h3 className="text-[16px] font-semibold text-[#121521]">Live Signals</h3>
                  <div className="liquid-well flex items-center gap-0.5 p-1 rounded-full">
                    {(
                      [
                        { id: "catalysts", label: "Catalysts" },
                        { id: "forecasters", label: "SN6" },
                        { id: "compute", label: "SN51 GPU" },
                        { id: "onchain", label: "RPC" },
                      ] as const
                    ).map((t) => {
                      const active = signalTab === t.id;
                      return (
                        <motion.button
                          key={t.id}
                          type="button"
                          onClick={() => setSignalTab(t.id)}
                          whileTap={{ scaleX: 1.08, scaleY: 0.88 }}
                          transition={JELLY_SPRING}
                          className={`relative px-2.5 py-1 rounded-full text-[11.5px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                            active ? "text-[#121521]" : "text-[#4F566B] hover:text-[#121521]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="signalSubBubble"
                              transition={JELLY_TAB_SLIDE}
                              className="liquid-tab-bubble absolute inset-0 rounded-full"
                            />
                          )}
                          <span className="relative z-10">{t.label}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Sub-tab 1: SN22 Desearch Catalysts */}
                {signalTab === "catalysts" && (
                  <motion.div
                    key="sub-catalysts"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={JELLY_GENTLE}
                    className="relative z-10 space-y-3"
                  >
                    {dispatch.catalysts.length === 0 ? (
                      <p className="text-[13px] text-[#4F566B]">No catalyst items found for this query.</p>
                    ) : (
                      dispatch.catalysts.slice(0, 4).map((cat, idx) => (
                        <motion.a
                          key={idx}
                          href={/^https?:\/\//i.test(cat.url) ? cat.url : "https://desearch.ai"}
                          target="_blank"
                          rel="noopener noreferrer"
                          {...jellyTileProps}
                          className="liquid-subcard block p-3.5 group"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#7C849B]">
                            <span>{cat.source}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 group-hover:text-[#635BFF] transition-colors" />
                          </div>
                          <div className="text-[13.5px] font-semibold text-[#121521] group-hover:text-[#635BFF] mt-1 leading-snug transition-colors">
                            {cat.title}
                          </div>
                          <p className="text-[12px] text-[#4F566B] mt-1 line-clamp-2 leading-relaxed">
                            {cat.snippet}
                          </p>
                        </motion.a>
                      ))
                    )}
                  </motion.div>
                )}

                {/* Sub-tab 2: SN6 Numinous Forecasters */}
                {signalTab === "forecasters" && (
                  <motion.div
                    key="sub-forecasters"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={JELLY_GENTLE}
                    className="relative z-10 space-y-4"
                  >
                    <div className="grid grid-cols-3 gap-2.5">
                      {dispatch.forecasterConsensus.topMiners.slice(0, 3).map((m) => (
                        <motion.div key={m.uid} {...jellyTileProps} className="liquid-subcard p-3">
                          <div className="text-[11px] text-[#7C849B]">#{m.rank} · UID {m.uid}</div>
                          <div className="font-mono-num text-[17px] font-semibold text-[#121521] mt-0.5">
                            {m.score.toFixed(1)}
                          </div>
                          <div className="text-[11px] text-[#4F566B]">{m.forecasts} calls</div>
                        </motion.div>
                      ))}
                    </div>

                    <div className="space-y-2.5">
                      {dispatch.forecasterConsensus.recentCalls.slice(0, 3).map((c, idx) => (
                        <motion.div key={idx} {...jellyTileProps} className="liquid-subcard p-3.5">
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="font-semibold text-[#121521]">
                              {c.entity}{" "}
                              <span className="text-[#635BFF] font-semibold">{c.relation.toLowerCase()}</span>{" "}
                              {c.tail}
                            </span>
                            <span className="font-mono-num text-[11px] text-[#7C849B]">UID {c.minerUid}</span>
                          </div>
                          <p className="text-[12px] text-[#4F566B] mt-1 line-clamp-2 leading-relaxed">
                            {c.eventDescription}
                          </p>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Sub-tab 3: SN51 Lium Decentralized GPU Compute Index (Keyless Live!) */}
                {signalTab === "compute" && (
                  <motion.div
                    key="sub-compute"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={JELLY_GENTLE}
                    className="relative z-10 space-y-3.5"
                  >
                    {dispatch.computeMarket?.live ? (
                      <>
                        <div className="grid grid-cols-3 gap-2.5">
                          <motion.div {...jellyTileProps} className="liquid-subcard p-3">
                            <div className="text-[11px] text-[#7C849B]">Listed GPUs</div>
                            <div className="font-mono-num text-[17px] font-semibold text-[#121521] mt-0.5">
                              {dispatch.computeMarket.listedGpus.toLocaleString()}
                            </div>
                            <div className="text-[11px] text-[#4F566B]">SN51 Lium</div>
                          </motion.div>
                          <motion.div {...jellyTileProps} className="liquid-subcard p-3">
                            <div className="text-[11px] text-[#7C849B]">Utilization</div>
                            <div className="font-mono-num text-[17px] font-semibold text-[#0D9488] mt-0.5">
                              {dispatch.computeMarket.utilizationPct}%
                            </div>
                            <div className="text-[11px] text-[#4F566B]">
                              {dispatch.computeMarket.rentedGpus.toLocaleString()} rented
                            </div>
                          </motion.div>
                          <motion.div {...jellyTileProps} className="liquid-subcard p-3">
                            <div className="text-[11px] text-[#7C849B]">Live Nodes</div>
                            <div className="font-mono-num text-[17px] font-semibold text-[#635BFF] mt-0.5">
                              {dispatch.computeMarket.availableNodes}
                            </div>
                            <div className="text-[11px] text-[#4F566B]">Keyless live</div>
                          </motion.div>
                        </div>

                        <div className="space-y-2">
                          {dispatch.computeMarket.topGpus.slice(0, 4).map((gpu) => (
                            <motion.a
                              key={gpu.model}
                              href={gpu.browseUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              {...jellyTileProps}
                              className="liquid-subcard p-3.5 flex items-center justify-between gap-3 group"
                            >
                              <div className="min-w-0">
                                <div className="text-[13px] font-semibold text-[#121521] group-hover:text-[#635BFF] truncate transition-colors">
                                  {gpu.model}
                                </div>
                                <div className="text-[11.5px] text-[#4F566B] mt-0.5">
                                  {gpu.vramGb}GB VRAM · {gpu.availableGpus} avail ({gpu.availableNodes} nodes)
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="font-mono-num text-[14px] font-semibold text-[#0D9488]">
                                  ${gpu.minPriceHr.toFixed(2)}/hr
                                </div>
                                <div className="font-mono-num text-[11px] text-[#7C849B]">
                                  ref ${gpu.referencePriceHr.toFixed(2)}
                                </div>
                              </div>
                            </motion.a>
                          ))}
                        </div>
                      </>
                    ) : (
                      <p className="text-[13px] text-[#4F566B]">
                        SN51 Lium GPU fleet telemetry temporarily unavailable.
                      </p>
                    )}
                  </motion.div>
                )}

                {/* Sub-tab 4: SN19 blockmachine Multi-Chain RPC */}
                {signalTab === "onchain" && (
                  <motion.div
                    key="sub-onchain"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={JELLY_GENTLE}
                    className="relative z-10 space-y-3"
                  >
                    {dispatch.onChain.chains.map((c) => (
                      <motion.div
                        key={c.chain}
                        {...jellyTileProps}
                        className="liquid-subcard p-4 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-[13.5px] font-semibold text-[#121521]">{c.chain}</div>
                          <div className="text-[12px] text-[#4F566B] mt-0.5">
                            {c.gasGwei !== null && c.gasGwei !== undefined
                              ? `Base fee ${c.gasGwei} gwei`
                              : "Subtensor live header"}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono-num text-[15px] font-semibold text-[#121521]">
                            #{c.blockNumber?.toLocaleString() ?? "—"}
                          </div>
                          <div className="font-mono-num text-[11.5px] font-semibold text-[#0D9488]">
                            {c.live ? `${c.latencyMs}ms · SN19` : "Offline"}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: SUBNETS (7) */}
        {activeTab === "subnets" && (
          <motion.div
            key="tab-subnets"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={JELLY_GENTLE}
          >
            <SubnetPipelineGraph
              stepStates={stepStates}
              telemetryByNetuid={telemetryByNetuid}
              selectedNetuid={selectedNetuid}
              onSelectNetuid={setSelectedNetuid}
              isStreaming={isStreaming}
              totalLatencyMs={dispatch?.totalLatencyMs}
            />
          </motion.div>
        )}

        {/* TAB 3: RECEIPTS & API */}
        {dispatch && activeTab === "receipts" && (
          <motion.div
            key="tab-receipts"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={JELLY_GENTLE}
          >
            <ProvenanceDrawer dispatch={dispatch} />
          </motion.div>
        )}
      </main>

      {/* Translucent Frosted Footer */}
      <footer className="border-t border-white/75 bg-white/45 backdrop-blur-xl mt-10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-[12.5px] text-[#7C849B]">
          <span>cadence · 2026 Bittensor Global Hackathon (Track 3)</span>
          <span>Powered by SN19 · SN22 · SN91 · SN6 · SN51 · SN64 · SN117</span>
        </div>
      </footer>

      <KeysConfigModal
        open={keysOpen}
        onClose={() => setKeysOpen(false)}
        keys={keys}
        onChangeKeys={setKeys}
        judgeToken={judgeToken}
        onChangeJudgeToken={setJudgeToken}
        manifests={manifests}
      />
    </div>
  );
}
