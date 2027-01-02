'use client';

import type {KidSpace} from '../../profile';
import {requestSpace} from '../../request-space';
import {useEffect, useState, useRef} from 'react';
import {motion} from 'framer-motion';
import {BookOpen, Compass, House, PieChart, UserRound, X} from 'lucide-react';
import { Brand } from '@/components/brand';
import {demoKey,demoSnapshot} from '@/app/parent/dashboard/activity';
import {empty as blank,type Space} from '@/app/parent/dashboard/space';
import {LearningDashboard} from '../../learning-dashboard';
import {bySymbol, money} from './assets';
import {useMarketData} from './feed';
import {Detail,Explore} from './explore';
import {HoldingsPage} from './holdings';
import {ParentReview,Review} from './orders';
import {invest,limits,withShares,portfolio,previewKey,readLedger,rules,type Ledger,type Order,type Ticket} from './portfolio';

const tabs=[['home',House],['learn',BookOpen],['explore',Compass],['portfolio',PieChart],['profile',UserRound]] as const;
type Page='home'|'explore'|'portfolio'|'parent';
export function DesktopPreview({src}:{src:string}){
  const [size,setSize]=useState({width:1280,height:850,scale:1});
  useEffect(()=>{
    function resize(){
      const width=Math.max(1200,window.innerWidth);
      const scale=window.innerWidth/width;
      setSize({width,height:Math.min(1250,window.innerHeight/scale),scale});
    }
    resize();
    window.addEventListener('resize',resize);
    return ()=>window.removeEventListener('resize',resize);
  },[]);
  return <main id="main-content" style={{height:'100dvh',overflow:'hidden',display:'grid',alignItems:'center',background:'#e7eee8'}}>
    <div style={{width:'100vw',height:size.height*size.scale}}>
      <iframe title="Grovo desktop preview" src={src} style={{transformOrigin:'top left',transform:'scale('+size.scale+')',width:size.width,height:size.height,border:0}}/>
    </div>
  </main>;
}
export default function Market({empty,initial,simulated=false,child}:{empty:boolean;initial:Page;simulated?:boolean;child?:KidSpace}){
  const data=useMarketData(simulated);
  const ledgerKey=simulated?'grovo:demo-market:v1':previewKey;
  const [screen,setScreen]=useState<string>(initial);
  const [localFamily,setFamily]=useState<Space>(blank);
  const [localBook,setBook]=useState<Ledger>({lots:[],requests:[]});
  const [account,setAccount]=useState(child);
  const busy=useRef(false);
  const [pending,setPending]=useState(false);
  const family=account?{...blank,...account.key,name:account.profile?.name??'',cents:account.balanceCents}:localFamily;
  const book=account?.market??localBook;
  function accept(next:KidSpace){
    if(!child||next.scope!==child.scope) return;
    setAccount(old=>(old?.revision??0)>(next.revision??0)?old:next);
  }
  useEffect(()=>{
    if(!child) return;
    let closed=false;
    async function refresh(){
      if(document.hidden||busy.current)return;
      try{
        const fresh=await requestSpace({op:'load'});
        if(!closed && !busy.current)accept(fresh);
      } catch { /* Keep the last confirmed snapshot. */ }
    }
    void refresh();
    const timer=window.setInterval(refresh,screen.startsWith('review/')?5000:20000);
    window.addEventListener('focus',refresh);
    return ()=>{closed=true;window.clearInterval(timer);window.removeEventListener('focus',refresh)};
  },[child,screen]);
  const [query,search]=useState(''),[category,pick]=useState('All');
  const [practice,toggle]=useState(empty);
  const [message,notify]=useState('');
  const [loaded,ready]=useState(false);
  const [page,symbol,id]=screen.split('/');
  const ticket=book.requests.find(r=>r.id===id&&r.symbol===symbol);
  const asset=Object.hasOwn(bySymbol,symbol)?bySymbol[symbol]:undefined;
  const isReview=page==='review'&&!!asset&&(!id||!!ticket);
  useEffect(()=>{
    function sync(){
      if(child){ready(true);return;}
      setFamily(empty?blank:demoSnapshot().space!);
      const saved=readLedger(empty,ledgerKey);
      setBook(saved);
      if(!empty&&!localStorage.getItem(ledgerKey))localStorage.setItem(ledgerKey,JSON.stringify(saved));
      ready(true);
    }
    function changed(e:StorageEvent){if(e.key===demoKey||e.key===ledgerKey)sync()}
    function restore(){setScreen((child?location.hash.replace(/^#dashboard\/?/,''):location.hash.slice(1))||initial);notify('')}
    sync();restore();
    window.addEventListener('storage',changed);
    window.addEventListener('hashchange',restore);
    return ()=>{window.removeEventListener('storage',changed);window.removeEventListener('hashchange',restore)};
  },[initial,empty,ledgerKey,child]);
  function go(to:string,replace=false){
    const url=location.pathname+location.search+(child?'#dashboard/':'#')+to;
    if(replace)history.replaceState(history.state,'',url);else if(screen!==to)history.pushState(history.state,'',url);
    setScreen(to);notify('');window.scrollTo({top:0,behavior:'instant'});
  }
  function save(next:Ledger){
    if(empty||child)return;
    localStorage.setItem(ledgerKey,JSON.stringify(next));
    setBook(next);
  }
  function view(id:string){
    const r=book.requests.find(r=>r.id===id);
    if(r){toggle(false);go('review/'+r.symbol+'/'+r.id)}
  }
  async function submit(order:Order,permission?:string){
    if(empty||busy.current)return;
    if(account){
      busy.current=true;setPending(true);notify('');
      try{
        const ask=!permission&&rules(order,family,book).length>0;
        const saved=await requestSpace({op:ask?'request':'trade',scope:account.scope,revision:account.revision??0,order,permission});
        accept(saved);
        if(ask){
          const r=saved.market?.requests.find(r=>r.symbol===order.symbol&&r.cents===order.cents&&['pending','allowed'].includes(r.status));
          if(r)go('review/'+order.symbol+'/'+r.id,true);
        }else{
          go('portfolio',true);
          notify('You invested '+money(order.cents/100)+' of demo money in '+bySymbol[order.symbol].name+'.');
        }
      }catch(error){
        notify(error instanceof Error?error.message:'Could not save your investment.');
        await requestSpace({op:'load'}).then(accept).catch(()=>{});
      }finally{busy.current=false;setPending(false)}
      return;
    }
    const latest=readLedger(false,ledgerKey);
    const settings=demoSnapshot().space!;
    const issues=rules(order,settings,latest);
    if(!permission&&issues.length){
      const existing=latest.requests.find(r=>r.symbol===order.symbol&&r.cents===order.cents&&['allowed','pending'].includes(r.status));
      const request:Ticket=existing??{...order,id:crypto.randomUUID(),status:'pending',reasons:issues};
      save(existing?latest:{...latest,requests:[...latest.requests,request]});
      go('review/'+order.symbol+'/'+request.id,true);
      return;
    }
    const next=invest(order,settings,latest,data.prices[order.symbol]?.price??0,permission);
    if(!next){setBook(latest);notify('Check your permission, price and available balance, then try again.');return}
    save(next);
    go('portfolio',true);
    notify('You invested '+money(order.cents/100)+' of demo money in '+bySymbol[order.symbol].name+'.');
  }
  if(!loaded)return <main id="main-content" className="mx-center">Opening Grovo…</main>;
  if(page==='parent'&&!empty&&!child){
    return <div className="mx"><ParentReview family={family} book={book}
      decide={(id,status)=>{
        const latest=readLedger(false,ledgerKey);
        save({...latest,requests:latest.requests.map(r=>r.id===id&&r.status==='pending'?{...r,status}:r)});
      }}
      back={()=>{const last=book.requests.find(r=>r.id===symbol)??book.requests.at(-1);if(last)view(last.id);else go('portfolio')}}/></div>
  }
  if(page==='home'||page==='learn'){
    const {cash}=limits(family,book);
    const {value}=portfolio(withShares(book.lots,data.daily),data.prices,{},'All');
    const entries=book.lots.map(lot=>({
      title:'Invested in '+bySymbol[lot.symbol].name,
      detail:lot.exception?'One-time permission used':'Demo investment',
      cash:-lot.cents, invested:lot.cents, date:new Date(lot.at).toISOString()
    }));
    if(!account&&entries.length) entries.unshift({title:'Demo money added',detail:'Parent added demo money',
      cash:cash+book.lots.reduce((sum,l)=>sum+l.cents,0),invested:0,date:entries[0].date});
    return <LearningDashboard initial={account} onUpdate={accept} demo={!empty&&!account} previewTab={page==='learn'?'Learn':'Home'} previewGo={go}
      previewFunds={{cash,entries,marketValue:value===null?undefined:Math.round(value*100)}}/>;
  }
  return <div className={'gl mx'+(isReview?' gl-reading':'')}>
    {!isReview&&<>
      <header className="gl-header"><div className="gl-frame"><Brand/></div></header>
      <nav className="gl-nav" aria-label="Kid dashboard">
        <div className="gl-nav-inner">{tabs.map(([name,Icon])=><motion.button key={name} disabled={name==='profile'} whileTap={{scale:.97}} onClick={()=>go(name)}
          aria-current={(page===name||page==='asset'&&name==='explore')?'page':undefined}>
          <Icon size={21}/><span>{name[0].toUpperCase()+name.slice(1)}</span>
        </motion.button>)}</div>
        {!empty&&<div className="mx-person"><span>{family.name.slice(0,1)}</span><div><b>{family.name}</b><small>{practice&&page!=='portfolio'?'Practice':'Money'} mode</small></div></div>}
      </nav>
    </>}
    <main id="main-content" className="gl-frame gl-main">
      {message&&<div className="mx-toast" role="status">{message}<button aria-label="Dismiss" onClick={()=>notify('')}><X size={17}/></button></div>}
      {data.error&&<div className="mx-toast" role="alert">{data.error}<button onClick={data.reload}>Retry</button></div>}
      <motion.div key={screen} initial={{opacity:.7,y:5}} animate={{opacity:1,y:0}} transition={{duration:.2}}>
        {page==='portfolio'?<HoldingsPage family={family} book={book} data={data} view={view}/>:
          page==='asset'&&asset?<Detail asset={asset} family={family} book={book} practice={practice} toggle={toggle} data={data} back={()=>go('explore')} review={()=>go('review/'+symbol)}/>:
          isReview&&asset?<Review pending={pending} simulated={simulated} family={family} book={book} asset={asset} ticket={ticket} quote={data.prices[symbol]} practice={practice&&!ticket} submit={submit}
            back={()=>go('asset/'+symbol)} portfolio={()=>go('portfolio')} parent={child?undefined:()=>go('parent/'+ticket?.id)}/>:
          <Explore data={data} category={category} pick={pick} query={query} search={search} open={s=>{toggle(empty||!family.active);go('asset/'+s)}}/>}
      </motion.div>
    </main>
  </div>
}
