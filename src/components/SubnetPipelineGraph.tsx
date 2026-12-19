"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Activity,
  CheckCircle2,
  Cpu,
  Database,
  ExternalLink,
  Globe,
  Radio,
  Server,
  TrendingUp,
} from "lucide-react";
import type { StepStatus, SubnetId, SubnetTelemetry } from "@/lib/types";
import { JELLY_GENTLE, jellyPillProps, jellyTileProps } from "@/lib/jelly";

interface Props {
  stepStates: Record<number, StepStatus>;
  telemetryByNetuid: Record<number, SubnetTelemetry>;
  selectedNetuid: SubnetId | null;
  onSelectNetuid: (netuid: SubnetId) => void;
  isStreaming: boolean;
  totalLatencyMs?: number;
}

interface NodeDef {
  netuid: SubnetId;
  name: string;
  role: string;
  stage: 1 | 2 | 3;
  x: number;
  y: number;
}

const NODES: NodeDef[] = [
  { netuid: 19, name: "blockmachine", role: "Multi-Chain RPC", stage: 1, x: 16, y: 16 },
  { netuid: 22, name: "Desearch", role: "Web & X Search", stage: 1, x: 16, y: 94 },
  { netuid: 91, name: "Ephemeris", role: "Price Forecast", stage: 1, x: 16, y: 172 },
  { netuid: 6, name: "Numinous", role: "DKG Forecast", stage: 1, x: 16, y: 250 },
  { netuid: 51, name: "Lium", role: "GPU Compute", stage: 1, x: 16, y: 328 },
  { netuid: 64, name: "Chutes TEE", role: "TEE Synthesis", stage: 2, x: 344, y: 172 },
  { netuid: 117, name: "EveryFrame", role: "Voice & Visuals", stage: 3, x: 672, y: 172 },
];

const NODE_W = 268;
const NODE_H = 64;

function statusPill(t?: SubnetTelemetry): { label: string; cls: string } {
  if (!t) return { label: "Standby", cls: "jelly-btn-glass text-[#4F566B]" };
  if (t.mode === "LIVE_KEYLESS")
    return { label: "Live Keyless", cls: "jelly-badge-mint" };
  if (t.mode === "LIVE_GAMMA_BTAUTH")
    return { label: "Gamma Live", cls: "jelly-badge-mint" };
  if (t.mode === "LIVE_API_KEY")
    return { label: "Live Mainnet", cls: "jelly-badge-mint" };
  if (t.mode === "OPEN_PROBE_FALLBACK")
    return { label: "Open Probe", cls: "jelly-badge-amber" };
  return { label: "Degraded", cls: "bg-[#FEF2F2]/80 border border-[#FECACA] text-[#DC2626]" };
}

function edgeColor(status: StepStatus): string {
  if (status === "running") return "#635BFF";
  if (status === "success") return "#0D9488";
  if (status === "fallback") return "#D97706";
  if (status === "error") return "#DC2626";
  return "#BCC6DE";
}

function NodeIcon({ netuid }: { netuid: SubnetId }) {
  const cls = "w-4 h-4 shrink-0";
  if (netuid === 19) return <Database className={cls} strokeWidth={1.8} />;
  if (netuid === 22) return <Globe className={cls} strokeWidth={1.8} />;
  if (netuid === 91) return <TrendingUp className={cls} strokeWidth={1.8} />;
  if (netuid === 6) return <Activity className={cls} strokeWidth={1.8} />;
  if (netuid === 51) return <Server className={cls} strokeWidth={1.8} />;
  if (netuid === 64) return <Cpu className={cls} strokeWidth={1.8} />;
  return <Radio className={cls} strokeWidth={1.8} />;
}

