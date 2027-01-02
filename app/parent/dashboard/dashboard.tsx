'use client';

import { useEffect, useState, type ReactNode, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Bell, Check, ChevronRight, CircleDollarSign, Flame, GraduationCap, LayoutGrid, LogOut, MapPin, Minus, Plus, Search, Settings, ShieldCheck, Wallet } from 'lucide-react';
import {decide,reviewKey} from '@/app/kid/preview/market/family';
import {demoMarket} from '@/app/kid/preview/market/demo';
import {bySymbol,signed,pct} from '@/app/kid/preview/market/assets';
import {recentActivity,withResearch} from '@/app/kid/progress';
import {portfolio,withShares,limits,readLedger,demoLedgerKey,type Ledger} from '@/app/kid/preview/market/portfolio';
import { Brand } from '@/components/brand';
import { actions, months, goals, allowances, companies, notices, empty, validate, type Snapshot, type Space, type Activity } from './space';
import { activitySummary, demoKey, demoSnapshot, saveDemo } from './activity';

const tabs = ['Overview', 'Limits', 'Add money', 'Settings'] as const;
const tabHashes = ['', '#limits', '#add-money', '#settings'];
type Tab = typeof tabs[number];
const icons = [LayoutGrid, ShieldCheck, Wallet, Settings];
const currency = (value: number) => value.toLocaleString('en-US', {style:'currency',currency:'USD'});
const change = (list: string[], label: string) => list.includes(label) ? list.filter(x => x !== label) : [...list,label];
const tap = {whileHover: {y:-1},whileTap:{scale:0.98}};
const rise = {hidden:{opacity:0,y:8},show:{opacity:1,y:0,transition:{duration:0.23}}};

function Panel({children, extra='', id}: {children:ReactNode; extra?:string; id?:string}) {
  return <motion.section variants={rise} id={id} className={'gp-panel '+extra}>{children}</motion.section>;
}

function Choice({label, values, current, pick, format=n=>'$'+n}: {
  label:string; values:number[]; current:number; pick:(n:number)=>void; format?:(n:number)=>string;
}) {
  return <fieldset><legend>{label}</legend><div className="gp-choices">{values.map(n=>
    <motion.button {...tap} type="button" key={n} aria-pressed={n===current} onClick={()=>pick(n)}>{format(n)}</motion.button>
  )}</div></fieldset>;
}
function Switch({label,on,flip}:{label:ReactNode;on:boolean;flip:()=>void}) {
  return <button className="gp-switch" type="button" role="switch" aria-checked={on} onClick={flip}>
    <span className="gp-switch-label">{label}</span><span className="gp-track"><motion.span animate={{x:on?18:0}} transition={{duration:.16}}/></span>
  </button>;
}

type Editing = {draft:Space;update:(v:Partial<Space>)=>void};

function Limits({draft:d,update}:Editing) {
  return <>
    <Panel>
      <h2>Money Mode</h2>
      <p>Set how much {d.name.trim() || 'your child'} can use.</p>
      <Switch label="Money Mode active" on={d.active} flip={()=>update({active:!d.active})}/>
      <Choice label="Per-action limit" values={actions} current={d.action} pick={action=>update({action})}/>
      <Choice label="Per-month limit" values={months} current={d.month} pick={month=>update({month})}/>
    </Panel>
    <Panel>
      <h2>Companies allowed</h2>
      <p>Choose which companies {d.name.trim() || 'your child'} can invest in.</p>
      <div className="gp-companies">{companies.map(([name,ticker,logo,background,color])=>{
        const on=d.assets.includes(ticker);
        return <Switch key={ticker} on={on} flip={()=>update({assets:change(d.assets,ticker)})}
          label={<>
            <span aria-hidden className="gp-logo" style={{background,color,fontSize:logo==='S&P'?12:18}}>{logo}</span>
            <span className="gp-company">{name} <span>{ticker}</span></span>
            {!on&&<small>Ask first</small>}
          </>}/>;
      })}</div>
    </Panel>
    <Panel id="goals"><h2>Learning goals</h2>
      <Choice label="Lessons per week" values={goals} current={d.lessons} pick={lessons=>update({lessons})} format={String}/>
    </Panel>
  </>;
}

