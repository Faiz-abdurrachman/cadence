import { NextRequest, NextResponse } from "next/server";
import { discoverLiveSubnets } from "@/lib/discovery";
import { hasGammaEd25519Credentials } from "@/lib/btauth";
import { getOperationalStatus } from "@/lib/orchestrator";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const force = req.nextUrl.searchParams.get("refresh") === "1";
  const discovery = await discoverLiveSubnets(force);

  const gammaHotkey = hasGammaEd25519Credentials(
    process.env.BITTENSOR_HOTKEY_SS58,
    process.env.BITTENSOR_ED25519_SEED_HEX
  );
  const serverKeysConfigured = {
    gammaHotkey,
    sn19: true, // Free unsigned
    sn6: true, // Free keyless
    sn51: true, // Free keyless GPU fleet & spot pricing
    sn22: Boolean(process.env.DESEARCH_API_KEY) || gammaHotkey,
    sn91: Boolean(process.env.EPHEMERIS_API_KEY) || gammaHotkey,
    sn64:
      Boolean(process.env.CHUTES_API_KEY) ||
      Boolean(process.env.SAYGM_API_KEY) ||
      Boolean(process.env.ENGY_API_KEY) ||
      gammaHotkey,
    sn28: Boolean(process.env.SAYGM_API_KEY) || gammaHotkey,
    sn53: Boolean(process.env.ENGY_API_KEY) || gammaHotkey,
    sn117: Boolean(process.env.EVERYFRAME_API_KEY) || gammaHotkey,
  };

  const liveKeysCount = [
    serverKeysConfigured.sn19,
    serverKeysConfigured.sn22,
    serverKeysConfigured.sn91,
    serverKeysConfigured.sn6,
    serverKeysConfigured.sn51,
    serverKeysConfigured.sn64,
    serverKeysConfigured.sn117,
  ].filter(Boolean).length;

  const ops = getOperationalStatus();

  return NextResponse.json({
    ok: true,
    finneyRegistryTotal: discovery.finneyRegistryTotal,
    distinctTargetSubnets: discovery.manifests.length,
    bonusEligible: discovery.manifests.length >= 5 ? 10 : 0,
    liveKeysCount,
    serverKeysConfigured,
    dailyBudget: ops.dailyBudget,
    cache: ops.cache,
    manifests: discovery.manifests,
  });
}
