import { companies } from '@/app/parent/dashboard/space';

const descriptions: Record<string,string[]> = {
  AAPL: ['Technology','Phones, computers & apps','Apple makes iPhones, iPads and Macs. It also runs the App Store and sells services like music and extra storage.','People who already own an Apple device may buy another one or pay for services each month.','If families keep their phones longer, Apple may sell fewer new ones.','A phone is a product. Cloud storage is a service.'],
  NVDA: ['Technology','AI chips & computing','NVIDIA designs chips that draw the pictures in games and help computers learn from data.','Companies building AI tools buy chips to handle lots of calculations at once.','Competitors can build new chips, and customers may spend less on computers.','A graphics chip is also called a GPU.'],
  NFLX: ['Consumer','Streaming & entertainment','Netflix lets people watch shows, movies and live events over the internet.','Monthly subscriptions can bring in money again and again. Some plans also show ads.','Making shows costs a lot, and viewers can cancel at any time.','A subscription is a payment that repeats.'],
  MCD: ['Consumer','Food & restaurants','McDonald’s sells meals through restaurants around the world. Independent owners run many of them.','Restaurant owners pay fees to use the name and recipes. Customers may come back for familiar meals.','Higher costs for food and wages can leave less profit.','A store that pays to use a brand is a franchise.'],
  AMZN: ['Retail','Online shopping & cloud services','Amazon delivers products and runs an online marketplace. Its cloud business rents computing power to other companies.','Online shops and apps can grow as more people use them.','Shipping is expensive, and other stores compete for the same shoppers.','Cloud services help apps run on distant computers.'],
  TSLA: ['Consumer','Electric cars & energy','Tesla makes electric cars, batteries and charging stations. It also sells systems that store energy for homes.','Some investors think more drivers will choose electric cars and more homes will store energy.','Other car makers compete on price. Building new factories is expensive.','Batteries store energy for use later.'],
  MSFT: ['Technology','Software, games & cloud services','Microsoft builds Windows, Xbox and tools for school and work. It also helps companies run websites and apps.','Schools and businesses pay to keep using its software and online services.','New competitors and the cost of running data centers can affect earnings.','Xbox and Word come from the same company.'],
  META: ['Technology','Social apps & virtual reality','Meta makes apps like Instagram, Facebook and WhatsApp. Most of its money comes from selling advertising.','Businesses may pay to reach people who use Meta’s apps.','People can switch apps, and rules about personal data can affect advertising.','Free apps can earn money by showing ads.'],
  SPY: ['Funds','A basket of large US companies','This exchange-traded fund, or ETF, follows the S&P 500. One share gives you tiny pieces of many large US companies.','A single fund spreads an investment across many businesses.','A fund can still lose value when the whole market falls.','An ETF trades on an exchange like a stock.'],
  QQQ: ['Funds','Large Nasdaq companies','This ETF follows the Nasdaq-100, a group of large companies outside the financial sector. Many make technology products.','Some people want to own parts of many large technology businesses at once.','A few big companies can have a large effect on the whole fund.','Bigger holdings have more influence on the price.'],
};
export const assets=companies.map(([name,symbol,letter,bg,fg])=>{
  const [industry,caption,about,why,risk,fact]=descriptions[symbol];
  return {name,symbol,letter,bg,fg,industry,caption,about,why,risk,fact};
});
export type Asset=typeof assets[number];
export const bySymbol=Object.fromEntries(assets.map(a=>[a.symbol,a]));
export const money=(v:number)=>v.toLocaleString('en-US',{style:'currency',currency:'USD'});
export const signed=(v:number)=> (v>=0?'+':'−')+money(Math.abs(v));
export const pct=(n:number)=> (n>=0?'+':'−')+Math.abs(n).toFixed(2)+'%';
export const palette=['#278c89','#f4a261','#7066ba','#e76f51','#5c86cb','#68ad77','#c86090','#b38c30','#386057','#734b38'];
export const periods=['1D','1W','1M','1Y','All'] as const;
export type Period=typeof periods[number];
export const periodName={ '1D':'Past day', '1W':'Past week', '1M':'Past month', '1Y':'Past year', All:'Since your first investment' };
export function startOf(range:Period, now:number) {
  const date=new Date(now);
  if(range==='1D')date.setDate(date.getDate()-1);
  if(range==='1W')date.setDate(date.getDate()-7);
  if(range==='1M'){
    const n=date.getDate();date.setDate(1);date.setMonth(date.getMonth()-1);
    date.setDate(Math.min(n,new Date(date.getFullYear(),date.getMonth()+1,0).getDate()));
  }
  if(range==='1Y')date.setFullYear(date.getFullYear()-1);
  return range==='All'?0:date.getTime();
}
export type Point={t:number;price:number};
export type Quote=Point & {previous:number; open:number; low:number; high:number};
export type Prices=Record<string,Quote|undefined>;
export type History=Record<string,Point[]>;
