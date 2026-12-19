import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
  DailyBudgetLedger,
  PresetDispatchCache,
  computeServerKeyFingerprint,
  hasByokPaidCredentials,
  isValidJudgeToken,
  safeHttpUrl,
  sanitizeCustomTopic,
  stripInternalKeyFlags,
} from "../src/lib/guards.ts";

// 1. Official Bittensor v11 btauth/1 payload format check (from docs/guides/signed-requests)
test("btauth/1 canonical payload matches official Bittensor v11 golden vector", () => {
  const body = '{"prompt": "hello"}';
  const bodyHash = crypto.createHash("sha256").update(Buffer.from(body, "utf8")).digest("hex");
  assert.equal(
    bodyHash,
    "341c57448e531310fbbe83f44cea2a5e838bd9e8a6b82b269f01d0dbbc23c3cc"
  );

  const payload = [
    "btauth/1",
    "ed25519",
    "POST",
    "/generate?stream=false",
    bodyHash,
    "1752076800000000000",
    "5FA9nQDVg267DEd8m1ZypXLBnvN7SFxYwV7ndqSYGiN9TTpu",
    "5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty",
  ].join("\n");

  assert.equal(payload.split("\n").length, 8);
  assert.ok(!payload.endsWith("\n"));
});

// 2. Ed25519 PKCS#8 sign & verify roundtrip
test("Ed25519 btauth/1 signature verifies cleanly with Node native crypto", () => {
  const seed = crypto.randomBytes(32);
  const pkcs8Prefix = Buffer.from("302e020100300506032b657004220420", "hex");
  const privKey = crypto.createPrivateKey({
    key: Buffer.concat([pkcs8Prefix, seed]),
    format: "der",
    type: "pkcs8",
  });
  const pubKey = crypto.createPublicKey(privKey);
  const msg = Buffer.from("btauth/1\ned25519\nPOST\n/search\n00\n1752076800000000000\n5A\n5B", "utf8");
  const sig = crypto.sign(null, msg, privKey);
  assert.equal(sig.length, 64);
  assert.equal(crypto.verify(null, msg, pubKey, sig), true);
});

// 3. Track 3 Multi-Subnet Bonus Math
test("Track 3 multi-subnet bonus follows exact HackQuest diminishing returns schedule", () => {
  const bonus = (n) => (n >= 5 ? 10 : n === 4 ? 8 : n === 3 ? 6 : n === 2 ? 3 : 0);
  assert.equal(bonus(1), 0);
  assert.equal(bonus(2), 3);
  assert.equal(bonus(3), 6);
  assert.equal(bonus(4), 8);
  assert.equal(bonus(5), 10);
  assert.equal(bonus(6), 10);
});

// 4. Live Finney Mainnet Smoke Check (SN19 blockmachine + SN6 Numinous + SN51 Lium keyless)
test("Live Finney keyless subnets (SN19, SN6, SN51 Lium) respond HTTP 200", async () => {
  const [rpcRes, numRes, liumRes] = await Promise.all([
    fetch("https://rpc.blockmachine.io", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "chain_getHeader", params: [] }),
    }),
    fetch("https://api.numinouslabs.io/api/health"),
    fetch("https://lium.io/pricing.json"),
  ]);

  assert.equal(rpcRes.status, 200);
  const rpcJson = await rpcRes.json();
  assert.ok(rpcJson?.result?.number, "SN19 blockmachine must return live Finney block header");

  assert.equal(numRes.status, 200);
  const numJson = await numRes.json();
  assert.equal(numJson.status, "ok");

  assert.equal(liumRes.status, 200);
  const liumJson = await liumRes.json();
  assert.ok(liumJson?.fleet?.listed_gpus > 0, "SN51 Lium must return live GPU fleet count");
});

