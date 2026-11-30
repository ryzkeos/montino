import { db } from '../../infrastructure/database/database_connection.js';

export const MAX_AVATAR_BYTES = 400_000;

const DATA_URL_PATTERN = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

export interface DecodedAvatar {
  mime: string;
  data: Buffer;
}

function matches_signature(mime: string, data: Buffer): boolean {
  if (mime === 'image/jpeg') return data.length > 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
  if (mime === 'image/png') return data.length > 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  return data.length > 12 && data.subarray(0, 4).toString('ascii') === 'RIFF' && data.subarray(8, 12).toString('ascii') === 'WEBP';
}

export function decode_avatar(image: string): DecodedAvatar | null {
  const match = DATA_URL_PATTERN.exec(image);
  if (!match) return null;
  const mime = match[1] as string;
  const data = Buffer.from(match[2] as string, 'base64');
  if (data.length === 0 || data.length > MAX_AVATAR_BYTES || !matches_signature(mime, data)) return null;
  return { mime, data };
}

function build_url(user_id: number, updated_at: string | null): string | null {
  if (!updated_at) return null;
  return `/avatars/${user_id}?v=${Date.parse(updated_at)}`;
}

export function avatar_url_for_user(user_id: number): string | null {
  const row = db
    .prepare('SELECT avatar_updated_at FROM users WHERE id = ? AND avatar_data IS NOT NULL')
    .get(user_id) as { avatar_updated_at: string | null } | undefined;
  return row ? build_url(user_id, row.avatar_updated_at) : null;
}

export function avatar_url_for_person(person_id: number): string | null {
  const row = db
    .prepare('SELECT id, avatar_updated_at FROM users WHERE person_id = ? AND avatar_data IS NOT NULL')
    .get(person_id) as { id: number; avatar_updated_at: string | null } | undefined;
  return row ? build_url(row.id, row.avatar_updated_at) : null;
}
