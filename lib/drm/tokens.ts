import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

const secret = process.env.DRM_TOKEN_SECRET ?? "";
if (secret.length < 32) {
  throw new Error("DRM_TOKEN_SECRET must be set and at least 32 characters long");
}

export type ContentToken = {
  uid: string; // user id
  cid: string; // content id
  exp: number; // unix seconds
  jti: string; // token id (used by the audit log)
};

const encode = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString("base64url");

function sign(payload: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

/** Issue a short-lived, user-bound token after a successful entitlement check. */
export function issueContentToken(
  userId: string,
  contentId: string,
  ttlSeconds = 300,
): { token: string; tokenId: string } {
  const jti = randomUUID();
  const payload: ContentToken = {
    uid: userId,
    cid: contentId,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    jti,
  };
  const encoded = encode(payload);
  return { token: `${encoded}.${sign(encoded)}`, tokenId: jti };
}

/** Verify signature, expiry and shape. Returns null for any invalid token. */
export function verifyContentToken(token: string): ContentToken | null {
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  const expected = Buffer.from(sign(encoded));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (
      typeof payload.uid !== "string" ||
      typeof payload.cid !== "string" ||
      typeof payload.jti !== "string" ||
      typeof payload.exp !== "number" ||
      payload.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return payload as ContentToken;
  } catch {
    return null;
  }
}
