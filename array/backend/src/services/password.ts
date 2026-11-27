import crypto from 'node:crypto';

const KEY_LENGTH = 64;

export function hash_password(password: string): string {
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, KEY_LENGTH);
  return `${salt.toString('hex')}:${derived.toString('hex')}`;
}

export function verify_password(password: string, stored: string): boolean {
  const [salt_hex, hash_hex] = stored.split(':');
  if (!salt_hex || !hash_hex) return false;
  const expected = Buffer.from(hash_hex, 'hex');
  const actual = crypto.scryptSync(password, Buffer.from(salt_hex, 'hex'), expected.length);
  return crypto.timingSafeEqual(expected, actual);
}

export const DUMMY_HASH = hash_password('dummy_password_for_timing');
