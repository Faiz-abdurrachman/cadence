import crypto from "node:crypto";

/**
 * Normative Bittensor SDK v11 `btauth/1` signed-request helper (RFC 8032 Ed25519).
 * Spec: https://www.bittensor.com/llms.mdx/docs/guides/signed-requests/content.md
 *
 * Wire format (8 lines joined by \n, no trailing newline):
 *   btauth/1
 *   <scheme: "ed25519" | "sr25519">
 *   <HTTP METHOD uppercase>
 *   <raw_path_plus_query percent-encoded>
 *   <sha256 hex lowercase of raw body bytes>
 *   <nonce decimal nanoseconds string>
 *   <sender hotkey ss58>
 *   <receiver hotkey ss58 or "-">
 */

const ED25519_PKCS8_PREFIX = Buffer.from("302e020100300506032b657004220420", "hex");

export interface BtAuthSignParams {
  scheme: "ed25519";
  method: string;
  rawPathAndQuery: string;
  body: Buffer | Uint8Array | string;
  senderHotkeySs58: string;
  receiverHotkeySs58?: string;
  seedHex: string;
  nonceNs?: string;
}

export function buildBtAuthPayload(params: {
  scheme: "ed25519" | "sr25519";
  method: string;
  rawPathAndQuery: string;
  body: Buffer | Uint8Array | string;
  nonceNs: string;
  senderHotkeySs58: string;
  receiverHotkeySs58?: string;
}): string {
  const bodyBuf =
    typeof params.body === "string"
      ? Buffer.from(params.body, "utf8")
      : Buffer.from(params.body);
  const bodySha256 = crypto.createHash("sha256").update(bodyBuf).digest("hex");

  return [
    "btauth/1",
    params.scheme,
    params.method.toUpperCase(),
    params.rawPathAndQuery,
    bodySha256,
    params.nonceNs,
    params.senderHotkeySs58,
    params.receiverHotkeySs58 ?? "-",
  ].join("\n");
}

export function generateNanosecondNonce(): string {
  // Uses BigInt so nanosecond timestamps never lose precision beyond Number.MAX_SAFE_INTEGER
  const ms = BigInt(Date.now());
  const subMs = BigInt(process.hrtime.bigint() % 1_000_000n);
  return (ms * 1_000_000n + subMs).toString();
}

export function signBtAuthEd25519(params: BtAuthSignParams): Record<string, string> {
  const cleanSeed = params.seedHex.replace(/^0x/i, "").trim();
  if (cleanSeed.length !== 64) {
    throw new Error("BITTENSOR_ED25519_SEED_HEX must be a 32-byte (64 hex char) Ed25519 seed.");
  }
  const nonceNs = params.nonceNs ?? generateNanosecondNonce();
  const payload = buildBtAuthPayload({
    scheme: "ed25519",
    method: params.method,
    rawPathAndQuery: params.rawPathAndQuery,
    body: params.body,
    nonceNs,
    senderHotkeySs58: params.senderHotkeySs58,
    receiverHotkeySs58: params.receiverHotkeySs58,
  });

  const pkcs8Der = Buffer.concat([ED25519_PKCS8_PREFIX, Buffer.from(cleanSeed, "hex")]);
  const privateKey = crypto.createPrivateKey({
    key: pkcs8Der,
    format: "der",
    type: "pkcs8",
  });

  const sig = crypto.sign(null, Buffer.from(payload, "utf8"), privateKey);
  const headers: Record<string, string> = {
    "X-Bittensor-Version": "1",
    "X-Bittensor-Hotkey": params.senderHotkeySs58,
    "X-Bittensor-Nonce": nonceNs,
    "X-Bittensor-Crypto": "ed25519",
    "X-Bittensor-Signature": `0x${sig.toString("hex")}`,
  };

  if (params.receiverHotkeySs58) {
    headers["X-Bittensor-Receiver"] = params.receiverHotkeySs58;
  }

  return headers;
}

export function hasGammaEd25519Credentials(hotkeySs58?: string, seedHex?: string): boolean {
  if (!hotkeySs58 || !seedHex) return false;
  const clean = seedHex.replace(/^0x/i, "").trim();
  return hotkeySs58.length >= 40 && /^[0-9a-fA-F]{64}$/.test(clean);
}
