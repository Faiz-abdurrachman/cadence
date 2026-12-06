import { NextRequest } from "next/server";
import { checkRateLimit, runDispatchPipeline } from "@/lib/orchestrator";
import type { RuntimeKeys, StreamEvent } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";
  const judgeToken = req.headers.get("x-cadence-judge-token") ?? undefined;
  const limit = checkRateLimit(ip, judgeToken);

  if (!limit.allowed) {
    return new Response(
      JSON.stringify({ error: "Rate limit exceeded. Try again shortly or provide BYOK keys." }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  let body: {
    beatId?: string;
    customTopic?: string;
    keys?: RuntimeKeys;
  } = {};

  try {
    body = await req.json();
  } catch {
    // Allow empty POST body defaulting to BEAT-01
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: StreamEvent) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        } catch {
          // Client closed stream
        }
      };

      try {
        await runDispatchPipeline({
          beatId: body.beatId,
          customTopic: body.customTopic,
          keys: body.keys,
          onEvent: send,
        });
      } catch (err) {
        send({
          type: "error",
          message: err instanceof Error ? err.message : "Pipeline execution failed",
        });
      } finally {
        try {
          controller.close();
        } catch {}
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-RateLimit-Remaining": String(limit.remaining),
    },
  });
}
