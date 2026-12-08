# CADENCE — Autonomous Multi-Subnet Broadcast Studio on Bittensor

**2026 Bittensor Global Hackathon · Track 3: Build with Bittensor Subnets**  
**Live Demo**: [https://cadence.faizzz.web.id](https://cadence.faizzz.web.id) *(Mirror: [cadence-gold-delta.vercel.app](https://cadence-gold-delta.vercel.app))*  
**Demo Video**: [https://youtu.be/A9oCFhvXVlM](https://youtu.be/A9oCFhvXVlM)

CADENCE turns any crypto asset, Bittensor dTAO subnet, or macro topic into a verifiable, studio-narrated quantitative intelligence dispatch by orchestrating **6 distinct live Bittensor mainnet subnets** (targeting the full **+10 multi-subnet bonus / 110 max score**).

---

## Interface Preview

![CADENCE Briefing View](docs/screenshots/briefing.png)

<details>
<summary>View 6-Subnet Orchestration Flow & Verifiable Cost Ledger</summary>

![CADENCE 6-Subnet Flow](docs/screenshots/subnets.png)
![CADENCE Receipts & MCP Ledger](docs/screenshots/receipts.png)

</details>

---

## Six Distinct Live Subnets (Zero Redundancy)

| Stage | NetUID | Subnet | Modality | Auth Mode | Live Endpoint |
| :---: | :---: | :--- | :--- | :--- | :--- |
| **1A** | **SN19** | **blockmachine** | Multi-Chain JSON-RPC (Finney, ETH, Base) | Free unsigned (+ Gamma) | `POST https://rpc.blockmachine.io` |
| **1B** | **SN22** | **Desearch** | Real-Time Web & X/Twitter Search | `DESEARCH_API_KEY` or Gamma `btauth/1` | `POST https://api.desearch.ai/search` |
| **1C** | **SN91** | **Ephemeris** | Zero-Shot Time-Series Forecasting (`chronos2`, `timesfm25`) | `EPHEMERIS_API_KEY` or Gamma `btauth/1` | `POST https://api.cascade.industries/api/v1/forecast` |
| **1D** | **SN6** | **Numinous** | Decentralized Knowledge Graph (DKG) Consensus | Free keyless | `GET https://api.numinouslabs.io/api/v3/dkg/{rounds,board,calls}` |
| **2** | **SN64** *(Failover: SN28 / SN53)* | **Chutes TEE** | Hardware-TEE LLM Synthesis (`Qwen4-35B-A3B-TEE`) | `CHUTES_API_KEY` or Gamma `btauth/1` | `POST https://llm.chutes.ai/v1/chat/completions` |
| **3** | **SN117** | **EveryFrame** | Generative Studio Voice (`eleven-v4-turbo`) & Visuals (`flux-3-max`) | `EVERYFRAME_API_KEY` or Gamma `btauth/1` | `POST https://app.everyframe.studio/api/v1/{speech,render}` |

---

## Architecture & Engineering Honesty

- **Zero Fake Live Claims**: Every subnet hop reports its exact `ExecutionMode` (`LIVE_KEYLESS`, `LIVE_GAMMA_BTAUTH`, `LIVE_API_KEY`, or `OPEN_PROBE_FALLBACK`) inside the interactive execution graph and downloadable JSON receipt.
- **Immediate Out-of-the-Box Live Execution**: Even with zero environment variables configured, **SN19 blockmachine**, **SN6 Numinous**, live Finney service discovery (`services.json` + `api.metagraph.sh`), and live Kraken/CoinGecko OHLCV ingestion run live. Paid hops verify live open model/manifest endpoints and transparently drop into fallback previews until API keys or a Bittensor v11 Gamma Ed25519 hotkey are provided (via `.env.local` or the in-app **Keys** modal).
- **Normative Bittensor v11 `btauth/1`**: Implemented natively with Node `crypto` (Ed25519 RFC 8032 + SHA-256 + BigInt nanosecond nonces) in [`src/lib/btauth.ts`](src/lib/btauth.ts).
- **Programmatic Agent Access (MCP)**: Exposes JSON-RPC 2.0 MCP tools (`generate_dispatch`, `get_subnet_registry`, `list_dispatches`) at `POST /api/mcp`.
- **Unit Economics**: `$0.0655` per 6-subnet dispatch vs `$1.60` centralized SaaS equivalent (**95.9% reduction**, pay-per-dispatch, zero fixed seats).

---

## Quick Start

```bash
cp .env.example .env.local   # Optional: add subnet API keys or Gamma hotkey
pnpm install
pnpm dev                     # Opens http://localhost:3005
```

### Verification Commands

```bash
pnpm typecheck               # Strict TypeScript check
pnpm test                    # btauth/1 golden vector + bonus math + live Finney SN19/SN6 smoke tests
pnpm build                   # Production Next.js build
```

---

## Hackathon Proposal

See [`docs/CHECKPOINT1_PROPOSAL.md`](docs/CHECKPOINT1_PROPOSAL.md) for the full Track 3 Checkpoint #1 proposal.
