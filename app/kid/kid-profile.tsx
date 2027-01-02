import {useState} from 'react';
import {motion} from 'framer-motion';
import {ChartNoAxesColumn, Check, CheckCircle2, ChevronLeft, ChevronRight, Eye, EyeOff, Info, LockKeyhole, LogOut, ShieldCheck, Star, Target, Trophy, Users} from 'lucide-react';
import {activitySummary} from '../parent/dashboard/activity';
import type {Activity,Space} from '../parent/dashboard/space';
import {goals,GoalChoices} from './goals';
import {lessons} from './lessons';
import type {KidProfile} from './profile';
import {bySymbol,money} from './preview/market/assets';
import {limits,type Ledger} from './preview/market/portfolio';
import {milestones} from './progress';
import './kid-profile.css';

type Props={
  section?:string; profile:KidProfile; family:Space; parent:string; book:Ledger;
  activity:Activity[]; demo:boolean; go:(page:string,replace?:boolean)=>void; saveGoal:(goal:string)=>Promise<void>;
};

function Avatar({adult=false}:{adult?:boolean}){
  return <svg className="pf-avatar" viewBox="0 0 80 80" aria-hidden="true">
    <rect width="80" height="80" fill={adult?'#fae9d4':'#d9f1ec'}/>
    <path fill={adult?'#344f64':'#278c89'} d="M11 82Q12 57 40 57T69 82"/>
    <path fill="#f8fffa" d="M27 59L40 73 53 59Q40 53 27 59"/>
    <rect x="34" y="47" width="12" height="17" rx="6" fill="#bd724c"/>
    <path stroke="#e59b6e" strokeWidth="9" strokeLinecap="round" d="M21 37v1m38-1v1"/>
    <rect x="21" y="13" width="38" height="43" rx="19" fill="#efab7a"/>
    <path fill="#402c2b" d="M20 35Q15 22 24 15Q30 7 45 9Q65 11 59 35L54 26Q42 28 32 21L25 29Z"/>
    {!adult&&<path fill="#402c2b" d="M24 26C11 23 16 13 24 13Q24 3 35 7Q44 1 49 9C64 5 66 25 54 23L43 16Z"/>}
    <path stroke="#402c2b" strokeWidth="3.2" strokeLinecap="round" d="M32 35v2m16-2v2"/>
    <path stroke="#813e34" strokeWidth="2" fill="none" strokeLinecap="round" d="M35 44Q40 49 45 44"/>
    {adult?<g stroke="#402c2b" fill="none" strokeWidth="1.6"><circle cx="32" cy="36" r="6"/><circle cx="48" cy="36" r="6"/><path d="M38 36h4"/></g>:<path d="M25 60Q39 67 40 75Q42 67 55 60" fill="none" stroke="#155c5c" strokeWidth="5"/>}
  </svg>
}

function Meter({value,max}:{value:number;max:number}){
  return <div className="pf-meter" aria-hidden="true"><motion.div initial={{width:0}} animate={{width:Math.min(100,value/max*100)+'%'}} transition={{duration:.4}}/></div>
}

function Segments({labels,selected,change}:{labels:string[];selected:number;change:(index:number)=>void}){
  return <div className="gl-segments" style={{gridTemplateColumns:'repeat('+labels.length+',1fr)'}}>
    {labels.map((label,i)=><button key={label} aria-pressed={i===selected} onClick={()=>change(i)}>{label}</button>)}
  </div>
}

