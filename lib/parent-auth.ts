import 'server-only';
import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';
import { createSupabaseClient, callRpc, readRows, ensureParentProfile } from './supabase';
import { accessRedirect, normalizeEmail, privateCookie, signCookie } from './practice-access';

const pending = 'grovo_parent_pending';

export function parentClient(writable = false) {
  const jar = cookies();
  return createSupabaseClient({
    getAll: () => jar.getAll(),
    setAll(items) {
      // Middleware persists refreshed tokens for read-only server components.
      if (writable) for (const { name, value, options } of items) jar.set(name, value, options);
    },
  });
}

export function pendingParent() {
  const [data, timestamp, signature] = cookies().get(pending)?.value.split('.') ?? [];
  if (!data || !timestamp || signature !== signCookie('parent', data + '.' + timestamp)) return null;
  const email = normalizeEmail(Buffer.from(data, 'base64url').toString());
  const sent = Number(timestamp);
  return email && Date.now() - sent < 3600000 ? { email, sent } : null;
}

export function otpError(error: { status?: number; code?: string }) {
  if (error.status === 429 || error.code?.includes('rate_limit')) return 'limit';
  if (error.code === 'otp_expired') return 'expired';
  if (error.code === 'email_address_not_authorized') return 'restricted';
  if (error.code === 'email_address_invalid') return 'email';
  return error.status === 400 || error.status === 403 ? 'code' : 'unavailable';
}

export async function sendParentCode(request: NextRequest, email: string, resend = false) {
  const previous = pendingParent();
  if (previous?.email === email && Date.now() - previous.sent < 60000) {
    return accessRedirect('/verify?error=wait');
  }
  const { error } = await parentClient(true).auth.signInWithOtp({ email });
  if (error) {
    const reason = otpError(error);
    const deliveryError = error.status === 500 || reason === 'code' ? 'delivery' : reason;
    return accessRedirect(`/${resend ? 'verify' : 'parent'}?error=${deliveryError}`);
  }
  const payload = Buffer.from(email).toString('base64url') + '.' + Date.now();
  const response = accessRedirect('/verify');
  response.cookies.set(pending, payload + '.' + signCookie('parent', payload), privateCookie(request, '/', 3600));
  return response;
}

export function clearPending() {
  cookies().delete(pending);
}

export async function readParent() {
  const { data: { user }, error } = await parentClient().auth.getUser();
  if (error || !user?.email_confirmed_at || !user.email) return null;
  const email = normalizeEmail(user.email);
  if (!email) return null;
  const lookup = () => readRows<{ workspace_id: string }>('practice_profiles', {
    email: 'eq.' + email, select: 'workspace_id', limit: '1',
  });
  let [row] = await lookup();
  if (!row) {
    // A valid session can survive a failed first workspace setup.
    await prepareParent(email);
    [row] = await lookup();
  }
  return row ? { email, workspaceId: row.workspace_id } : null;
}

// Preserve existing workspaces and make first sign-in safe under concurrent requests.
export async function prepareParent(email: string) {
  await ensureParentProfile(email);
  await callRpc('prepare_practice_workspace', { profile_email: email, profile_role: 'parent' });
}
