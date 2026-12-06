"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { QuantileForecast } from "@/lib/types";
import { jellyCardHoverProps } from "@/lib/jelly";

interface Props {
  forecast: QuantileForecast;
}

export function QuantileFanChart({ forecast }: Props) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const W = 720;
  const H = 268;
  const PAD_L = 54;
  const PAD_R = 20;
  const PAD_T = 24;
  const PAD_B = 34;

  const {
    minY,
    maxY,
    xAt,
    yAt,
    actualPath,
    p50Path,
    outerConePath,
    innerConePath,
    nowIndex,
    yTicks,
  } = useMemo(() => {
    const pts = forecast.points;
    const allVals: number[] = [];
    for (const p of pts) {
      if (p.actual !== undefined) allVals.push(p.actual);
      if (p.p10 !== undefined) allVals.push(p.p10);
      if (p.p90 !== undefined) allVals.push(p.p90);
    }
    const rawMin = Math.min(...allVals);
    const rawMax = Math.max(...allVals);
    const pad = Math.max((rawMax - rawMin) * 0.16, rawMax * 0.005);
    const min = rawMin - pad;
    const max = rawMax + pad;

    const plotW = W - PAD_L - PAD_R;
    const plotH = H - PAD_T - PAD_B;
    const xFn = (i: number) =>
      PAD_L + (pts.length > 1 ? (i / (pts.length - 1)) * plotW : 0);
    const yFn = (v: number) =>
      PAD_T + ((max - v) / Math.max(1e-6, max - min)) * plotH;

    const actualPts = pts
      .map((p, i) =>
        p.actual !== undefined ? `${xFn(i).toFixed(1)},${yFn(p.actual).toFixed(1)}` : null
      )
      .filter(Boolean) as string[];

    const forecastPts = pts
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => p.p50 !== undefined);

    const p50D =
      forecastPts.length > 0
        ? `M ${forecastPts
            .map(({ p, i }) => `${xFn(i).toFixed(1)} ${yFn(p.p50!).toFixed(1)}`)
            .join(" L ")}`
        : "";

    const buildBand = (upperKey: "p90" | "p75", lowerKey: "p10" | "p25") => {
      if (forecastPts.length < 2) return "";
      const top = forecastPts.map(
        ({ p, i }) => `${xFn(i).toFixed(1)},${yFn(p[upperKey] ?? p.p50!).toFixed(1)}`
      );
      const bottom = [...forecastPts]
        .reverse()
        .map(({ p, i }) => `${xFn(i).toFixed(1)},${yFn(p[lowerKey] ?? p.p50!).toFixed(1)}`);
      return `M ${top.join(" L ")} L ${bottom.join(" L ")} Z`;
    };

    const nowIdx = pts.findIndex((p) => p.label === "NOW");
    const ticks = [0, 0.33, 0.66, 1].map((t) => max - t * (max - min));

    return {
      minY: min,
      maxY: max,
      xAt: xFn,
      yAt: yFn,
      actualPath: actualPts.length > 0 ? `M ${actualPts.join(" L ")}` : "",
      p50Path: p50D,
      outerConePath: buildBand("p90", "p10"),
      innerConePath: buildBand("p75", "p25"),
      nowIndex: nowIdx >= 0 ? nowIdx : Math.floor(pts.length / 2),
      yTicks: ticks,
    };
  }, [forecast.points]);

  const activeIdx = hoverIdx ?? forecast.points.length - 1;
  const activePoint = forecast.points[activeIdx] ?? forecast.points[forecast.points.length - 1];

  const fmtPrice = (n?: number) => {
    if (n === undefined) return "—";
    return n >= 1000
      ? `$${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
      : `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <motion.div {...jellyCardHoverProps} className="liquid-glass p-6">
      {/* Calm Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5 relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-[16px] font-semibold tracking-tight text-[#121521]">
              {forecast.assetName} Forecast Envelope
            </h3>
            <span className="jelly-badge-indigo text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
              SN91 Ephemeris
            </span>
          </div>
          <p className="text-[13px] text-[#4F566B] mt-1">
            12-hour probabilistic P10–P90 range over live {forecast.assetSymbol} market prices
          </p>
        </div>

        {/* Liquid Glass Pill Readout */}
        <div className="liquid-subcard flex items-center gap-5 px-4 py-2">
          <div>
            <div className="text-[11px] text-[#7C849B]">
              {activePoint?.label ?? "+12h"} Low (P10)
            </div>
            <div className="font-mono-num text-[13px] font-semibold text-[#121521]">
              {fmtPrice(activePoint?.p10 ?? activePoint?.actual)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#7C849B]">Median (P50)</div>
            <div className="font-mono-num text-[13px] font-semibold text-[#635BFF]">
              {fmtPrice(activePoint?.p50 ?? activePoint?.actual)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#7C849B]">High (P90)</div>
            <div className="font-mono-num text-[13px] font-semibold text-[#0D9488]">
              {fmtPrice(activePoint?.p90 ?? activePoint?.actual)}
            </div>
          </div>
        </div>
      </div>

      {/* Luminous Liquid SVG Chart */}
      <div className="relative z-10">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block cursor-crosshair"
          onMouseLeave={() => setHoverIdx(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * W;
            const plotW = W - PAD_L - PAD_R;
            const ratio = Math.max(0, Math.min(1, (relX - PAD_L) / plotW));
            const idx = Math.round(ratio * (forecast.points.length - 1));
            setHoverIdx(idx);
          }}
        >
          <defs>
            <linearGradient id="liquidConeOuter" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8174FF" stopOpacity="0.18" />
              <stop offset="60%" stopColor="#635BFF" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#22D3BE" stopOpacity="0.16" />
            </linearGradient>
            <linearGradient id="liquidConeInner" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#635BFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* Subtle frosted horizontal gridlines */}
          {yTicks.map((val, i) => {
            const y = yAt(val);
            return (
              <g key={i}>
                <line
                  x1={PAD_L}
                  y1={y}
                  x2={W - PAD_R}
                  y2={y}
                  stroke="rgba(148, 163, 198, 0.24)"
                  strokeWidth="1"
                />
                <text
                  x={PAD_L - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#7C849B"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                >
                  {val >= 1000 ? val.toFixed(0) : val.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Translucent Liquid Jelly Uncertainty Cones */}
          {outerConePath && <path d={outerConePath} fill="url(#liquidConeOuter)" />}
          {innerConePath && <path d={innerConePath} fill="url(#liquidConeInner)" />}

          {/* Subtle NOW vertical marker */}
          <line
            x1={xAt(nowIndex)}
            y1={PAD_T}
            x2={xAt(nowIndex)}
            y2={H - PAD_B}
            stroke="rgba(124, 132, 155, 0.45)"
            strokeDasharray="4 4"
          />
          <text
            x={xAt(nowIndex)}
            y={PAD_T - 8}
            textAnchor="middle"
            fill="#4F566B"
            fontSize="10.5"
            fontWeight="600"
            fontFamily="var(--font-sans)"
          >
            Now · {fmtPrice(forecast.spotPriceUsd)}
          </text>

          {/* Historical actual curve */}
          {actualPath && (
            <path
              d={actualPath}
              fill="none"
              stroke="#121521"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Median P50 curve */}
          {p50Path && (
            <path
              d={p50Path}
              fill="none"
              stroke="#635BFF"
              strokeWidth="2.4"
              strokeDasharray="5 4"
              strokeLinecap="round"
            />
          )}

          {/* Glowing Liquid Jelly Active Dot */}
          {activePoint && (
            <g>
              <line
                x1={xAt(activeIdx)}
                y1={PAD_T}
                x2={xAt(activeIdx)}
                y2={H - PAD_B}
                stroke="#635BFF"
                strokeOpacity="0.34"
                strokeWidth="1.2"
              />
              <circle
                cx={xAt(activeIdx)}
                cy={yAt(activePoint.p50 ?? activePoint.actual ?? (minY + maxY) / 2)}
                r="10"
                fill="rgba(99, 91, 255, 0.2)"
              />
              <circle
                cx={xAt(activeIdx)}
                cy={yAt(activePoint.p50 ?? activePoint.actual ?? (minY + maxY) / 2)}
                r="5.2"
                fill="#635BFF"
                stroke="#FFFFFF"
                strokeWidth="2.2"
              />
            </g>
          )}

          {/* Sparse clean X labels */}
          {forecast.points.map((p, idx) => {
            if (idx % 6 !== 0 && p.label !== "NOW" && idx !== forecast.points.length - 1) {
              return null;
            }
            return (
              <text
                key={idx}
                x={xAt(idx)}
                y={H - 8}
                textAnchor="middle"
                fill={p.label === "NOW" ? "#121521" : "#7C849B"}
                fontWeight={p.label === "NOW" ? "600" : "400"}
                fontSize="10.5"
                fontFamily="var(--font-mono)"
              >
                {p.label === "NOW" ? "Now" : p.label}
              </text>
            );
          })}
        </svg>
      </div>

      {/* Calm Footer Legend */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-4 mt-2 border-t border-white/75 text-[12px] text-[#4F566B]">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-[2.5px] bg-[#121521] rounded-full inline-block" /> Observed price
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-[2.5px] bg-[#635BFF] rounded-full inline-block" /> Median forecast
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-gradient-to-br from-[#635BFF]/40 to-[#22D3BE]/40 inline-block" /> P10–P90 range
          </span>
        </div>
        <div className="font-mono-num text-[12px]">
          Upside odds <strong className="text-[#0D9488]">{forecast.upsideProbabilityPct}%</strong> · Volatility{" "}
          <strong className="text-[#121521]">{forecast.impliedVolatilityPct}%</strong>
        </div>
      </div>
    </motion.div>
  );
}
