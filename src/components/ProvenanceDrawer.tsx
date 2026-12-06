"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Download, ExternalLink, Terminal } from "lucide-react";
import type { DispatchPayload } from "@/lib/types";
import { JELLY_GENTLE, jellyButtonProps, jellyCardHoverProps, jellyPillProps } from "@/lib/jelly";

interface Props {
  dispatch: DispatchPayload;
}

export function ProvenanceDrawer({ dispatch }: Props) {
  const [copiedMcp, setCopiedMcp] = useState(false);

  const downloadReceipt = () => {
    const receipt = {
      protocol: "CADENCE / Bittensor Multi-Subnet Dispatch Receipt v1",
      dispatchId: dispatch.id,
      createdAt: dispatch.createdAt,
      topic: dispatch.topic,
      distinctSubnets: dispatch.economics.distinctSubnetsCount,
      track3BonusPoints: dispatch.economics.bonusPointsUnlocked,
      economics: dispatch.economics,
      subnets: dispatch.subnets,
    };
    const blob = new Blob([JSON.stringify(receipt, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cadence-receipt-${dispatch.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const mcpCurl = `curl -X POST "${
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3005"
  }/api/mcp" \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"generate_dispatch","arguments":{"beatId":"${dispatch.beatId}"}}}'`;

  const copyMcp = () => {
    navigator.clipboard.writeText(mcpCurl);
    setCopiedMcp(true);
    setTimeout(() => setCopiedMcp(false), 1800);
  };

  const metrics = [
    {
      label: "Bittensor Total Cost",
      value: `$${dispatch.economics.totalBittensorUsd.toFixed(4)}`,
      valueClass: "text-[#0D9488]",
      sub: `≈ ${dispatch.economics.gammaEquivalent.toFixed(4)} Gamma burned`,
    },
    {
      label: "Centralized SaaS Cost",
      value: `$${dispatch.economics.totalCentralizedUsd.toFixed(2)}`,
      valueClass: "text-[#121521] line-through decoration-[#7C849B]",
      sub: "Plus $200+/mo fixed plans",
    },
    {
      label: "Cost Reduction",
      value: `${dispatch.economics.savingsPct}%`,
      valueClass: "text-[#635BFF]",
      sub: "Pay-per-dispatch · Zero seats",
    },
    {
      label: "Track 3 Bonus Tier",
      value: `+${dispatch.economics.bonusPointsUnlocked} pts`,
      valueClass: "text-[#121521]",
      sub: `${dispatch.economics.distinctSubnetsCount} distinct modalities (110 max)`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Liquid Glass Bouncy Metric Cushions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, idx) => (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            whileHover={jellyCardHoverProps.whileHover}
            transition={{ ...JELLY_GENTLE, delay: idx * 0.04 }}
            className="liquid-glass p-5"
          >
            <div className="relative z-10">
              <div className="text-[12.5px] text-[#4F566B]">{m.label}</div>
              <div className={`font-mono-num text-[26px] font-semibold mt-1 ${m.valueClass}`}>
                {m.value}
              </div>
              <div className="text-[12px] text-[#7C849B] mt-1">{m.sub}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Itemized Liquid Glass Comparison Table */}
      <div className="liquid-glass overflow-hidden">
        <div className="relative z-10 px-6 py-4 border-b border-white/75 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#121521]">
              Verifiable Subnet Cost & Provenance Ledger
            </h3>
            <p className="text-[12.5px] text-[#4F566B] mt-0.5">
              Dispatch {dispatch.id} · Generated {new Date(dispatch.createdAt).toLocaleString()}
            </p>
          </div>
          <motion.button
            type="button"
            onClick={downloadReceipt}
            {...jellyButtonProps}
            className="jelly-btn-dark inline-flex items-center gap-2 px-4 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10">Download Receipt JSON</span>
          </motion.button>
        </div>

        <div className="relative z-10 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/75 text-[12px] font-medium text-[#7C849B]">
                <th className="py-3.5 px-6">Subnet</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Cloud Equivalent</th>
                <th className="py-3.5 px-4 text-right">Bittensor</th>
                <th className="py-3.5 px-4 text-right">Cloud</th>
                <th className="py-3.5 px-6 text-right">Manifest</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/60 text-[13.5px]">
              {dispatch.economics.breakdown.map((row) => {
                const sub = dispatch.subnets.find((s) => s.netuid === row.netuid);
                return (
                  <tr key={row.netuid} className="hover:bg-white/55 transition-colors">
                    <td className="py-4 px-6 font-semibold text-[#121521] whitespace-nowrap">
                      SN{row.netuid} {row.name}
                    </td>
                    <td className="py-4 px-4 text-[#4F566B]">{row.modality}</td>
                    <td className="py-4 px-4 text-[#4F566B]">{row.centralizedEquivalent}</td>
                    <td className="py-4 px-4 font-mono-num text-right font-semibold text-[#0D9488]">
                      ${row.bittensorUsd.toFixed(4)}
                    </td>
                    <td className="py-4 px-4 font-mono-num text-right text-[#7C849B]">
                      ${row.centralizedUsd.toFixed(2)}
                    </td>
                    <td className="py-4 px-6 text-right">
                      {sub && (
                        <a
                          href={sub.serviceDocUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#635BFF] hover:underline"
                        >
                          services.json <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Liquid Glass Agentic MCP Card */}
      <div className="liquid-glass p-6">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#635BFF]" />
            <h3 className="text-[14.5px] font-semibold text-[#121521]">
              Agentic MCP Endpoint
            </h3>
          </div>
          <motion.button
            type="button"
            onClick={copyMcp}
            {...jellyPillProps}
            className="jelly-btn-glass inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-semibold text-[#121521] cursor-pointer"
          >
            {copiedMcp ? <Check className="w-3.5 h-3.5 text-[#0D9488]" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedMcp ? "Copied" : "Copy cURL"}
          </motion.button>
        </div>
        <pre className="relative z-10 liquid-subcard p-4 font-mono-num text-[12px] text-[#353A4A] overflow-x-auto whitespace-pre-wrap break-all">
          {mcpCurl}
        </pre>
      </div>
    </div>
  );
}
