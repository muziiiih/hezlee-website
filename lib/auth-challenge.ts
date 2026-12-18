import { createCipheriv, createDecipheriv, createHash, randomInt, randomBytes } from "crypto";

const COOKIE = "hezlee_auth_challenge";
function key() {
  const secret = process.env.AUTH_CHALLENGE_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_CHALLENGE_SECRET must be at least 32 characters");
  return createHash("sha256").update(secret).digest();
}
export function createOtp() { return String(randomInt(0, 1000000)).padStart(6, "0"); }
export function hashOtp(otp: string) { return createHash("sha256").update(otp).digest("hex"); }
export function sealChallenge(data: object) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(data), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64url");
}
export function openChallenge(value: string) {
  const raw = Buffer.from(value, "base64url");
  if (raw.length < 29) throw new Error("Invalid challenge");
  const decipher = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  return JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8"));
}
export const challengeCookie = COOKIE;
