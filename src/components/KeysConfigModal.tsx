"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { KeyRound, Shield, X } from "lucide-react";
import type { RuntimeKeys, SubnetManifestInfo } from "@/lib/types";
import { JELLY_POP, jellyButtonProps, jellyPillProps } from "@/lib/jelly";

interface Props {
  open: boolean;
  onClose: () => void;
  keys: RuntimeKeys;
  onChangeKeys: (next: RuntimeKeys) => void;
  judgeToken: string;
  onChangeJudgeToken: (next: string) => void;
  manifests: SubnetManifestInfo[];
}

export function KeysConfigModal({
  open,
  onClose,
  keys,
  onChangeKeys,
  judgeToken,
  onChangeJudgeToken,
  manifests,
}: Props) {
  const update = (k: keyof RuntimeKeys, v: string) => {
    onChangeKeys({ ...keys, [k]: v });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#121521]/28 backdrop-blur-[10px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Configure Subnet Keys or Gamma Hotkey"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={JELLY_POP}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass text-[#121521] w-full max-w-2xl max-h-[88vh] overflow-y-auto shadow-[0_28px_70px_-18px_rgba(45,52,110,0.34)]"
            style={{
              background:
                "linear-gradient(155deg, rgba(255,255,255,0.88) 0%, rgba(248,250,255,0.78) 55%, rgba(242,246,255,0.86) 100%)",
            }}
          >
            <div className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-white/80">
              <div className="flex items-center gap-2.5">
                <span className="jelly-badge-indigo w-9 h-9 rounded-full flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-[16px] font-semibold text-[#121521]">
                    Subnet Keys & Gamma Auth
                  </h2>
                  <p className="text-[12px] text-[#4F566B]">
                    Stored in browser memory only · Never saved on disk
                  </p>
                </div>
              </div>
              <motion.button
                type="button"
                onClick={onClose}
                {...jellyPillProps}
                className="jelly-btn-glass w-8 h-8 rounded-full flex items-center justify-center text-[#4F566B] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            <div className="relative z-10 p-6 space-y-6">
              <p className="text-[13px] text-[#4F566B] leading-relaxed">
                <strong className="text-[#121521]">SN19 blockmachine</strong>,{" "}
                <strong className="text-[#121521]">SN6 Numinous</strong>, and{" "}
                <strong className="text-[#121521]">SN51 Lium</strong> run 100% live with zero keys.
                Add a Bittensor v11 Gamma Ed25519 hotkey (one key signs across all Gamma subnets) or paste
                individual pay-as-you-go subnet keys below.
              </p>

              {/* Option A: Gamma */}
              <div className="liquid-subcard p-4 space-y-3">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[#121521]">
                  <Shield className="w-4 h-4 text-[#0D9488]" />
                  Option A · Bittensor v11 Gamma (btauth/1 Ed25519)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-[11.5px] font-medium text-[#4F566B]">Hotkey SS58 Address</span>
                    <input
                      type="text"
                      value={keys.hotkeySs58 ?? ""}
                      onChange={(e) => update("hotkeySs58", e.target.value)}
                      placeholder="5F..."
                      className="mt-1 w-full px-3.5 py-2.5 rounded-2xl bg-white/80 border border-white/90 font-mono-num text-[12px] focus:outline-none focus:border-[#635BFF] shadow-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11.5px] font-medium text-[#4F566B]">Ed25519 Seed (64 hex chars)</span>
                    <input
                      type="password"
                      value={keys.ed25519SeedHex ?? ""}
                      onChange={(e) => update("ed25519SeedHex", e.target.value)}
                      placeholder="Optional hex seed..."
                      className="mt-1 w-full px-3.5 py-2.5 rounded-2xl bg-white/80 border border-white/90 font-mono-num text-[12px] focus:outline-none focus:border-[#635BFF] shadow-xs"
                    />
                  </label>
                </div>
              </div>

              {/* Option B: API Keys */}
              <div className="space-y-3">
                <div className="text-[13px] font-semibold text-[#121521]">
                  Option B · Direct Subnet API Keys
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { key: "desearchApiKey" as const, label: "SN22 Desearch ($5 free credits)", ph: "dt_..." },
                    { key: "ephemerisApiKey" as const, label: "SN91 Ephemeris ($0.005/call)", ph: "eph_..." },
                    { key: "chutesApiKey" as const, label: "SN64 Chutes TEE ($0.04/M in)", ph: "cpk_..." },
                    { key: "saygmApiKey" as const, label: "SN28 SayGM Failover ($0.01 min)", ph: "sgm_..." },
                    { key: "everyframeApiKey" as const, label: "SN117 EveryFrame (Voice + Visual)", ph: "ef_..." },
                    { key: "engyApiKey" as const, label: "SN53 engy Failover", ph: "engy_..." },
                  ].map((field) => (
                    <label key={field.key} className="block">
                      <span className="text-[11.5px] font-medium text-[#4F566B]">{field.label}</span>
                      <input
                        type="password"
                        value={keys[field.key] ?? ""}
                        onChange={(e) => update(field.key, e.target.value)}
                        placeholder={field.ph}
                        className="mt-1 w-full px-3.5 py-2.5 rounded-2xl bg-white/75 border border-white/90 font-mono-num text-[12px] focus:bg-white focus:outline-none focus:border-[#635BFF] shadow-xs"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Option C: Judge Bypass Token */}
              <div className="liquid-subcard p-4 space-y-2">
                <div className="text-[13px] font-semibold text-[#121521]">
                  Option C · Hackathon Judge Bypass Token (Optional)
                </div>
                <p className="text-[12px] text-[#4F566B]">
                  Sent only in the <code className="font-mono-num text-[#121521]">x-cadence-judge-token</code> header to bypass IP rate limits and daily demo spend caps during evaluation.
                </p>
                <input
                  type="password"
                  value={judgeToken}
                  onChange={(e) => onChangeJudgeToken(e.target.value)}
                  placeholder="Optional judge access token..."
                  className="mt-1 w-full px-3.5 py-2.5 rounded-2xl bg-white/80 border border-white/90 font-mono-num text-[12px] focus:outline-none focus:border-[#635BFF] shadow-xs"
                />
              </div>

              {/* Live Discovery Mini Badges */}
              {manifests.length > 0 && (
                <div>
                  <div className="text-[12px] font-medium text-[#7C849B] mb-2">
                    Live Finney Service Discovery
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {manifests.map((m) => (
                      <div
                        key={m.netuid}
                        className="liquid-subcard px-3 py-2 text-[12px] flex items-center justify-between"
                      >
                        <span className="font-medium text-[#121521]">
                          SN{m.netuid} {m.name}
                        </span>
                        <span className={`font-mono-num text-[11px] font-semibold ${m.liveReachable ? "text-[#0D9488]" : "text-[#DC2626]"}`}>
                          {m.liveReachable ? `${m.probeLatencyMs}ms` : "Down"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative z-10 flex items-center justify-end gap-2 px-6 py-4 border-t border-white/80">
              <motion.button
                type="button"
                onClick={onClose}
                {...jellyButtonProps}
                className="jelly-btn-primary px-6 py-2.5 rounded-full text-[13px] font-semibold cursor-pointer"
              >
                <span className="relative z-10">Done</span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
