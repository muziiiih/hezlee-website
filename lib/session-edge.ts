export const SESSION_COOKIE = "hezlee_session";
export const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 days

export interface HezleeSessionUser {
  id: string;
  email: string;
  name?: string;
  provider: "google" | "email_otp";
  exp: number;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signSessionToken(
  user: Omit<HezleeSessionUser, "exp">,
  secret: string
): Promise<string> {
  const payload: HezleeSessionUser = {
    ...user,
    exp: Date.now() + SESSION_MAX_AGE_SEC * 1000,
  };
  const encodedPayload = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(encodedPayload)
  );
  return `${encodedPayload}.${toBase64Url(new Uint8Array(sig))}`;
}

export async function verifySessionToken(
  token: string | undefined | null,
  secret: string | undefined
): Promise<HezleeSessionUser | null> {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  try {
    const [encodedPayload, encodedSig] = parts;
    const key = await importHmacKey(secret);
    const sigBytes = fromBase64Url(encodedSig);
    const sigBuffer = new ArrayBuffer(sigBytes.byteLength);
    new Uint8Array(sigBuffer).set(sigBytes);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBuffer,
      new TextEncoder().encode(encodedPayload)
    );
    if (!valid) return null;

    const json = new TextDecoder().decode(fromBase64Url(encodedPayload));
    const parsed = JSON.parse(json) as HezleeSessionUser;
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}
