import {decide, reviewKey, familyLedger, type FamilySettings} from '@/app/kid/preview/market/family';
import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { parentCookie, readParentSession, fromSameOrigin, normalizeEmail, privateCookie, signCookie } from '@/lib/practice-access';
import { parentDemoCode } from '@/lib/profiles';
import { validate, type Space } from '../dashboard/space';

const deviceKey = 'grovo_parent_device';
const fail = (status:number, error:string) => NextResponse.json({error}, {status});

export async function POST(req:NextRequest) {
  if (!fromSameOrigin(req)) return fail(403,'Refresh and try again.');
  const body = await req.json().catch(()=>null);
  if (!body) return fail(400,'Check your details.');
  try {
    if (body.op === 'logout') {
      const response = NextResponse.json({ok:true});
      response.cookies.set(parentCookie, '', privateCookie(req, '/parent', 0));
      return response;
    }
    const db = createClient(process.env.SUPABASE_URL!, (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)!, {
      auth:{persistSession:false,autoRefreshToken:false},
      global:{fetch:(url,options)=>fetch(url,{...options,cache:'no-store'})},
    });
    const table = () => db.from('parent_dashboards');
    if (body.op === 'open') {
      const email = normalizeEmail(body.email);
      if (!email || body.code !== parentDemoCode) return fail(400,'Check your details.');
      const owner = signCookie('parent-dashboard-email', email);
      // Only the original browser can identify a space saved before email-based access.
      const device = req.cookies.get(deviceKey)?.value;
      if (device) {
        const previous = signCookie('parent-dashboard', device + ':' + email);
        const moved = await table().update({owner_key:owner}).eq('owner_key',previous);
        // If both spaces already exist, preserve both and open the shared one.
        if (moved.error && moved.error.code !== '23505') throw moved.error;
      }
      const response = NextResponse.json({ok:true});
      response.cookies.set(parentCookie,owner+'.'+signCookie('parent-session',owner),privateCookie(req,'/parent',86400));
      return response;
    }
    const owner = readParentSession();
    if (!owner) return fail(401,'Sign in again.');
    const fields = 'settings,balance_cents,revision,activity';
    const scope = signCookie('tab',owner);
    const result = (row:any) => {
      const {market,...settings} = (row?.settings ?? {}) as FamilySettings;
      return NextResponse.json({scope,revision:row?.revision??0,activity:row?.activity??[],
        market:row?familyLedger(row.settings):undefined,
        requests:market?.requests.filter(r=>r.status==='pending') ?? [],
        space:row?{...settings,cents:row.balance_cents}:null});
    };
    const current = await table().select(fields).eq('owner_key',owner).maybeSingle();
    if (current.error) throw current.error;
    if (body.op==='load') return result(current.data);
    const conflict = () => fail(409,'Your space changed in another tab. Reload before saving.');
    if (body.scope!==scope || body.revision!==(current.data?.revision??0)) return conflict();
    const old = current.data?.settings;
    let settings;
    let cents = current.data?.balance_cents ?? 0;
    if (body.op==='create' && !old && body.space) {
      const s:Space = body.space;
      const email = normalizeEmail(s.email);
      if (!email) return fail(400,'Check your child’s email.');
      settings = {parent:s.parent,name:s.name,email,active:s.active,action:s.action,month:s.month,
        assets:s.assets,lessons:s.lessons,alerts:s.alerts,allowance:s.allowance};
      cents = s.cents;
    } else if (old && body.op==='decision') {
      const market=decide(familyLedger(old),body.id,body.status,{...old,cents});
      if(!market) return fail(409,'Check the request, balance and Money Mode before approving.');
      settings={...old,market};
    } else if (old && body.op==='money') {
      if (!Number.isSafeInteger(body.delta) || !body.delta) return fail(400,'Check the amount.');
      cents += body.delta;
      if (cents<0) return fail(400,'You can’t remove more than the balance.');
      settings = old;
    } else if (old && body.op==='limits') {
      const {active,action,month,assets,lessons} = body.space;
      settings = {...old,active,action,month,assets,lessons};
    } else if (old && body.op==='notifications') {
      settings = {...old,alerts:body.space.alerts};
    } else if (old && body.op==='allowance') {
      settings = {...old,allowance:body.space.allowance};
    } else return fail(400,'Check your changes.');
    const issue = validate({...settings,cents});
    if (issue) return fail(400,issue);
    if (body.op==='limits' && old.market) settings.market=reviewKey(familyLedger(old),{...settings,cents});
    const row = {settings,balance_cents:cents,revision:body.revision+1};
    const write = old ? table().update(row).eq('owner_key',owner).eq('revision',body.revision)
      : table().insert({...row,owner_key:owner});
    const saved = await write.select(fields).maybeSingle();
    if (saved.error?.code==='23505') {
      if (saved.error.message.includes('parent_dashboards_child_email_idx')) {
        return fail(409,'That child’s email is already linked to a space.');
      }
      return conflict();
    }
    if (saved.error) throw saved.error;
    if (!saved.data) return conflict();
    return result(saved.data);
  } catch {
    return fail(503,'Could not reach your space. Please try again.');
  }
}
