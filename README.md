# CADENCE — Autonomous Multi-Subnet Broadcast Studio on Bittensor

**2026 Bittensor Global Hackathon · Track 3: Build with Bittensor Subnets**  
**Live Production Studio**: [https://cadence.faizzz.web.id](https://cadence.faizzz.web.id) *(Vercel mirror: [cadence-gold-delta.vercel.app](https://cadence-gold-delta.vercel.app))*  
**Demo Video (Final v2 · 5/7 Live Mainnet)**: [https://youtu.be/Mzr9V8J2qlk](https://youtu.be/Mzr9V8J2qlk)

CADENCE turns any crypto asset, Bittensor dTAO subnet, or macro topic into a verifiable, studio-narrated quantitative intelligence dispatch by orchestrating **7 distinct live Bittensor mainnet subnets** (**5/7 executing live on Finney mainnet out-of-the-box**, unlocking the full **+10 multi-subnet bonus / 110 max score**).

---

## Interface Preview (`5/7 Live Mainnet` Verified on Production)

![CADENCE Live Briefing View](docs/screenshots/briefing.png)

<details>
<summary>View 7-Subnet Orchestration Flow & Verifiable Cost / Live MCP Ledger</summary>

![CADENCE 7-Subnet Flow](docs/screenshots/subnets.png)
![CADENCE Receipts & Interactive MCP Tester](docs/screenshots/receipts.png)

</details>

---

## Seven Distinct Bittensor Mainnet Subnets (Zero Redundancy)

Every subnet owns a distinct, load-bearing commodity. On our live production deployment ([cadence.faizzz.web.id](https://cadence.faizzz.web.id)), **5 distinct Finney subnets (`SN19`, `SN22`, `SN6`, `SN51`, `SN28 SayGM TEE`) execute live end-to-end**, while `SN91` and `SN117` verify live open manifests and activate full paid execution with BYOK keys or a Bittensor v11 Gamma Ed25519 hotkey:

| Stage | NetUID | Subnet | Distinct Modality | Live Status (`cadence.faizzz.web.id`) | Live Endpoint |
| :---: | :---: | :--- | :--- | :---: | :--- |
| **1A** | **SN19** | **blockmachine** | Multi-Chain JSON-RPC (Finney, ETH, Base) | **Live Keyless** | `POST https://rpc.blockmachine.io` |
| **1B** | **SN22** | **Desearch** | Real-Time Web & X/Twitter Search | **Live API Key** | `POST https://api.desearch.ai/search` |
| **1C** | **SN91** | **Ephemeris** | Zero-Shot Time-Series Forecasting (`chronos2`, `timesfm25`) | Open Probe (+ BYOK/Gamma) | `POST https://api.cascade.industries/api/v1/forecast` |
| **1D** | **SN6** | **Numinous** | Decentralized Knowledge Graph (DKG) Consensus | **Live Keyless** | `GET https://api.numinouslabs.io/api/v3/dkg/{rounds,board,calls}` |
| **1E** | **SN51** | **Lium** | Decentralized GPU Compute Spot Index (`3,197+` live GPUs) | **Live Keyless** | `GET https://lium.io/pricing.json` |
| **2** | **SN64 → SN28** *(Failover: SN53)* | **Chutes / SayGM TEE** | Hardware-TEE LLM Synthesis (`gemma-4-31b-turbo-tee` · Phala TEE) | **Live API Key (SN28 SayGM)** | `POST https://api.saygm.com/v1/chat/completions` |
| **3** | **SN117** | **EveryFrame** | Generative Studio Voice (`eleven-v4-turbo`) & Visuals (`flux-3-max`) | Open Probe (+ BYOK/Gamma) | `POST https://app.everyframe.studio/api/v1/{speech,render}` |

---

## Architecture, Production Guardrails & Engineering Honesty

- **Zero Fake Live Claims**: Every subnet hop reports its exact `ExecutionMode` (`LIVE_KEYLESS`, `LIVE_API_KEY`, `LIVE_GAMMA_BTAUTH`, or `OPEN_PROBE_FALLBACK`), measured latency (`ms`), and on-chain `services.json` manifest inside the interactive SVG flow graph, Receipts ledger, and downloadable JSON receipt.
- **Live Finney Service Discovery**: Queries live `services.json` manifests and `api.metagraph.sh` across the `140`-subnet Finney registry (`GET /api/subnets/status`).
- **Normative Bittensor v11 `btauth/1`**: Implemented natively with Node `crypto` (Ed25519 RFC 8032 + SHA-256 canonical payload + BigInt nanosecond nonces) in [`src/lib/btauth.ts`](src/lib/btauth.ts), unit-tested against the official v11 golden vector.
- **Production Credit & Budget Protection**: Includes a **5-minute preset dispatch cache** (`PresetDispatchCache`), a **UTC daily server-key spend cap** (`CADENCE_DAILY_BUDGET_USD`, default `$2.50/day`, graceful downgrade to keyless/open-probe on cap), IP rate limiting on SSE + MCP, and a timing-safe **Judge Bypass Token** (`x-cadence-judge-token` / **Keys Modal Option C**) for unlimited hackathon judge evaluation.
- **Programmatic Agent Access (MCP + 1-Click Browser Tester)**: Exposes JSON-RPC 2.0 MCP tools (`generate_dispatch`, `get_subnet_registry`, `list_dispatches`) at `POST /api/mcp`, testable live in one click from the **`Receipts & API`** tab.
- **Unit Economics**: **`$0.050–$0.055`** per 7-subnet dispatch vs **`$1.72`** centralized SaaS equivalent (**`96.8%–97.1%` reduction**, pay-per-dispatch, zero fixed seats).

---

## Quick Start

```bash
cp .env.example .env.local   # Optional: add subnet API keys, Gamma hotkey, or CADENCE_DAILY_BUDGET_USD
pnpm install
pnpm dev                     # Opens http://localhost:3005
```

### Verification Commands

```bash
pnpm typecheck               # Strict TypeScript check
pnpm test                    # 8/8 tests: btauth/1 golden vector, Ed25519 verify, bonus math, live Finney SN19/SN6/SN51, cache, budget guard, security & judge token
pnpm build                   # Production Next.js 16 build
```

---

## Hackathon Proposal & Architecture

See [`docs/CHECKPOINT1_PROPOSAL.md`](docs/CHECKPOINT1_PROPOSAL.md) for the complete Track 3 architecture, competitive unit economics, and milestone progression.
