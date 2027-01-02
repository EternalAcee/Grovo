import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, Globe2, Lightbulb, Search, ShieldCheck, TriangleAlert, X } from 'lucide-react';
import type { Space } from '@/app/parent/dashboard/space';
import { assets, money, pct, type Asset, type Period, periods } from './assets';
import { type Feed, pointsFor, percent, stamp, dates } from './feed';
import { Guide, Line, Logo, Storefront } from './art';
import { limits, type Ledger } from './portfolio';

export function Change({n}:{n:number|null}){
  return <span className={n===null?'mx-muted':n<0?'mx-loss':'mx-gain'}>{n===null?'—':pct(n)}</span>
}
export function Timebar({range,pick,all=false}:{range:Period;pick:(r:Period)=>void;all?:boolean}){
  return <div className="gl-segments mx-period" role="group" aria-label="Time period">
    {periods.slice(0,all?5:4).map(p=><button key={p} aria-pressed={range===p} onClick={()=>pick(p)}>{p}</button>)}
  </div>
}
export function Toggle({practice,select}:{practice:boolean;select?:(p:boolean)=>void}){
  return <div className="gl-segments" role="group" aria-label="Portfolio mode">
    <button disabled={!select} title={select?undefined:'Practice portfolio is coming later'} aria-pressed={practice} onClick={()=>select?.(true)}>Practice</button>
    <button aria-pressed={!practice} onClick={()=>select?.(false)}>Money</button>
  </div>
}
export function Explore({data,open,query,search,category,pick}:{data:Feed;open:(s:string)=>void;query:string;search:(s:string)=>void;category:string;pick:(s:string)=>void}){
  const filtered=assets.filter(a=>(category==='All'||a.industry===(category==='More'?'Funds':category))&&[a.name,a.industry,a.caption,a.symbol].join(' ').toLowerCase().includes(query.toLowerCase().trim()));
  const when=Object.values(data.prices).find(q=>!!q)?.t;
  return <>
    <div className="mx-between mx-title"><h1>Explore</h1>{data.simulated?<small>Demo data</small>:when&&<small>Finnhub · {stamp(when)}</small>}</div>
    <label className="mx-search"><Search size={20}/><input value={query} onChange={e=>search(e.target.value)} aria-label="Search companies" placeholder="Search companies, tickers, industries…"/>
      {query&&<button onClick={()=>search('')} aria-label="Clear search"><X size={19}/></button>}</label>
    <div className="mx-chips">{['All','Technology','Consumer','Retail','More'].map(c=>
      <motion.button key={c} whileTap={{scale:.96}} aria-pressed={category===c} onClick={()=>pick(c)}>{c}</motion.button>)}</div>
    <section className="mx-list" aria-label="Companies and funds">
    {filtered.map((a,i)=>{
      const q=data.prices[a.symbol],change=percent(q);
      return <motion.button key={a.symbol} className="gl-card mx-asset" onClick={()=>open(a.symbol)}
        initial={{opacity:0,y:7}} animate={{opacity:1,y:0}} transition={{delay:i*.025,duration:.17}} whileHover={{y:-2}} whileTap={{scale:.986}}>
        <Logo asset={a}/><span className="mx-copy"><strong>{a.name}</strong><small>{a.symbol}</small>
        <span className="mx-price">{q?money(q.price):data.loading?'Loading…':'Unavailable'} {q&&<Change n={change}/>}</span>
        <small>{a.caption}</small></span>
        <Line points={pointsFor(a.symbol,'1D',data)} mini down={(change??0)<0}/>
      </motion.button>
    })}</section>
    {!filtered.length&&<p className="gl-card mx-box">No companies found. Try a different name or category.</p>}
    {!data.simulated&&<p className="mx-source">Latest quotes from Finnhub · Price history from Yahoo Finance</p>}
  </>;
}

export function Funds({family,book,symbol}:{family:Space;book:Ledger;symbol:string}){
  const {remaining,cash,available}=limits(family,book);
  const allowed=family.assets.includes(symbol);
  return <div className="gl-card mx-box mx-funds">
    <div className="mx-between"><strong>Available to invest</strong><span className="mx-chip">Demo money</span><b>{money((family.active?cash:0)/100)}</b></div>
    <p><ShieldCheck size={17}/>{family.active?'Up to '+money(family.action)+' per action · '+money(remaining/100)+' left this month. '+(allowed?'You can use up to '+money(Math.min(family.action,available/100))+' at once inside your Key.':'Ask your parent before investing in '+symbol+'.'):'Money Mode is off. Your parent can turn it on.'}</p>
  </div>
}

export function Detail({asset:a,data,back,practice,toggle,family,book,review}:{asset:Asset;data:Feed;back:()=>void;practice:boolean;toggle:(p:boolean)=>void;family:Space;book:Ledger;review:()=>void}){
  const [range,pick]=useState<Period>('1M');
  const q=data.prices[a.symbol],points=pointsFor(a.symbol,range,data);
  const diff=range==='1D'?percent(q):points.length>1?(points.at(-1)!.price/points[0].price-1)*100:null;
  return <div className="mx-detail">
    <div className="mx-left">
      <div className="mx-scene"><Storefront asset={a}/><button aria-label="Back" onClick={back} className="mx-back"><ChevronLeft/></button></div>
      <section className="gl-card mx-quote">
        <div className="mx-row"><Logo asset={a}/><div><h1>{a.name}</h1><small>{a.symbol} · {a.industry}</small></div></div>
        <div className="mx-row mx-current"><strong>{q?money(q.price):'—'}</strong><Change n={diff}/><small>{range}</small><span className="mx-vendor">{data.simulated?'Demo data':'Finnhub'}</span></div>
      </section>
      <Timebar range={range} pick={pick}/>
      <Line points={points} down={(diff??0)<0}/>
      <div className="mx-axis">{dates(points,range).map(d=><span key={d}>{d}</span>)}</div>
      {!data.simulated&&<p className="mx-source">{q?'Finnhub · '+stamp(q.t):'Quote unavailable'} · History from Yahoo Finance</p>}
    </div>
    <div className="mx-about">
      <div className="mx-about-top"><Guide/><h2>{a.industry==='Funds'?'What does this fund do?':'What does this company do?'}</h2><p>{a.about}</p></div>
      <h2>Things to know</h2>
      <div className="mx-fact"><i><Globe2/></i><p>{a.fact}</p></div>
      <div className="mx-fact"><i><Lightbulb/></i><p><b>Why people invest</b>{a.why}</p></div>
      <div className="mx-fact"><i><TriangleAlert/></i><p><b>What could go wrong?</b>{a.risk}</p></div>
      <Toggle practice={practice} select={toggle}/>
      {practice?<div className="gl-card mx-box">Try an amount to see how much of a share it could buy. Your Money balance stays the same.</div>:<Funds symbol={a.symbol} family={family} book={book}/>}
      <button className="mx-primary" onClick={review} disabled={!practice&&!family.active}>{practice?'Practice this':'Invest $5'} <ArrowRight size={18}/></button>
    </div>
  </div>
}
