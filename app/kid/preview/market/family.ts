import type { Space } from '@/app/parent/dashboard/space';
import { bySymbol } from './assets';
import { simulatedPrice } from './demo';
import { invest, rules, type Ledger, type Order, type Ticket } from './portfolio';

export type FamilySettings = Omit<Space,'cents'> & { market?: Ledger };
export type MarketAction = {
  op: 'trade' | 'request';
  order: Order;
  permission?: string;
  revision: number;
  scope: string;
};

export function familyLedger(settings: FamilySettings): Ledger {
  return {lots: settings.market?.lots ?? [], requests: settings.market?.requests ?? [], settled: true};
}

type Result = {book:Ledger; balance:number} | {error:string};

export function trade(action: MarketAction, family: Space, book: Ledger): Result {
  const {order,permission}=action;
  if(!family.active) return {error:'Your parent has turned Money Mode off.'};
  if(!order || typeof order.symbol !== 'string' || !Object.hasOwn(bySymbol,order.symbol) ||
    typeof order.note !== 'string' || order.note.length>150 ||
    !Number.isSafeInteger(order.cents) || order.cents<=0 ||
    (permission!==undefined && (typeof permission!=='string'||!permission)))
    return {error:'Check the company and amount.'};
  if(order.cents>family.cents) return {error:'There isn’t enough demo money for that amount.'};
  const {symbol,cents,note}=order;
  const reasons=rules(order,family,book);
  if(action.op==='request'){
    if(!reasons.length) return {error:'This is inside your Key. Review the investment again.'};
    const existing=book.requests.find(r=>r.symbol===symbol && r.cents===cents && (r.status==='allowed'||r.status==='pending'));
    if(existing) return {book,balance:family.cents};
    const ticket:Ticket={symbol,cents,note:note.trim(),id:crypto.randomUUID(),at:Date.now(),status:'pending',reasons};
    return {book:{...book,requests:[...book.requests,ticket]},balance:family.cents};
  }
  const next=invest({symbol,cents,note},family,book,simulatedPrice(symbol,Date.now()),permission);
  return next ? {book:reviewKey(next,family),balance:family.cents-cents} : {error:'Check your Key or request one-time permission.'};
}

// A standing Key update never grants a reusable exception.
export function reviewKey(book:Ledger, family:Space):Ledger {
  return {...book,requests:book.requests.map(r=>{
    if(r.status!=='pending' && r.status!=='covered')return r;
    const reasons=rules(r,family,book);
    if(family.active&&!reasons.length)return {...r,status:'covered',updatedKey:true,decidedAt:r.decidedAt??Date.now()};
    return {...r,status:'pending',reasons,updatedKey:false,decidedAt:undefined};
  })};
}

export function decide(book:Ledger,id:string,status:string,family:Space):Ledger|null {
  const pending=book.requests.find(r=>r.id===id && r.status==='pending');
  if(!pending || (status!=='allowed' && status!=='denied')) return null;
  if(status==='allowed' && (!family.active || family.cents<pending.cents)) return null;
  return {...book,requests:book.requests.map(r=>r===pending?{...r,status,decidedAt:Date.now()}:r)};
}
