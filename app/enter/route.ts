import { randomInt, randomUUID } from 'node:crypto';
import { NextRequest } from 'next/server';
import { mailerSendSender } from '@/lib/mailersend';
import {
  accessRedirect, codeCookie, codeDigest, fromSameOrigin, normalizeEmail, personalDashboard, privateCookie,
  rememberKid, readDeviceToken, rememberDevice, verifyDevice,
} from '@/lib/practice-access';
import { isRole, profiles } from '@/lib/profiles';
import { callRpc, readRows } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  const fields = await request.formData().catch(() => null);
  const role = fields?.get('role');

  if (typeof role !== 'string' || !isRole(role)) {
    return accessRedirect('/');
  }

  const address = normalizeEmail(fields?.get('email') ?? null);
  const back = (error: string) => accessRedirect(`/${role}?error=${error}`);
  if (!address || !fromSameOrigin(request)) return back('email');
  if (address === profiles[role].email) return accessRedirect(profiles[role].dashboard);

  try {
    if (role === 'kid') {
      const matches = await readRows<{ id: string }>('practice_children', {
        email: 'eq.' + address, select: 'id', limit: '1',
      });
      if (!matches.length) return back('space');
      const response = accessRedirect(personalDashboard('kid'));
      rememberKid(response, request, address);
      return response;
    }

    const token = readDeviceToken('parent');
    if (token && (await verifyDevice(token))?.email === address) {
      const response = accessRedirect(personalDashboard('parent'));
      rememberDevice(response, request, 'parent', token);
      return response;
    }

    const send = mailerSendSender();
    if (!send) return back('unavailable');
    const challenge = randomUUID();
    const code = String(randomInt(1_000_000)).padStart(6, '0');
    const issued = await callRpc<boolean>('issue_practice_email_code', {
      challenge_id: challenge, address, role_name: role, digest: codeDigest(challenge, code),
    });
    if (!issued) return back('wait');
    await send(address, code);

    const response = accessRedirect(`/verify?role=${role}`);
    response.cookies.set(codeCookie, challenge, privateCookie(request, '/verify', 600));
    return response;
  } catch {
    console.error('Could not start email access');
    return back('unavailable');
  }
}
