import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "crypto";
function key() {
  const raw = process.env.API_KEY_ENCRYPTION_SECRET || "";
  if (!/^[a-fA-F0-9]{64}$/.test(raw)) throw new Error("API_KEY_ENCRYPTION_SECRET must be 64 hexadecimal characters.");
  return Buffer.from(raw, "hex");
}
export function encryptSecret(plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return { ciphertext: encrypted.toString("base64"), iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64") };
}
export function decryptSecret(data: {ciphertext:string;iv:string;tag:string}) {
  const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(data.iv, "base64"));
  decipher.setAuthTag(Buffer.from(data.tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(data.ciphertext, "base64")), decipher.final()]).toString("utf8");
}