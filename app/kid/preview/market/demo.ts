import { assets, type History, type Prices } from './assets';

// Fictional values. The same ticker and time always give the same demo price.
const anchors: Record<string, number> = {
  AAPL: 185, NVDA: 135, NFLX: 90, MCD: 310, AMZN: 210,
  TSLA: 285, MSFT: 430, META: 570, SPY: 580, QQQ: 500,
};
const day = 86400000;

export function demoMarket(now = Date.now()) {
  const prices: Prices = {};
  const daily: History = {};
  const intraday: History = {};
  const end = Math.floor(now / day) * day;
  assets.forEach(({ symbol }, i) => {
    const point = (t: number) => {
      const x = t / day + i * 37;
      const movement = .09 * Math.sin(x / (37 + i)) + .036 * Math.cos(x / 6)
        + .017 * Math.sin(x * 1.7) + .006 * Math.cos(x * 8) + .003 * Math.sin(x * 31);
      return { t, price: Math.round(anchors[symbol] * (1 + movement) * 100) / 100 };
    };
    daily[symbol] = Array.from({ length: 731 }, (_, n) => point(end - (730 - n) * day));
    const session = Array.from({ length: 49 }, (_, n) => point(now - (48 - n) * day / 48));
    intraday[symbol] = session;
    const values = session.map(p => p.price);
    prices[symbol] = {
      ...session[48], previous: values[0], open: values[0],
      low: Math.min(...values), high: Math.max(...values),
    };
  });
  return { prices, daily, intraday };
}
