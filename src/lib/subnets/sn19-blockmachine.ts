import type {
  OnChainChainSnapshot,
  OnChainIntelligence,
  SubnetTelemetry,
} from "../types";

const SN19_HOTKEY = "5F74XGivtcYHShWybigRAuqFzdUqp4XxwK6G29rsfT6WNBDs";
const SN19_DOC = "https://blockmachine.io/services.json";

async function jsonRpc(
  url: string,
  method: string,
  params: unknown[] = []
): Promise<{ result: unknown; latencyMs: number }> {
  const t0 = performance.now();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6500);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "CADENCE-Bittensor/1.0",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      signal: ctrl.signal,
      cache: "no-store",
    });
    const latencyMs = Math.round(performance.now() - t0);
    if (!res.ok) throw new Error(`RPC HTTP ${res.status}`);
    const data = await res.json();
    if (data?.error) throw new Error(String(data.error.message ?? "RPC error"));
    return { result: data.result, latencyMs };
  } finally {
    clearTimeout(timer);
  }
}

export async function runSn19Blockmachine(): Promise<{
  data: OnChainIntelligence;
  telemetry: SubnetTelemetry;
}> {
  const t0 = performance.now();

  const [finneyRes, ethBlockRes, ethGasRes, baseBlockRes, baseGasRes] =
    await Promise.allSettled([
      jsonRpc("https://rpc.blockmachine.io", "chain_getHeader"),
      jsonRpc("https://rpc-eth.blockmachine.io", "eth_blockNumber"),
      jsonRpc("https://rpc-eth.blockmachine.io", "eth_gasPrice"),
      jsonRpc("https://rpc-base.blockmachine.io", "eth_blockNumber"),
      jsonRpc("https://rpc-base.blockmachine.io", "eth_gasPrice"),
    ]);

  const finneyHeader =
    finneyRes.status === "fulfilled"
      ? (finneyRes.value.result as { number?: string; parentHash?: string } | null)
      : null;
  const finneyBlock = finneyHeader?.number
    ? parseInt(finneyHeader.number, 16)
    : null;

  const ethBlock =
    ethBlockRes.status === "fulfilled" && typeof ethBlockRes.value.result === "string"
      ? parseInt(ethBlockRes.value.result, 16)
      : null;

  const ethGasGwei =
    ethGasRes.status === "fulfilled" && typeof ethGasRes.value.result === "string"
      ? Number((parseInt(ethGasRes.value.result, 16) / 1e9).toFixed(3))
      : null;

  const baseBlock =
    baseBlockRes.status === "fulfilled" && typeof baseBlockRes.value.result === "string"
      ? parseInt(baseBlockRes.value.result, 16)
      : null;

  const baseGasGwei =
    baseGasRes.status === "fulfilled" && typeof baseGasRes.value.result === "string"
      ? Number((parseInt(baseGasRes.value.result, 16) / 1e9).toFixed(4))
      : null;

  const chains: OnChainChainSnapshot[] = [
    {
      chain: "Bittensor Finney",
      rpcUrl: "https://rpc.blockmachine.io",
      blockNumber: finneyBlock,
      blockHash: finneyHeader?.parentHash,
      gasGwei: null,
      latencyMs: finneyRes.status === "fulfilled" ? finneyRes.value.latencyMs : 0,
      live: finneyBlock !== null,
    },
    {
      chain: "Ethereum Mainnet",
      rpcUrl: "https://rpc-eth.blockmachine.io",
      blockNumber: ethBlock,
      gasGwei: ethGasGwei,
      latencyMs: ethBlockRes.status === "fulfilled" ? ethBlockRes.value.latencyMs : 0,
      live: ethBlock !== null,
    },
    {
      chain: "Base Mainnet",
      rpcUrl: "https://rpc-base.blockmachine.io",
      blockNumber: baseBlock,
      gasGwei: baseGasGwei,
      latencyMs: baseBlockRes.status === "fulfilled" ? baseBlockRes.value.latencyMs : 0,
      live: baseBlock !== null,
    },
  ];

  const liveCount = chains.filter((c) => c.live).length;
  const latencyMs = Math.round(performance.now() - t0);

  const data: OnChainIntelligence = {
    chains,
    finneyBlock,
    ethBlock,
    baseBlock,
    ethGasGwei,
    baseGasGwei,
    capturedAt: new Date().toISOString(),
  };

  const telemetry: SubnetTelemetry = {
    netuid: 19,
    name: "blockmachine",
    modality: "Multi-Chain JSON-RPC",
    stage: 1,
    status: liveCount > 0 ? "success" : "error",
    mode: liveCount > 0 ? "LIVE_KEYLESS" : "DEGRADED_ERROR",
    latencyMs,
    costUsd: 0.00001, // Free unsigned tier (paid tier is $2 / 1M RU = $0.000002/call)
    centralizedCostUsd: 0.02, // Alchemy/QuickNode paid RPC bundle equivalent
    publisherHotkey: SN19_HOTKEY,
    serviceDocUrl: SN19_DOC,
    endpoint: "POST https://rpc.blockmachine.io (+ rpc-eth, rpc-base)",
    modelUsed: "Unsigned Free Tier JSON-RPC",
    summary:
      liveCount > 0
        ? `Live heads across ${liveCount}/3 chains: Finney #${finneyBlock?.toLocaleString() ?? "—"}, ETH #${ethBlock?.toLocaleString() ?? "—"} (${ethGasGwei ?? "—"} gwei), Base #${baseBlock?.toLocaleString() ?? "—"}`
        : "Unable to reach blockmachine JSON-RPC endpoints",
    rawPreview: {
      finneyBlock,
      ethBlock,
      ethGasGwei,
      baseBlock,
      baseGasGwei,
    },
    error: liveCount === 0 ? "All SN19 RPC probes failed" : undefined,
  };

  return { data, telemetry };
}
