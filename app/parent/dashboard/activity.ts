import { companies, notices, type Activity, type Snapshot } from './space';

function dayAt(offset:number) {
  const date = new Date();
  date.setHours(12,0,0,0);
  date.setDate(date.getDate()+offset);
  return date;
}

export function activitySummary(events:Activity[]) {
  const days = Array.from({length:30},(_,i)=>{
    const date = dayAt(i-29);
    return {
      date:date.toDateString(),
      label:date.toLocaleDateString('en-US',{month:'short',day:'numeric'}),
      day:date.toLocaleDateString('en-US',{weekday:'short'}),
      lessons:0,values:[] as number[],
    };
  });
  const monday=dayAt(-((dayAt(0).getDay()+6)%7));
  monday.setHours(0,0,0,0);
  const topics=new Set<string>(), companiesSeen=new Set<string>(), active=new Set<string>();
  let lessons=0;
  for(const event of [...events].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at))) {
    const date = new Date(event.at);
    if(!Number.isFinite(date.getTime())) continue;
    const key=date.toDateString();
    const day=days.find(d=>d.date===key);
    if(event.kind==='lesson') {
      lessons++;
      if(day) day.lessons++;
      if(date>=monday && event.topic) topics.add(event.topic);
      active.add(key);
    } else if(event.kind==='research') {
      companiesSeen.add(event.company);
      active.add(key);
    } else if(event.kind==='portfolio' && day && Number.isSafeInteger(event.valueCents)) {
      day.values.push(event.valueCents);
    }
  }
  let streak=0;
  const start=active.has(dayAt(0).toDateString())?0:-1;
  while(active.has(dayAt(start-streak).toDateString())) streak++;
  return {days,week:days.slice(-7),topics:[...topics],lessons,streak,searched:companiesSeen.size};
}

// Only Try Demo calls this. No sample records are inserted into a family space.
export function demoSnapshot():Snapshot {
  const activity:Activity[]=[];
  const series=[100,102,101,105,104,109,108,112,109,107,111,112,114,113,118,120,116,117,114,118,121,119,123,124,121,123,127,126,129,128];
  series.forEach((v,i)=>{
    const date=dayAt(i-29);
    const open=series[i-1]??v;
    [open*100,Math.max(open,v)*100+70,Math.min(open,v)*100-60,v*100].forEach((valueCents,h)=>{
      date.setHours(9+h);
      activity.push({at:date.toISOString(),kind:'portfolio',valueCents});
    });
  });
  const topics=['What is a stock?', 'Risk and reward','Diversification','Long-term investing'];
  [0,1,3,1,2,2,3].forEach((count,i)=>{
    for(let j=0;j<count;j++)activity.push({kind:'lesson',topic:topics[(i+j)%4],at:dayAt(i-6).toISOString()});
  });
  companies.slice(0,8).forEach(([,company])=>activity.push({kind:'research',company,at:dayAt(0).toISOString()}));
  return {revision:0,activity,space:{
    parent:'James',name:'Eren',email:'eren@example.test',active:true,action:20,month:100,
    assets:companies.slice(0,5).map(c=>c[1]),lessons:5,allowance:20,alerts:[...notices],cents:4200,
  }};
}
