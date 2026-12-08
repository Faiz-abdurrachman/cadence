# CADENCE: Autonomous Multi-Subnet Quantitative Broadcast Studio

**2026 Bittensor Global Hackathon · Track 3: Build with Bittensor Subnets**  
**Checkpoint #1: Project Proposal** *(Submitted ahead of Dec 9, 2026, 19:30 WIB / 12:30 UTC)*

---

## Executive Summary

- **Project Name**: CADENCE
- **Selected Track**: Track 3 — Build with Bittensor Subnets
- **Live Working Prototype**: [https://cadence.faizzz.web.id](https://cadence.faizzz.web.id) *(Vercel mirror: [cadence-gold-delta.vercel.app](https://cadence-gold-delta.vercel.app))*
- **Demo Video (1080p Walkthrough)**: [https://youtu.be/A9oCFhvXVlM](https://youtu.be/A9oCFhvXVlM)
- **Open-Source Repository**: [https://github.com/Faiz-abdurrachman/cadence](https://github.com/Faiz-abdurrachman/cadence)
- **Distinct Bittensor Mainnet Subnets**: **6** (`SN19`, `SN22`, `SN91`, `SN6`, `SN64` with automatic failover to `SN28`/`SN53`, and `SN117`) — targeting the full **+10 multi-subnet bonus (110/100 max ceiling)**

> CADENCE turns any crypto asset, Bittensor dTAO subnet, or macro topic into a verifiable, studio-narrated quantitative intelligence briefing by orchestrating **6 distinct live Bittensor mainnet subnets** in parallel. Every dispatch combines live multi-chain RPC state (`SN19`), real-time web and X catalysts (`SN22`), zero-shot probabilistic `P10/P50/P90` time-series forecasts (`SN91`), decentralized knowledge-graph forecaster consensus (`SN6`), hardware-TEE synthesis with automatic failover (`SN64` → `SN28`/`SN53`), and studio voice/visual generation (`SN117`) for **`$0.0655` per dispatch** (**`95.9%` cheaper** than the `$1.60` centralized SaaS equivalent), while exposing a JSON-RPC 2.0 **MCP endpoint** (`POST /api/mcp`) for external AI agents.

![CADENCE Live Briefing Interface](screenshots/briefing.png)

---

## 1. Problem Statement

Crypto funds, DAO treasury teams, Bittensor subnet operators, and independent analysts spend hours every morning stitching together five separate centralized subscriptions just to build a daily market briefing: a search API (Perplexity), an X/Twitter firehose (`$5,000/month` for X Pro API), a multi-chain RPC provider (Alchemy/QuickNode), a frontier LLM (Claude/GPT), and generative voice/media tools (ElevenLabs/Runway). That centralized stack costs **`$200–$1,000+/month` in fixed seats** plus **`~$1.60` per produced briefing**, yet still fails at quantitative forecasting (vanilla LLMs hallucinate point estimates instead of producing calibrated probability cones) and provides zero verifiable data provenance.

Meanwhile, Bittensor Finney mainnet already runs specialized AI commodities across **134 active subnets**, including **19 live on-chain Gamma-enabled `services.json` manifests** (verified directly at Finney block `9,664,896` via `btcli service list --all --json`). Yet on-chain Gamma spend telemetry (`Litmus Index`, Finney block `9,664,599`) exposes a major consumer-layer gap: out of `$167,993` spent in Gamma over 17 days, **81.1% (`$136,263`) went to a single GPU rental subnet (`SN51 Lium`)**, while `$54,488` sat fragmented across individual subnet deposits. The ecosystem lacks a flagship consumer application proving that composing multiple distinct Bittensor subnets beats centralized AI on cost, specialization, and verifiability.

---

## 2. Proposed Solution: CADENCE

A user opens [cadence.faizzz.web.id](https://cadence.faizzz.web.id), picks a curated beat (**`TAO Bittensor Pulse`**, **`ETH & Base`**, **`Bitcoin Macro`**) or enters any custom asset/macro topic, and clicks **`New Dispatch`** (or calls `POST /api/mcp` from an AI agent). CADENCE runs a parallel 3-stage pipeline across **6 distinct live Bittensor mainnet subnets**, streaming every hop over Server-Sent Events (SSE) into a clean 3-tab interface:

1. **`Briefing` Tab**:
   - **Hero Dispatch Card**: Conviction badge, headline, live spot price + 24h delta, 12-hour `P50` median target, upside probability, and an inline **Audio Briefing** player (`SN117` ElevenLabs v4 Turbo with smooth waveform and expandable transcript).
   - **Interactive Quantile Forecast Envelope (`SN91 Ephemeris`)**: Hoverable `P10 / P50 / P90` probabilistic price cone computed over live hourly market data — a statistical capability standard chat LLMs cannot provide.
   - **Tabbed `Live Signals` Feed**: Switches cleanly between cited Web/X **Catalysts** (`SN22`), **SN6 DKG** forecaster leaderboard & live calls (`SN6`), and live **On-Chain** block/gas heads for Finney, Ethereum, and Base (`SN19`).
2. **`Subnets (6)` Tab**:
   - Interactive live orchestration flow diagram displaying each NetUID, execution mode (`Live Keyless`, `Gamma Live`, `Live Mainnet`, or transparent `Open Probe`), real-time latency (`ms`), automatic failover target (`SN28 SayGM` / `SN53 engy`), on-chain publisher hotkey, and clickable `services.json` manifest links.
3. **`Receipts & API` Tab**:
   - Itemized Bittensor-vs-Cloud cost comparison (**`$0.0655` vs `$1.60` · `95.9%` reduction**), Gamma burn estimate, Track 3 bonus tracker, one-click **Download Receipt JSON**, and ready-to-run **Agentic MCP cURL** snippet.

<details>
<summary>Inspect Live Prototype Screenshots: 6-Subnet Orchestration Flow & Cost/Provenance Ledger</summary>

![CADENCE 6-Subnet Orchestration Flow](screenshots/subnets.png)
![CADENCE Verifiable Cost Ledger and MCP](screenshots/receipts.png)

</details>

---

## 3. Bittensor Multi-Subnet Integration Plan (6 Distinct Live Modalities)

Every subnet in CADENCE owns a distinct, load-bearing commodity. Removing any subnet removes a core product feature — zero duplicate LLM wrappers, zero decorative integrations. All endpoints and publisher hotkeys below were probed and verified live on Finney mainnet:

| Stage | NetUID | Subnet | Distinct Modality | Live Verified Endpoint | Auth / Billing Mode | Role in CADENCE |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- |
| **1A** | **SN19** | **blockmachine** | Multi-Chain JSON-RPC | `POST https://rpc.blockmachine.io`, `rpc-eth.blockmachine.io`, `rpc-base.blockmachine.io` | **Live Keyless** unsigned (+ Gamma `btauth/1`) | Fetches live Finney, Ethereum, and Base block heights and gas fees (`~115–325ms`). |
| **1B** | **SN22** | **Desearch** | Real-Time Web & X Search | `POST https://api.desearch.ai/search` (`count: 10`, raw `Authorization` header) | `DESEARCH_API_KEY` ($5 free tier) or Gamma `btauth/1` (`$0.003/dispatch`) | Retrieves breaking X posts, protocol news, and cited web passages. |
| **1C** | **SN91** | **Ephemeris** *(Cascade)* | Probabilistic Time-Series ML | `POST https://api.cascade.industries/api/v1/forecast` | `EPHEMERIS_API_KEY` or Gamma `btauth/1` (`$0.005/ensemble`) | Runs zero-shot foundation models (`chronos2`, `timesfm25`) over live OHLCV series to compute `P10/P50/P90` forecast bands. |
| **1D** | **SN6** | **Numinous** | DKG Forecaster Consensus | `GET https://api.numinouslabs.io/api/v3/dkg/{rounds,board,calls}` | **Live Keyless** public API (free, CORS-open) | Cross-checks active Bittensor miner forecasts, accuracy leaderboards, and entity-relationship calls. |
| **2** | **SN64** *(Failover: SN28 / SN53)* | **Chutes TEE** *(Rayon Labs)* | Hardware-TEE LLM Synthesis | `POST https://llm.chutes.ai/v1/chat/completions` (`Qwen/Qwen4-35B-A3B-TEE`) | `CHUTES_API_KEY` or Gamma `btauth/1` (`$0.04/M in · $0.25/M out`) | Synthesizes all Stage 1 telemetry into structured briefing JSON, headline, and 45-second narration script. Automatically fails over to **SN28 SayGM** or **SN53 engy** on 5xx/timeout. |
| **3** | **SN117** | **EveryFrame** | Generative Voice & Visual Media | `POST https://app.everyframe.studio/api/v1/{speech,render}` (`eleven-v4-turbo`, `flux-3-max`) | `EVERYFRAME_API_KEY` or Gamma `btauth/1` (`$0.04/1k chars`) | Generates studio voiceover narration and editorial visuals in parallel. |

*(Optional Storage Extension for Final Submission: **SN75 Hippius** decentralized storage for immutable dispatch audio/receipt archiving.)*

### Bittensor v11 Protocol Engineering & Honesty Guarantees
- **Live Finney Service Discovery (`src/lib/discovery.ts`)**: Queries live `services.json` manifests and `api.metagraph.sh` (3-minute cache + 15-second forced-refresh cooldown) to verify reachability, latency, and on-chain publisher hotkeys across the 134-subnet Finney registry.
- **Normative Bittensor v11 `btauth/1` Signer (`src/lib/btauth.ts`)**: Implemented with Node native `crypto` (Ed25519 RFC 8032 + SHA-256 canonical payload + BigInt nanosecond nonces), unit-tested directly against the official Bittensor v11 signed-request golden vector.
- **Dual-Rail Auth & Zero Fake Claims**: Every hop reports its exact `ExecutionMode` (`LIVE_KEYLESS`, `LIVE_GAMMA_BTAUTH`, `LIVE_API_KEY`, or `OPEN_PROBE_FALLBACK`) in both the UI and downloadable JSON receipt. With zero keys configured, `SN19` and `SN6` run live immediately while paid hops probe each subnet's live open endpoints and transparently degrade until funded via `.env.local`, Vercel env vars, or the in-app **`Keys`** modal (stored in browser memory only).
- **Resilience to Subnet Latency Variance**: Stage 1 executes all four intelligence feeds concurrently, streams progress over SSE (`POST /api/dispatch/stream`), enforces strict per-hop timeouts, and triggers automatic circuit-breaker failover (`SN64` → `SN28` → `SN53`).

---

## 4. Technical Architecture

```text
User / Judge / External AI Agent (Claude Code, Cursor, Trading Bot)
        │
        ▼
CADENCE Web Studio (Next.js 16 App Router · TypeScript · Tailwind v4 · Framer Motion)
        │  POST /api/dispatch/stream (SSE, maxDuration=60)
        │  POST /api/mcp (JSON-RPC 2.0 MCP: generate_dispatch, get_subnet_registry, list_dispatches)
        │  GET  /api/subnets/status  |  GET /api/dispatches/[id]
        ▼
Parallel Multi-Subnet Orchestrator + Finney Discovery + Rate Limiter & Input Sanitizer
   ├── Stage 1 (Parallel Fan-Out):
   │     ├── SN19 blockmachine  ──► Live Finney / ETH / Base JSON-RPC Headers & Gas
   │     ├── SN22 Desearch      ──► Live Web & X/Twitter Cited Catalysts (URL-sanitized)
   │     ├── SN91 Ephemeris     ──► P10 / P50 / P90 Zero-Shot Quantile Forecast
   │     └── SN6  Numinous      ──► Live DKG Forecaster Leaderboard & Macro Calls
   ├── Stage 2 (TEE Synthesis + Circuit-Breaker Failover):
   │     └── SN64 Chutes TEE    ──► Headline + Structured Takeaways + 4-Segment Script
   │         └─ Auto-Failover ──► SN28 SayGM  ─► SN53 engy
   └── Stage 3 (Studio Media):
         └── SN117 EveryFrame   ──► ElevenLabs v4 Turbo Narration + Flux-3-Max Visual
        │
        ▼
Interactive Briefing · Quantile Fan Chart · 6-Subnet Flow Graph · Downloadable JSON Receipt
```

### Production Security Posture (Live on `cadence.faizzz.web.id`)
- HTTPS/TLS + 2-year HSTS, strict Content-Security-Policy (`frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
- IP rate limiting enforced across both `/api/dispatch/stream` and `/api/mcp` (`generate_dispatch`), timing-safe judge token validation (`crypto.timingSafeEqual`), 180-character topic sanitization, and strict `http/https` protocol validation on all external catalyst links.

---

## 5. Competitive Advantage vs Centralized AI

| Metric | Centralized Stack *(Alchemy + Perplexity + X Pro + Forecast API + Claude + ElevenLabs)* | **CADENCE on Bittensor (6 Subnets)** | Measured Edge |
| :--- | :--- | :--- | :--- |
| **Multi-Chain RPC (`SN19`)** | `$0.02` (Alchemy / QuickNode) | `$0.0000` (Free unsigned tier) | Zero-key multi-chain settlement state |
| **Real-Time X + Web (`SN22`)** | `$0.25` amortized + `$5,000/mo` X Pro API | `$0.0030` (`$5` free starter credit) | Bypasses $5k/mo social paywall |
| **Quantile Forecast (`SN91`)** | `$0.35` institutional API *(or LLM hallucinations)* | `$0.0050` (`chronos2`/`timesfm25`) | Calibrated `P10/P50/P90` distributions |
| **DKG Consensus (`SN6`)** | `$0.15` proprietary macro feed | `$0.0000` (Keyless open DKG) | Transparent miner-scored forecasts |
| **TEE Inference (`SN64`)** | `$0.18` (Claude Sonnet 4.6) | `$0.0004` (`Qwen4-35B-A3B-TEE`) | **75x lower input cost** + hardware TEE |
| **Studio Voice & Visual (`SN117`)** | `$0.65` (ElevenLabs Pro + Runway) | `$0.0571` (`eleven-v4-turbo` + `flux-3-max`) | **4x–7x cheaper TTS**, single billing rail |
| **Total per Dispatch** | **`$1.60` + `$200+/mo` fixed seats** | **`$0.0655` pay-per-dispatch, `$0` seats** | **`95.9%` lower unit cost** + JSON receipts |

---

## 6. Commercialization & Growth Path

- **Initial Beachhead**: Bittensor's **134+ active subnet teams**, crypto research desks, DAO governance delegates, and trading communities publishing daily/weekly market briefings.
- **Unit Economics & Monetization**: Retail pay-per-dispatch (`$0.25–$0.50` via Stripe or agentic `x402` USDC micropayments, yielding **>75% gross margin** over `$0.0655` wholesale cost) plus scheduled daily broadcast subscriptions for Telegram, Discord, and web embeds.
- **Bittensor Alpha Burn Flywheel**: Inbound fiat/USDC revenue converts into per-subnet **Gamma credits**, automatically burning subnet Alpha across `SN22`, `SN91`, `SN64`, `SN117`, and `SN19` on every generated dispatch.

---

## 7. Live Verification & Reproducibility

Judges can verify the live deployment immediately without setup:

```bash
# 1. Verify live Finney discovery across all 6 subnets
curl -s https://cadence.faizzz.web.id/api/subnets/status

# 2. List programmatic MCP tools exposed to AI agents
curl -s -X POST https://cadence.faizzz.web.id/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# 3. Run local typecheck + automated test suite (4/4 passing: btauth/1 golden vector, Ed25519 verify, bonus math, live Finney SN19/SN6)
pnpm typecheck && pnpm test && pnpm build
```

---

## 8. Development Roadmap

| Milestone | Window | Status | Concrete Deliverables |
| :--- | :--- | :---: | :--- |
| **Checkpoint #1: Proposal & Early Live Prototype** | **Dec 7 – Dec 9, 2026** *(Before 19:30 WIB)* | **Shipped (Dec 7)** | Full 6-subnet architecture, `btauth/1` Ed25519 signer, Finney discovery, parallel SSE orchestrator, `SN64→SN28/SN53` failover, MCP server, 3-tab Liquid Glass UI, hardened production deployment at [cadence.faizzz.web.id](https://cadence.faizzz.web.id), 4/4 automated tests passing. |
| **Checkpoint #2: Funded 6/6 Mainnet Execution** | **Dec 10 – Dec 22, 2026** *(Before 22:59 WIB)* | **Next** | Provision funded Gamma / PAYG credentials across `SN22`, `SN91`, `SN64`, and `SN117` so all **6/6 hops** execute `Live Mainnet / Gamma Live` end-to-end; render `SN117` `flux-3-max` cover visuals inline; add 5-minute preset response caching & daily budget guardrails. |
| **Phase 4: Storage & Agent Ecosystem** | **Dec 23 – Jan 10, 2027** | **Planned** | Optional **SN75 Hippius** archival for immutable dispatch audio + receipts, shareable permalink dispatches (`/d/[id]`), optional async `MAGI-2` video clip toggle, and webhook delivery for Telegram/Discord desks. |
| **Final Submission** | **Jan 11 – Jan 12, 2027** *(Before 22:59 WIB)* | **Planned** | Publish 3-minute live audiovisual walkthrough video demonstrating all 6 live mainnet hops, failover trigger, JSON provenance receipts, and live MCP agent invocation on HackQuest. |
