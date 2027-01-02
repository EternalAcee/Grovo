import { assets, type History, type Prices } from './assets';

// Dec 31, 2026 closing prices are the starting point for the learning simulation.
// These are fixed historical facts, not a market feed. All chart paths are simulated.
const anchors: Record<string, number> = {
  AAPL: 337.33, NVDA: 134.85, NFLX: 62.34, MCD: 288.55, AMZN: 270.02,
  TSLA: 389.99, MSFT: 457.31, META: 703.13, SPY: 723.41, QQQ: 662.52,
};
const day = 86400000;
const start = Date.UTC(2027, 0, 4);

export function simulatedPrice(symbol: string, time: number) {
  const i = assets.findIndex(a => a.symbol === symbol);
  if (i < 0) return 0;
  const x = (time - start) / day;
  const phase = i * 2.43;
  const movement = (d: number) => .08 * Math.sin(d / (37 + i) + phase)
    + .035 * Math.cos(d / 6 + phase) + .017 * Math.sin(d * 1.7 + phase)
    + .006 * Math.cos(d * 8 + phase) + .003 * Math.sin(d * 31 + phase);
  // Hold the starting prices through the holiday weekend.
  const elapsed = x < -3 ? x + 3 : Math.max(0,x);
  return Math.round(anchors[symbol] * (1 + movement(elapsed) - movement(0)) * 100) / 100;
}

export function demoMarket(now = Date.now()) {
  const prices: Prices = {};
  const daily: History = {};
  const intraday: History = {};
  const end = Math.floor(now / day) * day;
  const sessionEnd = now < start && now >= start - 3 * day ? start - 3 * day : now;
  assets.forEach(({ symbol }) => {
    const point = (t: number) => ({t, price:simulatedPrice(symbol,t)});
    daily[symbol] = Array.from({ length: 731 }, (_, n) => point(end - (730 - n) * day));
    const session = Array.from({ length: 49 }, (_, n) => point(sessionEnd - (48 - n) * day / 48));
    intraday[symbol] = session;
    const values = session.map(p => p.price);
    prices[symbol] = {
      ...session[48], previous: values[0], open: values[0],
      low: Math.min(...values), high: Math.max(...values),
    };
  });
  return { prices, daily, intraday };
}
