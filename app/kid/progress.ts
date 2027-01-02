import {Award, Flame, GraduationCap, Compass, BookOpenCheck, ChartPie, Crown, Landmark, Search, Telescope} from 'lucide-react';
import {activitySummary} from '../parent/dashboard/activity';
import type {Activity, Snapshot} from '../parent/dashboard/space';
import {lessons} from './lessons';
import type {Ledger} from './preview/market/portfolio';
import {bySymbol, money} from './preview/market/assets';

export function demoProfile(snapshot:Snapshot) {
  return {name:snapshot.space!.name,age:13,goal:snapshot.demoGoal??'My first $1,000',interests:['Games','Phones & gadgets','Cars']};
}

// Prior versions recorded purchases without recording the company detail visit.
export function withResearch(activity:Activity[],book:Ledger) {
  const seen=new Set(activity.filter(e=>e.kind==='research').map(e=>e.company));
  const events=[...activity];
  for(const lot of book.lots){
    if(seen.has(lot.symbol))continue;
    seen.add(lot.symbol);
    events.push({kind:'research',company:lot.symbol,at:new Date(lot.at).toISOString()});
  }
  return events;
}

export function recentActivity(activity:Activity[],book:Ledger){
  const events=book.lots.map(l=>({at:l.at,title:'Invested in '+bySymbol[l.symbol].name,
    detail:l.exception?'One-time permission used':'Money Mode',amount:money(l.cents/100)}));
  for(const r of book.requests){
    const amount=money(r.cents/100);
    const detail=bySymbol[r.symbol].name;
    if(r.at)events.push({at:r.at,title:'Permission requested',detail,amount});
    if(r.decidedAt) events.push({at:r.decidedAt,title:r.status==='denied'?'Request denied':
      r.status==='covered'||r.updatedKey?'Key updated':'Approved once',detail,amount});
  }
  for(const e of activity){
    if(e.kind==='lesson')events.push({at:Date.parse(e.at),title:e.topic,detail:'Lesson completed',amount:''});
    if(e.kind==='research')events.push({at:Date.parse(e.at),title:bySymbol[e.company]?.name??e.company,detail:'Company researched',amount:''});
  }
  return events.sort((a,b)=>b.at-a.at).slice(0,6);
}

export function milestones(activity:Activity[],book:Ledger) {
  const complete=new Set(activity.filter(e=>e.kind==='lesson').map(e=>e.lessonId));
  const done=lessons.filter(l=>complete.has(l.id));
  const count=done.length;
  const companies=activitySummary(activity).searched;
  const days=new Set(activity.filter(e=>e.kind!=='portfolio').map(e=>{
    const date=new Date(e.at);
    return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate());
  }));
  let best=0;
  for(const day of days){
    let streak=1;
    while(days.has(day-streak*86400000))streak++;
    best=Math.max(best,streak);
  }
  const moneyDone=done.filter(l=>l.track==='Money').length;
  const badges=[
    {title:'First step',hint:'Finish your first lesson',icon:Award,earned:count>=1},
    {title:'On fire',hint:'Learn 3 days in a row',icon:Flame,earned:best>=3},
    {title:'Detective',hint:'Explore 4 companies',icon:Search,earned:companies>=4},
    {title:'Little scholar',hint:'Finish 5 lessons',icon:GraduationCap,earned:count>=5},
    {title:'Halfway there',hint:'Finish 10 lessons',icon:BookOpenCheck,earned:count>=10},
    {title:'Trailblazer',hint:'Explore 8 companies',icon:Compass,earned:companies>=8},
    {title:'Money master',hint:'Finish all Money lessons',icon:Landmark,earned:moneyDone===10},
    {title:'Stock star',hint:'Finish all Investing lessons',icon:ChartPie,earned:count-moneyDone===10},
    {title:'Big picture',hint:'Explore all 10 companies',icon:Telescope,earned:companies>=10},
    {title:'Grovo graduate',hint:'Finish all 20 lessons',icon:Crown,earned:count===lessons.length},
  ].map((b,i)=>({...b,style:['first','streak','lessons'][i%3]}));
  const challenges=[
    {title:'Research 5 companies',hint:'Open their pages in Explore.',value:companies,target:5,xp:40},
    {title:'Get to know stocks',hint:'Finish the company and stock lessons.',value:['company','stock'].filter(id=>complete.has(id)).length,target:2,xp:25},
    {title:'Explain 3 investments',hint:'Add a reason when you invest demo money.',value:book.lots.filter(l=>l.note?.trim()).length,target:3,xp:35},
    {title:'10-day learning streak',hint:'Learn or explore every day.',value:best,target:10,xp:60},
  ];
  const xp=20*count+10*companies+challenges.reduce((sum,c)=>sum+(c.value>=c.target?c.xp:0),0);
  return {badges,challenges,xp,level:1+Math.floor(xp/150),count,moneyDone};
}
