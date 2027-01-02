import { motion, useReducedMotion } from 'framer-motion';
import { useId } from 'react';
import { type Asset, type Point } from './assets';

export function Logo({asset:a}:{asset:Asset}){
  return <span aria-hidden className="mx-logo" style={{background:a.bg,color:a.fg,fontSize:a.letter.length>1?'0.84em':undefined}}>{a.letter}</span>;
}

export function Guide(){
  const still=useReducedMotion();
  const id=useId();
  return <svg className="mx-guide" viewBox="0 0 155 165" aria-hidden>
    <defs><filter id={id}><feTurbulence type="fractalNoise" baseFrequency=".64" numOctaves="3" stitchTiles="stitch"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="soft-light"/></filter></defs>
    <circle cx="74" cy="96" r="64" fill="#d9eee4"/>
    <path d="M26 158 Q29 118 64 112 L85 112 Q112 117 120 158" fill="#e8673e"/>
    <path d="M57 110v10q14 18 30 0v-14" fill="#a54322" stroke="#ffdd9c" strokeWidth="5"/>
    <path d="M40 158l2-39 11-5 4 20h30l4-19 11 6 3 37" fill="#167a77"/>
    <g fill="#ffd895"><circle cx="50" cy="138" r="3.4"/><circle cx="95" cy="138" r="3.4"/></g>
    <motion.g style={{transformOrigin:'68px 102px'}} animate={still?{}:{rotate:[-4,1,-4]}} transition={{repeat:Infinity,duration:4.7,ease:'easeInOut'}}>
      <g fill="#281918">
        {[25,110].map(x=><g key={x}>{Array.from({length:9},(_,i)=><circle key={i} cx={x+Math.cos(i*.7)*13} cy={32+Math.sin(i*.7)*13} r={11+(i%3)}/>)}
          <path d={'M'+(x-17)+' 29q8-25 29-12'} fill="none" stroke="#593629" strokeWidth="5" strokeLinecap="round"/></g>)}
        <ellipse cx="68" cy="63" rx="51" ry="49"/>
      </g>
      <path d="M24 58 Q53 -3 113 49" fill="none" stroke="#ffb54f" strokeWidth="8"/>
      <path d="M27 70Q19 54 11 68T28 91M102 70Q119 52 122 71T102 91" fill="#be592e"/>
      <path d="M25 71Q22 54 36 47Q55 53 77 32Q86 50 107 54L111 78C113 130 18 128 25 71" fill="#da7339"/>
      <path d="M32 61q8-10 17-4M73 55q11-8 21 1" stroke="#291712" strokeWidth="5" strokeLinecap="round" fill="none"/>
      <motion.g animate={still?{}:{scaleY:[1,1,.08,1,1]}} transition={{times:[0,.47,.5,.53,1],duration:4,repeat:Infinity}}>
        {[43,83].map(x=><g key={x}><ellipse cx={x} cy="74" rx="11.4" ry="13" fill="#fff8ea"/><ellipse cx={x-4} cy="75" rx="7" ry="9.5" fill="#211614"/><circle cx={x-6} cy="71" r="2" fill="white"/></g>)}
      </motion.g>
      <path d="M58 84q-7 4 2 5" fill="none" stroke="#9e3f23" strokeWidth="3" strokeLinecap="round"/>
      <path d="M48 94Q63 98 79 91Q77 107 64 108Q53 107 48 94" fill="#521d1a"/>
      <path d="M51 95Q63 98 76 93L73 98Q60 103 51 95" fill="white"/>
      <path d="M59 106Q67 100 73 104Q68 109 59 106" fill="#fc9779"/>
      <g fill="#9a4024">{[33,40,47,84,91,98].map(x=><circle cx={x} cy={88+x%4} r="1.45" key={x}/>)}</g>
      <circle cx="114" cy="89" r="4" fill="#ffd568"/>
    </motion.g>
    <motion.g style={{transformOrigin:'109px 144px'}} animate={still?{}:{rotate:[0,0,-12,5,-8,0]}} transition={{duration:3,repeat:Infinity}}>
      <path d="M102 141q15 6 23-23" stroke="#dc643c" strokeWidth="19" strokeLinecap="round" fill="none"/>
      <path d="M117 118q-12-12-5-15q4-1 7 5l2-18q3-6 6 0l-1 12q15-4 10 10l-8 11z" fill="#d9773d"/>
    </motion.g>
    <motion.g animate={still?{}:{y:[2,-2,2]}} transition={{duration:2.5,repeat:Infinity}}>
      <circle cx="133" cy="68" r="15" fill="white" stroke="#b4d9cd" strokeWidth="2"/><text x="133" y="75" fontSize="21" fontWeight="900" textAnchor="middle" fill="#278c89">?</text>
    </motion.g>
    <circle cx="70" cy="98" r="61" filter={'url(#'+id+')'} opacity=".095" fill="#cb8656" style={{mixBlendMode:'multiply'}}/>
  </svg>
}