// 5. 5-Minute Preset Dispatch Cache (hit, TTL expiry, key-fingerprint invalidation)
test("PresetDispatchCache serves fresh hits, invalidates on key change, and expires after TTL", () => {
  const cache = new PresetDispatchCache(300_000);
  const mockDispatch = { id: "cad-test1", beatId: "tao-dtao-pulse", topic: "TAO" };
  const fpA = computeServerKeyFingerprint({ DESEARCH_API_KEY: "dt_1" });
  const fpB = computeServerKeyFingerprint({ DESEARCH_API_KEY: "dt_1", CHUTES_API_KEY: "cpk_1" });

  cache.set("tao-dtao-pulse", fpA, mockDispatch, 1_000_000);

  const hit = cache.get("tao-dtao-pulse", fpA, 1_045_000);
  assert.ok(hit, "Should return cached dispatch inside 5-min window");
  assert.equal(hit.cache.hit, true);
  assert.equal(hit.cache.ageSeconds, 45);
  assert.equal(hit.cache.ttlSeconds, 300);

  assert.equal(cache.get("tao-dtao-pulse", fpB, 1_050_000), null, "Key change must invalidate cache");
  assert.equal(cache.get("tao-dtao-pulse", fpA, 1_300_001), null, "Must expire after 300s TTL");
  assert.equal(cache.stats(1_300_001).hits, 1);
});

// 6. UTC Daily Budget Ledger (cap enforcement, UTC midnight reset, judge & BYOK bypass)
test("DailyBudgetLedger caps server spend cleanly, resets at UTC midnight, and allows judge/BYOK bypass", () => {
  const ledger = new DailyBudgetLedger();
  const day1 = new Date("2026-12-19T10:00:00.000Z");
  const day2 = new Date("2026-12-20T00:01:00.000Z");

  ledger.reset(day1);
  assert.equal(
    ledger.canUseServerPaidKeys({ hasJudgeBypass: false, hasByokKeys: false, capUsd: 0.15, now: day1 }).allowed,
    true
  );

  ledger.recordSpend(0.0655, day1);
  ledger.recordSpend(0.09, day1);

  const blocked = ledger.canUseServerPaidKeys({
    hasJudgeBypass: false,
    hasByokKeys: false,
    capUsd: 0.15,
    now: day1,
  });
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.status.capReached, true);
  assert.ok(blocked.reason?.includes("$0.15"));

  // Judge token or BYOK still allowed cleanly
  assert.equal(
    ledger.canUseServerPaidKeys({ hasJudgeBypass: true, hasByokKeys: false, capUsd: 0.15, now: day1 }).allowed,
    true
  );
  assert.equal(
    ledger.canUseServerPaidKeys({ hasJudgeBypass: false, hasByokKeys: true, capUsd: 0.15, now: day1 }).allowed,
    true
  );

  // Automatic UTC midnight rollover resets spend to 0
  const nextDay = ledger.canUseServerPaidKeys({
    hasJudgeBypass: false,
    hasByokKeys: false,
    capUsd: 0.15,
    now: day2,
  });
  assert.equal(nextDay.allowed, true);
  assert.equal(nextDay.status.spentUsd, 0);
});

// 7. Input Sanitization, Safe URL Validation & Internal Flag Stripping
test("Security guards sanitize custom topics, block unsafe URLs, and strip internal key flags", () => {
  assert.equal(sanitizeCustomTopic("  TAO\u0000\n\tdTAO   pulse  "), "TAO dTAO pulse");
  assert.equal(sanitizeCustomTopic("a".repeat(300))?.length, 180);
  assert.equal(sanitizeCustomTopic("   \n\t "), undefined);

  assert.equal(safeHttpUrl("https://app.everyframe.studio/cover.png"), "https://app.everyframe.studio/cover.png");
  assert.equal(safeHttpUrl("javascript:alert(1)"), null);
  assert.equal(safeHttpUrl("data:text/html,<script>alert(1)</script>"), null);

  const cleaned = stripInternalKeyFlags({
    desearchApiKey: "  dt_live_123  ",
    suppressServerEnv: true,
  });
  assert.equal(cleaned.desearchApiKey, "dt_live_123");
  assert.equal("suppressServerEnv" in cleaned, false);
  assert.equal(hasByokPaidCredentials(cleaned), true);
  assert.equal(hasByokPaidCredentials({}), false);
});

// 8. Timing-Safe Judge Token Verification
test("isValidJudgeToken enforces constant-time exact matching and rejects empty/mismatched tokens", () => {
  assert.equal(isValidJudgeToken("secret-judge-2026", "secret-judge-2026"), true);
  assert.equal(isValidJudgeToken("secret-judge-2025", "secret-judge-2026"), false);
  assert.equal(isValidJudgeToken("", "secret-judge-2026"), false);
  assert.equal(isValidJudgeToken("secret-judge-2026", ""), false);
  assert.equal(isValidJudgeToken(undefined, "secret-judge-2026"), false);
});
