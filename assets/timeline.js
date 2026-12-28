// The event timeline with stock charts, shared by /korea/ and /world/. Each page passes its own events and starting view.
const COLORS = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17']; // validated order; a series keeps its slot
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const s = (tag, attrs, parent, text) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text != null) n.textContent = text;
  parent.append(n);
  return n;
};
const button = (text, onclick) => el('button', { type: 'button', textContent: text, onclick });
const pct = (r) => { const v = (r - 1) * 100; return `${v.toLocaleString('ko', { maximumFractionDigits: Math.abs(v) < 100 ? 1 : 0, signDisplay: 'exceptZero' })}%`; };
const ruler = document.createElement('canvas').getContext('2d');
ruler.font = `12px ${getComputedStyle(document.body).fontFamily}`;
const widthOf = (text) => ruler.measureText(text).width;

export async function startTimeline({ START, LANES, EVENTS, LINKS }, { event, stocks }) {
  // Time is counted in months from January of START. Month-end prices sit at whole numbers, so prices[code][1][k] is drawn at k.
  for (const ev of EVENTS) {
    const [y, m, d] = ev.date.split('-').map(Number);
    ev.month = (y - START) * 12 + m - 1;
    ev.t = ev.month + (d - 0.5) / new Date(y, m, 0).getDate();
  }
  const index = new Map(EVENTS.map((ev, i) => [ev.id, i]));
  const links = LINKS.map(([from, to, why, direct]) => ({ from: index.get(from), to: index.get(to), why, direct }));
  const monthName = (k) => `${START + Math.floor(k / 12)}년 ${k % 12 + 1}월`;

  let prices = {}, total = EVENTS.at(-1).month + 1, year = null, current = index.get(event);
  let chosen = []; // [{ code, slot }]
  let hover = null; // set by draw(): pointer position to tooltip

  const span = () => year == null ? [0, total] : [(year - START) * 12, Math.min(total, (year - START + 1) * 12)];

  function add(code) {
    if (chosen.some((c) => c.code === code)) return say(`${prices[code][0]}은(는) 이미 비교 중이에요.`);
    const slot = COLORS.findIndex((_, k) => !chosen.some((c) => c.slot === k));
    if (slot < 0) return say(`한 번에 ${COLORS.length}개까지 비교할 수 있어요. 하나를 빼고 추가해 주세요.`);
    chosen.push({ code, slot });
    say('');
    render();
  }
  const say = (text) => { $('status').textContent = text; };

  function open(i) {
    current = i;
    const [a, b] = span();
    if (EVENTS[i].t < a || EVENTS[i].t >= b) year = START + Math.floor(EVENTS[i].month / 12);
    render();
  }

  // Everything upstream and downstream of the open event.
  function chain() {
    const lit = new Set();
    const walk = (i, near, far) => links.forEach((l) => { if (l[near] === i && !lit.has(l)) { lit.add(l); walk(l[far], near, far); } });
    walk(current, 'to', 'from');
    walk(current, 'from', 'to');
    return lit;
  }

  function drawSeries(a, b) {
    return chosen.map(({ code, slot }) => {
      const [name, row] = prices[code];
      let first = a;
      while (first <= b && row[first] == null) first++;
      const points = [];
      for (let k = first; k <= b; k++) if (row[k] != null) points.push([k, row[k] / row[first], row[k]]);
      return { name, color: COLORS[slot], points };
    }).filter((line) => line.points.length);
  }

  function ticks(lo, hi, height) {
    const step = hi / lo > 2.5 ? 0 : hi - lo > 0.6 ? 0.2 : hi - lo > 0.25 ? 0.1 : 0.05, all = [];
    if (step) for (let k = Math.ceil(lo / step); k * step <= hi; k++) all.push(k * step);
    else for (let d = 0.001; d < 1e4; d *= 10) all.push(d, 1.5 * d, 2 * d, 3 * d, 5 * d);
    const y = (v) => Math.log(hi / v) / Math.log(hi / lo) * height, kept = [1];
    for (const v of all) if (v >= lo && v <= hi && kept.every((o) => Math.abs(y(o) - y(v)) > 20)) kept.push(v);
    return kept;
  }

  function draw() {
    const [a, b] = span(), left = 82, right = 150, width = Math.max($('scroll').clientWidth, 860), H = 280, top = 14;
    const x = (t) => left + (t - a) / (b - a) * (width - left - right), edge = x(b);
    const lit = chain(), near = new Set([current]), far = new Set();
    for (const l of lit) for (const i of [l.from, l.to]) (l.from === current || l.to === current ? near : far).add(i);

    // Pack each lane into rows so that dots, and in the one-year view their titles, do not overlap.
    const labelled = year != null, rowH = labelled ? 20 : 15, spots = new Map(), lanes = [];
    let y = top + H + 34;
    LANES.forEach((name, lane) => {
      const rows = [];
      EVENTS.forEach((ev, i) => {
        if (ev.lane !== lane || ev.t < a || ev.t >= b) return;
        const px = x(ev.t), w = labelled ? widthOf(ev.title) + 10 : 0, flip = px + w > width - 8;
        const from = px - 7 - (flip ? w : 0), to = px + 7 + (flip ? 0 : w);
        let r = rows.findIndex((taken) => taken.every(([p, q]) => to < p || from > q));
        if (r < 0) r = rows.push([]) - 1;
        rows[r].push([from, to]);
        spots.set(i, { x: px, y: y + 13 + r * rowH, flip });
      });
      const h = Math.max(rows.length, 1) * rowH + 11;
      lanes.push({ name, y, h });
      y += h;
    });
    const height = y + 6;
    const svg = s('svg', { width, height, role: 'img', 'aria-label': '선택한 종목의 등락률 차트와 그 아래 분야별 사건 타임라인. 같은 내용을 아래 월별 사건 목록과 종가 표에서 볼 수 있어요.' }, document.createDocumentFragment());
    const defs = s('defs', {}, svg);
    const head = s('marker', { id: 'head', viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 7, markerHeight: 7, markerUnits: 'userSpaceOnUse', orient: 'auto' }, defs);
    s('path', { d: 'M0 0L8 4L0 8z', fill: '#412874' }, head);
    s('rect', { x: left, y: 0, width: width - left, height }, s('clipPath', { id: 'inside' }, defs));

    lanes.forEach((lane, k) => {
      if (k % 2 === 0) s('rect', { x: 0, y: lane.y, width, height: lane.h, fill: '#fbfaf7' }, svg);
      s('text', { x: 10, y: lane.y + 17 }, svg, lane.name);
    });
    for (let k = a; k <= b; k += labelled ? 1 : 12) {
      s('line', { x1: x(k), x2: x(k), y1: top, y2: height, stroke: '#e9e4dd' }, svg);
      if (k < b) s('text', { x: (x(k) + x(Math.min(b, k + (labelled ? 1 : 12)))) / 2, y: top + H + 21, 'text-anchor': 'middle' }, svg, labelled ? `${k % 12 + 1}월` : `${START + k / 12}년`);
    }

    const lines = drawSeries(a, b), values = lines.flatMap((line) => line.points.map((p) => p[1]));
    const lo = Math.min(0.95, ...values) * 0.97, hi = Math.max(1.05, ...values) * 1.03, py = (v) => top + Math.log(hi / v) / Math.log(hi / lo) * H;
    if (lines.length) for (const v of ticks(lo, hi, H)) {
      s('line', { x1: left, x2: edge, y1: py(v), y2: py(v), stroke: v === 1 ? '#8b8393' : '#e9e4dd' }, svg);
      s('text', { x: left - 8, y: py(v) + 4, 'text-anchor': 'end' }, svg, pct(v));
    }
    const now = EVENTS[current];
    s('line', { x1: x(now.t), x2: x(now.t), y1: top, y2: height, stroke: '#412874', 'stroke-width': 1.5 }, svg);
    const ends = lines.map((line) => {
      // A month without trading breaks the line instead of being bridged.
      s('path', { d: line.points.map(([k, v], n) => `${n && line.points[n - 1][0] === k - 1 ? 'L' : 'M'}${x(k)} ${py(v)}`).join(''), fill: 'none', stroke: line.color, 'stroke-width': 2, 'stroke-linejoin': 'round' }, svg);
      const [k, v] = line.points.at(-1);
      s('circle', { cx: x(k), cy: py(v), r: 4, fill: line.color, stroke: '#fff', 'stroke-width': 2 }, svg);
      return { line, v, y: py(v) };
    }).sort((p, q) => p.y - q.y);
    ends.forEach((e, n) => { if (n) e.y = Math.max(e.y, ends[n - 1].y + 15); });
    for (let n = ends.length - 1, floor = top + H; n >= 0; n--, floor -= 15) ends[n].y = Math.min(ends[n].y, floor);
    for (const e of ends) s('text', { x: edge + 9, y: e.y + 4, class: 'name' }, svg, `${e.line.name.length > 9 ? `${e.line.name.slice(0, 8)}…` : e.line.name} ${pct(e.v)}`);

    // An event outside the range still sends its arrow to the edge it lies beyond.
    const inside = s('g', { 'clip-path': 'url(#inside)' }, svg);
    const spot = (i) => spots.get(i) ?? { x: x(EVENTS[i].t), y: lanes[EVENTS[i].lane].y + 13 };
    for (const l of [...links].sort((p, q) => lit.has(p) - lit.has(q))) {
      if (!spots.has(l.from) && !spots.has(l.to)) continue;
      const p = spot(l.from), q = spot(l.to), on = l.from === current || l.to === current, reach = Math.max(12, (q.x - p.x) / 2), bow = Math.abs(p.y - q.y) < 4 ? Math.min(26, reach * 0.4) : 0;
      s('path', {
        d: `M${p.x} ${p.y}C${p.x + reach} ${p.y - bow} ${q.x - reach} ${q.y - bow} ${q.x - 6} ${q.y}`, fill: 'none',
        stroke: lit.has(l) ? '#412874' : '#8b8393', 'stroke-width': on ? 2 : 1.2, opacity: on ? 1 : lit.has(l) ? 0.45 : 0.16,
        'stroke-dasharray': l.direct ? 'none' : '5 4', ...(lit.has(l) && { 'marker-end': 'url(#head)' }),
      }, inside);
    }
    for (const [i, p] of spots) {
      const on = near.has(i);
      s('circle', { cx: p.x, cy: p.y, r: i === current ? 7 : 5, fill: on || far.has(i) ? '#412874' : '#a9a1b0', opacity: far.has(i) && !on ? 0.6 : 1, stroke: '#fff', 'stroke-width': 2 }, svg);
    }
    const boxes = [];
    for (const i of labelled ? spots.keys() : near) {
      const p = spots.get(i);
      if (!p) continue;
      const w = widthOf(EVENTS[i].title), sides = labelled ? [p.flip] : p.x + w + 12 < width ? [false, true] : [true];
      const free = sides.find((flip) => { const at = flip ? p.x - 10 - w : p.x + 10; return labelled || boxes.every((o) => Math.abs(o.y - p.y) > 14 || at > o.to || at + w < o.from); });
      if (free === undefined) continue; // the panel lists every linked event, so a crowded title can be left out
      boxes.push({ y: p.y, from: free ? p.x - 10 - w : p.x + 10, to: free ? p.x - 10 : p.x + 10 + w });
      s('text', { x: free ? p.x - 10 : p.x + 10, y: p.y + 4, class: 'name', 'text-anchor': free ? 'end' : 'start', 'font-weight': i === current ? 700 : 400 }, svg, EVENTS[i].title);
    }

    const cross = s('line', { y1: top, y2: top + H, stroke: '#625a69', visibility: 'hidden' }, svg);
    const nearest = (px, pyy) => {
      let best = null, reach = 18;
      for (const [i, p] of spots) { const d = Math.hypot(p.x - px, p.y - pyy); if (d < reach) [best, reach] = [i, d]; }
      return best;
    };
    hover = (px, pyy) => {
      cross.setAttribute('visibility', 'hidden');
      if (pyy > top + H) {
        const i = nearest(px, pyy);
        svg.style.cursor = i == null ? '' : 'pointer';
        return i == null ? null : [el('b', { textContent: EVENTS[i].title }), el('div', { textContent: EVENTS[i].date.replaceAll('-', '.') })];
      }
      svg.style.cursor = '';
      if (!lines.length || px < left || px > edge + 8) return null;
      const k = Math.max(a, Math.min(b, Math.round(a + (px - left) / (edge - left) * (b - a))));
      cross.setAttribute('x1', x(k)); cross.setAttribute('x2', x(k)); cross.setAttribute('visibility', 'visible');
      return [el('div', { textContent: `${k ? monthName(k - 1) : `${START - 1}년 12월`} 말` }), ...lines.flatMap((line) => {
        const p = line.points.find((q) => q[0] === k);
        const key = el('i'); key.style.background = line.color;
        return p ? [el('div', {}, key, el('b', { textContent: pct(p[1]) }), ` ${line.name} ${p[2].toLocaleString('ko')}`)] : [];
      })];
    };
    svg.onclick = (e) => { const box = svg.getBoundingClientRect(), i = nearest(e.clientX - box.left, e.clientY - box.top); if (i != null) open(i); };
    $('scroll').replaceChildren(svg);
    $('scroll').scrollLeft = x(now.t) - $('scroll').clientWidth / 2; // narrow screens scroll sideways
  }

  function drawDetail() {
    const ev = EVENTS[current];
    $('story').replaceChildren(el('div', { className: 'muted', textContent: `${ev.date.replaceAll('-', '.')} · ${LANES[ev.lane]}` }), el('h2', { textContent: ev.title }), el('p', { textContent: ev.text }));
    const group = (title, list, end) => list.length ? [el('h3', { textContent: title }), el('div', { className: 'links' }, ...list.map((l) => {
      const other = EVENTS[l[end]], b = button('', () => open(l[end]));
      b.append(`${other.title} `, el('small', { textContent: `${other.date.slice(0, 7).replace('-', '.')} · ${l.direct ? '직접' : '해석'} · ${l.why}` }));
      return b;
    }))] : [];
    const causes = group('원인이 된 사건', links.filter((l) => l.to === current), 'from'), effects = group('이어진 사건', links.filter((l) => l.from === current), 'to');
    const more = [...causes, ...effects];
    if (!more.length) more.push(el('p', { className: 'muted', textContent: '이 타임라인 안에서 뚜렷하게 이어지는 사건은 없어요.' }));
    if (chosen.length) {
      const base = ev.month; // the month-end just before the event's month
      const cell = (row, k) => el('td', { textContent: row[base] != null && row[k] != null ? pct(row[k] / row[base]) : '–' });
      more.push(el('h3', { textContent: '사건 뒤 주가 (전월 말 대비)' }), el('table', {},
        el('thead', {}, el('tr', {}, ...['', '그달 말', '3개월 뒤', '6개월 뒤'].map((t) => el('th', { textContent: t })))),
        el('tbody', {}, ...chosen.map(({ code }) => { const [name, row] = prices[code]; return el('tr', {}, el('th', { textContent: name }), cell(row, base + 1), cell(row, base + 4), cell(row, base + 7)); }))));
    }
    const extra = ev.stocks.filter((code) => prices[code] && !chosen.some((c) => c.code === code));
    if (extra.length) more.push(el('h3', { textContent: '관련 종목 비교에 추가' }), ...extra.flatMap((code) => [button(`+ ${prices[code][0]}`, () => add(code)), ' ']));
    $('more').replaceChildren(...more);
    $('prev').disabled = current === 0;
    $('next').disabled = current === EVENTS.length - 1;
  }

  function render() {
    const [a, b] = span();
    $('range').replaceChildren(...[null, ...Array.from({ length: Math.ceil(total / 12) }, (_, k) => START + k)].map((y) => {
      const node = button(y ?? '전체', () => {
        year = y;
        const [from, to] = span();
        if (EVENTS[current].t < from || EVENTS[current].t >= to) current = EVENTS.findIndex((ev) => ev.t >= from);
        render();
        $('range').querySelector('[aria-pressed=true]').focus();
      });
      node.setAttribute('aria-pressed', y === year);
      return node;
    }));
    $('series').replaceChildren(...chosen.map((c) => {
      const node = button('', () => { chosen = chosen.filter((o) => o !== c); say(''); render(); }), key = el('i');
      key.style.background = COLORS[c.slot];
      node.append(key, `${prices[c.code][0]} ×`);
      node.setAttribute('aria-label', `${prices[c.code][0]} 빼기`);
      return node;
    }));
    draw();
    drawDetail();
    $('months').replaceChildren(...Array.from({ length: b - a }, (_, k) => a + k).map((k) => el('li', {}, el('time', { textContent: `${START + Math.floor(k / 12)}.${String(k % 12 + 1).padStart(2, '0')}` }), el('div', {}, ...EVENTS.flatMap((ev, i) => {
      if (ev.month !== k) return [];
      const node = button(ev.title, () => { open(i); $('detail').focus({ preventScroll: true }); $('plot').scrollIntoView({ block: 'start' }); });
      node.setAttribute('aria-current', i === current);
      return [node];
    })))));
    $('table').replaceChildren(el('thead', {}, el('tr', {}, ...['월말', ...chosen.map((c) => prices[c.code][0])].map((t) => el('th', { textContent: t })))),
      el('tbody', {}, ...Array.from({ length: b - a }, (_, k) => el('tr', {}, el('th', { textContent: monthName(a + k) }), ...chosen.map((c) => el('td', { textContent: prices[c.code][1][a + k + 1]?.toLocaleString('ko') ?? '–' }))))));
  }

  $('prev').onclick = () => open(current - 1);
  $('next').onclick = () => open(current + 1);
  $('pick').onsubmit = (e) => {
    e.preventDefault();
    const typed = $('search').value.trim().toLowerCase();
    if (!typed) return;
    const all = Object.entries(prices), hit = all.find(([code, [name]]) => name.toLowerCase() === typed || code.toLowerCase() === typed);
    const partial = hit ? [hit] : all.filter(([, [name]]) => name.toLowerCase().includes(typed));
    if (partial.length !== 1) return say(partial.length ? `여러 종목이 있어요: ${partial.slice(0, 6).map(([, [name]]) => name).join(', ')}` : '목록에 없는 종목이에요. 시가총액 상위 종목 위주로 담았어요.');
    $('search').value = '';
    add(partial[0][0]);
  };
  $('plot').onpointermove = (e) => {
    const svg = $('scroll').firstChild, box = svg.getBoundingClientRect(), frame = $('plot').getBoundingClientRect(), tip = hover?.(e.clientX - box.left, e.clientY - box.top);
    $('tip').hidden = !tip;
    if (!tip) return;
    $('tip').replaceChildren(...tip);
    const px = e.clientX - frame.left, w = $('tip').offsetWidth;
    $('tip').style.left = `${Math.max(4, px + 16 + w > frame.width ? px - 16 - w : px + 16)}px`;
    $('tip').style.top = `${e.clientY - frame.top + 14}px`;
  };
  $('plot').onpointerleave = () => { $('tip').hidden = true; hover?.(-1, 0); };

  render();
  let drawn = $('scroll').clientWidth;
  new ResizeObserver(() => { if ($('scroll').clientWidth !== drawn) { drawn = $('scroll').clientWidth; draw(); } }).observe($('scroll'));
  try {
    const res = await fetch('prices.json');
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    prices = data.series;
    total = Math.max(total, Object.values(prices)[0][1].length - 1);
    $('asof').textContent = `, ${data.asOf.replace(/(\d{4})(\d\d)(\d\d)/, '$1.$2.$3')} 기준`;
    $('names').append(...Object.values(prices).map(([name]) => el('option', { value: name })));
    chosen = stocks.map((code, slot) => ({ code, slot }));
    say('');
    render();
  } catch {
    say('주가를 불러오지 못했어요. 새로고침해 주세요. 사건 연결은 그대로 볼 수 있어요.');
  }
}
