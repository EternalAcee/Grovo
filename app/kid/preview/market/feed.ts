import { useEffect, useState } from 'react';
import { demoMarket } from './demo';
import { assets, startOf, type History, type Prices, type Period, type Point, type Quote } from './assets';
const base='/kid/preview/market/quotes';

export function useMarketData(simulated:boolean){
  const [prices,setPrices]=useState<Prices>({});
  const [intraday,setIntraday]=useState<History>({});
  const [daily,setDaily]=useState<History>({});
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    if(simulated){
      const demo=demoMarket();
      setPrices(demo.prices);
      setIntraday(demo.intraday);
      setDaily(demo.daily);
      setLoading(false);
      return;
    }
    let closed=false;
    async function update(){
      if(document.hidden&&!loading)return;
      try{
        const result=await fetch(base,{cache:'no-store'}).then(r=>r.json());
        if(closed)return;
        setPrices(result.quotes??{});
        setError(result.error?'Some Finnhub quotes are unavailable right now.':'');
      }catch{
        if(!closed){setError('Could not load Finnhub quotes.');setPrices({});}
      }finally{if(!closed)setLoading(false);}
    }
    async function history(range:string,save:(f:(v:History)=>History)=>void){
      for(let i=0;i<assets.length&&!closed;i+=3){
        await Promise.all(assets.slice(i,i+3).map(async a=>{
          const result=await fetch(base+'?range='+range+'&symbol='+a.symbol).then(r=>r.json()).catch(()=>null);
          if(!closed)save(v=>({...v,[a.symbol]:result?.history??[]}));
        }));
      }
    }
    void update();
    void history('1D',setIntraday).then(()=>history('All',setDaily));
    const t=window.setInterval(update,60000);
    return ()=>{closed=true;clearInterval(t)};
  },[retry,simulated]);
  return {prices,intraday,daily,loading,error,simulated,reload:()=>setRetry(r=>r+1)};
}
export type Feed=ReturnType<typeof useMarketData>;
export function pointsFor(symbol:string,range:Period,data:Feed){
  const q=data.prices[symbol];
  const raw=(range==='1D'?data.intraday:data.daily)[symbol]??[];
  const last=q?.t??raw.at(-1)?.t??Date.now();
  const start=startOf(range,last);
  const points=raw.filter(p=>p.t>=start&&p.t<last&&(data.simulated||range!=='1D'||new Date(p.t).toDateString()===new Date(last).toDateString()));
  if(q)points.push({price:q.price,t:q.t});
  return points;
}
export const percent=(q?:Quote)=>q?.previous?(q.price/q.previous-1)*100:null;
export const stamp=(time:number)=>new Date(time).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
export function dates(points:Point[],range:Period){
  const options:Intl.DateTimeFormatOptions=range==='1D'?{hour:'numeric',minute:'2-digit'}:range==='1Y'||range==='All'?{month:'short',year:'2-digit'}:{month:'short',day:'numeric'};
  return [...new Set(Array.from({length:5},(_,i)=>points[Math.round((points.length-1)*i/4)]).filter(Boolean).map(p=>new Date(p.t).toLocaleString('en-US',options)))];
}
