import { randomBytes } from 'node:crypto';
import { NextRequest } from 'next/server';
import { isSpaceId } from '@/lib/demo-session';
import {
  accessRedirect, codeCookie, codeDigest, deviceDigest, fromSameOrigin, personalDashboard, privateCookie, rememberDevice,
} from '@/lib/practice-access';
import { isRole, type Role } from '@/lib/profiles';
import { callRpc } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  const fields = await request.formData().catch(() => null);
  const role = fields?.get('role');
  const code = fields?.get('code');
  const challenge = request.cookies.get(codeCookie)?.value;
  const back = (error: string) => accessRedirect(
    `/verify?role=${typeof role === 'string' && isRole(role) ? role : 'parent'}&error=${error}`,
  );

  if (!isSpaceId(challenge) || typeof code !== 'string' || !/^\d{6}$/.test(code.trim()) || !fromSameOrigin(request)) {
    return back('code');
  }

  try {
    const token = randomBytes(32).toString('hex');
    const verified = await callRpc<{ role: Role } | null>('consume_practice_email_code', {
      challenge_id: challenge, digest: codeDigest(challenge, code.trim()), next_device_hash: deviceDigest(token),
    });
    if (!verified) return back('code');

    const response = accessRedirect(personalDashboard(verified.role));
    rememberDevice(response, request, verified.role, token);
    response.cookies.set(codeCookie, '', privateCookie(request, '/verify', 0));
    return response;
  } catch {
    console.error('Could not complete email access');
    return back('unavailable');
  }
}
