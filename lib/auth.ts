import type { NextRequest } from 'next/server';

export const SESSION_COOKIE = 'job_board_session';

function bytesToHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function sha256(value: string): Promise<string> {
  return bytesToHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
}

function constantTimeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

export function isAuthConfigured(): boolean {
  return Boolean(process.env.ADMIN_SECRET);
}

export async function createSessionToken(): Promise<string | null> {
  const secret = process.env.ADMIN_SECRET;
  return secret ? sha256(`personal-job-board:${secret}`) : null;
}

export async function verifyAdminSecret(candidate: string): Promise<boolean> {
  const secret = process.env.ADMIN_SECRET;
  if (!secret || !candidate) return false;
  const [candidateHash, secretHash] = await Promise.all([sha256(candidate), sha256(secret)]);
  return constantTimeEqual(candidateHash, secretHash);
}

export async function hasValidSession(req: NextRequest): Promise<boolean> {
  if (!isAuthConfigured()) return process.env.NODE_ENV !== 'production';
  const [actual, expected] = await Promise.all([
    Promise.resolve(req.cookies.get(SESSION_COOKIE)?.value || ''),
    createSessionToken(),
  ]);
  return Boolean(expected && constantTimeEqual(actual, expected));
}

export async function hasValidCronAuthorization(req: NextRequest): Promise<boolean> {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return false;
  const header = req.headers.get('authorization') || '';
  const supplied = header.startsWith('Bearer ') ? header.slice(7) : '';
  const [suppliedHash, expectedHash] = await Promise.all([sha256(supplied), sha256(cronSecret)]);
  return constantTimeEqual(suppliedHash, expectedHash);
}
