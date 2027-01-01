import { createClient } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { fromSameOrigin, normalizeEmail, readKidProfile, rememberKid, signCookie } from '@/lib/practice-access';
import { activitySummary } from '@/app/parent/dashboard/activity';
import type { Activity } from '@/app/parent/dashboard/space';
import { readOnboarding, type KidProfile, type KidSpace } from '../profile';

type Row = { kid_profile: KidProfile | null; activity: Activity[] };
const missing = 'Email not found. Ask your parent to create a space for you.';
const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  if (!fromSameOrigin(request)) return fail(403, 'Refresh the page and try again.');
  const body = await request.json().catch(() => null);
  if (!body || !['open', 'load', 'finish'].includes(body.op)) return fail(400, 'Try again.');
  try {
    const open = body.op === 'open';
    const email = open ? normalizeEmail(body.email) : readKidProfile()?.email;
    if (!email) return open ? fail(404, missing) : fail(401, 'Enter your email again to open your space.');

    const db = createClient(process.env.SUPABASE_URL!, (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)!, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (url, options) => fetch(url, { ...options, cache: 'no-store' }) },
    });
    const table = () => db.from('parent_dashboards');
    const fields = 'kid_profile,activity';
    const { data, error } = await table().select(fields).eq('settings->>email', email).maybeSingle<Row>();
    if (error) throw error;
    if (!data) return fail(404, missing);

    const scope = signCookie('kid-onboarding', email);
    let row = data;
    if (body.op === 'finish') {
      if (body.scope !== scope) return fail(409, 'Your space changed. Enter your email again.');
      const profile = readOnboarding(body.profile);
      if (!profile) return fail(400, 'Check your name, age, goal, and interests.');
      if (!row.kid_profile) {
        const saved = await table().update({ kid_profile: profile }).eq('settings->>email', email)
          .is('kid_profile', null).select(fields).maybeSingle<Row>();
        if (saved.error) throw saved.error;
        if (saved.data) {
          row = saved.data;
        } else {
          const current = await table().select(fields).eq('settings->>email', email).maybeSingle<Row>();
          if (current.error) throw current.error;
          if (!current.data) return fail(404, missing);
          row = current.data;
        }
      }
    }

    const { lessons, streak, days } = activitySummary(row.activity);
    const result: KidSpace = {
      scope, profile: row.kid_profile, lessons, streak,
      portfolioCents: days.flatMap(day => day.values).at(-1) ?? null,
    };
    const response = NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
    if (open) rememberKid(response, request, email);
    return response;
  } catch {
    return fail(503, 'Could not open your space right now. Please try again.');
  }
}
