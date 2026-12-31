import { parentDemoCode, parentDemoPath } from '@/lib/profiles';
import type { NextRequest } from 'next/server';
import { accessRedirect, fromSameOrigin, personalDashboard } from '@/lib/practice-access';
import { clearPending, otpError, parentClient, pendingParent, prepareParent, sendParentCode } from '@/lib/parent-auth';

export async function POST(request: NextRequest) {
  if (!fromSameOrigin(request)) return accessRedirect('/parent');
  const fields = await request.formData().catch(() => null);
  const token = fields?.get('code');
  // This public code only opens James's demo and never issues a session.
  if (token === parentDemoCode) return accessRedirect(parentDemoPath);
  const pending = pendingParent();
  if (!pending) return accessRedirect('/parent?error=expired');
  const { email } = pending;
  try {
    if (fields?.get('action') === 'resend') return await sendParentCode(request, email, true);
    if (typeof token !== 'string' || !/^\d{6}$/.test(token)) return accessRedirect('/verify?error=code');
    const { data, error } = await parentClient(true).auth.verifyOtp({ email, token, type: 'email' });
    if (error) return accessRedirect(`/verify?error=${otpError(error)}`);
    if (!data.session || !data.user?.email_confirmed_at || data.user.email?.toLowerCase() !== email) {
      return accessRedirect('/verify?error=code');
    }
    clearPending();
    try {
      await prepareParent(email);
    } catch {
      return accessRedirect('/parent?error=workspace');
    }
    return accessRedirect(personalDashboard('parent'));
  } catch {
    return accessRedirect('/verify?error=unavailable');
  }
}