export function SubnetPipelineGraph({
  stepStates,
  telemetryByNetuid,
  selectedNetuid,
  onSelectNetuid,
  isStreaming,
  totalLatencyMs,
}: Props) {
  const s2Status = stepStates[64] ?? "idle";
  const s3Status = stepStates[117] ?? "idle";
  const list = Object.values(telemetryByNetuid);

  return (
    <div className="space-y-6">
      {/* Liquid Glass Architecture Flow Card */}
      <div className="liquid-glass p-6">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/75">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-[18px] font-semibold tracking-tight text-[#121521]">
                Multi-Subnet Orchestration Flow
              </h2>
              <span className="jelly-badge-mint text-[11.5px] font-semibold px-3 py-0.5 rounded-full">
                7 Distinct Subnets · +10 Bonus
              </span>
            </div>
            <p className="text-[13.5px] text-[#4F566B] mt-1">
              Five parallel intelligence streams (incl. keyless SN19, SN6 & SN51) feed hardware-TEE synthesis and studio media generation.
            </p>
          </div>
          <div className="liquid-subcard flex items-center gap-4 text-[13px] text-[#4F566B] px-4 py-2 rounded-full">
            <span>
              Runtime{" "}
              <strong className="font-mono-num text-[#121521]">
                {totalLatencyMs ? `${(totalLatencyMs / 1000).toFixed(2)}s` : isStreaming ? "Running…" : "Ready"}
              </strong>
            </span>
            <span className="text-[#BCC6DE]">·</span>
            <span>
              Hops{" "}
              <strong className="font-mono-num text-[#121521]">{list.length}/7</strong>
            </span>
          </div>
        </div>

        {/* Stage Columns Header */}
        <div className="relative z-10 grid grid-cols-3 gap-4 pt-5 pb-2 text-[11.5px] font-medium text-[#7C849B]">
          <div>Stage 1 · Parallel Intelligence (5 Subnets)</div>
          <div>Stage 2 · TEE Synthesis & Failover</div>
          <div>Stage 3 · Studio Media</div>
        </div>

        {/* Clean Liquid Glass SVG Flow */}
        <div className="relative z-10 w-full overflow-x-auto">
          <svg
            viewBox="0 0 956 410"
            className="w-full min-w-[760px] h-auto block select-none overflow-visible"
            role="img"
            aria-label="Seven Bittensor mainnet subnets pipeline flow"
          >
            {/* Stage 1 -> Stage 2 smooth curves */}
            {NODES.filter((n) => n.stage === 1).map((n) => {
              const st = stepStates[n.netuid] ?? "idle";
              const sx = n.x + NODE_W;
              const sy = n.y + NODE_H / 2;
              const tx = 344;
              const ty = 172 + NODE_H / 2;
              const midX = (sx + tx) / 2;
              const d = `M ${sx} ${sy} C ${midX} ${sy}, ${midX} ${ty}, ${tx} ${ty}`;
              const active = st === "running" || s2Status === "running";
              return (
                <path
                  key={`edge-${n.netuid}`}
                  d={d}
                  fill="none"
                  stroke={edgeColor(st)}
                  strokeOpacity={st === "idle" ? 0.55 : 0.85}
                  strokeWidth={active ? 2.4 : 1.75}
                  strokeLinecap="round"
                  className={active ? "animate-flow" : ""}
                />
              );
            })}

            {/* Stage 2 -> Stage 3 smooth connector */}
            <line
              x1={344 + NODE_W}
              y1={172 + NODE_H / 2}
              x2={672}
              y2={172 + NODE_H / 2}
              stroke={edgeColor(s3Status !== "idle" ? s3Status : s2Status)}
              strokeWidth={s2Status === "running" || s3Status === "running" ? 2.4 : 1.75}
              strokeLinecap="round"
              className={s2Status === "running" || s3Status === "running" ? "animate-flow" : ""}
            />

            {/* Soft Frosted Failover Cushion below Stage 2 */}
            <g transform="translate(344, 260)">
              <rect
                width={NODE_W}
                height="48"
                rx="18"
                fill="rgba(255, 255, 255, 0.58)"
                stroke="rgba(162, 174, 212, 0.55)"
                strokeDasharray="4 3"
              />
              <text
                x="16"
                y="20"
                fill="#7C849B"
                fontSize="10"
                fontWeight="600"
                fontFamily="var(--font-sans)"
              >
                Automatic Failover
              </text>
              <text
                x="16"
                y="36"
                fill="#353A4A"
                fontSize="11.5"
                fontWeight="600"
                fontFamily="var(--font-sans)"
              >
                SN28 SayGM · SN53 engy
              </text>
              <line
                x1={NODE_W / 2}
                y1="0"
                x2={NODE_W / 2}
                y2="-24"
                stroke="#B5C0DA"
                strokeDasharray="3 3"
              />
            </g>

            {/* Squishy Liquid Glass Node Cards */}
            {NODES.map((node) => {
              const actual =
                telemetryByNetuid[node.netuid] ??
                (node.netuid === 64 ? telemetryByNetuid[28] ?? telemetryByNetuid[53] : undefined);
              const isSelected = selectedNetuid === node.netuid;
              const pill = statusPill(actual);

              return (
                <foreignObject
                  key={node.netuid}
                  x={node.x}
                  y={node.y}
                  width={NODE_W}
                  height={NODE_H}
                  style={{ overflow: "visible" }}
                >
                  <motion.button
                    type="button"
                    onClick={() => onSelectNetuid(node.netuid)}
                    {...jellyTileProps}
                    className={`w-full h-full px-3.5 py-2.5 rounded-[20px] text-left flex flex-col justify-between cursor-pointer transition-shadow ${
                      isSelected
                        ? "bg-gradient-to-br from-white/95 via-[#F4F3FF]/90 to-[#EAE8FF]/85 border-2 border-[#635BFF] shadow-[0_10px_26px_-8px_rgba(99,91,255,0.42),inset_0_1.5px_0_rgba(255,255,255,1)]"
                        : "jelly-btn-glass"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[#635BFF]">
                          <NodeIcon netuid={node.netuid} />
                        </span>
                        <span className="text-[13px] font-semibold text-[#121521] truncate">
                          {actual?.name ?? node.name}
                        </span>
                      </div>
                      <span className="font-mono-num text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/80 border border-white text-[#4F566B]">
                        SN{actual?.netuid ?? node.netuid}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11.5px] text-[#4F566B] truncate">
                        {node.role}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        {actual && (
                          <span className="font-mono-num text-[11px] text-[#7C849B]">
                            {actual.latencyMs}ms
                          </span>
                        )}
                        <span className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full ${pill.cls}`}>
                          {pill.label}
                        </span>
                      </div>
                    </div>
                  </motion.button>
                </foreignObject>
              );
            })}
          </svg>
        </div>

        {/* Bouncy Selected Subnet Detail Callout */}
        {(() => {
          const activeId = selectedNetuid ?? 19;
          const t =
            telemetryByNetuid[activeId] ??
            (activeId === 64 ? telemetryByNetuid[28] ?? telemetryByNetuid[53] : undefined);
          if (!t) return null;
          return (
            <motion.div
              key={`detail-${t.netuid}`}
              initial={{ opacity: 0, scale: 0.97, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={JELLY_GENTLE}
              className="relative z-10 mt-4 p-4 liquid-subcard flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <CheckCircle2 className="w-4 h-4 text-[#0D9488] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#121521]">
                    SN{t.netuid} {t.name}{" "}
                    <span className="font-normal text-[#4F566B]">· {t.modality}</span>
                  </div>
                  <p className="text-[12.5px] text-[#4F566B] mt-0.5 leading-relaxed">
                    {t.summary}
                  </p>
                </div>
              </div>
              <motion.a
                href={t.serviceDocUrl}
                target="_blank"
                rel="noreferrer"
                {...jellyPillProps}
                className="jelly-btn-glass inline-flex items-center gap-1.5 text-[12px] font-semibold px-4 py-2 rounded-full text-[#121521] shrink-0"
              >
                Inspect manifest <ExternalLink className="w-3.5 h-3.5 text-[#635BFF]" />
              </motion.a>
            </motion.div>
          );
        })()}
      </div>

      {/* Liquid Glass Subnet Status Table */}
      <div className="liquid-glass overflow-hidden">
        <div className="relative z-10 px-6 py-4 border-b border-white/75">
          <h3 className="text-[15px] font-semibold text-[#121521]">
            Active Bittensor Mainnet Subnets
          </h3>
        </div>
        <div className="relative z-10 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/75 text-[12px] font-medium text-[#7C849B]">
                <th className="py-3.5 px-6">Subnet</th>
                <th className="py-3.5 px-4">Modality</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Publisher Hotkey</th>
                <th className="py-3.5 px-4 text-right">Latency</th>
                <th className="py-3.5 px-6 text-right">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/60 text-[13.5px]">
              {list.map((s) => {
                const pill = statusPill(s);
                return (
                  <tr
                    key={s.netuid}
                    onClick={() => onSelectNetuid(s.netuid)}
                    className="hover:bg-white/55 transition-colors cursor-pointer"
                  >
                    <td className="py-4 px-6 font-semibold text-[#121521] whitespace-nowrap">
                      <span className="inline-flex items-center gap-2.5">
                        <span className="jelly-badge-indigo w-8 h-8 rounded-full font-mono-num text-[11px] font-semibold flex items-center justify-center">
                          {s.netuid}
                        </span>
                        {s.name}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-[#4F566B]">{s.modality}</td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className={`text-[12px] font-semibold px-2.5 py-1 rounded-full ${pill.cls}`}>
                        {pill.label}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-mono-num text-[12px] text-[#4F566B]">
                      {s.publisherHotkey.slice(0, 7)}…{s.publisherHotkey.slice(-5)}
                    </td>
                    <td className="py-4 px-4 font-mono-num text-right text-[#121521]">
                      {s.latencyMs}ms
                    </td>
                    <td className="py-4 px-6 font-mono-num text-right font-semibold text-[#0D9488]">
                      ${s.costUsd.toFixed(4)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
