import "server-only";
import { scrypt, timingSafeEqual } from "node:crypto";

// Checked when no account exists, so response time doesn't reveal which emails do.
const DUMMY_HASH = `scrypt$${"00".repeat(16)}$${"00".repeat(64)}`;

/** Checks a password against "scrypt$<salt hex>$<hash hex>". */
export async function verifyPassword(password: string, stored: string | null | undefined) {
  const [scheme, saltHex, hashHex] = (stored ?? DUMMY_HASH).split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;

  const expected = Buffer.from(hashHex, "hex");
  if (expected.length !== 64) return false;

  const actual = await new Promise<Buffer>((resolve, reject) => {
    scrypt(password, Buffer.from(saltHex, "hex"), 64, (err, key) =>
      err ? reject(err) : resolve(key),
    );
  });
  // A missing hash (no such account, or not set up yet) never matches.
  return timingSafeEqual(actual, expected) && Boolean(stored);
}