function Wins({stats}:{stats:ReturnType<typeof milestones>}){
  const [tab,setTab]=useState(0);
  const {xp,level,challenges,badges}=stats;
  return <>
    <div className="gl-card pf-card pf-row">
      <Avatar/><div className="pf-grow">
        <div className="pf-between"><h2>Level {level}</h2><b>{xp} XP</b></div>
        <Meter value={xp%150} max={150}/>
        <small className="pf-end">{150-xp%150} XP to Level {level+1}</small>
      </div>
    </div>
    <Segments labels={['Badges','Challenges']} selected={tab} change={setTab}/>
    {tab===0?<div className="pf-badges">
      {badges.map(({title,hint,earned,icon:Icon},i)=><motion.div key={title} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{delay:i*.025}}>
        <div className={'pf-medal'+(earned?'':' locked')} style={{backgroundColor:['#e39825','#e66c48','#4189c5','#259782','#b376bf'][i%5]}}>
          <Icon size={30} strokeWidth={2.2}/><span>{earned?<Check size={13}/>:<LockKeyhole size={12}/>}</span>
        </div>
        <b>{title}<span className="sr-only">{earned?' earned':' locked'}</span></b><small>{hint}</small>
      </motion.div>)}
    </div>:challenges.map(c=><div key={c.title} className="gl-card pf-card pf-challenge">
      <div className="pf-between"><b>{c.title}</b><strong><Star size={16} fill="#f4b84c" stroke="#f4b84c"/> +{c.xp} XP</strong></div>
      <p>{c.hint}</p>
      <div className="pf-row"><Meter value={c.value} max={c.target}/><b>{Math.min(c.value,c.target)}/{c.target}</b></div>
    </div>)}
    <small className="pf-center">Badges and XP never change your Key.</small>
  </>
}

function Progress({activity,book}:{activity:Activity[];book:Ledger}){
  const [period,set]=useState(0);
  const from=new Date();
  from.setHours(0,0,0,0);
  from.setDate(from.getDate()-(period===0?6:29));
  const within=(at:number)=>period===2||at>=from.getTime();
  const filtered=activity.filter(e=>within(Date.parse(e.at)));
  const {lessons:count,searched,days}=activitySummary(filtered);
  const topics=[...new Set(filtered.filter(e=>e.kind==='lesson').map(e=>e.topic))];
  const chart=days.slice(period===0?-7:-30);
  const peak=Math.max(1,...chart.map(d=>d.lessons));
  return <>
    <Segments labels={['7 days','30 days','All time']} selected={period} change={set}/>
    <div className="gl-card pf-card pf-stats">
      <div><b>{count}</b><small>Lessons</small></div>
      <div><b>{searched}</b><small>Companies</small></div>
      <div><b>{book.lots.filter(l=>within(l.at)).length}</b><small>Investments</small></div>
    </div>
    <div className="gl-card pf-card">
      <h2>Lessons completed</h2><p>{count} of {lessons.length} lessons</p><Meter value={count} max={lessons.length}/>
      {period!==2&&count>0&&<div className="pf-bars">{chart.map(d=><div key={d.date} title={d.label+' · '+d.lessons}>
        <span style={{height:Math.max(3,d.lessons/peak*80)}}/>{period===0&&<small>{d.day}</small>}
      </div>)}</div>}
      {topics.length?<div className="pf-pills">{topics.map(t=><span key={t}>{t}</span>)}</div>:<p>No lessons in this period yet.</p>}
    </div>
  </>
}

function GoalEditor({goal,save}:{goal:string;save:Props['saveGoal']}){
  const custom=!goals.some(g=>g.label===goal);
  const [draft,set]=useState({goal:custom?'Other':goal,otherGoal:custom?goal:''});
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const value=draft.goal==='Other'?draft.otherGoal.trim():draft.goal;
  return <form className="kp kp-form pf-editor" onSubmit={async e=>{
    e.preventDefault();
    if(busy||!value)return;
    setBusy(true);setError('');
    try{await save(value)}catch(err){setError(err instanceof Error?err.message:'Could not save your goal. Try again.');setBusy(false)}
  }}>
    <h2>What are you saving for?</h2><p>Choose a goal so the lessons fit what you are saving for.</p>
    <GoalChoices draft={draft} update={changes=>set({...draft,...changes})}/>
    {error&&<p className="mx-loss" role="alert">{error}</p>}
    <button className="mx-primary" disabled={!value||busy}>{busy?'Saving…':'Save new goal'}</button>
  </form>
}

const about=[
  ['Prices','Grovo uses simulated prices and charts. They can move up and down, just like real prices.'],
  ['Investment practice mode','Try an investment with virtual money. It has no real value and can’t be withdrawn.'],
  ['Money Mode','Invest demo money within the Key your parent sets. No real money changes hands and you don’t buy real shares.'],
  ['Limits','Inside your Key, you can act right away. Outside it, ask your parent for permission. Only a parent can change your limits. Lessons, XP and results never do.'],
];

