// 전시실이 쓰는 순수 계산. 화면 코드는 rooms.js에 있다.
export const TAU = Math.PI * 2;
const RAD = Math.PI / 180;

// ---- (a+b)³: 칸마다 b가 몇 번 곱해지는지가 블록 종류(0~3)다
export const SLOTS = Array.from({ length: 8 }, (_, i) => [i & 1, i >> 2, (i >> 1) & 1]);
export const kindOf = (slot) => slot[0] + slot[1] + slot[2];
export const volume = (kind, a, b) => a ** (3 - kind) * b ** kind;

// ---- 복소수 [실수, 허수]
export const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
export const partial = ([a, b], t) => { // w를 t만큼만 곱한 중간 모습 (회전 + 확대)
  const r = Math.hypot(a, b) ** t, q = Math.atan2(b, a) * t;
  return [r * Math.cos(q), r * Math.sin(q)];
};
export const near = (z, w) => Math.hypot(z[0] - w[0], z[1] - w[1]) < 1e-6;

// ---- 해바라기: i번째 씨앗은 앞 씨앗에서 angle도 돌아 √i만큼 떨어진 곳에 놓인다
export const seed = (i, angle) => {
  const r = Math.sqrt(i + 0.5), q = i * angle * RAD;
  return [r * Math.cos(q), r * Math.sin(q)];
};
export const GOLDEN = 360 * (1 - 2 / (1 + Math.sqrt(5))); // 137.507…
export function closest(angle, n = 400) {
  const p = Array.from({ length: n }, (_, i) => seed(i, angle));
  let best = Infinity;
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) best = Math.min(best, (p[i][0] - p[j][0]) ** 2 + (p[i][1] - p[j][1]) ** 2);
  return Math.sqrt(best);
}
export const fullness = (angle) => Math.min(100, 100 * closest(angle) / closest(GOLDEN));
export function arms(angle) { // 곧은 줄이 몇 개로 보이는지. 뚜렷하지 않으면 0
  for (let q = 2; q <= 12; q++) if (Math.abs(angle * q / 360 - Math.round(angle * q / 360)) * 360 / q < 0.15) return q;
  return 0;
}

// ---- 정육면체 [-1,1]³을 normal·p = d 평면으로 자른 다각형
export function slice(tilt, turn, d) {
  const t = tilt * RAD, q = turn * RAD;
  const n = [Math.sin(t) * Math.cos(q), Math.cos(t), Math.sin(t) * Math.sin(q)];
  const dot = (p) => p[0] * n[0] + p[1] * n[1] + p[2] * n[2] - d;
  const pts = [];
  for (let axis = 0; axis < 3; axis++) for (const u of [-1, 1]) for (const v of [-1, 1]) {
    const p = [u, u, u], e = [u, u, u];
    p[axis] = -1; e[axis] = 1; p[(axis + 1) % 3] = e[(axis + 1) % 3] = u; p[(axis + 2) % 3] = e[(axis + 2) % 3] = v;
    const a = dot(p), b = dot(e);
    if (a * b > 0 || a === b) continue;
    const s = a / (a - b), hit = p.map((x, k) => x + (e[k] - x) * s);
    if (!pts.some((o) => Math.hypot(o[0] - hit[0], o[1] - hit[1], o[2] - hit[2]) < 1e-4)) pts.push(hit);
  }
  const c = [0, 1, 2].map((k) => pts.reduce((s, p) => s + p[k], 0) / (pts.length || 1));
  // 평면 위 두 축으로 각도순 정렬
  const u = [-Math.sin(q), 0, Math.cos(q)], w = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]];
  const ang = (p) => Math.atan2(...[w, u].map((ax) => ax.reduce((s, x, k) => s + x * (p[k] - c[k]), 0)));
  pts.sort((a, b) => ang(a) - ang(b));
  const sides = pts.map((p, i) => { const o = pts[(i + 1) % pts.length]; return Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]); });
  return { normal: n, pts, even: pts.length > 2 ? Math.min(...sides) / Math.max(...sides) : 0 };
}

