import {useState} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, CircleDollarSign, CalendarDays, Store, ShieldCheck, Sprout } from 'lucide-react';
import type {Space} from '@/app/parent/dashboard/space';
import { bySymbol, palette, money, pct, signed, periodName, type Period } from './assets';
import { type Feed, dates } from './feed';
import { Line, Logo } from './art';
import { limits, portfolio, withShares, type Ledger } from './portfolio';
import { Change, Timebar, Toggle } from './explore';
import { Requests } from './orders';

type Totals=ReturnType<typeof portfolio>;
function Allocation({totals}:{totals:Totals}){
  const {value,basis,rows}=totals;
  let edge=0;
  const slices=rows.map((r,i)=>{
    const start=edge;
    const weight=value!==null&&value>0?r.value!/value:r.basis/basis;
    edge+=weight*100;
    return {...r,color:palette[i],weight,arc:palette[i]+' '+start+'% '+edge+'%'};
  });
  return <section className="gl-card mx-box">
    <h2>My assets</h2>
    {!slices.length?<p>No activity yet</p>:<>
      {value===null&&<small>Showing the amount invested until prices load.</small>}
      <div className="mx-alloc">
        <div className="mx-ring" style={{background:'conic-gradient('+slices.map(s=>s.arc).join(',')+')'}}>
          <div><b>{slices.length}</b>{slices.length===1?'asset':'assets'}</div>
        </div>
        <div>{slices.map(s=><div className="mx-weight" key={s.symbol}>
          <i style={{background:s.color}}/><strong>{bySymbol[s.symbol].name}</strong><b>{(s.weight*100).toFixed(1)}%</b>
        </div>)}</div>
      </div>
      {slices.some(s=>s.weight>.5)&&<div className="mx-tip"><Sprout size={24}/>More than half your money is in {bySymbol[slices.find(s=>s.weight>.5)!.symbol].name}. When it moves, your portfolio can move a lot too.</div>}
    </>}
  </section>;
}
function Holdings({totals,range,start}:{start:(symbol:string)=>void;totals:Totals;range:Period}){
  const [opened,set]=useState('');
  return <section className="gl-card mx-box">
    <h2>My holdings</h2>
    {!totals.rows.length?<p>No activity yet</p>:<>
      <div className="mx-cols mx-col-head"><span>Company</span><span>Value</span><span>Change · {range}</span></div>
      {totals.rows.map(r=>{
        const a=bySymbol[r.symbol],expanded=opened===r.symbol;
        return <div key={r.symbol} className="mx-hold">
          <button className="mx-cols" aria-expanded={expanded} onClick={()=>set(expanded?'':r.symbol)}>
            <span className="mx-row"><Logo asset={a}/><strong>{a.name}</strong></span>
            <b>{r.value===null?'—':money(r.value)}</b><Change n={r.change}/><ChevronDown size={16}/>
          </button>
          <AnimatePresence>{expanded&&<motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} className="mx-receipt">
            <div className="mx-between"><strong>Since you invested</strong>
              {r.value!==null&&<b className={r.value<r.basis?'mx-loss':'mx-gain'}>{signed(r.value-r.basis)}</b>}</div>
            <p>You put in {money(r.basis)}{r.value!==null?' · Now worth '+money(r.value):''}</p>
            <button className="mx-link" onClick={()=>start(r.symbol)}>Invest in {a.name}</button>
            {r.own.map((l,i)=><div className="mx-trade" key={i}>
              <small>{new Date(l.at).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</small>
              <strong>{money(l.cents/100)}</strong>
              {l.shares&&r.value!==null?<b>{signed(l.shares*r.value/r.own.reduce((s,n)=>s+n.shares!,0)-l.cents/100)}</b>:<span>—</span>}
            </div>)}
          </motion.div>}</AnimatePresence>
        </div>
      })}
    </>}
  </section>
}
export function HoldingsPage({family,book,data,view,start}:{start:(symbol:string)=>void;family:Space;book:Ledger;data:Feed;view:(s:string)=>void}){
  const [range,pick]=useState<Period>('1M');
  const [expanded,setExpanded]=useState(false);
  const lots=withShares(book.lots,data.daily);
  const {cash,remaining,available}=limits(family,book);
  const totals=portfolio(lots,data.prices,range==='1D'?data.intraday:data.daily,range);
  const {value,delta,change,chart}=totals;
  return <div className="mx-portfolio">
    <h1>My Money Portfolio</h1>
    <Toggle practice={false}/>
    <Requests book={book} view={view}/>
    <Timebar all range={range} pick={pick}/>
    <section className="gl-balance mx-summary">
      <div className="gl-balance-top"><h2>Investments</h2><small>{data.simulated?'Demo data':'Demo money'}</small></div>
      <div className="gl-total">{value===null?'—':money(value)}</div>
      <div className="mx-pair"><div>Demo balance<b>{money(cash/100)}</b></div><div>Available this month<b>{money(available/100)}</b></div></div>
      {lots.length>0&&<button type="button" className="mx-chart-toggle" aria-expanded={expanded} aria-controls="portfolio-chart" onClick={()=>setExpanded(!expanded)}>
        {expanded?'Hide chart':'Show chart'} <ChevronDown size={15}/>
      </button>}
      <div id="portfolio-chart" hidden={!expanded}>
      {chart.length>1?<><Line white points={chart}/><div className="mx-axis">{dates(chart,range).map(d=><span key={d}>{d}</span>)}</div></>:
        <p className="mx-nochart">{!lots.length?'No activity yet':value===null?'Waiting for price history':'No earlier values in this period'}</p>}
      </div>
      <div className="mx-profit" aria-live="polite"><span>{periodName[range]} · Profit / loss</span>
        <b>{delta!==null&&change!==null?signed(delta)+' ('+pct(change)+')':'—'}</b></div>
    </section>
    <button className="mx-primary" onClick={()=>start('')}>Start an investment</button>
    <Allocation totals={totals}/>
    <Holdings start={start} totals={totals} range={range}/>
    <section className="gl-card mx-box mx-limits">
      <div className="mx-between"><h2>My limits</h2><span className="mx-tag"><ShieldCheck size={16}/>{family.active?'Active':'Off'}</span></div>
      <div><CircleDollarSign/>Per action<b>{family.action?'Up to '+money(family.action):'—'}</b></div>
      <div><CalendarDays/>Per month<b>{family.month?'Up to '+money(family.month):'—'}<small>{money(remaining/100)} left</small></b></div>
      <div><Store/>Companies allowed<b>{family.assets.length} assets<small>{family.assets.join(' · ')}</small></b></div>
    </section>
  </div>;
}
