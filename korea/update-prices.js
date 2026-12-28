// Rebuilds prices.json. Run from the repository root: node korea/update-prices.js
import { readFileSync, writeFileSync } from 'node:fs';
import { EVENTS, START } from './events.js';

const get = async (url) => {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res;
};
const listed = async (market, pages) => {
  const found = [];
  for (let page = 1; page <= pages; page++) {
    const { stocks } = await (await get(`https://m.stock.naver.com/api/stocks/marketValue/${market}?page=${page}&pageSize=100`)).json();
    found.push(...stocks.filter((s) => s.stockEndType === 'stock').map((s) => s.itemCode));
  }
  return found;
};

const now = new Date(Date.now() + 9 * 36e5); // Korean time
const months = (now.getUTCFullYear() - START) * 12 + now.getUTCMonth() + 1;
let asOf = '';
async function closes(code) {
  const res = await get(`https://fchart.stock.naver.com/sise.nhn?symbol=${code}&timeframe=month&count=${months + 1}&requestType=0`);
  const xml = new TextDecoder('euc-kr').decode(await res.arrayBuffer());
  const row = Array(months + 1).fill(null); // row[0] is the close of the December before START
  for (const [, day, close] of xml.matchAll(/data="(\d{8})\|[^|]*\|[^|]*\|[^|]*\|([\d.]+)\|/g)) {
    const at = (day.slice(0, 4) - START) * 12 + +day.slice(4, 6);
    if (at >= 0 && at <= months && +close > 0) row[at] = +close;
    if (code === 'KOSPI' && day > asOf) asOf = day;
  }
  if (row.every((v) => v === null)) throw new Error(`no prices for ${code}`);
  return { name: xml.match(/ name="([^"]*)"/)[1].replaceAll('&amp;', '&'), row };
}

const codes = ['KOSPI', 'KOSDAQ', ...new Set([...await listed('KOSPI', 4), ...await listed('KOSDAQ', 1), ...EVENTS.flatMap((ev) => ev.stocks)])];
const series = {};
for (let i = 0; i < codes.length; i += 10) {
  await Promise.all(codes.slice(i, i + 10).map(async (code) => {
    const { name, row } = await closes(code);
    series[code] = [{ KOSPI: '코스피', KOSDAQ: '코스닥' }[code] ?? name, row];
  }));
}
const sorted = Object.fromEntries(codes.map((code) => [code, series[code]]));
writeFileSync(new URL('prices.json', import.meta.url), JSON.stringify({ asOf, series: sorted }));
console.log(`${codes.length} series, ${months} months, as of ${asOf}, ${readFileSync(new URL('prices.json', import.meta.url)).length} bytes`);
