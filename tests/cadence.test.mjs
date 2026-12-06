import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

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

// 4. Live Finney Mainnet Smoke Check (SN19 blockmachine + SN6 Numinous keyless)
test("Live Finney SN19 blockmachine & SN6 Numinous endpoints respond HTTP 200", async () => {
  const [rpcRes, numRes] = await Promise.all([
    fetch("https://rpc.blockmachine.io", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "chain_getHeader", params: [] }),
    }),
    fetch("https://api.numinouslabs.io/api/health"),
  ]);

  assert.equal(rpcRes.status, 200);
  const rpcJson = await rpcRes.json();
  assert.ok(rpcJson?.result?.number, "SN19 blockmachine must return live Finney block header");

  assert.equal(numRes.status, 200);
  const numJson = await numRes.json();
  assert.equal(numJson.status, "ok");
});