function Allowance({draft,update,children}:Editing & {children?:ReactNode}) {
  return <Panel id="allowance"><h2>Monthly allowance</h2>
    <Choice label="Demo money per month" values={allowances} current={draft.allowance}
      pick={allowance=>update({allowance})} format={n=>n?'$'+n:'Off'}/>
    {children}
  </Panel>;
}

function Notifications({draft,update}:Editing) {
  return <Panel><h2>Notifications</h2><p>Choose which updates appear in your Overview.</p>
    {notices.map(label=><Switch key={label} label={label} on={draft.alerts.includes(label)}
      flip={()=>update({alerts:change(draft.alerts,label)})}/>)}
  </Panel>;
}

function Portfolio({days}:{days:ReturnType<typeof activitySummary>['days']}) {
  return <Panel extra="gp-portfolio">
    <div className="gp-between"><h2>Portfolio performance</h2><small>Last 30 days</small></div>
    <p>Money Mode · Demo money</p>
    <div className="gp-plot">
      <div className="gp-empty">No activity yet</div>
      <div className="gp-dates">{[0,7,14,21,29].map(i=><span key={i}>{days[i].label}</span>)}</div>
    </div>
  </Panel>;
}

function Learning({week}:{week:ReturnType<typeof activitySummary>['week']}) {
  const max=Math.max(...week.map(d=>d.lessons));
  return <Panel><div className="gp-between"><h2>Learning activity</h2><small>Last 7 days</small></div>
    <p>Lessons completed</p>
    {max ? <div className="gp-bars">{week.map(({lessons:n,day},i)=><div key={day}><b>{n}</b>
      <motion.i initial={{height:0}} animate={{height:n*80/max}} transition={{duration:.35,delay:i*.04}}/>
      <small>{day}</small></div>)}</div> :
      <div className="gp-empty">No activity yet</div>}
  </Panel>;
}
function Balance({space:s,add}:{space:Space;add?:()=>void}) {
  return <Panel extra="gp-wallet">
    <svg viewBox="0 0 160 150" aria-hidden><g fill="none" stroke="currentColor" strokeWidth="1.5">
      {Array.from({length:10},(_,i)=><circle key={i} cx="155" cy="130" r={25+i*11}/>)}</g></svg>
    <div className="gp-between"><h2>{!add&&<Wallet size={21}/>}Money Mode</h2><small>{s.active?'Active':'Off'}</small></div>
    <div className="gp-amount">{currency(s.cents/100)}</div>
    {add && <motion.button {...tap} className="gp-add" onClick={add}><Plus size={17}/>Add money</motion.button>}
  </Panel>;
}

function MoneyPerformance({book}:{book:Ledger}){
  const {prices,daily}=demoMarket();
  const {chart,value,delta,change,rows}=portfolio(withShares(book.lots,daily),prices,daily,'1M');
  const values=chart.map(p=>p.price);
  const low=Math.min(...values), span=Math.max(...values)-low;
  const points=chart.map(p=>[5+390*(p.t-chart[0].t)/Math.max(1,chart.at(-1)!.t-chart[0].t),span?91-(p.price-low)*82/span:50]);
  const date=(index:number)=>new Date(chart.at(index)!.t).toLocaleDateString('en-US',{month:'short',day:'numeric'});
  return <Panel extra="gp-performance">
    <div className="gp-between"><h2>Portfolio performance</h2><small>Past month</small></div>
    <p>Money Mode · Demo money</p>
    <div className="gp-between"><strong>{value===null?'—':currency(value)}</strong>
      {delta!==null&&change!==null&&<b style={{color:delta<0?'#a23d2c':'#17694c'}}>{signed(delta)} ({pct(change)})</b>}</div>
    {points.length===1?<p>First investment · {date(0)}</p>:points.length>1&&<>
      <svg viewBox="0 0 400 100" role="img" aria-label="Invested value over the past month">
        <polyline fill="none" stroke="#278c89" strokeWidth="3" strokeLinejoin="round" points={points.map(p=>p.join(',')).join(' ')}/>
        <circle cx={points.at(-1)![0]} cy={points.at(-1)![1]} r="4" fill="#278c89"/>
      </svg>
      <div className="gp-between"><small>{date(0)}</small>{date(-1)!==date(0)&&<small>{date(-1)}</small>}</div>
    </>}
    <dl>{rows.map(r=><div key={r.symbol} className="gp-between"><dt>{bySymbol[r.symbol].name}</dt><dd>{r.value===null?'—':currency(r.value)}</dd></div>)}</dl>
  </Panel>
}

