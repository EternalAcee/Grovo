import { NextRequest } from 'next/server';
import { sendParentCode } from '@/lib/parent-auth';
import {
  accessRedirect, fromSameOrigin, normalizeEmail, personalDashboard,
  rememberKid,
} from '@/lib/practice-access';
import { isRole, parentDemoCode, parentDemoPath, profiles } from '@/lib/profiles';
import { readRows } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  const fields = await request.formData().catch(() => null);
  const role = fields?.get('role');

  if (typeof role !== 'string' || !isRole(role)) {
    return accessRedirect('/');
  }

  const back = (error: string) => accessRedirect(`/${role}?error=${error}`);
  if (!fromSameOrigin(request)) return back('email');
  const input = fields?.get('email') ?? null;
  if (role === 'parent' && typeof input === 'string' && input.trim() === parentDemoCode) {
    return accessRedirect(parentDemoPath);
  }
  const address = normalizeEmail(input);
  if (!address) return back('email');
  if (role === 'kid' && address === profiles[role].email) return accessRedirect(profiles[role].dashboard);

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

    return await sendParentCode(request, address);
  } catch {
    console.error('Could not start email access');
    return back('unavailable');
  }
}
