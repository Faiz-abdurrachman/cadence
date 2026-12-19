import { NextRequest, NextResponse } from "next/server";
import { discoverLiveSubnets } from "@/lib/discovery";
import { isValidJudgeToken } from "@/lib/guards";
import { checkRateLimit, listDispatches, runDispatchPipeline } from "@/lib/orchestrator";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Lightweight Model Context Protocol (MCP) JSON-RPC 2.0 endpoint
 * allowing external AI agents (Claude Code, Cursor, trading bots) to invoke
 * CADENCE's 6-subnet Bittensor intelligence pipeline programmatically.
 */
export async function POST(req: NextRequest) {
  let rpc: { jsonrpc?: string; id?: string | number; method?: string; params?: Record<string, unknown> };
  try {
    rpc = await req.json();
  } catch {
    return NextResponse.json(
      { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } },
      { status: 400 }
    );
  }

  const id = rpc.id ?? 1;

  if (rpc.method === "initialize") {
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        serverInfo: { name: "cadence-bittensor-mcp", version: "0.2.0" },
        capabilities: { tools: {} },
      },
    });
  }

  if (rpc.method === "tools/list") {
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: {
        tools: [
          {
            name: "generate_dispatch",
            description:
              "Orchestrate 7 distinct live Bittensor mainnet subnets (SN19, SN22, SN91, SN6, SN51, SN64/28/53, SN117) to produce a verifiable quantitative intelligence dispatch with P10/P50/P90 forecasts, decentralized GPU compute telemetry, citations, audio script, and provenance receipt.",
            inputSchema: {
              type: "object",
              properties: {
                beatId: {
                  type: "string",
                  enum: ["tao-dtao-pulse", "eth-base-l2", "btc-macro-vol"],
                },
                customTopic: { type: "string" },
                forceRefresh: { type: "boolean" },
              },
            },
          },
          {
            name: "get_subnet_registry",
            description:
              "Query live Finney mainnet service discovery status, publisher hotkeys, and latencies for all 7 CADENCE subnets.",
            inputSchema: { type: "object", properties: {} },
          },
          {
            name: "list_dispatches",
            description: "List recent CADENCE dispatches and provenance receipts generated in this session.",
            inputSchema: { type: "object", properties: {} },
          },
        ],
      },
    });
  }

  if (rpc.method === "tools/call") {
    const toolName = String(rpc.params?.name ?? "");
    const args = (rpc.params?.arguments ?? {}) as Record<string, unknown>;

    if (toolName === "get_subnet_registry") {
      const data = await discoverLiveSubnets(false);
      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        },
      });
    }

    if (toolName === "list_dispatches") {
      const items = listDispatches().map((d) => ({
        id: d.id,
        topic: d.topic,
        assetSymbol: d.assetSymbol,
        createdAt: d.createdAt,
        headline: d.editorial.headline,
        economics: d.economics,
      }));
      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(items, null, 2) }],
        },
      });
    }

    if (toolName === "generate_dispatch") {
      const ip =
        req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        req.headers.get("x-real-ip") ||
        "local";
      const judgeToken = req.headers.get("x-cadence-judge-token") ?? undefined;
      const judgeBypass = isValidJudgeToken(judgeToken);
      const limit = checkRateLimit(ip, judgeToken);
      if (!limit.allowed) {
        return NextResponse.json(
          {
            jsonrpc: "2.0",
            id,
            error: {
              code: -32029,
              message: "Rate limit exceeded. Try again shortly or provide judge token.",
            },
          },
          { status: 429 }
        );
      }

      const dispatch = await runDispatchPipeline({
        beatId: typeof args.beatId === "string" ? args.beatId : undefined,
        customTopic: typeof args.customTopic === "string" ? args.customTopic : undefined,
        forceRefresh: args.forceRefresh === true,
        judgeBypass,
      });
      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(dispatch, null, 2) }],
        },
      });
    }
  }

  return NextResponse.json(
    { jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } },
    { status: 404 }
  );
}
