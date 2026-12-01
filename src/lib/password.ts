import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// Passwords are stored as "scrypt$<salt hex>$<hash hex>" (64-byte scrypt key).
// A student's password_hash may be NULL until they register (sample data).
const KEY_LENGTH = 64;

// Checked when no account exists, so response time doesn't reveal which emails do.
const DUMMY_HASH = `scrypt$${"00".repeat(16)}$${"00".repeat(KEY_LENGTH)}`;

function derive(secret: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(secret, salt, KEY_LENGTH, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

/** Hashes a new password as "scrypt$<salt hex>$<hash hex>". */
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("hex")}$${(await derive(password, salt)).toString("hex")}`;
}

/** Checks a password against "scrypt$<salt hex>$<hash hex>". */
export async function verifyPassword(password: string, stored: string | null | undefined) {
  const [scheme, saltHex, hashHex] = (stored ?? DUMMY_HASH).split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;

  const expected = Buffer.from(hashHex, "hex");
  if (expected.length !== KEY_LENGTH) return false;

  const actual = await derive(password, Buffer.from(saltHex, "hex"));
  // A missing hash (no such account, or not set up yet) never matches.
  return timingSafeEqual(actual, expected) && Boolean(stored);
}
