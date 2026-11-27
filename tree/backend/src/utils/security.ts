import crypto from "node:crypto";

const KEY_LENGTH = 64;

export const hash_password = (password: string): string => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, KEY_LENGTH).toString("hex");
  return `${salt}:${derived}`;
};

export const verify_password = (password: string, stored: string): boolean => {
  const [salt, expected] = stored.split(":");
  if (!salt || !expected) return false;
  const derived = crypto.scryptSync(password, salt, KEY_LENGTH);
  const expected_buffer = Buffer.from(expected, "hex");
  return expected_buffer.length === derived.length && crypto.timingSafeEqual(derived, expected_buffer);
};

export const new_session_token = (): string => crypto.randomBytes(32).toString("base64url");

export const hash_token = (token: string): string => crypto.createHash("sha256").update(token).digest("hex");
