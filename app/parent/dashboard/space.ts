export const companies = [
  ['Apple','AAPL','A','#1d1d20','#fff'],
  ['NVIDIA','NVDA','N','#10100f','#94c13e'],
  ['Netflix','NFLX','N','#161616','#f2382a'],
  ["McDonald's",'MCD','M','#c63724','#ffda62'],
  ['Amazon','AMZN','a','#242e3c','#ffad33'],
  ['Tesla','TSLA','T','#fff','#db323c'],
  ['Microsoft','MSFT','M','#f4f6fa','#377dd8'],
  ['Meta','META','M','#ecf2ff','#386af0'],
  ['S&P 500 ETF','SPY','S&P','#1b2b5e','#fff'],
  ['Nasdaq-100 ETF','QQQ','Q','#efedfe','#6655df'],
];
export const notices = ['Requests', 'Weekly summary', 'Finished lessons'];
export const actions = [5,10,20,25,50];
export const months = [25,50,100,200];
export const goals = [3,5,7];
export const allowances = [0,10,20,50];

export const empty = {
  parent:'', name:'', email:'', active:false, action:0, month:0, assets:[] as string[],
  lessons:0, allowance:0, alerts:[] as string[], cents:0,
};
export type Space = typeof empty;
export type Activity = {at:string} & (
  {kind:'lesson';topic:string;lessonId?:string} | {kind:'research';company:string} | {kind:'portfolio';valueCents:number}
);
export type Snapshot = {demoGoal?:string;space:Space|null; revision:number; activity:Activity[]};

function selection(list:string[], values:string[]) {
  return Array.isArray(list) && list.length === new Set(list).size && list.every(v=>values.includes(v));
}

export function validate(s:Space) {
  if(typeof s.parent!=='string'||!s.parent.trim()||s.parent.length>80) return 'Enter your name.';
  if(typeof s.name!=='string'||!s.name.trim()||s.name.length>80) return 'Enter your child’s name.';
  if(typeof s.email!=='string'||s.email.length>254||!/^\S+@[^\s@]+\.\S+$/.test(s.email)) return 'Enter your child’s email.';
  if(!actions.includes(s.action)||!months.includes(s.month)) return 'Choose both money limits.';
  if(s.action>s.month) return 'Your per-action limit must fit within the monthly limit.';
  if(!goals.includes(s.lessons)) return 'Choose a weekly learning goal.';
  if(typeof s.active!=='boolean'||!selection(s.assets,companies.map(c=>c[1]))||
    !selection(s.alerts,notices)||!allowances.includes(s.allowance)) return 'Check your selections.';
  if(!Number.isSafeInteger(s.cents)||s.cents<0) return 'Check the amount.';
  return '';
}
