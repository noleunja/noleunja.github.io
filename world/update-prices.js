// Rebuilds prices.json. Run from the repository root: node world/update-prices.js
import { writeFileSync } from 'node:fs';
import { EVENTS, START } from './events.js';

const NAMES = `
^GSPC S&P 500|^IXIC 나스닥 종합|^DJI 다우존스|^SOX 필라델피아 반도체지수|^N225 닛케이 225|^HSI 홍콩 항셍|000001.SS 상하이 종합|^KS11 코스피|^TWII 대만 가권|^BSESN 인도 센섹스|^STOXX50E 유로스톡스 50|^GDAXI 독일 DAX|^FTSE 영국 FTSE 100|^FCHI 프랑스 CAC 40|^BVSP 브라질 보베스파|^AXJO 호주 ASX 200
BZ=F 브렌트유|GC=F 금|BTC-USD 비트코인
NVDA 엔비디아|AAPL 애플|MSFT 마이크로소프트|GOOGL 알파벳(구글)|AMZN 아마존|META 메타|TSLA 테슬라|AVGO 브로드컴|SPCX 스페이스X|ORCL 오라클|NFLX 넷플릭스|AMD AMD|INTC 인텔|QCOM 퀄컴|MU 마이크론|ARM ARM|TXN 텍사스 인스트루먼트|AMAT 어플라이드 머티어리얼즈|LRCX 램리서치|PLTR 팔란티어|CRM 세일즈포스|ADBE 어도비|IBM IBM|CSCO 시스코|CRWD 크라우드스트라이크|UBER 우버|ABNB 에어비앤비|COIN 코인베이스|GME 게임스톱|TTWO 테이크투|DELL 델|VRT 버티브
JPM JP모건|BAC 뱅크오브아메리카|GS 골드만삭스|MS 모건스탠리|C 씨티그룹|WFC 웰스파고|V 비자|MA 마스터카드|BLK 블랙록|BRK-B 버크셔 해서웨이|SCHW 찰스슈왑
LLY 일라이릴리|JNJ 존슨앤드존슨|UNH 유나이티드헬스|PFE 화이자|MRNA 모더나|MRK 머크|ABBV 애브비|AMGN 암젠
WMT 월마트|COST 코스트코|HD 홈디포|KO 코카콜라|PEP 펩시코|PG P&G|MCD 맥도날드|SBUX 스타벅스|NKE 나이키|DIS 디즈니
XOM 엑슨모빌|CVX 셰브론|COP 코노코필립스|OXY 옥시덴털|NEE 넥스트에라 에너지|GEV GE 버노바|LMT 록히드마틴|RTX RTX|NOC 노스럽그러먼|BA 보잉|GE GE 에어로스페이스|CAT 캐터필러|DE 디어|UPS UPS|FDX 페덱스|DAL 델타항공|UAL 유나이티드항공|CCL 카니발|F 포드|GM GM|T AT&T|VZ 버라이즌|NEM 뉴몬트
TSM TSMC|7203.T 토요타|6758.T 소니|7974.T 닌텐도|9984.T 소프트뱅크그룹|8306.T 미쓰비시UFJ|8035.T 도쿄일렉트론|6861.T 키엔스|7011.T 미쓰비시중공업|9983.T 패스트리테일링|6501.T 히타치|7267.T 혼다|8058.T 미쓰비시상사
BABA 알리바바|0700.HK 텐센트|3690.HK 메이퇀|1810.HK 샤오미|1211.HK BYD|0981.HK SMIC|JD 징둥닷컴|PDD 핀둬둬|BIDU 바이두|300750.SZ CATL|600519.SS 구이저우 마오타이|1398.HK 중국공상은행|0883.HK 중국해양석유|TAL 탈에듀케이션
005930.KS 삼성전자|000660.KS SK하이닉스|005380.KS 현대차
RELIANCE.NS 릴라이언스|TCS.NS 타타컨설턴시|HDFCBANK.NS HDFC은행|INFY 인포시스|2222.SR 사우디 아람코|VALE 발레|PBR 페트로브라스|MELI 메르카도리브레|SHOP 쇼피파이|BHP BHP|RIO 리오틴토
ASML.AS ASML|SAP.DE SAP|MC.PA LVMH|RMS.PA 에르메스|OR.PA 로레알|NESN.SW 네슬레|NOVN.SW 노바티스|RHHBY 로슈|NOVO-B.CO 노보노디스크|AZN.L 아스트라제네카|SHEL.L 셸|BP.L BP|TTE.PA 토탈에너지스|HSBA.L HSBC|UBSG.SW UBS|SIE.DE 지멘스|AIR.PA 에어버스|RHM.DE 라인메탈|BA.L BAE시스템스|VOW3.DE 폭스바겐|BMW.DE BMW|MBG.DE 메르세데스벤츠|ENR.DE 지멘스에너지|EQNR 에퀴노르|MAERSK-B.CO 머스크(해운)|BNP.PA BNP파리바|SAN.MC 산탄데르
`.trim().split(/[|\n]/).map((entry) => [entry.slice(0, entry.indexOf(' ')), entry.slice(entry.indexOf(' ') + 1)]);

const now = new Date(), months = (now.getUTCFullYear() - START) * 12 + now.getUTCMonth() + 1;
let asOf = '';
async function closes(code) {
  const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(code)}?period1=${Date.UTC(START - 1, 11, 1) / 1e3}&period2=${Math.floor(now / 1e3)}&interval=1d`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`${res.status} ${code}`);
  const { meta, timestamp, indicators } = (await res.json()).chart.result[0], row = Array(months + 1).fill(null); // row[0] is the close of the December before START
  timestamp.forEach((t, i) => {
    const close = indicators.quote[0].close[i], day = new Date((t + meta.gmtoffset) * 1e3), at = (day.getUTCFullYear() - START) * 12 + day.getUTCMonth() + 1;
    if (!(close > 0) || at < 0 || at > months) return;
    row[at] = +close.toPrecision(6); // days come in order, so the month keeps its last close
    if (code === '^GSPC') asOf = day.toISOString().slice(0, 10).replaceAll('-', '');
  });
  if (row.at(-1) === null) throw new Error(`no current price for ${code}`);
  return row;
}

const unknown = EVENTS.flatMap((ev) => ev.stocks).filter((code) => !NAMES.some(([known]) => known === code));
if (unknown.length) throw new Error(`add names for ${unknown}`);
const rows = [], failed = [];
for (let i = 0; i < NAMES.length; i += 8) rows.push(...await Promise.all(NAMES.slice(i, i + 8).map(([code]) => closes(code).catch((e) => { failed.push(e.message); }))));
if (failed.length) throw new Error(failed.join('\n')); // keep the old file rather than publish one with holes
writeFileSync(new URL('prices.json', import.meta.url), JSON.stringify({ asOf, series: Object.fromEntries(NAMES.map(([code, name], i) => [code, [name, rows[i]]])) }));
console.log(`${NAMES.length} series, ${months} months, as of ${asOf}`);