// ---- 공 위의 삼각형: 북극 A와, 위도 latB·latC에 경도 sep만큼 벌어진 B, C
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const onBall = (lat, lon) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
export function ballTriangle(latB, latC, sep) {
  const pts = [[0, 1, 0], onBall(latB, -sep / 2), onBall(latC, sep / 2)];
  const angles = pts.map((p, i) => {
    const m = cross(p, pts[(i + 1) % 3]), n = cross(p, pts[(i + 2) % 3]);
    return Math.acos(Math.max(-1, Math.min(1, dot(m, n) / Math.hypot(...m) / Math.hypot(...n)))) / RAD;
  });
  return { pts, angles, sum: angles[0] + angles[1] + angles[2] };
}

// ---- 꼬인 띠: 폭 좌표 v는 -1~1. 홀수 번 꼬면 한 바퀴 뒤 v가 -v로 이어진다
export function pieces(twists, cut) { // cut: 0 자르기 전, 2 가운데, 3 가장자리에서 3분의 1
  if (!cut) return [{ from: -1, to: 1, loops: 1 }];
  const odd = twists % 2 === 1;
  if (cut === 2) return odd ? [{ from: 0, to: 1, loops: 2 }] : [{ from: -1, to: 0, loops: 1 }, { from: 0, to: 1, loops: 1 }];
  const mid = { from: -1 / 3, to: 1 / 3, loops: 1 };
  return odd ? [mid, { from: 1 / 3, to: 1, loops: 2 }] : [mid, { from: -1, to: -1 / 3, loops: 1 }, { from: 1 / 3, to: 1, loops: 1 }];
}

// ---- 미끄럼틀: x는 오른쪽, 깊이는 출발점에서 아래로 (m). 마찰은 없다
export const RUN = 4, DROP = 1.6, KNOTS = [0.12, 0.42, 0.72], G = 9.8;
export function track(depths, n = 240) { // 손잡이 세 개를 지나는 매끄러운 곡선
  const xs = [0, ...KNOTS.map((k) => k * RUN), RUN], ys = [0, ...depths, DROP];
  const d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = xs.map((_, i) => (i === 0 ? 1.5 * d[0] - 0.5 * d[1] : i === xs.length - 1 ? d[i - 1] : (d[i - 1] + d[i]) / 2));
  return Array.from({ length: n + 1 }, (_, k) => {
    const x = RUN * (k / n) ** 2; // 가파른 출발 쪽을 촘촘하게
    let i = 0; while (i < xs.length - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    const y = (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
    return [x, k ? Math.max(0.002, y) : 0];
  });
}
export const straight = (n = 240) => Array.from({ length: n + 1 }, (_, k) => [RUN * k / n, DROP * k / n]);
export function cycloid(n = 240) { // 가장 빠른 길
  let lo = 0.1, hi = TAU - 0.1;
  for (let i = 0; i < 60; i++) { const q = (lo + hi) / 2; if ((q - Math.sin(q)) / (1 - Math.cos(q)) < RUN / DROP) lo = q; else hi = q; }
  const r = DROP / (1 - Math.cos(lo));
  return Array.from({ length: n + 1 }, (_, k) => { const q = lo * k / n; return [r * (q - Math.sin(q)), r * (1 - Math.cos(q))]; });
}
export function times(pts) { // 각 점에 닿는 시각(초). 곧은 조각 안에서는 가속도가 일정하다
  let t = 0;
  return pts.map((p, i) => {
    if (i) { const o = pts[i - 1]; t += 2 * Math.hypot(p[0] - o[0], p[1] - o[1]) / (Math.sqrt(2 * G * o[1]) + Math.sqrt(2 * G * p[1])); }
    return t;
  });
}
