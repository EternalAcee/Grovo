import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { maximumChildAge, minimumChildAge } from '@/lib/child-age';
import { demoCookie, isSpaceId, readDemoSession } from '@/lib/demo-session';
import { practiceAssets } from '@/lib/practice-assets';
import { readParent } from '@/lib/parent-auth';
import { signCookie, accessRedirect, fromSameOrigin, normalizeEmail } from '@/lib/practice-access';
import { profiles } from '@/lib/profiles';
import { callRpc, SupabaseError } from '@/lib/supabase';

function problem(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

function field(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === 'string' ? value.trim() : '';
}

function cents(amount: string) {
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(amount)) return null;
  const [whole, fraction = ''] = amount.split('.');
  const value = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return Number.isInteger(value) && value > 0 && value <= 2_147_483_647 ? value : null;
}

async function createSpace(request: NextRequest, form: FormData, session: string | null, parentEmail?: string) {
  const name = field(form, 'name');
  const email = normalizeEmail(form.get('email'));
  const age = Number(field(form, 'age'));

  if (!name || name.length > 80) return problem('Enter a child’s name up to 80 characters.');
  if (!email) return problem('Enter a valid child email address.');
  if (!Number.isInteger(age) || age < minimumChildAge || age > maximumChildAge) {
    return problem(`Enter an age from ${minimumChildAge} to ${maximumChildAge}.`);
  }
  if (email === profiles.kid.email || email === profiles.parent.email) {
    return problem('That email already belongs to the demo family.', 409);
  }
  if (email === parentEmail) return problem('Enter your child’s email address instead of your own.', 409);

  const demoSession = session ?? randomUUID();
  const id = await callRpc<string>('create_demo_child', {
    demo_session: demoSession, child_name: name, child_email: email, child_age: age,
  });
  const response = NextResponse.json({ id }, { status: 201 });
  if (!session) {
    response.cookies.set(demoCookie, demoSession + '.' + signCookie('demo', demoSession), {
      httpOnly: true,
      secure: request.nextUrl.protocol === 'https:' || process.env.VERCEL === '1',
      sameSite: 'lax',
      path: '/parent',
      maxAge: 60 * 60 * 24 * 7,
    });
  }
  return response;
}

async function setKey(form: FormData, session: string | null) {
  const spaceId = field(form, 'space');
  const selected = new Set(form.getAll('assets'));
  const assets = practiceAssets.filter((asset) => selected.has(asset));
  const trade = cents(field(form, 'trade'));
  const budget = cents(field(form, 'budget'));
  const rules = field(form, 'rules');

  if (!session || !isSpaceId(spaceId)) return problem('Open the child’s space and try again.', 404);
  if (!assets.length || assets.length !== selected.size) return problem('Choose at least one available investment.');
  if (trade === null || budget === null) return problem('Enter positive limits with at most two decimal places.');
  if (budget < trade) return problem('The total budget must cover the maximum per trade.');
  if (!rules || rules.length > 500) return problem('Enter up to 500 characters of rules for this Key.');

  await callRpc<void>('set_demo_key', {
    demo_session: session, child_space: spaceId, assets, max_trade: trade, total_budget: budget, rules,
  });
  return NextResponse.json({ id: spaceId });
}

export async function POST(request: NextRequest) {
  if (!fromSameOrigin(request)) return problem('Open the dashboard and try again.', 403);

  const form = await request.formData().catch(() => null);
  if (!form) return problem('Enter the form details and try again.');
  const action = field(form, 'action');

  try {
    const personal = request.nextUrl.searchParams.get('demo') !== '1';
    const profile = personal ? await readParent() : null;
    if (personal && !profile) return accessRedirect('/parent');

    const session = profile?.workspaceId ?? readDemoSession();
    if (action === 'create-space') return await createSpace(request, form, session, profile?.email);
    if (action === 'set-key') return await setKey(form, session);
    return problem('Select a dashboard action.');
  } catch (error) {
    if (error instanceof SupabaseError && error.code === '23505') {
      return problem(action === 'create-space' ? 'A child’s space already uses that email.' : 'This child already has a Key.', 409);
    }
    if (error instanceof SupabaseError && error.code === 'P0002') return problem('That child’s space is unavailable.', 404);
    console.error('Parent dashboard action failed', error instanceof Error ? error.message : 'Unknown error');
    return problem('The dashboard could not save your changes. Try again.', 503);
  }
}
