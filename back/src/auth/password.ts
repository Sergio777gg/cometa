import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const deriveKey = promisify(scrypt);

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const key = (await deriveKey(password, salt, 64)) as Buffer;
  return `${salt}:${key.toString('hex')}`;
}

export async function verifyPassword(password: string, hash?: string) {
  const [salt, key] = hash?.split(':') ?? ['0'.repeat(32), '0'.repeat(128)];
  const candidate = (await deriveKey(password, salt, 64)) as Buffer;
  return timingSafeEqual(candidate, Buffer.from(key, 'hex')) && Boolean(hash);
}