export function KidProfilePage({section,profile,family,parent,book,activity,demo,go,saveGoal}:Props){
  const stats=milestones(activity,book);
  const {streak}=activitySummary(activity);
  const {remaining}=limits(family,book);
  const [error,setError]=useState('');
  const menu=[
    ['wins','Your Wins','Badges and challenges',Trophy,'#fff2d9','#b36a12'],
    ['progress','My Progress',stats.count+' of '+lessons.length+' lessons · '+streak+'-day streak',ChartNoAxesColumn,'#eeeafd','#7854bf'],
    ['key','My Key',family.active?'Up to '+money(family.action)+' per action':'Money Mode is off',ShieldCheck,'#e4f5e9','#277349'],
    ['goal','Saving goal',profile.goal,Target,'#fcedf1','#cf4c76'],
    ['guardian','Parent or guardian',parent+' is connected',Users,'#e8f1ff','#4172bc'],
    ['about','How Grovo works','Prices, demo money and limits',Info,'#e1f3f1','#217a77'],
  ] as const;
  const current=menu.find(([id])=>id===section);
  async function logout(){
    if(!demo){
      try{
        const response=await fetch('/kid/space',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'logout'})});
        if(!response.ok)throw Error();
      }catch{setError('Could not sign out. Try again.');return}
    }
    window.location.replace(demo?'/':'/kid');
  }
  return <section className="pf">
    <div className="pf-heading">
      {current&&<button className="kp-back" aria-label="Back to Profile" onClick={()=>go('profile',true)}><ChevronLeft/></button>}
      <h1>{current?.[1]??'Profile'}</h1>
    </div>
    {!current&&<>
      <div className="gl-card pf-card pf-row pf-identity">
        <Avatar/>
        <div className="pf-grow">
          <h2>{profile.name} <small>Age {profile.age}</small></h2>
          <div className="pf-pills">{profile.interests.map(t=><span key={t}>{t}</span>)}</div>
        </div>
      </div>
      <div className="gl-card pf-menu">
        {menu.map(([id,title,detail,Icon,bg,color])=><motion.button key={id} whileTap={{scale:.99}} onClick={()=>go('profile/'+id)}>
          <span className="pf-tile" style={{background:bg,color}}><Icon size={21}/></span>
          <span className="pf-grow"><b>{title}</b><small>{detail}</small></span><ChevronRight size={19}/>
        </motion.button>)}
      </div>
      {error&&<p role="alert">{error}</p>}
      <button onClick={logout} className="pf-out"><LogOut size={18}/> Sign out</button>
    </>}
    {section==='wins'&&<Wins stats={stats}/>}
    {section==='progress'&&<Progress activity={activity} book={book}/>}
    {section==='goal'&&<GoalEditor goal={profile.goal} save={saveGoal}/>}
    {section==='guardian'&&<>
      <div className="gl-card pf-card pf-row"><Avatar adult/><div><h2>{parent}</h2><b className="pf-connected"><CheckCircle2 size={16}/>Connected</b></div></div>
      <div className="gl-card pf-card pf-guardian">
        <b><Eye size={18}/>{parent} can see</b>
        <ul><li>Your learning progress, streak and companies explored</li><li>Your Money Mode balance, holdings and requests</li><li>Your weekly learning activity</li></ul>
        <b><EyeOff size={18}/>Your choices are yours</b><p>{parent} sets your Key. Inside those limits, you decide.</p>
      </div>
    </>}
    {section==='key'&&<>
      <div className="gl-card pf-card">
        <div className="pf-between"><h2>Money Mode</h2><b>{family.active?'Active':'Off'}</b></div>
        <p>Only {parent} can change your Key. One-time approvals leave it unchanged.</p>
        <dl>{[['Per action',money(family.action)],['Per month',money(family.month)],['Left this month',money(remaining/100)],['Monthly allowance',family.allowance?money(family.allowance):'Off']].map(([k,v])=>
          <div className="pf-between" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
      <div className="gl-card pf-card"><h2>Companies allowed</h2>
        {family.assets.length?<div className="pf-pills">{family.assets.map(s=><span key={s}>{bySymbol[s]?.name??s}</span>)}</div>:<p>No companies allowed yet.</p>}
        <p>{family.active?'Ask for permission before going outside your Key.':'Your parent needs to switch Money Mode on before you can invest.'}</p>
      </div>
    </>}
    {section==='about'&&about.map(([title,body])=><div className="gl-card pf-card" key={title}><h2>{title}</h2><p>{body}</p></div>)}
  </section>
}