function Progress({space:s,activity,book,go}:{space:Space;book:Ledger;activity:Activity[];go:(t:Tab,id?:string)=>void}) {
  const {lessons,streak,searched,days,week,topics}=activitySummary(withResearch(activity,book));
  const recent=recentActivity(activity,book);
  const stats = [[GraduationCap,'Lessons completed',lessons],[Flame,'Day streak',streak],[Search,'Companies searched',searched]] as const;
  const reviews = [
    ['Funding & investment limits','Add money and set limits',CircleDollarSign,'Limits'],
    ['Learning goals','Set and update goals',MapPin,'Limits','goals'],
    ['Notifications','Learning activity updates',Bell,'Settings'],
    ['Allowance / spending limits','Set monthly limits',Wallet,'Add money','allowance'],
  ] as const;
  return <>
    <Panel extra="gp-stats">{stats.map(([Icon,label,count])=><div key={label}>
      <span><Icon size={24}/></span><div><b>{count}</b><p>{label}</p></div>
    </div>)}</Panel>
    <div className="gp-grid">
      {book.lots.length?<MoneyPerformance book={book}/>:<Portfolio days={days}/>}
      <div className="gp-stack">
        <Balance space={s} add={()=>go('Add money')}/>
        <Panel><h2>Current limits</h2>
          <dl>{[['Per action','$'+s.action],['Per month','$'+s.month],['Companies allowed',s.assets.length],
            ['Lessons per week',s.lessons],['Monthly allowance',s.allowance?'$'+s.allowance:'Off']].map(([k,v])=>
            <div className="gp-between" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </Panel>
      </div>
    </div>
    <Panel extra="gp-recent"><h2>Recent activity</h2>
      {!recent.length?<p>No activity yet</p>:recent.map((event,i)=><div key={event.at+':'+i} className="gp-between">
        <div><b>{event.title}</b><small>{event.detail} · {new Date(event.at).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</small></div>
        <b>{event.amount}</b>
      </div>)}
    </Panel>
    <Panel><h2>Topics learned this week</h2>{topics.length?<ul className="gp-topics">{topics.map(t=>
      <li key={t}>{t}</li>)}</ul>:<p>No activity yet</p>}</Panel>
    <div className="gp-grid gp-bottom">
      <Learning week={week}/>
      <Panel extra="gp-review"><h2>Review</h2><div>{reviews.map(([label,desc,Icon,tab,id])=>
        <motion.button {...tap} key={label} onClick={()=>go(tab,id)}>
          <span><Icon size={20}/></span><span>{label}<small>{desc}</small></span><ChevronRight size={18}/>
        </motion.button>)}</div></Panel>
    </div>
  </>;
}

type Saved = Snapshot & {scope?:string;market?:Ledger};
function demoDashboard():Saved {
  return {...demoSnapshot(),market:readLedger(false,demoLedgerKey)};
}
function Updates({space,book,activity}:{space:Space;book:Ledger;activity:Activity[]}) {
  const {alerts}=space;
  const pending=book.requests.filter(r=>r.status==='pending').length;
  const week=activitySummary(activity).week;
  const dates=new Set(week.map(day=>day.date));
  const lessons=new Set(activity.flatMap(e=>e.kind==='lesson' && dates.has(new Date(e.at).toDateString()) ? [e.lessonId??e.topic] : [])).size;
  const last=activity.filter(e=>e.kind==='lesson').at(-1);
  const lines=[
    alerts.includes('Requests') && pending>0 && (pending===1?'1 request needs your decision.':pending+' requests need your decision.'),
    alerts.includes('Finished lessons') && last?.kind==='lesson' && last.topic &&
      space.name+' finished “'+last.topic+'” on '+new Date(last.at).toLocaleDateString('en-US',{month:'short',day:'numeric'})+'.',
    alerts.includes('Weekly summary') && 'Last 7 days · '+lessons+(lessons===1?' lesson':' lessons')+' completed. Weekly goal of '+space.lessons+(lessons>=space.lessons?' reached.':'.'),
  ].filter(Boolean);
  if(!lines.length)return null;
  return <details className="gp-updates">
    <summary><Bell size={16} aria-hidden/> Updates · {lines.length}{alerts.includes('Requests') && pending>0?' · Decision needed':''}</summary>
    <ul aria-live="polite">{lines.map((line,i)=><li key={i}>{line}</li>)}</ul>
  </details>;
}

class ChangedSpace extends Error {}
async function request(body:Record<string,unknown>):Promise<Saved> {
  const response=await fetch('/parent/space',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(response.status===401)window.location.replace('/parent');
  const data=await response.json();
  if(response.status===409)throw new ChangedSpace(data.error);
  if(!response.ok)throw new Error(data.error);
  return data;
}

// An explicit conflict means the write did not happen. Only retry if the child
// closed a notice and the balances, orders, permissions and settings still match.
async function saveParentChanges(saved:Saved,changes:Record<string,unknown>) {
  const send=(revision:number)=>request({...changes,scope:saved.scope,revision});
  try { return await send(saved.revision); }
  catch(error) {
    if(!(error instanceof ChangedSpace)||!saved.space||!saved.market)throw error;
    const latest=await request({op:'load'});
    const comparable=(s:Saved)=>JSON.stringify([s.space,s.market?.lots,
      s.market?.requests.map(({reviewClosed,...request})=>request)]);
    if(!latest.market || latest.scope!==saved.scope || latest.revision<=saved.revision ||
       !latest.market.requests.some((r,i)=>r.reviewClosed&&!saved.market?.requests[i]?.reviewClosed) ||
       comparable(saved)!==comparable(latest))throw error;
    return send(latest.revision);
  }
}

export function ParentDashboard({demo}:{demo:boolean}) {
  const [saved,setSaved]=useState<Saved|null>(null);
  const [draft,setDraft]=useState(empty);
  const [tab,setTab]=useState<Tab>('Overview');
  const [amount,setAmount]=useState(0);
  const [custom,setCustom]=useState('');
  const [error,setError]=useState('');
  const [status,setStatus]=useState<string|{approved:string}>('');
  const [busy,setBusy]=useState(false);
  const space=saved?.space;
  const book=saved?.market??{requests:[],lots:[]};
  const awaitingConfirmation=typeof status!=='string' && book.requests.some(
    r=>r.id===status.approved && r.status==='allowed' && !r.reviewClosed
  );
  const message=typeof status==='string'?status:awaitingConfirmation?'Approved once. Your child can now confirm.':'';
  const cash=space?limits(space,book).cash:0;
  const setup=!space;

  useEffect(()=>{
    let ignore=false;
    async function open(){
      try {
        const data=demo?demoDashboard():await request({op:'load'});
        if(!ignore){setSaved(data);setDraft(data.space??empty);}
      } catch {if(!ignore)setError('Could not open your space. Reload to try again.');}
    }
    open();
    return ()=>{ignore=true;};
  },[demo]);

  useEffect(()=>{
    if(setup||tab!=='Overview')return;
    if(demo) {
      setSaved(demoDashboard());
      const sync = (event:StorageEvent) => { if(event.key===demoKey||event.key===demoLedgerKey)setSaved(demoDashboard()); };
      window.addEventListener('storage',sync);
      return ()=>window.removeEventListener('storage',sync);
    }
    let ignore=false;
    async function refresh(){
      if(document.hidden)return;
      try{
        const data=await request({op:'load'});
        if(!ignore)setSaved(prev=>prev?.scope===data.scope&&data.revision>=(prev?.revision??0)?data:prev);
      } catch { /* Retain the last saved overview while offline. */ }
    }
    void refresh();
    window.addEventListener('focus',refresh);
    const timer=window.setInterval(refresh,awaitingConfirmation?3000:15000);
    return ()=>{ignore=true;window.clearInterval(timer);window.removeEventListener('focus',refresh);};
  },[demo,setup,tab,awaitingConfirmation]);

  function clear(){setError('');setStatus('');}
  useEffect(() => {
    if (!space) return;
    function restoreTab() {
      const index = tabHashes.indexOf(window.location.hash);
      setTab(tabs[index] ?? 'Overview');
      setDraft(space ?? empty);
      setAmount(0);
      setCustom('');
      clear();
    }
    const index = tabHashes.indexOf(window.location.hash);
    if (index >= 0) setTab(tabs[index]);
    window.addEventListener('popstate', restoreTab);
    return () => window.removeEventListener('popstate', restoreTab);
  }, [space]);

  function go(next:Tab,id?:string){
    if(busy)return;
    if (next !== tab) {
      const url = new URL(window.location.href);
      url.hash = tabHashes[tabs.indexOf(next)];
      window.history.pushState(null, '', url);
    }
    setTab(next);setDraft(space??empty);setAmount(0);setCustom('');clear();
    requestAnimationFrame(()=>{if(id) document.getElementById(id)?.scrollIntoView({block:'center'});
      else window.scrollTo({top:0,behavior:'instant'});});
  }
  function update(changes:Partial<Space>){setDraft({...draft,...changes});clear();}
  async function save(op:string,next:Space,message:string,delta?:number){
    if(!saved||busy)return;
    clear();
    const issue=validate(next);
    if(issue)return setError(issue);
    setBusy(true);
    try {
      const data=demo?{...demoSnapshot(),space:next}:await saveParentChanges(saved,{op,space:next,delta});
      if(demo){
        saveDemo(data);
        if(op==='limits')localStorage.setItem(demoLedgerKey,JSON.stringify(reviewKey(readLedger(false,demoLedgerKey),next)));
      }
      setSaved(demo?demoDashboard():data);setDraft(data.space??empty);setAmount(0);setCustom('');setStatus(message);
      if(setup){setTab('Overview');window.scrollTo({top:0,behavior:'instant'});}
    } catch(e){setError(e instanceof Error?e.message:'Could not save. Try again.');}
    finally{setBusy(false);}
  }
  async function respond(id:string, status:'allowed'|'denied'){
    if(!saved || busy || !space) return;
    clear();
    setBusy(true);
    try {
      if(demo){
        const latest=demoDashboard();
        const current=latest.market!;
        const result=decide(current,id,status,{...latest.space!,cents:limits(latest.space!,current).cash});
        if(!result)throw new Error('Check the request, balance and Money Mode.');
        localStorage.setItem(demoLedgerKey,JSON.stringify(result));
        setSaved(demoDashboard());
      }else setSaved(await request({op:'decision',id,status,scope:saved.scope,revision:saved.revision}));
      setStatus(status==='allowed'?{approved:id}:'Request denied.');
    } catch(e){ setError(e instanceof Error?e.message:'Could not save your decision.'); }
    finally { setBusy(false); }
  }
  async function signOut(){
    if(busy)return;
    setBusy(true);
    try{
      if(!demo)await request({op:'logout'});
      window.location.replace('/');
    }catch{setError('Could not sign out. Try again.');setBusy(false);}
  }
  function selectedCents(){
    if(amount===-1&&!/^\d+(\.\d{1,2})?$/.test(custom))return NaN;
    return Math.round((amount===-1?Number(custom):amount)*100);
  }
  function submit(e:FormEvent){
    e.preventDefault();
    const cents=setup?selectedCents():draft.cents;
    if(!Number.isSafeInteger(cents))return setError('Enter an amount with up to two decimal places.');
    const next={...draft,parent:draft.parent.trim(),name:draft.name.trim(),email:draft.email.trim(),cents};
    save(setup?'create':tab==='Limits'?'limits':'notifications',next,setup?'':tab+' saved.');
  }
  function adjust(direction:1|-1){
    const cents=selectedCents();
    if(!space||!Number.isSafeInteger(cents)||cents<=0)return setError('Choose an amount or enter a positive amount with up to two decimal places.');
    const delta=cents*direction;
    if(cash+delta<0)return setError('You can’t remove more than the balance.');
    save('money',{...space,cents:space.cents+delta},currency(cents/100)+(direction===1?' added.':' removed.'),delta);
  }
  if(!saved)return <main className="gp gp-max"><p role="status">{error||'Opening your space…'}</p></main>;
  const heading=setup?'Create your child’s space':tab==='Overview'?space.name+'’s progress':tab;
  const notice=<>{error&&<p role="alert">{error}</p>}{message&&<p role="status"><Check size={17}/>{message}</p>}</>;
  const editing={draft,update};
  const funding=<>
    <Choice label="Amount" values={[10,25,50,100,-1]} current={amount}
      pick={n=>{setAmount(n===amount?0:n);setCustom('');clear();}} format={n=>n===-1?'Custom':'$'+n}/>
    {amount===-1&&<label>Custom amount ($)<input inputMode="decimal" value={custom} onChange={e=>{setCustom(e.target.value);clear();}} required/></label>}
    <p className="gp-note">Demo mode: no bank or card is connected. This adds demo money.</p>
  </>;

  return <div className={'gp'+(space?' gp-dashboard':'')}>
    <header><div className="gp-max">
      <Brand/>
      {space && <nav aria-label="Parent dashboard">{tabs.map((item,i)=>{
        const Icon=icons[i];return <motion.button {...tap} disabled={busy} key={item} aria-current={tab===item?'page':undefined} onClick={()=>go(item)}>
          <Icon size={20}/>{item}</motion.button>;
      })}</nav>}
    </div></header>
    <main id="main-content" className={'gp-max'+(setup||tab!=='Overview'?' gp-narrow':'')} aria-busy={busy}>
      <motion.div className="gp-stack" key={String(setup)+tab} initial="hidden" animate="show"
        variants={{show:{transition:{staggerChildren:.055}}}}>
        <motion.div variants={rise} className="gp-heading">
          <div className="gp-between">
            <div className="gp-label">{space?space.parent+' · Parent':'Parent dashboard'}</div>
            <button className="gp-signout" disabled={busy} onClick={signOut}><LogOut size={16}/>{demo?'Exit demo':'Sign out'}</button>
          </div>
          <h1>{heading}</h1>
        </motion.div>
        {space && tab==='Overview'? <>
          {notice}
          <Updates space={space} book={book} activity={saved.activity}/>
          {book.requests.filter(r=>r.status==='pending').map(r=><Panel key={r.id}>
            <h2>{space.name} requested {currency(r.cents/100)} in {r.symbol}</h2>
            <p>{r.reasons.map(reason=>reason.replace('your Key','the Key').replace('Your limit','The limit').replace('You have',space.name+' has')).join(' ')}</p>
            {r.note&&<p style={{overflowWrap:'anywhere'}}>“{r.note}”</p>}
            <div className="gp-money-actions gp-decisions">
              <button className="gp-remove" disabled={busy} onClick={()=>go('Limits')}>Update Key</button>
              <button className="gp-remove" disabled={busy} onClick={()=>respond(r.id,'denied')}>Deny</button>
              <button className="gp-primary" disabled={busy||!space.active||cash<r.cents} onClick={()=>respond(r.id,'allowed')}>Allow once</button>
            </div>
          </Panel>)}
          <Progress book={book} space={{...space,cents:cash}} activity={saved.activity} go={go}/>
        </> :
        space && tab==='Add money'? <>
          <Balance space={{...space,cents:cash}}/>
          <Panel>
            <h2>Add or remove money</h2>
            {funding}
            <div className="gp-money-actions">
              <motion.button {...tap} disabled={busy} className="gp-primary" onClick={()=>adjust(1)}><Plus size={17}/>Add {amount>0?'$'+amount:'money'}</motion.button>
              <motion.button {...tap} disabled={busy} className="gp-remove" onClick={()=>adjust(-1)}><Minus size={17}/>Remove {amount>0?'$'+amount:'money'}</motion.button>
            </div>
            {status!=='Allowance saved.'&&notice}
          </Panel>
          <Allowance {...editing}>
            <motion.button {...tap} disabled={busy||space.allowance===draft.allowance} className="gp-primary"
              onClick={()=>save('allowance',{...space,allowance:draft.allowance},'Allowance saved.')}>Save allowance</motion.button>
            {status==='Allowance saved.'&&notice}
          </Allowance>
        </> :
        <form className="gp-stack" onSubmit={submit}>
          {setup && <Panel><h2>Family details</h2>
            <label>Parent’s name<input autoComplete="name" required maxLength={80} value={draft.parent} onChange={e=>update({parent:e.target.value})}/></label>
            <div className="gp-fields">
              <label>Child’s name<input autoComplete="off" required maxLength={80} value={draft.name} onChange={e=>update({name:e.target.value})}/></label>
              <label>Child’s email<input type="email" autoComplete="off" required maxLength={254} value={draft.email} onChange={e=>update({email:e.target.value})}/></label>
            </div>
          </Panel>}
          {(setup||tab==='Limits')&&<Limits {...editing}/>}
          {setup&&<><Panel><h2>Add money</h2>{funding}</Panel><Allowance {...editing}/></>}
          {(setup||tab==='Settings')&&<Notifications {...editing}/>}
          {notice}
          <motion.button {...tap} disabled={busy} type="submit" className="gp-primary">
            {setup?'Create space':tab==='Limits'?'Review changes':'Save settings'}<ArrowRight size={18}/>
          </motion.button>
        </form>}
      </motion.div>
    </main>
  </div>;
}
