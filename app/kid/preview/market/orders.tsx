import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ChevronLeft, Clock3, ShieldCheck, XCircle } from 'lucide-react';
import { Brand } from '@/components/brand';
import type { Space } from '@/app/parent/dashboard/space';
import { bySymbol, money, type Asset, type Quote } from './assets';
import { type Ledger, type Order, type Ticket, limits, rules } from './portfolio';
import { Logo } from './art';
import { Funds } from './explore';

type ReviewProps={simulated:boolean;family:Space;book:Ledger;asset:Asset;quote?:Quote;practice:boolean;back:()=>void;submit:(order:Order,id?:string)=>void;ticket?:Ticket;parent?:()=>void;pending:boolean;portfolio:()=>void};
export function Review({pending,simulated,family,book,asset,quote,practice,back,submit,ticket,parent,portfolio}:ReviewProps) {
  const [value,set]=useState(ticket?String(ticket.cents/100):'5');
  const [note,edit]=useState(ticket?.note??'');
  const [practiced,show]=useState(false);
  const cents=Math.round(Number(value)*100);
  const valid=/^\d{1,8}(\.\d{1,2})?$/.test(value)&&cents>0;
  const order={symbol:asset.symbol,cents,note};
  const reasons=rules(order,family,book);
  const covered=ticket?.status==='covered';
  const outside=valid&&!practice&&(!ticket||covered)&&!!reasons.length;
  const {cash}=limits(family,book);
  const problem=!valid?'Enter a positive amount with up to two decimal places.':!practice&&!family.active?'Money Mode is off.':
    !practice&&cents>cash?'That’s more than your demo money balance. Choose a smaller amount.':
    !quote?'Waiting for a price.':'';
  const locked=ticket&&!covered&&ticket.status!=='allowed';
  return <section className="mx-center">
    <div className="mx-review-title"><button className="mx-back" aria-label="Back" onClick={back}><ChevronLeft/></button><h1>{practice?'Practice':'Money'} investment</h1></div>
    <div className="gl-card mx-box mx-row"><Logo asset={asset}/><div><h2>{asset.name}</h2><small>{quote?money(quote.price):'—'} · {asset.symbol}</small></div><span className="mx-vendor">{simulated?'Demo data':'Finnhub'}</span></div>
    <div className="mx-how"><label htmlFor="amount">How much?</label>
      <div className="mx-amount"><span>$</span><input id="amount" readOnly={!!ticket} inputMode="decimal" value={value} maxLength={9} placeholder="0" style={{width:Math.max(value.length,1)+.35+'ch'}} onFocus={e=>e.target.select()} onChange={e=>{set(e.target.value);show(false)}}/></div>
      {!ticket&&<div className="mx-chips">{[2,5,10,20].map(n=><button key={n} aria-pressed={Number(value)===n} onClick={()=>{set(String(n));show(false)}}>${n}</button>)}</div>}
    </div>
    {!practice&&<Funds family={family} book={book}/>}
    {valid&&quote&&<p className="mx-estimate">You’d own about <b>{(cents/100/quote.price).toFixed(5)} shares</b> of {asset.name}. Prices go up and down, so this could be worth more or less later.</p>}
    {!practice&&!ticket&&<label className="mx-note">Why this {asset.industry==='Funds'?'fund':'company'}? <span>(optional)</span><input placeholder="I use their products every day" value={note} onChange={e=>edit(e.target.value)} maxLength={150}/></label>}
    {locked?<div className={'mx-notice '+ticket.status} role="status">
      <strong>{ticket.status==='denied'?'REFUSE · Your parent denied this request.':ticket.status==='used'?'Investment confirmed':'Waiting for your parent'}</strong>
      <p>{ticket.status==='used'?'This investment is in your portfolio.':'No money has been spent.'}</p>
    </div>:!practice&&valid&&quote?<div className={'mx-notice '+(outside||problem?'denied':'allowed')} role="status">
      <strong>{outside||problem?'REFUSE':'ALLOW'}</strong>
      {problem?<p>{problem}</p>:outside?reasons.map(r=><p key={r}>{r}</p>):<p>{ticket?.status==='allowed'
        ?'Your parent approved this amount once. Your Key stays the same.'
        :asset.name+' is in your Key. This amount fits both your per-action and monthly limits.'}</p>}
    </div>:problem?<p className="mx-loss" role="alert">{problem}</p>:null}
    {locked?<><button className="mx-primary" onClick={ticket.status==='denied'?back:portfolio}>{ticket.status==='denied'?'Back to company':'View portfolio'}</button>
      {ticket.status==='pending'&&parent&&<button className="mx-link" onClick={parent}>Preview James’s requests <ArrowRight size={16}/></button>}</>
      :practiced?<div className="mx-notice allowed" role="status"><strong>Practice complete</strong><p>This was a preview. Nothing was added to your portfolio.</p><button onClick={back} className="mx-link">Back to company</button></div>
      :<div className="mx-actions">
        {outside&&<button className="mx-outline" onClick={back}>Ignore</button>}
        <motion.button whileTap={{scale:.98}} className="mx-primary" disabled={!!problem||pending} onClick={()=>practice?show(true):submit(order,covered?undefined:ticket?.id)}>
          {outside?'Ask parent for this one time':practice?'Practice this':'Invest '+(valid?'$'+Number(value):'')} <ArrowRight size={17}/>
        </motion.button>
      </div>}
  </section>
}

