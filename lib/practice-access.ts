import 'server-only';
import { createHash, createHmac } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { profiles, type Role } from './profiles';
import { readRows } from './supabase';

export const codeCookie = 'practice_email_challenge';
const deviceDays = 30;

export type PracticeProfile = { email: string; workspaceId: string };

export function normalizeEmail(value: FormDataEntryValue | null) {
  if (typeof value !== 'string') return null;
  const address = value.trim().toLowerCase();
  const valid = /^[^\s@",;:()<>\[\]\\]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i;
  return address.length <= 254 && valid.test(address) ? address : null;
}

export function personalDashboard(role: Role) {
  return `${profiles[role].dashboard}?personal=1` as const;
}

// Keep the browser's hostname so a code requested on 127.0.0.1 keeps its cookie.
export function accessRedirect(path: `/${string}`) {
  return new NextResponse(null, { status: 303, headers: { Location: path } });
}

export function fromSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host') ?? request.nextUrl.host;
  return origin === `https://${host}` || origin === `http://${host}`;
}

export function privateCookie(request: NextRequest, path: string, maxAge: number) {
  return {
    httpOnly: true,
    secure: request.nextUrl.protocol === 'https:' || process.env.VERCEL === '1',
    sameSite: 'lax' as const,
    path,
    maxAge,
  };
}

export function codeDigest(challenge: string, code: string) {
  const secret = process.env.EMAIL_CODE_SECRET;
  if (!secret || secret.length < 32) throw new Error('Email code secret is not configured');
  return createHmac('sha256', secret).update(`${challenge}:${code}`).digest('hex');
}

export function deviceDigest(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

function deviceCookie(role: Role) {
  return `practice_${role}_device`;
}

export function readDeviceToken(role: Role) {
  const token = cookies().get(deviceCookie(role))?.value;
  return token && /^[0-9a-f]{64}$/.test(token) ? token : null;
}

export function rememberDevice(response: NextResponse, request: NextRequest, role: Role, token: string) {
  response.cookies.set(deviceCookie(role), token, privateCookie(request, '/', 60 * 60 * 24 * deviceDays));
}

export async function verifyDevice(token: string): Promise<PracticeProfile | null> {
  const [device] = await readRows<{ email: string; practice_profiles: { workspace_id: string } }>('practice_devices', {
    token_hash: `eq.${deviceDigest(token)}`,
    expires_at: `gt.${new Date().toISOString()}`,
    select: 'email,practice_profiles(workspace_id)',
  });
  return device ? { email: device.email, workspaceId: device.practice_profiles.workspace_id } : null;
}

export async function readPracticeProfile(role: Role) {
  const token = readDeviceToken(role);
  return token ? verifyDevice(token) : null;
}

// A kid session only selects an existing practice portfolio. It never verifies a parent.
const kidCookie = 'grovo_kid_space';

export function rememberKid(response: NextResponse, request: NextRequest, email: string) {
  const payload = Buffer.from(email).toString('base64url') + '.' + (Date.now() + 86400000);
  response.cookies.set(kidCookie, payload + '.' + codeDigest('kid-space', payload), privateCookie(request, '/', 86400));
}

export function readKidProfile() {
  const value = cookies().get(kidCookie)?.value;
  if (!value) return null;
  const [data, expiry, signature, extra] = value.split('.');
  if (extra !== undefined || !data || !(Number(expiry) > Date.now()) ||
      signature !== codeDigest('kid-space', data + '.' + expiry)) return null;
  const email = normalizeEmail(Buffer.from(data, 'base64url').toString());
  return email ? { email } : null;
}
