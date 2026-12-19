# CADENCE: Autonomous Multi-Subnet Quantitative Broadcast Studio

**2026 Bittensor Global Hackathon · Track 3: Build with Bittensor Subnets**  
**Checkpoint #1 Proposal & Checkpoint #2 Live Production Update** *(Live verified at Finney block `9,756,217` — Dec 19, 2026)*

---

## Executive Summary

- **Project Name**: CADENCE
- **Selected Track**: Track 3 — Build with Bittensor Subnets
- **Live Working Prototype**: [https://cadence.faizzz.web.id](https://cadence.faizzz.web.id) *(Vercel mirror: [cadence-gold-delta.vercel.app](https://cadence-gold-delta.vercel.app))*
- **Demo Video (Final v2 · 1080p Walkthrough)**: [https://youtu.be/Mzr9V8J2qlk](https://youtu.be/Mzr9V8J2qlk)
- **Open-Source Repository**: [https://github.com/Faiz-abdurrachman/cadence](https://github.com/Faiz-abdurrachman/cadence)
- **Distinct Bittensor Mainnet Subnets**: **7** (`SN19`, `SN22`, `SN91`, `SN6`, **`SN51 Lium`**, `SN64` with active hardware-TEE failover to **`SN28 SayGM`** / `SN53`, and `SN117`) — **5/7 executing live on Finney mainnet out-of-the-box**, locking the full **+10 multi-subnet bonus (110/100 max ceiling)**

> CADENCE turns any crypto asset, Bittensor dTAO subnet, or macro topic into a verifiable, studio-narrated quantitative intelligence briefing by orchestrating **7 distinct live Bittensor mainnet subnets** in parallel. Every dispatch combines live multi-chain RPC state (`SN19`), real-time web and X catalysts (`SN22`), zero-shot probabilistic `P10/P50/P90` time-series forecasts (`SN91`), decentralized knowledge-graph forecaster consensus (`SN6`), live decentralized GPU compute spot utilization (`SN51 Lium`, `3,197+` live GPUs), hardware-TEE synthesis (`SN64` → live **`SN28 SayGM`** `gemma-4-31b-turbo-tee` / `SN53`), and studio voice/visual generation (`SN117`) for **`$0.050–$0.055` per dispatch** (**`96.8%–97.1%` cheaper** than the `$1.72` centralized SaaS equivalent), while exposing an interactive JSON-RPC 2.0 **MCP endpoint** (`POST /api/mcp`) for external AI agents.

![CADENCE Live Briefing Interface](screenshots/briefing.png)

---

## 1. Problem Statement

Crypto funds, DAO treasury teams, Bittensor subnet operators, and independent analysts spend hours every morning stitching together five separate centralized subscriptions just to build a daily market briefing: a search API (Perplexity), an X/Twitter firehose (`$5,000/month` for X Pro API), a multi-chain RPC provider (Alchemy/QuickNode), a frontier LLM (Claude/GPT), and generative voice/media tools (ElevenLabs/Runway). That centralized stack costs **`$200–$1,000+/month` in fixed seats** plus **`~$1.60` per produced briefing**, yet still fails at quantitative forecasting (vanilla LLMs hallucinate point estimates instead of producing calibrated probability cones) and provides zero verifiable data provenance.

Meanwhile, Bittensor Finney mainnet already runs specialized AI commodities across **134 active subnets**, including **19 live on-chain Gamma-enabled `services.json` manifests** (verified directly at Finney block `9,664,896` via `btcli service list --all --json`). Yet on-chain Gamma spend telemetry (`Litmus Index`, Finney block `9,664,599`) exposes a major consumer-layer gap: out of `$167,993` spent in Gamma over 17 days, **81.1% (`$136,263`) went to a single GPU rental subnet (`SN51 Lium`)**, while `$54,488` sat fragmented across individual subnet deposits. The ecosystem lacks a flagship consumer application proving that composing multiple distinct Bittensor subnets beats centralized AI on cost, specialization, and verifiability.

---

## 2. Proposed Solution: CADENCE

A user opens [cadence.faizzz.web.id](https://cadence.faizzz.web.id), picks a curated beat (**`TAO Bittensor Pulse`**, **`ETH & Base`**, **`Bitcoin Macro`**) or enters any custom asset/macro topic, and clicks **`New Dispatch`** (or calls `POST /api/mcp` from an AI agent). CADENCE runs a parallel 3-stage pipeline across **7 distinct live Bittensor mainnet subnets** (**5/7 live out-of-the-box**), streaming every hop over Server-Sent Events (SSE) into a clean 3-tab interface:

1. **`Briefing` Tab**:
   - **Hero Dispatch Card**: Conviction badge, mint **`5/7 Live Mainnet`** status pill, hardware-TEE headline (`SN28 SayGM`), live spot price + 24h delta, 12-hour `P50` median target, upside probability, optional inline 16:9 `SN117 flux-3-max` cover visual, and an inline **Audio Briefing** player (`SN117` ElevenLabs v4 Turbo with smooth waveform and expandable transcript).
   - **Interactive Quantile Forecast Envelope (`SN91 Ephemeris`)**: Hoverable `P10 / P50 / P90` probabilistic price cone computed over live hourly market data — a statistical capability standard chat LLMs cannot provide.
   - **Tabbed `Live Signals` Feed**: Switches cleanly between live cited Web/X **Catalysts** (`SN22`), **SN6 DKG** forecaster leaderboard & live calls (`SN6`), live decentralized GPU spot utilization (**`SN51 GPU`** · `3,197+` GPUs), and live **RPC** block/gas heads for Finney, Ethereum, and Base (`SN19`).
2. **`Subnets (7)` Tab**:
   - Interactive live orchestration flow diagram displaying all 7 distinct NetUIDs, execution mode (`Live Keyless`, `Gamma Live`, `Live Mainnet`, or transparent `Open Probe`), real-time latency (`ms`), active hardware-TEE failover (`SN28 SayGM` / `SN53 engy`), on-chain publisher hotkey, and clickable `services.json` manifest links.
3. **`Receipts & API` Tab**:
   - Itemized Bittensor-vs-Cloud cost comparison (**`$0.050–$0.055` vs `$1.72` · `96.8%–97.1%` reduction**), Gamma burn estimate, Track 3 bonus tracker (`+10 pts`), `ExecutionMode` + latency columns, one-click **Download Receipt JSON**, and an interactive **`Run Live MCP Test`** button invoking `POST /api/mcp` directly in the browser.

<details>
<summary>Inspect Live Prototype Screenshots: 7-Subnet Orchestration Flow & Cost/Provenance Ledger</summary>

![CADENCE 7-Subnet Orchestration Flow](screenshots/subnets.png)
![CADENCE Verifiable Cost Ledger and Live MCP](screenshots/receipts.png)

</details>

---

## 3. Bittensor Multi-Subnet Integration Plan (7 Distinct Live Modalities · 5/7 Live Mainnet)

Every subnet in CADENCE owns a distinct, load-bearing commodity. Removing any subnet removes a core product feature — zero duplicate LLM wrappers, zero decorative integrations. All endpoints and publisher hotkeys below were probed and verified live on Finney mainnet:

| Stage | NetUID | Subnet | Distinct Modality | Live Verified Endpoint | Auth / Billing Mode | Role in CADENCE |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- |
| **1A** | **SN19** | **blockmachine** | Multi-Chain JSON-RPC | `POST https://rpc.blockmachine.io`, `rpc-eth.blockmachine.io`, `rpc-base.blockmachine.io` | **Live Keyless** unsigned (+ Gamma `btauth/1`) | Fetches live Finney, Ethereum, and Base block heights and gas fees (`~57–115ms`). |
| **1B** | **SN22** | **Desearch** | Real-Time Web & X Search | `POST https://api.desearch.ai/search` (`count: 10`, raw `Authorization` header) | **Live API Key** (`DESEARCH_API_KEY`) or Gamma `btauth/1` (`$0.003/dispatch`) | Retrieves breaking X posts, protocol news, and cited web passages (`highlights[]` parsed live). |
| **1C** | **SN91** | **Ephemeris** *(Cascade)* | Probabilistic Time-Series ML | `POST https://api.cascade.industries/api/v1/forecast` | `EPHEMERIS_API_KEY` or Gamma `btauth/1` (`$0.005/ensemble`) | Runs zero-shot foundation models (`chronos2`, `timesfm25`) over live OHLCV series to compute `P10/P50/P90` forecast bands. |
| **1D** | **SN6** | **Numinous** | DKG Forecaster Consensus | `GET https://api.numinouslabs.io/api/v3/dkg/{rounds,board,calls}` | **Live Keyless** public API (free, CORS-open) | Cross-checks active Bittensor miner forecasts, accuracy leaderboards, and entity-relationship calls. |
| **1E** | **SN51** | **Lium** | Decentralized GPU Compute Index | `GET https://lium.io/pricing.json` | **Live Keyless** public spot pricing feed (`~26–62ms`) | Streams live decentralized GPU fleet telemetry (`3,197+` GPUs, utilization %, `B300`/`B200`/`H200`/`RTX 5090` hourly spot ranges). |
| **2** | **SN64 → SN28** *(Failover: SN53)* | **Chutes / SayGM TEE** | Hardware-TEE LLM Synthesis | `POST https://api.saygm.com/v1/chat/completions` (`gemma-4-31b-turbo-tee`, Sealed Phala TEE) | **Live API Key (`SN28 SayGM`)**, `CHUTES_API_KEY`, or Gamma `btauth/1` (`~$0.0002/dispatch`) | Synthesizes all 5 Stage 1 intelligence feeds into structured briefing JSON, headline, and broadcast narration script with automatic failover across `SN64 → SN28 → SN53`. |
| **3** | **SN117** | **EveryFrame** | Generative Voice & Visual Media | `POST https://app.everyframe.studio/api/v1/{speech,render}` (`eleven-v4-turbo`, `flux-3-max`) | `EVERYFRAME_API_KEY` or Gamma `btauth/1` (`$0.04/1k chars`) | Generates studio voiceover narration and 16:9 editorial cover visuals (`flux-3-max` rendered inline in Hero when funded). |

### Bittensor v11 Protocol Engineering, Guardrails & Honesty Guarantees
- **Live Finney Service Discovery (`src/lib/discovery.ts`)**: Queries live `services.json` manifests and `api.metagraph.sh` (3-minute cache + 15-second forced-refresh cooldown) across the `140`-subnet Finney registry.
- **Normative Bittensor v11 `btauth/1` Signer (`src/lib/btauth.ts`)**: Implemented with Node native `crypto` (Ed25519 RFC 8032 + SHA-256 canonical payload + BigInt nanosecond nonces), unit-tested directly against the official Bittensor v11 signed-request golden vector.
- **Dual-Rail Auth & Zero Fake Claims**: Every hop reports its exact `ExecutionMode` (`LIVE_KEYLESS`, `LIVE_API_KEY`, `LIVE_GAMMA_BTAUTH`, or `OPEN_PROBE_FALLBACK`) in the top pulse strip, SVG pipeline graph, Receipts ledger, and downloadable JSON receipt. On `cadence.faizzz.web.id`, **5/7 distinct subnets execute live out-of-the-box** (`SN19`, `SN22`, `SN6`, `SN51`, `SN28 SayGM TEE`).
- **Production Budget & Abuse Guardrails (`src/lib/guards.ts`)**: 5-minute preset response cache (`PresetDispatchCache`), UTC daily spend cap (`CADENCE_DAILY_BUDGET_USD`, default `$2.50/day`, graceful keyless downgrade on cap), IP rate limits across SSE + MCP, and a constant-time **Judge Bypass Token** (`x-cadence-judge-token` / **Keys Modal Option C**).

---

## 4. Technical Architecture

```text
User / Judge / External AI Agent (Claude Code, Cursor, Trading Bot)
        │
        ▼
CADENCE Web Studio (Next.js 16 App Router · TypeScript · Tailwind v4 · Framer Motion)
        │  POST /api/dispatch/stream (SSE, maxDuration=60, 5-min preset cache + UTC budget guard)
        │  POST /api/mcp (JSON-RPC 2.0 MCP + 1-click browser tester)
        │  GET  /api/subnets/status  |  GET /api/dispatches/[id]
        ▼
Parallel Multi-Subnet Orchestrator + Finney Discovery + Rate Limiter & Input Sanitizer
   ├── Stage 1 (5-Way Parallel Fan-Out):
   │     ├── SN19 blockmachine  ──► Live Finney / ETH / Base JSON-RPC Headers & Gas (LIVE_KEYLESS)
   │     ├── SN22 Desearch      ──► Live Web & X/Twitter Cited Catalysts (LIVE_API_KEY)
   │     ├── SN91 Ephemeris     ──► P10 / P50 / P90 Zero-Shot Quantile Forecast
   │     ├── SN6  Numinous      ──► Live DKG Forecaster Leaderboard & Macro Calls (LIVE_KEYLESS)
   │     └── SN51 Lium          ──► Live GPU Fleet & Spot Pricing Index (LIVE_KEYLESS)
   ├── Stage 2 (Hardware-TEE Synthesis + Circuit-Breaker Failover):
   │     └── SN64 Chutes TEE ──► SN28 SayGM (LIVE_API_KEY · Phala TEE) ──► SN53 engy
   └── Stage 3 (Studio Media):
         └── SN117 EveryFrame   ──► ElevenLabs v4 Turbo Narration + Inline Flux-3-Max Visual
        │
        ▼
Interactive Briefing · Quantile Fan Chart · 7-Subnet Flow Graph · Live MCP · JSON Receipt
```

### Production Security Posture (Live on `cadence.faizzz.web.id`)
- HTTPS/TLS + 2-year HSTS, strict Content-Security-Policy (`frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
- IP rate limiting enforced across both `/api/dispatch/stream` and `/api/mcp` (`generate_dispatch`), timing-safe judge token validation (`crypto.timingSafeEqual`), server-only internal flag stripping (`stripInternalKeyFlags`), 180-character topic sanitization, and strict `http/https` protocol validation on all external links.

---

## 5. Competitive Advantage vs Centralized AI

| Metric | Centralized Stack *(Alchemy + Perplexity + X Pro + Forecast API + GPU Index + Claude + ElevenLabs)* | **CADENCE on Bittensor (7 Subnets)** | Measured Edge |
| :--- | :--- | :--- | :--- |
| **Multi-Chain RPC (`SN19`)** | `$0.02` (Alchemy / QuickNode) | `$0.0000` (`LIVE_KEYLESS`) | Zero-key multi-chain settlement state |
| **Real-Time X + Web (`SN22`)** | `$0.25` amortized + `$5,000/mo` X Pro API | `$0.0030` (`LIVE_API_KEY`) | Bypasses $5k/mo social paywall |
| **Quantile Forecast (`SN91`)** | `$0.35` institutional API *(or LLM hallucinations)* | `$0.0050` (`chronos2`/`timesfm25`) | Calibrated `P10/P50/P90` distributions |
| **DKG Consensus (`SN6`)** | `$0.15` proprietary macro feed | `$0.0000` (`LIVE_KEYLESS`) | Transparent miner-scored forecasts |
| **GPU Spot Index (`SN51`)** | `$0.12` cloud GPU telemetry aggregator | `$0.0000` (`LIVE_KEYLESS`) | Live 3,197+ GPU fleet utilization |
| **Hardware-TEE LLM (`SN28/SN64`)** | `$0.18` (Claude Sonnet 4.6) | `$0.0002` (`gemma-4-31b-turbo-tee`, `LIVE_API_KEY`) | **900× cheaper** + Sealed Phala TEE |
| **Studio Voice & Visual (`SN117`)** | `$0.65` (ElevenLabs Pro + Runway) | `$0.0435` (`eleven-v4-turbo` + `flux-3-max`) | Single pay-per-dispatch billing rail |
| **Total per Dispatch** | **`$1.72` + `$200+/mo` fixed seats** | **`$0.050–$0.055` pay-per-dispatch, `$0` seats** | **`96.8%–97.1%` lower unit cost** + JSON receipts |

---

## 6. Commercialization & Growth Path

- **Initial Beachhead**: Bittensor's **140 active subnet teams**, crypto research desks, DAO governance delegates, and trading communities publishing daily/weekly market briefings.
- **Unit Economics & Monetization**: Retail pay-per-dispatch (`$0.25–$0.50` via Stripe or agentic `x402` USDC micropayments, yielding **>80% gross margin** over `$0.052` wholesale cost) plus scheduled daily broadcast subscriptions for Telegram, Discord, and web embeds.
- **Bittensor Alpha Burn Flywheel**: Inbound fiat/USDC revenue converts into per-subnet **Gamma credits**, automatically burning subnet Alpha across `SN22`, `SN91`, `SN64`/`SN28`, `SN117`, and `SN19` on every generated dispatch.

---

## 7. Live Verification & Reproducibility

Judges can verify the live deployment immediately without setup:

```bash
# 1. Verify live Finney discovery across all 7 subnets (liveKeysCount: 5, bonusEligible: 10)
curl -s https://cadence.faizzz.web.id/api/subnets/status

# 2. List programmatic MCP tools exposed to AI agents (or click "Run Live MCP Test" in the UI)
curl -s -X POST https://cadence.faizzz.web.id/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# 3. Run local typecheck + automated test suite (8/8 passing) + production build
pnpm typecheck && pnpm test && pnpm build
```

---

## 8. Development Roadmap

| Milestone | Window | Status | Concrete Deliverables |
| :--- | :--- | :---: | :--- |
| **Checkpoint #1: Proposal & Early Live Prototype** | **Dec 7 – Dec 9, 2026** | **Shipped (Dec 7)** | Initial 6-subnet architecture, `btauth/1` Ed25519 signer, Finney discovery, parallel SSE orchestrator, MCP server, 3-tab Liquid Glass UI live at [cadence.faizzz.web.id](https://cadence.faizzz.web.id). |
| **Checkpoint #2: 7 Subnets, `5/7` Live Mainnet & Production Guardrails** | **Dec 10 – Dec 19, 2026** | **Shipped & Verified (Dec 19)** | Added **SN51 Lium** (`3,197+` live GPUs keyless) → **7 distinct subnets**; activated live **SN22 Desearch** & live **SN28 SayGM** Phala TEE (`gemma-4-31b-turbo-tee`) → **`5/7 Live Mainnet` (`97%` cheaper)**; shipped 5-min preset cache, UTC daily spend cap, inline `SN117` cover visual renderer, Judge Bypass Token, 1-click **Run Live MCP Test**, `8/8` passing tests, & zero-error Playwright desktop/mobile QA. |
| **Final Submission Polish & Video v2** | **Dec 20, 2026 – Jan 19, 2027** *(Before 22:59 WIB)* | **In Progress** | Final 1080p walkthrough video showcasing `5/7 Live Mainnet`, live hardware-TEE synthesis, `SN51` GPU compute, `97%` savings, and interactive live MCP verification; final HackQuest package sync ahead of Jan 19 deadline. |