export function ParentReview({book,decide,back,family}:{book:Ledger;decide:(id:string,status:'allowed'|'denied')=>void;back:()=>void;family:Space}){
  return <main id="main-content" className="mx-center mx-parent">
    <div className="mx-between"><Brand/><strong>James · Parent</strong></div>
    <h1>Investment requests</h1>
    <p>Each decision applies to one investment. Eren’s Key stays the same.</p>
    {!book.requests.length&&<p className="gl-card mx-box">No requests yet.</p>}
    {[...book.requests].reverse().map(r=><section className="gl-card mx-box" key={r.id}>
      <div className="mx-row"><Logo asset={bySymbol[r.symbol]}/><div><h2>{money(r.cents/100)} in {bySymbol[r.symbol].name}</h2><small>Eren · Demo money</small></div></div>
      {r.note&&<p>“{r.note}”</p>}
      {r.reasons.map(t=><p key={t}>{t.replace('your Key','Eren’s Key').replace('Your limit','Eren’s limit').replace('You have','Eren has')}</p>)}
      {r.status==='pending'?<div className="mx-actions"><button className="mx-outline" onClick={()=>decide(r.id,'denied')}>Deny</button>
        <button className="mx-primary" disabled={!family.active||r.cents>limits(family,book).cash} onClick={()=>decide(r.id,'allowed')}>Allow once</button></div>
      :<strong role="status">{r.status==='denied'?'Denied':r.status==='allowed'?'Approved once · Waiting for Eren':'Permission used'}</strong>}
    </section>)}
    <button className="mx-link" onClick={back}>Return to Eren’s view <ArrowRight size={16}/></button>
  </main>
}

export function Requests({book,view}:{book:Ledger;view:(id:string)=>void}){
  const newest=[...book.requests].reverse();
  const current=newest.filter(r=>r.status!=='used' && r.status!=='denied');
  const history=newest.filter(r=>r.status==='used'||r.status==='denied');
  const row=(r:Ticket)=>{
    const Icon={covered:CheckCircle2,pending:Clock3,allowed:CheckCircle2,denied:XCircle,used:ShieldCheck}[r.status];
    return <button key={r.id} className={'gl-card mx-ticket '+r.status} onClick={()=>view(r.id)}>
      <Icon size={22}/><span><strong>{money(r.cents/100)} in {bySymbol[r.symbol].name}</strong><small>{r.status==='covered'?'Key updated · Review investment':r.status==='used'?'Investment confirmed':r.status==='allowed'?'Approved once · Confirm investment':r.status==='pending'?'Waiting for your parent':'Denied · No money spent'}</small></span><ArrowRight size={17}/>
    </button>
  };
  return <>
    {current.map(row)}
    {history.length>0&&<details className="mx-history">
      <summary>Past requests ({history.length})</summary>
      {history.map(row)}
    </details>}
  </>;
}
