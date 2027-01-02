import { createClient } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { fromSameOrigin, normalizeEmail, privateCookie, readKidProfile, rememberKid, signCookie } from '@/lib/practice-access';
import type { Activity } from '@/app/parent/dashboard/space';
import { kidSpace, readOnboarding, type KidProfile } from '../profile';
import { lessons } from '../lessons';

import {bySymbol} from '../preview/market/assets';
import {closeReview} from '../preview/market/portfolio';
import {familyLedger, trade, type FamilySettings} from '../preview/market/family';

type Row = { revision:number; kid_profile: KidProfile | null; activity: Activity[]; settings: FamilySettings; balance_cents: number };
const missing = 'Email not found. Ask your parent to create a space for you.';
const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  if (!fromSameOrigin(request)) return fail(403, 'Refresh the page and try again.');
  const body = await request.json().catch(() => null);
  if (!body || !['open', 'load', 'finish', 'lesson', 'request', 'trade', 'goal', 'research', 'logout', 'closeReview'].includes(body.op)) return fail(400, 'Try again.');
  try {
    if (body.op === 'logout') {
      const response = NextResponse.json({ok:true});
      response.cookies.set('grovo_kid_space','',privateCookie(request,'/',0));
      return response;
    }
    const open = body.op === 'open';
    const email = open ? normalizeEmail(body.email) : readKidProfile()?.email;
    if (!email) return open ? fail(404, missing) : fail(401, 'Enter your email again to open your space.');

    const db = createClient(process.env.SUPABASE_URL!, (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)!, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (url, options) => fetch(url, { ...options, cache: 'no-store' }) },
    });
    const table = () => db.from('parent_dashboards');
    const fields = 'revision,kid_profile,activity,settings,balance_cents';
    const scope = signCookie('kid-onboarding', email);
    if (body.op === 'lesson') {
      if (body.scope !== scope) return fail(409, 'Your space changed. Enter your email again.');
      const lesson = lessons.find(item => item.id === body.id);
      if (!lesson || body.choice !== lesson.quiz[2]) return fail(400, 'Check your answer and try again.');
      const saved = await db.rpc('record_kid_lesson', {
        child_email: email, lesson_id: lesson.id, lesson_topic: lesson.title,
      });
      if (saved.error) return fail(503, 'Could not save this lesson. Please try again.');
    }
    const { data, error } = await table().select(fields).eq('settings->>email', email).maybeSingle<Row>();
    if (error) throw error;
    if (!data) return fail(404, missing);

    let row = data;
    if (body.op === 'closeReview') {
      if(!row.kid_profile || body.scope!==scope || typeof body.id!=='string') return fail(403,'Open your space again.');
      const book=familyLedger(row.settings);
      const market=closeReview(book,body.id);
      if(market!==book){
        const saved=await table().update({settings:{...row.settings,market},revision:row.revision+1})
          .eq('settings->>email',email).eq('revision',row.revision).select(fields).maybeSingle<Row>();
        if(saved.error)throw saved.error;
        if(!saved.data)return fail(409,'Your space changed. Try again.');
        row=saved.data;
      }
    }
    if (body.op === 'goal' || body.op === 'research') {
      if (!row.kid_profile || body.scope !== scope) return fail(403,'Open your space again.');
      if (body.op === 'goal') {
        const profile = readOnboarding({...row.kid_profile,goal:body.goal});
        if (!profile) return fail(400,'Choose a goal or write your own.');
        const saved = await table().update({kid_profile:profile}).eq('settings->>email',email).select(fields).maybeSingle<Row>();
        if (saved.error) throw saved.error;
        if (!saved.data) return fail(404,missing);
        row = saved.data;
      } else {
        const company = body.symbol;
        if (typeof company !== 'string' || !Object.hasOwn(bySymbol,company)) return fail(400,'Choose a company.');
        for (let i=0; !row.activity.some(e=>e.kind==='research' && e.company===company); i++) {
          if(i>=3) return fail(409,'Please reopen the company.');
          // Activity is append-only. Only append if a lesson or another visit hasn't filled this slot.
          const activity = [...row.activity,{kind:'research',company,at:new Date().toISOString()}];
          const saved = await table().update({activity}).eq('settings->>email',email)
            .is('activity->'+row.activity.length,null).select(fields).maybeSingle<Row>();
          if (saved.error) throw saved.error;
          if (saved.data) {row=saved.data; break;}
          const fresh = await table().select(fields).eq('settings->>email',email).maybeSingle<Row>();
          if(fresh.error) throw fresh.error;
          if(!fresh.data) return fail(404,missing);
          row=fresh.data;
        }
      }
    }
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

    if (body.op === 'request' || body.op === 'trade') {
      if(!row.kid_profile || body.scope !== scope) return fail(403,'Open your space again.');
      const conflict = () => fail(409,'Your balance or Key changed. Review the details and try again.');
      if (body.revision !== row.revision) return conflict();
      const result = trade(body,{...row.settings,cents:row.balance_cents},familyLedger(row.settings));
      if ('error' in result) return fail(400,result.error);
      // Compare the revision in the same write that spends cash and consumes an approval.
      const saved = await table().update({
        settings:{...row.settings,market:result.book}, balance_cents:result.balance, revision:row.revision+1,
      }).eq('settings->>email',email).eq('revision',row.revision).select(fields).maybeSingle<Row>();
      if(saved.error) throw saved.error;
      if(!saved.data) return conflict();
      row=saved.data;
    }

    const result = kidSpace(scope, row.kid_profile, row.settings, row.balance_cents, row.activity);
    const response = NextResponse.json({...result, revision:row.revision, market:familyLedger(row.settings)}, { headers: { 'Cache-Control': 'no-store' } });
    if (open) rememberKid(response, request, email);
    return response;
  } catch {
    return fail(503, 'Could not open your space right now. Please try again.');
  }
}
