import type { BeatPreset } from "./types";

export const BEAT_PRESETS: BeatPreset[] = [
  {
    id: "tao-dtao-pulse",
    code: "BEAT-01",
    label: "Bittensor TAO & dTAO Alpha Pulse",
    assetSymbol: "TAO",
    coingeckoId: "bittensor",
    topic: "Bittensor TAO & dTAO Subnet Gamma Economy Daily Dispatch",
    searchQuery: "Bittensor TAO dTAO subnets Gamma Chutes Lium news",
    numinousQuery: "Bittensor AI decentralized network",
    tagline: "Finney block telemetry, dTAO subnet catalysts, Chronos-2 quantile cone & studio brief.",
  },
  {
    id: "eth-base-l2",
    code: "BEAT-02",
    label: "Ethereum & Base L2 Telemetry Brief",
    assetSymbol: "ETH",
    coingeckoId: "ethereum",
    topic: "Ethereum Mainnet & Base L2 Gas, Rollup Activity & ETH Price Envelope",
    searchQuery: "Ethereum ETH Base L2 rollup TVL catalyst news",
    numinousQuery: "Ethereum United States SEC crypto regulation",
    tagline: "Live ETH + Base RPC fees, X catalysts, probabilistic P10–P90 outlook & narration.",
  },
  {
    id: "btc-macro-vol",
    code: "BEAT-03",
    label: "Bitcoin Macro & Volatility Dispatch",
    assetSymbol: "BTC",
    coingeckoId: "bitcoin",
    topic: "Bitcoin Macro Liquidity, Geopolitical Risk & 12-Step Volatility Cone",
    searchQuery: "Bitcoin BTC macro liquidity ETF flows volatility news",
    numinousQuery: "United States Federal Reserve macroeconomic policy",
    tagline: "Cross-chain settlement pulse, macro X catalysts, Ephemeris tail-risk bands & DKG calls.",
  },
];

export function resolveBeat(beatId?: string, customTopic?: string): BeatPreset {
  const base = BEAT_PRESETS.find((b) => b.id === beatId) ?? BEAT_PRESETS[0];
  if (!customTopic || !customTopic.trim()) return base;

  const trimmed = customTopic.trim();
  const lower = trimmed.toLowerCase();

  let assetSymbol: "TAO" | "ETH" | "BTC" = base.assetSymbol;
  let coingeckoId = base.coingeckoId;

  if (/\beth\b|ethereum|base\s*l2|arbitrum|optimism|defi/i.test(lower)) {
    assetSymbol = "ETH";
    coingeckoId = "ethereum";
  } else if (/\bbtc\b|bitcoin|macro|fed|treasury/i.test(lower)) {
    assetSymbol = "BTC";
    coingeckoId = "bitcoin";
  } else if (/\btao\b|bittensor|subnet|dtao|chutes|gamma/i.test(lower)) {
    assetSymbol = "TAO";
    coingeckoId = "bittensor";
  }

  return {
    id: "custom",
    code: "CUSTOM",
    label: trimmed.slice(0, 64),
    assetSymbol,
    coingeckoId,
    topic: trimmed,
    searchQuery: `${trimmed} crypto market analysis news`,
    numinousQuery: trimmed,
    tagline: "Custom live multi-subnet dispatch synthesized on demand.",
  };
}