export function Storefront({asset:a}:{asset:Asset}){
  return <svg className="mx-building" viewBox="0 0 520 226" aria-hidden>
    <circle cx="424" cy="50" r="29" fill="#ffcf80"/>
    <path d="M0 90h47v-36h63v84h46V43h65v105h158V87h35V63h52v-34h54v197H0" fill="#fff" opacity=".52"/>
    <path d="M0 194Q103 134 260 181T520 163V226H0" fill="#93cbb7"/>
    {[65,455].map(x=><g key={x}><ellipse cx={x} cy="152" rx="29" ry="40" fill="#58aa8e"/><path d={'M'+x+' 206v-62l-13 12'} stroke="#266456" strokeWidth="5" strokeLinecap="round" fill="none"/></g>)}
    <rect x="109" y="58" width="302" height="174" rx="24" fill="#fffaf2" stroke="#abcfc4" strokeWidth="3"/>
    <rect x="133" y="119" width="254" height="110" rx="9" fill="#a2d5d2"/>
    <path d="M193 120v99m67-99v100m67-100v100" stroke="#fffaf2" strokeWidth="7"/>
    <path d="M133 177l58-58h-25l-33 33m134 24 53-54h-27l-26 26m68 29 51-51v22l-51 53" fill="#d7eeee"/>
    <rect x="217" y="70" width="86" height="40" rx="13" fill={a.bg}/>
    <text x="260" y="99" fontSize="26" fontWeight="950" textAnchor="middle" fill={a.fg}>{a.letter}</text>
  </svg>;
}

export function Line({points,mini=false,down=false,white=false}:{points:Point[];mini?:boolean;down?:boolean;white?:boolean}){
  const id=useId();
  if(points.length<2)return mini?null:<p className="mx-nochart">No price history for this period yet</p>;
  const w=mini?100:480,h=mini?35:132;
  const prices=points.map(p=>p.price);
  const min=Math.min(...prices),max=Math.max(...prices);
  const coords=points.map((p,i)=>[3+(w-6)*i/(points.length-1),max===min?h/2:h-6-(h-12)*(p.price-min)/(max-min)]);
  const d='M'+coords.map(pair=>pair.join(',')).join(' L');
  const color=white?'#b4f4d2':down?'#d85441':'#299967';
  return <svg className={mini?'mx-spark':'mx-line'} viewBox={'0 0 '+w+' '+h} preserveAspectRatio="none" aria-hidden>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor={color} stopOpacity=".27"/><stop offset="1" stopColor={color} stopOpacity="0"/></linearGradient></defs>
    {!mini&&<>{[22,66,110].map(y=><path key={y} d={'M0 '+y+'H480'} stroke="currentColor" strokeOpacity=".16" strokeDasharray="4 5"/>)}
      <path d={d+' L477,132 H3 Z'} fill={'url(#'+id+')'}/></>}
    <motion.path d={d} fill="none" stroke={color} strokeWidth={mini?2:2.8} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.48}}/>
    {!mini&&<circle cx={w-3} cy={coords.at(-1)![1]} r="4" fill={color} stroke="white" strokeWidth="1.5"/>}
  </svg>
}
