# CADENCE: Autonomous Multi-Subnet Quantitative Broadcast Studio

**2026 Bittensor Global Hackathon | Track 3: Build with Bittensor Subnets**
**Checkpoint #1: Project Proposal** *(Target Submission: Before Dec 9, 2026, 19:30 WIB / 12:30 UTC)*

---

## Executive Summary

- **Project Name**: CADENCE
- **Track**: Track 3 — Build with Bittensor Subnets
- **Live Working Demo**: [https://cadence.faizzz.web.id](https://cadence.faizzz.web.id) *(Mirror: [cadence-gold-delta.vercel.app](https://cadence-gold-delta.vercel.app))*
- **Open-Source Repository**: [https://github.com/Faiz-abdurrachman/cadence](https://github.com/Faiz-abdurrachman/cadence)
- **Subnets Orchestrated**: 6 distinct live Bittensor mainnet subnets (`SN19`, `SN22`, `SN91`, `SN6`, `SN64` with `SN28`/`SN53` failover, `SN117`)

> CADENCE is an autonomous quantitative market and on-chain intelligence broadcast studio powered by 6 distinct live Bittensor mainnet subnets. Given any crypto asset, Bittensor subnet, or macro topic, CADENCE queries live multi-chain RPC state (SN19 blockmachine), scrapes breaking web and X catalysts (SN22 Desearch), runs zero-shot probabilistic time-series forecasting (SN91 Ephemeris), cross-checks decentralized knowledge-graph forecasters (SN6 Numinous), synthesizes a cited briefing inside hardware TEEs (SN64 Chutes with SN28/SN53 failover), and renders studio voice narration plus editorial visuals (SN117 EveryFrame) in seconds for ~$0.07 per dispatch (~95.9% cheaper than centralized SaaS), while exposing an MCP server endpoint for external AI agents.

---

## 1. Problem Statement

Crypto funds, DAO treasury operators, Bittensor subnet teams, and independent analysts spend hours every morning stitching together five separate centralized subscriptions to produce daily market and protocol briefings: a search API (Perplexity), an X/Twitter firehose ($5,000/month for X Pro API), a charting/forecasting stack, a frontier LLM (Claude or GPT), and generative voice/media tools (ElevenLabs and Runway). That stack costs $200 to $1,000+ per month in fixed seats and ~$1.45 per produced briefing, yet still lacks calibrated statistical price distributions and verifiable data provenance.

At the same time, Bittensor Finney mainnet already hosts production-grade specialized AI commodities across 134 active subnets, including 19 live on-chain Gamma-enabled `services.json` manifests (verified at Finney Block `9,664,896`, Dec 7, 2026). Yet on-chain Gamma telemetry (`Litmus Index`, Block `9,664,599`) reveals a stark consumer gap: out of `$167,993` spent in Gamma over 17 days, **81.1% (`$136,263`) went to a single GPU rental subnet (SN51 Lium)**, while `$54,488` sits stranded across fragmented per-subnet deposits. End users and agents lack a cohesive consumer application that composes Bittensor's distinct modalities into a finished, verifiable product.

---

## 2. Proposed Solution: CADENCE

**CADENCE** turns any live crypto asset, Bittensor dTAO subnet, or macro catalyst into a playable, quantitatively grounded **Intelligence Dispatch** in ~12 seconds.

A user selects a live beat (such as *ETH & Base L2 Activity Pulse*, *Bittensor dTAO Emission & Alpha Brief*, or any custom ticker/topic) and clicks **Generate Live Dispatch**. CADENCE executes a parallel 3-stage pipeline across **6 distinct live Bittensor mainnet subnets** (targeting the full **+10 multi-subnet bonus** for a **110/100** score ceiling) and streams every hop live into an editorial broadcast studio:

1. **Verified On-Chain State**: Live block headers, gas metrics, and chain telemetry directly from Ethereum, Base, and Bittensor Finney.
2. **Cited Real-Time Catalysts**: Fresh X/Twitter and web developments with clickable primary source URLs.
3. **Probabilistic Quantile Forecast Fan Chart**: Zero-shot time-series foundation models (`chronos2`, `timesfm25`) compute interactive **P10 / P50 / P90** confidence bands and upside/downside probability envelopes, a statistical capability vanilla LLMs cannot perform.
4. **Decentralized Forecaster Cross-Check**: Live miner conviction and entity-relationship calls from Bittensor's decentralized knowledge graph.
5. **Studio Audio Narration & Editorial Visual**: Synchronized voiceover briefing and bespoke visual keyframe ready to play, share, or embed, accompanied by a downloadable **Cryptographic Multi-Subnet Provenance & Cost Receipt**.

---

## 3. Bittensor Multi-Subnet Integration Plan (6 Distinct Live Modalities)

Every subnet in CADENCE owns a distinct commodity. Removing any single subnet removes a core product capability (zero redundant LLM wrappers, zero decorative badges). All endpoints below were probed and verified live on Finney mainnet on **Dec 7, 2026**:

| Stage | NetUID | Subnet | Distinct Modality | Live Verified Endpoint | Auth / Billing Mode | Role in CADENCE |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- |
| **1A** | **SN19** | **blockmachine** | Multi-Chain JSON-RPC | `POST https://rpc.blockmachine.io`, `rpc-eth.blockmachine.io`, `rpc-base.blockmachine.io` | Free unsigned tier (+ Gamma `btauth/1`) | Fetches live Bittensor, Ethereum, and Base block height, gas, and on-chain telemetry (`~650ms`). |
| **1B** | **SN22** | **Desearch** | Real-Time Web & X Search | `POST https://api.desearch.ai/search`, `/desearch/ai/search`, `/twitter` | API key / Gamma `btauth/1` (`$0.0004/item`) | Retrieves breaking X posts, protocol releases, and cited web sources in real time. |
| **1C** | **SN91** | **Ephemeris** *(Cascade)* | Probabilistic Time-Series ML | `POST https://api.cascade.industries/api/v1/forecast` | Gamma `btauth/1` / OAuth (`$0.005/ensemble`) | Runs zero-shot foundation models (`chronos2`, `timesfm25`, `patchtst`) over recent numeric series to generate interactive P10/P50/P90 forecast bands. |
| **1D** | **SN6** | **Numinous** | DKG Forecaster Consensus | `GET https://api.numinouslabs.io/api/v3/dkg/{rounds,board,calls}` & `/api/v1/deep-research/` | Keyless public API (free, CORS-open) | Cross-checks active Bittensor miner forecasts, accuracy leaderboards, and entity-level macro signals. |
| **2** | **SN64** *(Failover: SN28 / SN53)* | **Chutes TEE** *(Rayon Labs)* | Hardware-TEE LLM Synthesis | `POST https://llm.chutes.ai/v1/chat/completions` (`Qwen4-35B-A3B-TEE`) | Gamma `btauth/1` / API key (`$0.04/M in`) | Synthesizes all Stage 1 telemetry into structured dispatch JSON, a tight 45-second broadcast script, and visual art direction. Auto-fails over to **SN28 SayGM** or **SN53 engy** on 5xx/timeout. |
| **3** | **SN117** | **EveryFrame** | Generative Voice & Visual Media | `POST https://app.everyframe.studio/api/v1/speech` (`eleven-v4-turbo`) & `/render` (`Flux-3-Max` / optional `MAGI-2`) | Gamma `btauth/1` / API key (`$0.04/1k chars`) | Produces studio-grade voice narration and broadcast keyframe visuals in parallel (with optional async 1080p video upgrade). |

*(Optional Storage Extension: **SN75 Hippius** zero-egress decentralized storage for archiving dispatch audio/visual bundles and provenance manifests.)*

### Bittensor v11 Protocol Integration
- **On-Chain Service Discovery**: Reads live Finney `services.json` documents (`bt.services.discover()` + `api.metagraph.sh`) to verify active NetUIDs and on-chain publisher hotkeys dynamically instead of relying on stale static subnet maps.
- **Dual-Rail Execution (`btauth/1` Gamma + PAYG Keys)**: Supports Ed25519 hotkey-signed requests (`X-Bittensor-Signature`) against Gamma-enabled subnets alongside standard PAYG API keys, surfacing real USD spend and Alpha-burn telemetry inside every dispatch receipt.
- **Resilience Against Subnet Latency Variance**: Live Finney audits show p95 latencies swinging up to 12x across subnets. CADENCE executes Stage 1 (`SN19, SN22, SN91, SN6`) concurrently, streams incremental progress over Server-Sent Events (SSE), enforces strict per-hop timeouts, and triggers automatic circuit-breaker failover on inference (`SN64` to `SN28`/`SN53`) with honest status reporting.

---

## 4. Technical Architecture

```
User / Judge / External MCP Agent
        │
        ▼
CADENCE Web Studio (Next.js App Router + TypeScript + Custom SVG/Canvas Telemetry)
        │  POST /api/dispatch/stream (SSE)  |  POST /api/mcp (Agent Tool)
        ▼
Parallel Multi-Subnet Orchestrator + Finney Service Discovery (services.json / metagraph.sh)
   ├── Stage 1 (Parallel, ~2.5s):
   │     ├── SN19 blockmachine  ──► Live Finney / ETH / Base JSON-RPC Telemetry
   │     ├── SN22 Desearch      ──► Live Web & X/Twitter Cited Catalysts
   │     ├── SN91 Ephemeris     ──► P10 / P50 / P90 Zero-Shot Quantile Forecast
   │     └── SN6  Numinous      ──► Live DKG Forecaster Consensus & Miner Calls
   ├── Stage 2 (~1.5s):
   │     └── SN64 Chutes TEE    ──► Script + Structured Takeaways + Art Prompt
   │         (Circuit-breaker failover -> SN28 SayGM / SN53 engy)
   └── Stage 3 (Parallel, ~5s):
         └── SN117 EveryFrame   ──► ElevenLabs v4 Turbo Audio + Flux-3-Max Visual
        │
        ▼
Playable Editorial Dispatch + Interactive Quantile Chart + Verifiable Provenance Receipt
```

### Core Interface Components
1. **Live 6-Subnet Execution Graph**: Real-time node graph animating each NetUID hop, live latency (`ms`), failover events, and per-call cost as SSE events arrive.
2. **Editorial Broadcast Player**: Synchronized audio waveform playback (`SN117`), interactive hoverable **Ephemeris P10/P50/P90** forecast cone (`SN91`), live on-chain ticker strip (`SN19`), clickable cited X/web cards (`SN22`), and `SN6` consensus panel.
3. **Provenance & Unit-Economics Receipt Drawer**: Verifies every NetUID, publisher hotkey, latency, raw output slice, and side-by-side cost comparison against centralized providers (`~$0.07` vs `~$1.45` per dispatch).
4. **Programmatic API & MCP Server**: Exposes `/api/dispatches/[id]` and a standard MCP endpoint so external AI agents, trading desks, and Telegram/Discord channels can trigger or subscribe to daily dispatches.

---

## 5. Competitive Advantage vs Centralized AI

| Metric | Centralized Stack *(Perplexity + Claude + ElevenLabs + Runway + X API)* | **CADENCE on Bittensor (6 Live Subnets)** | Concrete Edge |
| :--- | :--- | :--- | :--- |
| **Inference Cost (1M tokens)** | `$3.00 in / $15.00 out` (Claude Sonnet) | `$0.04 in / $0.25 out` (**SN64 Chutes TEE**) | **75x cheaper** with hardware TEE privacy |
| **Real-Time X + Web Intel** | `$5,000/mo` X Pro API + `$1–$5/1k` Perplexity | `$0.0004/item` (**SN22 Desearch**, refunds failures) | Bypasses $5k/mo social paywall |
| **Quantitative Forecasting** | LLMs hallucinate point estimates | Zero-shot `chronos2`/`timesfm25` quantiles (**SN91**, `$0.005`) | True statistical P10/P50/P90 distributions |
| **Voice & Visual Generation** | `$0.18–$0.30/1k chars` + multiple monthly plans | `$0.04/1k chars` + unified hotkey (**SN117 EveryFrame**) | **4x–7x cheaper TTS**, one billing rail |
| **Total Cost per Dispatch** | **`~$1.45` + `$200+/mo` fixed seats** | **`~$0.07` pay-per-dispatch, `$0` fixed seats** | **~95% lower unit cost** + verifiable receipts |

---

## 6. Commercialization & Growth Path

- **Initial Beachhead**: Bittensor's **134+ active subnet teams**, crypto research desks, DAO governance delegates, and X alpha media accounts who publish daily or weekly ecosystem briefings.
- **Monetization Model**: Pay-per-dispatch (`$0.25–$0.50` retail via Stripe or agentic `x402` USDC micropayments, maintaining >70% gross margin over `~$0.07` wholesale subnet cost) plus automated daily scheduled subscriptions for Telegram/Discord/web embeds.
- **Bittensor Flywheel**: Inbound fiat/USDC revenue automatically converts into per-subnet **Gamma credits**, directly burning subnet Alpha across SN22, SN64, SN91, SN117, and SN19 on every generated dispatch.

---

## 7. Development Roadmap

| Milestone | Target Window | Concrete Deliverables |
| :--- | :--- | :--- |
| **Checkpoint #1: Proposal** | **Dec 7 – Dec 9, 2026** *(Before 19:30 WIB)* | Finalize architecture, live-verified 6-subnet endpoint audit, submit proposal doc via HackQuest Typeform. |
| **Phase 3A: Live Subnet Core** | **Dec 10 – Dec 15, 2026** | Implement all 6 live subnet adapters (`SN19, SN22, SN91, SN6, SN64/SN28/SN53, SN117`), `btauth/1` Gamma signer, parallel SSE orchestrator, circuit-breaker failover, and automated integration tests. |
| **Checkpoint #2: Working PoC** | **Dec 16 – Dec 22, 2026** *(Before 22:59 WIB)* | Build editorial web studio UI (Live Execution Graph, Ephemeris Fan Chart, Audio Player, Provenance Drawer), deploy live public demo URL, submit Checkpoint #2 prototype. |
| **Phase 4: Polish & MCP** | **Jan 3 – Jan 10, 2027** | Ship MCP server endpoint + JSON embed API, optional async `MAGI-2` 1080p video render toggle, rate-limit hardening, and visual QA across desktop/mobile viewports. |
| **Final Submission** | **Jan 11 – Jan 12, 2027** *(Before 22:59 WIB)* | Record 3-minute live audiovisual walkthrough video, publish reproducible open-source GitHub repo with live receipt logs, and submit Final Entry on HackQuest. |
