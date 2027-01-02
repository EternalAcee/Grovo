import { type History, type Point, type Prices, type Period, startOf, money } from './assets';
import type { Space } from '@/app/parent/dashboard/space';

export type Order={symbol:string; cents:number; note:string};
export type Ticket=Order & {id:string;at?:number;decidedAt?:number;updatedKey?:boolean;reviewClosed?:boolean;status:'covered'|'pending'|'allowed'|'denied'|'used';reasons:string[]};
export type Lot={symbol:string; cents:number; at:number; shares?:number; exception?:boolean; note?:string;seed?:boolean};
export type Ledger={lots:Lot[]; requests:Ticket[]; settled?:boolean};

// Leaving review ends the parent's notice without spending or revoking the permission.
export function closeReview(book:Ledger,id:string):Ledger {
  const ticket=book.requests.find(r=>r.id===id && r.status==='allowed' && !r.reviewClosed);
  if(!ticket)return book;
  return {...book,requests:book.requests.map(r=>r===ticket?{...r,reviewClosed:true}:r)};
}
export const demoLedgerKey='grovo:demo-market:v1';
export const previewKey='grovo:market-review:v1';
export function initialLedger(empty:boolean,now=new Date()):Ledger {
  if(empty)return {lots:[],requests:[]};
  const lastMonth=new Date(now.getFullYear(),now.getMonth(),0,12).getTime();
  return {requests:[],lots:[
    {symbol:'SPY',cents:2400,at:lastMonth-100*86400000,seed:true},
    {symbol:'AAPL',note:'I use their devices.',cents:1600,at:lastMonth-10*86400000,seed:true},
    {symbol:'TSLA',cents:1800,at:Math.max(new Date(now.getFullYear(),now.getMonth(),1).getTime(),now.getTime()-4*86400000),seed:true,exception:true}
  ]};
}
export function readLedger(empty:boolean,key=previewKey):Ledger {
  if(!empty)try{const data=localStorage.getItem(key); if(data)return JSON.parse(data);}catch{}
  return initialLedger(empty);
}
export function limits(family:Space, book:Ledger, now=new Date()){
  const start=book.settled?Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),1):new Date(now.getFullYear(),now.getMonth(),1).getTime();
  const spent=book.lots.reduce((sum,l)=>sum+(l.at>=start?l.cents:0),0);
  const cash=book.settled?family.cents:family.cents-book.lots.reduce((sum,l)=>sum+(l.seed?0:l.cents),0);
  const remaining=Math.max(0,family.month*100-spent);
  return {cash,remaining,available:family.active?Math.min(cash,remaining):0};
}
export function rules(order:Order,family:Space,book:Ledger){
  const {remaining}=limits(family,book);
  const issues=[];
  if(!family.assets.includes(order.symbol))issues.push(order.symbol+' is outside the companies in your Key.');
  if(order.cents>family.action*100)issues.push('Your limit is '+money(family.action)+' per action.');
  if(order.cents>remaining)issues.push('You have '+money(remaining/100)+' left this month.');
  return issues;
}
export function invest(order:Order,family:Space,book:Ledger,price:number,permission?:string):Ledger|null {
  const ticket=permission?book.requests.find(r=>r.id===permission&&r.status==='allowed'&&r.symbol===order.symbol&&r.cents===order.cents):null;
  if (!family.active || !Number.isSafeInteger(order.cents) || order.cents<=0 || order.cents>limits(family,book).cash ||
    !Number.isFinite(price) || price<=0 || (permission&&!ticket) || (!ticket&&rules(order,family,book).length))return null;
  const lot={note:(ticket?.note??order.note).trim(),symbol:order.symbol,cents:order.cents,at:Date.now(),shares:order.cents/100/price,exception:!!ticket};
  return {...book,lots:[...book.lots,lot],requests:book.requests.map(r=>(r===ticket || (!permission && r.status==='covered' && r.symbol===order.symbol && r.cents===order.cents))?{...r,status:'used'}:r)};
}
export const symbolsOf=(lots:Lot[])=>[...new Set(lots.map(l=>l.symbol))];
export function cost(lots:Lot[]){return lots.reduce((s,l)=>s+l.cents,0)/100;}
export function lastPrice(points:Point[],at:number){
  for(let i=points.length-1;i>=0;i--)if(points[i].t<=at)return points[i].price;
}
export function withShares(lots:Lot[],history:History){
  return lots.map(lot=>{
    if(lot.shares)return lot;
    const point=[...(history[lot.symbol]??[])].reverse().find(p=>p.t<=lot.at);
    return point?{...lot,shares:lot.cents/100/point.price}:lot;
  });
}

export function portfolio(lots:Lot[],quotes:Prices,series:History,range:Period,now=Date.now()){
  const latest=Math.max(0,...lots.map(l=>quotes[l.symbol]?.t??0));
  const start=startOf(range,latest||now);
  const rows=symbolsOf(lots).map(symbol=>{
    const own=lots.filter(l=>l.symbol===symbol);
    const q=quotes[symbol];
    const points=series[symbol]??[];
    const basis=cost(own);
    const priced=q&&own.every(l=>l.shares);
    const value=priced?own.reduce((s,l)=>s+l.shares!*q.price,0):null;
    let base:number|null=0;
    for(const lot of own){
      if(lot.at>=start){base+=lot.cents/100; continue;}
      const prior=range==='1D'?q?.previous:lastPrice(points,start);
      if(!prior||!lot.shares){base=null;break;}
      base+=prior*lot.shares;
    }
    const delta=value!==null&&base!==null?value-base:null;
    return {symbol,own,basis,value,base,delta,change:delta!==null&&base?delta/base*100:null};
  });
  const value=rows.every(r=>r.value!==null)?rows.reduce((s,r)=>s+r.value!,0):null;
  const basis=cost(lots);
  const delta=rows.every(r=>r.delta!==null)?rows.reduce((s,r)=>s+r.delta!,0):null;
  const change=value!==null&&delta!==null&&value-delta>0?100*delta/(value-delta):null;
  const times=new Set(lots.map(l=>l.at));
  for(const symbol of symbolsOf(lots))for(const point of series[symbol]??[])times.add(point.t);
  const chart:Point[]=[];
  if(value!==null&&lots.length){
    for(const t of [...times].filter(t=>t>=start && t<now).sort((a,b)=>a-b)){
      const held=lots.filter(l=>l.at<=t);
      if(!held.length)continue;
      const amount=held.reduce((sum,l)=>{
        const px=lastPrice(series[l.symbol]??[],t);
        if(t===l.at)return sum+l.cents/100;
        return sum+(px&&l.shares?px*l.shares:NaN);
      },0);
      if(Number.isFinite(amount)) chart.push({t,price:amount});
    }
    const last=Math.max(latest,...lots.map(l=>l.at));
    if(last>0){while(chart.length&&chart.at(-1)!.t>=last)chart.pop();chart.push({t:last,price:value});}
  }
  return {rows,value,delta,change,basis,chart};
}
