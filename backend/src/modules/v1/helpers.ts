import { createHash, randomBytes } from "node:crypto";

const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

export function generateReference(prefix: "GRV-A" | "GRV-B"): string {
  let chars = "";
  const bytes = randomBytes(8);
  for (let i = 0; i < 8; i++) {
    chars += CROCKFORD_ALPHABET[bytes[i]! % CROCKFORD_ALPHABET.length];
  }
  return `${prefix}-${chars.slice(0, 4)}-${chars.slice(4, 8)}`;
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(ip || "127.0.0.1").digest("hex").slice(0, 32);
}
