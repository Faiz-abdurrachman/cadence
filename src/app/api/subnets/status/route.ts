import { NextRequest, NextResponse } from "next/server";
import { discoverLiveSubnets } from "@/lib/discovery";
import { hasGammaEd25519Credentials } from "@/lib/btauth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const force = req.nextUrl.searchParams.get("refresh") === "1";
  const discovery = await discoverLiveSubnets(force);

  const serverKeysConfigured = {
    gammaHotkey: hasGammaEd25519Credentials(
      process.env.BITTENSOR_HOTKEY_SS58,
      process.env.BITTENSOR_ED25519_SEED_HEX
    ),
    sn19: true, // Free unsigned
    sn6: true, // Free keyless
    sn22: Boolean(process.env.DESEARCH_API_KEY),
    sn91: Boolean(process.env.EPHEMERIS_API_KEY),
    sn64: Boolean(process.env.CHUTES_API_KEY),
    sn28: Boolean(process.env.SAYGM_API_KEY),
    sn53: Boolean(process.env.ENGY_API_KEY),
    sn117: Boolean(process.env.EVERYFRAME_API_KEY),
  };

  return NextResponse.json({
    ok: true,
    finneyRegistryTotal: discovery.finneyRegistryTotal,
    distinctTargetSubnets: discovery.manifests.length,
    bonusEligible: discovery.manifests.length >= 5 ? 10 : 0,
    serverKeysConfigured,
    manifests: discovery.manifests,
  });
}
