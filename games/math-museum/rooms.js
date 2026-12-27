// 전시실 8개. build(kit, s)는 kit.root에 전시물을 만들고 { controls, goals, change, tick, readout }을 돌려준다.
// s는 조작 상태다. shown은 방을 다 푼 뒤 진열장에 놓이는 모습이다.
import * as THREE from 'three';
import * as M from './math.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const range = (key, label, min, max, step, fmt, extra) => ({ type: 'range', key, label, min, max, step, fmt, ...extra });
const pick = (key, label, options, extra) => ({ type: 'pick', key, label, options, ...extra });
const button = (label, run, extra) => ({ type: 'button', label, run, ...extra });
const ease = (now, to, dt, speed = 6) => to + (now - to) * Math.exp(-speed * dt);
const deg = (v) => `${v}°`;

// 삼각형 목록으로 만든 면. 모양이 바뀔 때마다 set을 부른다
function surface(kit, mat, parent = kit.root) {
  const mesh = kit.add(new THREE.BufferGeometry(), mat, 0, 0, 0, parent);
  mesh.frustumCulled = false;
  mesh.set = (points, index) => {
    mesh.geometry.dispose();
    mesh.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
    mesh.geometry.setIndex(index); mesh.geometry.computeVertexNormals();
  };
  return mesh;
}
function pipe(kit, mat, radius, parent = kit.root) {
  const mesh = kit.add(new THREE.BufferGeometry(), mat, 0, 0, 0, parent);
  mesh.set = (points, closed = false) => {
    mesh.geometry.dispose();
    mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), Math.min(400, points.length * 3), radius, 8, closed);
  };
  return mesh;
}

const KINDS = [['a³', '#d9432f'], ['a²b', '#f0b429'], ['ab²', '#2f7fc1'], ['b³', '#f1eee6']];
const cube = {
  id: 'cube', name: '블록으로 쌓는 (a+b)³', field: '대수', wall: '#2c6b66', view: [0.65, 0.42, 9.5, 1.6],
  start: { a: 1.8, open: 0, placed: Array(8).fill(false), slot: 0 },
  shown: { placed: Array(8).fill(true), open: 0.2 },
  question: '한 변이 a+b인 정육면체가 있어요. 부피 (a+b)³은 a³ + b³과 같을까요?',
  options: ['같다', '(a+b)³이 더 크다', 'a³ + b³이 더 크다'], answer: 1,
  why: `<p>한 변을 a와 b로 나누면 정육면체가 8칸으로 갈라져요. a³과 b³은 그중 두 칸일 뿐이고, 사이를 채우는 납작한 블록 3개와 길쭉한 블록 3개가 더 필요해요.</p>
    <p class="formula">(a+b)³ = a³ + 3a²b + 3ab² + b³</p>
    <p>숫자 1, 3, 3, 1은 외울 공식이 아니라 <b>블록의 개수</b>예요. 가로, 세로, 높이마다 a와 b 중 하나를 고르는 방법이 2×2×2 = 8가지이고, b를 한 번 고르는 방법이 3가지라서 a²b가 3개예요.</p>
    <p>a와 b가 같으면 8칸의 크기가 모두 같아서, a³ + b³은 전체의 2/8인 25%까지 줄어들어요.</p>`,
  build(kit, s) {
    const root = new THREE.Group(); root.position.y = 1.65; kit.root.add(root);
    const mats = KINDS.map(([, c]) => kit.mat(c, 0.55));
    const ghost = kit.mat('#ffffff', 0.4, { transparent: true, opacity: 0.1, depthWrite: false });
    const active = kit.mat('#fff7c2', 0.4, { transparent: true, opacity: 0.45, depthWrite: false });
    const wrong = kit.mat('#ff2a1a', 0.5, { transparent: true, opacity: 0.8 });
    const unit = new THREE.BoxGeometry(1, 1, 1), lines = new THREE.EdgesGeometry(unit);
    const cells = M.SLOTS.map((slot) => {
      const g = new THREE.Group(); root.add(g);
      const body = kit.add(unit, ghost, 0, 0, 0, g);
      g.add(new THREE.LineSegments(lines, kit.line('#10312e')));
      return { slot, g, body };
    });
    const miss = kit.add(unit, wrong, 0, 0, 0, root); miss.visible = false;
    let missTime = 0, open = s.open;
    const full = () => s.placed.every(Boolean);
    const size = (isB) => (isB ? 3 - s.a : s.a);
    const place = () => cells.forEach(({ slot, g, body }, i) => {
      g.scale.set(...slot.map(size));
      g.position.set(...slot.map((isB) => (isB ? s.a + size(1) / 2 : s.a / 2) - 1.5 + (isB ? 0.5 : -0.5) * open));
      body.material = s.placed[i] ? mats[M.kindOf(slot)] : i === s.slot && !full() ? active : ghost;
      body.castShadow = s.placed[i];
    });
    place();
    const tryBlock = (kind) => {
      const slot = M.SLOTS[s.slot];
      if (M.kindOf(slot) === kind) {
        s.placed[s.slot] = true; s.slot = Math.max(0, s.placed.indexOf(false));
        miss.visible = false; kit.say('딱 맞아요.');
      } else {
        // b를 넣을 축을 칸에 맞춰 먼저 채운다. 그래도 남는 차이가 화면에 보인다
        const order = [0, 1, 2].sort((x, y) => slot[y] - slot[x]), dims = [0, 0, 0];
        order.forEach((axis, i) => { dims[axis] = i < kind ? 1 : 0; });
        miss.scale.set(...dims.map((b) => size(b) + 0.02));
        const seam = s.a - 1.5;
        miss.position.set(...dims.map((b, k) => seam + (slot[k] ? 0.5 : -0.5) * size(b)));
        miss.visible = true; missTime = 1.8;
        kit.say(kind < M.kindOf(slot) ? `${KINDS[kind][0]} 블록은 이 칸 밖으로 튀어나와요.` : `${KINDS[kind][0]} 블록을 넣으면 칸이 비어요.`);
      }
      place();
    };
    const left = (kind) => cells.filter((c, i) => !s.placed[i] && M.kindOf(c.slot) === kind).length;
    return {
      controls: [
        { type: 'group', label: '노란 칸에 넣을 블록', when: () => !full(), buttons: KINDS.map(([name, color], k) => button(() => `${name} · ${left(k)}개`, () => tryBlock(k), { color, off: () => !left(k) })) },
        button('다른 칸 고르기', () => { do s.slot = (s.slot + 1) % 8; while (s.placed[s.slot]); miss.visible = false; place(); }, { when: () => !full() }),
        range('a', 'a의 길이 (a+b는 항상 3)', 0.5, 2.5, 0.05, (v) => `a ${v.toFixed(2)}, b ${(3 - v).toFixed(2)}`, { when: full }),
        range('open', '벌려 보기', 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`),
      ],
      goals: [
        { text: '블록 8개로 정육면체를 빈틈없이 채우기', hint: '노란 칸의 가로, 세로, 높이를 보세요. 긴 변이 a, 짧은 변이 b예요. 긴 변이 두 개면 a²b예요.', ok: full },
        { text: 'a³ + b³이 전체에서 차지하는 비율을 가장 작게 만들기', hint: 'a와 b의 길이 차이를 줄여 보세요.', ok: () => Math.abs(s.a - 1.5) < 0.01 },
      ],
      readout() {
        if (!full()) return `채운 칸 ${s.placed.filter(Boolean).length} / 8`;
        const v = [0, 1, 2, 3].map((k) => M.volume(k, s.a, 3 - s.a)), pair = v[0] + v[3];
        return `a³ ${v[0].toFixed(2)}  +  a²b ${v[1].toFixed(2)} × 3\n+  ab² ${v[2].toFixed(2)} × 3  +  b³ ${v[3].toFixed(2)}  =  27\na³ + b³은 전체의 ${(pair / 27 * 100).toFixed(1)}%`;
      },
      change: place,
      tick(dt) {
        if (Math.abs(open - s.open) > 0.001) { open = ease(open, s.open, dt); place(); }
        if (missTime > 0 && (missTime -= dt) <= 0) miss.visible = false;
      },
    };
  },
};

const FACTORS = [['× i', [0, 1]], ['× (1+i)', [1, 1]], ['× ½', [0.5, 0]]];
const TARGETS = [[-1, 0], [-1, 1], [-4, 0]];
const showZ = ([a, b]) => {
  const f = (v) => String(Math.round(v * 1000) / 1000).replace('-', '−');
  if (Math.abs(b) < 1e-6) return f(a);
  const im = Math.abs(Math.abs(b) - 1) < 1e-6 ? 'i' : `${f(Math.abs(b))}i`;
  return Math.abs(a) < 1e-6 ? (b < 0 ? '−' : '') + im : `${f(a)} ${b < 0 ? '−' : '+'} ${im}`;
};
const spin = {
  id: 'spin', name: '곱하면 도는 수 i', field: '대수', wall: '#3a4a86', view: [0.35, 0.72, 11.5, 1],
  tilt: 0.75, lift: 1.9, start: { steps: [] }, shown: { steps: [1, 1, 1, 1] },
  question: '제곱해서 −1이 되는 수는 있을까요?',
  options: ['없다', '있다. 하지만 수직선 위에는 없다', '있다. 수직선 위 어딘가에 있다'], answer: 1,
  why: `<p>−1을 곱하는 일을 “수직선 위에서 반 바퀴 돌기”로 볼 수 있어요. 그렇다면 두 번 해서 반 바퀴가 되는 일은 <b>4분의 1바퀴 돌기</b>예요. 그 곱셈이 바로 i예요.</p>
    <p class="formula">i × i = −1</p>
    <p>i는 수직선에서 옆으로 한 칸 나간 곳에 있어요. 그래서 수가 줄이 아니라 평면을 채우게 돼요.</p>
    <p>1+i는 45° 방향으로 √2만큼 떨어져 있어요. 그래서 곱할 때마다 <b>45° 돌고 √2배 커져요</b>. 네 번이면 180° 돌고 4배가 되니 −4예요. 게임 속 회전, 전기 회로, 소리 분석이 모두 이 성질을 써요.</p>`,
  build(kit, s) {
    const U = 0.5, UP = 0.2, MAX = 12;
    const at = (z, h) => V(z[0] * U, 0.12 + h * UP, -z[1] * U);
    kit.add(new THREE.CylinderGeometry(2.6, 2.6, 0.08, 96), kit.mat('#f1eee6', 0.8), 0, 0.04, 0);
    for (let r = 1; r <= 5; r++) {
      const ring = kit.add(new THREE.TorusGeometry(r * U, 0.008, 6, 96), kit.mat('#8f97b5'), 0, 0.085, 0);
      ring.rotation.x = Math.PI / 2;
    }
    for (const z of [0, 1]) kit.add(new THREE.BoxGeometry(z ? 0.025 : 5.1, 0.02, z ? 5.1 : 0.025), kit.mat('#1d2433'), 0, 0.09, 0);
    for (let k = -4; k <= 4; k += 1) if (k) {
      kit.label(String(k).replace('-', '−'), V(k * U, 0.2, 0.17), 0.26);
      if (Math.abs(k) % 2 === 0 || k === 1) kit.label(k === 1 ? 'i' : `${k}i`.replace('-', '−'), V(0.18, 0.2, -k * U), 0.26);
    }
    const gold = kit.mat('#f0b429', 0.35), red = kit.mat('#e2492f', 0.4);
    const mast = kit.add(new THREE.CylinderGeometry(0.03, 0.03, 1, 12), kit.mat('#1d2433'));
    const arm = kit.add(new THREE.CylinderGeometry(0.045, 0.045, 1, 12), gold);
    const ball = kit.add(new THREE.SphereGeometry(0.13, 32, 16), red);
    const trail = pipe(kit, red, 0.03);
    const beam = kit.add(new THREE.CylinderGeometry(0.16, 0.16, 3, 32, 1, true), kit.mat('#fff2a0', 0.5, { transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, emissive: '#ffd84a', emissiveIntensity: 0.6 }), 0, 1.6, 0);
    const value = (n = s.steps.length) => s.steps.slice(0, n).reduce((z, k) => M.mul(z, FACTORS[k][1]), [1, 0]);
    let moving = 1;
    const spot = (n, t) => at(M.mul(value(n), M.partial(FACTORS[s.steps[n]][1], t)), n + t);
    const draw = () => {
      const n = s.steps.length, tip = n && moving < 1 ? spot(n - 1, moving) : at(value(), n);
      ball.position.copy(tip);
      mast.scale.y = tip.y; mast.position.y = tip.y / 2;
      const flat = V(tip.x, 0, tip.z), len = flat.length();
      arm.scale.y = len; arm.position.set(tip.x / 2, tip.y, tip.z / 2);
      arm.quaternion.setFromUnitVectors(V(0, 1, 0), flat.normalize());
      trail.visible = n > 0;
      if (n) {
        const pts = [];
        for (let k = 0; k < n; k++) for (let j = 0; j < 8; j++) if (!j || k < n - 1 || j / 8 < moving) pts.push(spot(k, j / 8));
        trail.set([...pts, tip.clone().add(V(0, 0.001, 0))]);
      }
    };
    draw();
    const times = (k) => {
      if (s.steps.length >= MAX) return kit.say('탑이 꽉 찼어요. 한 단계 되돌리거나 1에서 다시 시작하세요.');
      if (Math.hypot(...M.mul(value(), FACTORS[k][1])) > 5) return kit.say('판 밖으로 나가요. ×½로 줄여 보세요.');
      s.steps.push(k); moving = kit.calm ? 1 : 0; kit.say(''); draw();
    };
    return {
      controls: [
        { type: 'group', label: '곱하기', buttons: FACTORS.map(([name], k) => button(name, () => times(k))) },
        { type: 'group', label: '다시 해 보기', buttons: [button('한 단계 되돌리기', () => { s.steps.pop(); moving = 1; draw(); }, { off: () => !s.steps.length }), button('1에서 다시', () => { s.steps.length = 0; moving = 1; draw(); }, { off: () => !s.steps.length })] },
      ],
      goals: [
        { text: '1에서 출발해 −1에 도착하기', hint: '같은 버튼을 두 번 눌러 보세요.', ok: () => moving >= 1 && M.near(value(), TARGETS[0]) },
        { text: '−1 + i에 도착하기', hint: '1에서 다시 시작해, 서로 다른 버튼 두 개를 한 번씩 눌러 보세요.', ok: () => moving >= 1 && M.near(value(), TARGETS[1]) },
        { text: '−4에 도착하기', hint: '1에서 다시 시작해 ×(1+i)만 계속 눌러 보세요. 한 번에 몇 도씩 도나요?', ok: () => moving >= 1 && M.near(value(), TARGETS[2]) },
      ],
      readout: () => `지금 위치: ${showZ(value())}\n곱한 횟수: ${s.steps.length}`,
      tick(dt, goal) {
        beam.visible = goal < 3;
        if (goal < 3) { const p = at(TARGETS[goal], 0); beam.position.set(p.x, 1.6, p.z); }
        if (moving < 1) { moving = Math.min(1, moving + dt * 1.6); draw(); }
      },
    };
  },
};

const sunflower = {
  id: 'sunflower', name: '해바라기의 비밀 각도', field: '수와 패턴', wall: '#4f8fc4', view: [0, 0.12, 10.5, 2.05],
  start: { angle: 120, paint: 0 }, shown: { angle: 137.5, paint: 21 },
  question: '씨앗을 하나 놓을 때마다 일정한 각도로 돌려요. 씨앗이 가장 빽빽하게 모이려면 어떤 각도가 좋을까요?',
  options: ['120°처럼 딱 떨어지는 각도', '직각인 90°', '137.5°처럼 어중간한 각도'], answer: 2,
  why: `<p>120°는 한 바퀴의 1/3이라 네 번째 씨앗이 첫 번째와 같은 방향에 놓여요. 144°는 2/5바퀴라 다섯 줄이 되고요. <b>분수로 딱 떨어지는 각도는 언젠가 겹쳐서 줄이 생겨요.</b></p>
    <p>빈틈을 없애려면 분수로 흉내 내기 가장 어려운 비율이 필요해요. 그 비율이 황금비예요.</p>
    <p class="formula">360° ÷ φ² ≈ 137.5°  (φ ≈ 1.618)</p>
    <p>그때 보이는 소용돌이의 수는 21, 34처럼 <b>피보나치 수</b>예요. 21번째 뒤 씨앗이 거의 같은 방향에 오기 때문에 21색으로 칠하면 색이 이어져요. 해바라기는 계산하지 않아요. 새 씨앗이 가장 빈 곳에서 자라다 보니 이 각도에 가까워져요.</p>`,
  build(kit, s) {
    const N = 400, C = 1.62 / Math.sqrt(N);
    const head = new THREE.Group(); head.position.y = 2.1; head.rotation.x = -0.12; kit.root.add(head);
    const stem = kit.add(new THREE.CylinderGeometry(0.09, 0.12, 2, 16), kit.mat('#4c8a3a'), 0, 1, -0.32); stem.rotation.x = -0.05;
    const back = kit.add(new THREE.SphereGeometry(1.72, 64, 24), kit.mat('#5a3a1e', 0.9), 0, 0, -0.12, head); back.scale.z = 0.16;
    const petal = new THREE.SphereGeometry(1, 16, 10);
    for (let i = 0; i < 42; i++) {
      const q = i * M.TAU / 42, p = kit.add(petal, kit.mat(i % 2 ? '#f6bd2b' : '#eda51c', 0.7), Math.cos(q) * 1.86, Math.sin(q) * 1.86, -0.2 - (i % 2) * 0.07, head);
      p.scale.set(0.46, 0.14, 0.035); p.rotation.z = q;
    }
    const seeds = new THREE.InstancedMesh(new THREE.SphereGeometry(C * 0.76, 14, 10), kit.mat('#ffffff', 0.5), N);
    seeds.castShadow = seeds.receiveShadow = true; seeds.frustumCulled = false; head.add(seeds);
    const m = new THREE.Matrix4(), color = new THREE.Color();
    let full = 0;
    const draw = () => {
      full = M.fullness(s.angle);
      for (let i = 0; i < N; i++) {
        const [x, y] = M.seed(i, s.angle), r2 = (x * x + y * y) / N;
        seeds.setMatrixAt(i, m.makeTranslation(x * C, y * C, 0.05 + 0.12 * (1 - r2)));
        if (s.paint) color.setHSL((i % s.paint) / s.paint, 0.75, i % 2 && s.paint % 2 === 0 ? 0.5 : 0.56);
        else color.set('#f3dfae').lerp(new THREE.Color('#7a4a1c'), 1 - r2 * 0.9);
        seeds.setColorAt(i, color);
      }
      seeds.instanceMatrix.needsUpdate = seeds.instanceColor.needsUpdate = true;
    };
    draw();
    return {
      controls: [
        range('angle', '씨앗마다 돌리는 각도', 100, 180, 0.1, (v) => `${v.toFixed(1)}°`),
        pick('paint', '몇 색으로 번갈아 칠할까요?', [[0, '칠 안 함'], [16, '16색'], [21, '21색'], [25, '25색']]),
      ],
      goals: [
        { text: '씨앗을 곧은 다섯 줄로 세우기', hint: '한 바퀴 360°를 5로 나누면 72°예요. 72°의 두 배를 해 보세요.', ok: () => M.arms(s.angle) === 5 },
        { text: '빽빽한 정도를 97% 넘기기', hint: '135°와 140° 사이를 0.1°씩 움직여 보세요. 오른쪽의 ＋와 − 버튼이 편해요.', ok: () => full >= 97 },
        { text: '그 각도에서 색이 소용돌이로 이어지는 색 수 찾기', hint: '1, 1, 2, 3, 5, 8, 13, … 앞의 두 수를 더하면 다음 수가 돼요. 그다음은?', ok: () => full >= 97 && s.paint === 21 },
      ],
      readout() { const n = M.arms(s.angle); return `빽빽한 정도 ${full.toFixed(0)}%\n${n ? `곧은 줄 ${n}개가 보여요` : '곧은 줄이 보이지 않아요'}`; },
      change: draw,
    };
  },
};

const strings = {
  id: 'strings', name: '구구단이 그리는 하트', field: '수와 패턴', wall: '#8a2f4a', view: [0, 0.05, 10.5, 2.15],
  start: { times: 3, lift: 0 }, shown: { times: 2, lift: 0.35 },
  question: '원 둘레에 못 240개를 박고, 각 못을 “번호 × 2”번 못과 실로 이어요. 어떤 모양이 나타날까요?',
  options: ['별', '하트', '소용돌이'], answer: 1,
  why: `<p>실은 모두 곧은 선이에요. 그런데 이웃한 실들이 조금씩 방향을 바꾸면서 <b>실이 스치고 지나간 자리</b>가 곡선으로 보여요. 이런 곡선을 포락선이라고 해요.</p>
    <p>k단을 그리면 움푹 들어간 곳이 k−1개 생겨요. 출발 못이 한 바퀴 도는 동안 도착 못은 k바퀴를 돌아서 출발 못을 k−1번 따라잡아요. 따라잡는 횟수만큼 같은 무늬가 되풀이돼요.</p>
    <p class="formula">2단 → 1개,  4단 → 3개,  6단 → 5개</p>
    <p>2단의 하트는 심장형 곡선이라고 불러요. 햇빛이 비친 둥근 컵 바닥에서도 비슷한 빛 무늬를 볼 수 있어요.</p>`,
  build(kit, s) {
    const N = 240, R = 1.95;
    const board = new THREE.Group(); board.position.y = 2.2; kit.root.add(board);
    const wood = kit.mat('#ead9bd', 0.7);
    const rims = [0, 1].map(() => kit.add(new THREE.TorusGeometry(R + 0.06, 0.07, 12, 128), wood, 0, 0, 0, board));
    const pins = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6), kit.mat('#f7f2e8', 0.3), N); board.add(pins);
    const p = (i) => { const q = i * M.TAU / N - Math.PI / 2; return [Math.cos(q) * R, Math.sin(q) * R]; };
    for (let i = 0; i < N; i++) pins.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p(i), 0));
    kit.add(new THREE.BoxGeometry(0.9, 0.2, 0.7), wood, 0, 0.1, 0);
    const geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 6), col = new Float32Array(N * 6), c = new THREE.Color();
    for (let i = 0; i < N; i++) { c.setHSL(0.02 + 0.13 * i / N, 1, 0.66); c.toArray(col, i * 6); c.toArray(col, i * 6 + 3); }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const net = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 }));
    net.frustumCulled = false; board.add(net);
    let k = s.times, lift = s.lift;
    const draw = () => {
      for (let i = 0; i < N; i++) { pos.set([...p(i), lift], i * 6); pos.set([...p(i * k), -lift], i * 6 + 3); }
      geo.attributes.position.needsUpdate = true;
      rims[0].position.z = lift; rims[1].position.z = -lift; pins.position.z = lift;
    };
    draw();
    const whole = () => Number.isInteger(s.times);
    const at = (n) => () => s.times === n && Math.abs(k - n) < 0.001;
    return {
      controls: [
        range('times', '몇 단을 그릴까요?', 1.5, 11, 0.1, (v) => (Number.isInteger(v) ? `${v}단` : `${v.toFixed(1)}`)),
        range('lift', '앞뒤로 벌리기', 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`),
      ],
      goals: [
        { text: '하트 모양 만들기', hint: '숫자를 가장 작은 단 쪽으로 줄여 보세요.', ok: at(2) },
        { text: '움푹한 곳이 5개인 꽃 만들기', hint: '2단은 1개, 3단은 2개였어요. 규칙이 보이나요?', ok: at(6) },
        { text: '세지 않고 예상해서, 움푹한 곳이 9개인 꽃 만들기', hint: '단수에서 1을 빼면 움푹한 곳의 수예요.', ok: at(10) },
      ],
      readout: () => (whole() ? `n번 못 → n × ${s.times}번 못` : `n번 못 → n × ${s.times.toFixed(1)}번 자리\n정수가 아니면 무늬가 끊겨요`),
      change() { if (kit.calm) { k = s.times; lift = s.lift; draw(); } },
      tick(dt) {
        if (k === s.times && lift === s.lift) return;
        k = Math.abs(k - s.times) < 0.002 ? s.times : ease(k, s.times, dt, 7);
        lift = Math.abs(lift - s.lift) < 0.002 ? s.lift : ease(lift, s.lift, dt, 7);
        draw();
      },
    };
  },
};

const SHAPES = { 3: '삼각형', 4: '사각형', 5: '오각형', 6: '육각형' };
const slice = {
  id: 'slice', name: '정육면체 속 육각형', field: '기하', wall: '#c98a1e', view: [0.95, 0.5, 9.5, 1.85],
  start: { tilt: 0, turn: 0, d: 0 }, shown: { tilt: 55, turn: 45, d: 0 },
  question: '정육면체를 칼로 한 번 곧게 잘랐어요. 나올 수 없는 단면은 무엇일까요?',
  options: ['삼각형', '육각형', '팔각형'], answer: 2,
  why: `<p>단면의 변은 칼이 <b>정육면체의 면 하나를 지날 때마다 하나씩</b> 생겨요. 면이 6개라서 변도 6개를 넘을 수 없어요. 그래서 팔각형은 절대 나오지 않아요.</p>
    <p>육각형을 만들려면 여섯 면을 모두 지나야 해요. 마주 보는 두 꼭짓점을 잇는 대각선에 직각으로, 정확히 한가운데를 자르면 여섯 변의 길이가 같아져요.</p>
    <p class="formula">기울기 약 54.7°, 방향 45°</p>
    <p>네모난 것 안에 육각형이 숨어 있는 셈이에요. 소금 같은 정육면체 결정에서도 이 방향으로 보면 원자가 육각형 무늬로 늘어서요.</p>`,
  build(kit, s) {
    const H = 1.15, body = new THREE.Group(); body.position.y = 1.95; kit.root.add(body);
    const plane = new THREE.Plane();
    const box = new THREE.BoxGeometry(2 * H, 2 * H, 2 * H), edges = new THREE.EdgesGeometry(box);
    const solid = kit.add(box, kit.mat('#f1eee6', 0.6, { side: THREE.DoubleSide, clippingPlanes: [plane], clipShadows: true }), 0, 0, 0, body);
    kit.add(box, kit.mat('#ffffff', 0.3, { transparent: true, opacity: 0.16, depthWrite: false }), 0, 0, 0, body).castShadow = false;
    body.add(new THREE.LineSegments(edges, kit.line('#3a2a08')));
    const red = kit.mat('#d9331f', 0.55, { side: THREE.DoubleSide });
    const face = surface(kit, red, body), rim = surface(kit, kit.mat('#5e1208', 0.6), body);
    const blade = kit.add(new THREE.BoxGeometry(4.3, 0.012, 4.3), kit.mat('#dfeaf2', 0.1, { transparent: true, opacity: 0.22, depthWrite: false }), 0, 0, 0, body);
    blade.castShadow = false;
    let cut;
    const draw = () => {
      cut = M.slice(s.tilt, s.turn, s.d);
      const n = V(...cut.normal), pts = cut.pts.map((p) => V(...p).multiplyScalar(H).addScaledVector(n, 0.004)), count = pts.length;
      face.visible = rim.visible = count > 2;
      if (count > 2) {
        face.set(pts.map((p) => p.toArray()), Array.from({ length: count - 2 }, (_, i) => [0, i + 1, i + 2]).flat());
        // 단면 테두리: 변마다 가는 사각기둥 대신 납작한 띠 두 겹
        const c = pts.reduce((a, p) => a.add(p), V(0, 0, 0)).divideScalar(count);
        const ring = [...pts.map((p) => p.clone().lerp(c, -0.012)), ...pts.map((p) => p.clone().lerp(c, 0.045))].map((p) => p.addScaledVector(n, 0.008).toArray());
        rim.material.side = THREE.DoubleSide;
        rim.set(ring, pts.flatMap((_, i) => { const j = (i + 1) % count; return [i, j, i + count, j, j + count, i + count]; }));
      }
      blade.position.copy(n).multiplyScalar(s.d * H);
      blade.quaternion.setFromUnitVectors(V(0, 1, 0), n);
    };
    draw();
    const sides = () => cut.pts.length;
    return {
      controls: [
        range('tilt', '칼 기울기', 0, 90, 1, deg),
        range('turn', '칼 방향', 0, 90, 1, deg),
        range('d', '칼 위치', -1.6, 1.6, 0.05, (v) => v.toFixed(2).replace('-', '−')),
      ],
      goals: [
        { text: '삼각형 단면 만들기', hint: '칼을 비스듬히 기울이고, 꼭짓점 하나만 잘라 내듯 위치를 끝쪽으로 옮겨 보세요.', ok: () => sides() === 3 && cut.even > 0.25 },
        { text: '오각형 단면 만들기', hint: '방향은 45°로 두고, 기울기를 20°쯤으로 줄인 다음 칼을 가운데 쪽으로 조금씩 옮겨 보세요. 너무 짧은 변이 있으면 인정되지 않아요.', ok: () => sides() === 5 && cut.even > 0.25 },
        { text: '여섯 변의 길이가 같은 육각형 만들기', hint: '위치는 0, 방향은 45°로 두고 기울기만 바꿔 보세요.', ok: () => sides() === 6 && cut.even > 0.93 },
      ],
      readout: () => (SHAPES[sides()] ? `단면: ${SHAPES[sides()]}\n가장 짧은 변은 가장 긴 변의 ${Math.round(cut.even * 100)}%` : '칼이 정육면체를 지나지 않아요'),
      change: draw,
      tick() { // 자르기 평면은 월드 좌표라서 진열장 크기에도 맞춰야 한다
        solid.updateWorldMatrix(true, false);
        const n = V(...cut.normal);
        plane.setFromNormalAndCoplanarPoint(n.clone().negate(), n.multiplyScalar(s.d * H)).applyMatrix4(solid.matrixWorld);
      },
    };
  },
};

const globe = {
  id: 'globe', name: '세 각이 모두 직각인 삼각형', field: '기하', wall: '#3d7a58', view: [0, 0.35, 10, 1.95],
  start: { b: 30, c: 30, sep: 50 }, shown: { b: 0, c: 0, sep: 90 },
  question: '삼각형 세 각의 합은 언제나 180°일까요?',
  options: ['어떤 곳에 그려도 180°다', '180°보다 커질 수도 있다'], answer: 1,
  why: `<p>180°는 <b>평평한 종이</b> 위에서만 맞는 규칙이에요. 공 위에서 가장 곧은 길은 비행기 항로 같은 큰 원이고, 이 길로 만든 삼각형은 바깥으로 부풀어요.</p>
    <p>북극에서 적도까지 내려가 90° 꺾고, 적도를 4분의 1바퀴 걷고, 다시 90° 꺾으면 북극으로 돌아와요. 그래서 직각이 세 개예요.</p>
    <p class="formula">각의 합 − 180° = 삼각형이 덮은 넓이에 비례</p>
    <p>작은 삼각형은 거의 180°라서 우리는 땅이 휜 것을 못 느껴요. 거꾸로 각만 재면 <b>세상 밖으로 나가지 않고도 세상이 휘었는지</b> 알 수 있어요. 이 생각이 일반 상대성이론의 바탕이 됐어요.</p>`,
  build(kit, s) {
    const R = 1.75, ball = new THREE.Group(); ball.position.y = 1.95; kit.root.add(ball);
    kit.add(new THREE.SphereGeometry(R, 96, 64), kit.mat('#f1eee6', 0.65), 0, 0, 0, ball);
    const grid = kit.mat('#9fb3a6', 0.8), circle = (r) => new THREE.TorusGeometry(r, 0.006, 6, 128);
    for (let lat = -60; lat <= 60; lat += 30) { const q = lat * Math.PI / 180, m = kit.add(circle(R * Math.cos(q)), lat ? grid : kit.mat('#4b6355'), 0, R * Math.sin(q), 0, ball); m.rotation.x = Math.PI / 2; }
    for (let i = 0; i < 6; i++) kit.add(circle(R), grid, 0, 0, 0, ball).rotation.y = i * Math.PI / 6;
    const patch = surface(kit, kit.mat('#f0912b', 0.6, { side: THREE.DoubleSide }), ball), ink = kit.mat('#1d2433', 0.5);
    const sides = [0, 1, 2].map(() => pipe(kit, ink, 0.025, ball));
    const dots = [0, 1, 2].map(() => kit.add(new THREE.SphereGeometry(0.075, 24, 12), kit.mat('#d9331f', 0.4), 0, 0, 0, ball));
    const tags = [0, 1, 2].map(() => kit.label('', V(0, 0, 0), 0.4, ball));
    let tri;
    const arc = (p, q, n) => { const w = p.angleTo(q); return Array.from({ length: n + 1 }, (_, i) => p.clone().multiplyScalar(Math.sin((1 - i / n) * w)).addScaledVector(q, Math.sin(i / n * w)).normalize()); };
    const draw = () => {
      tri = M.ballTriangle(s.b, s.c, s.sep);
      const [A, B, C] = tri.pts.map((p) => V(...p)), n = 40, pts = [], idx = [];
      const left = arc(A, B, n), right = arc(A, C, n);
      for (let i = 0; i <= n; i++) for (const p of i ? arc(left[i], right[i], i) : [A.clone()]) pts.push(p.multiplyScalar(R * 1.004).toArray());
      for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { const a = i * (i + 1) / 2 + j, b = a + i + 1; idx.push(a, b, b + 1); if (j < i) idx.push(a, b + 1, a + 1); }
      patch.set(pts, idx);
      [[A, B], [B, C], [C, A]].forEach(([p, q], i) => sides[i].set(arc(p, q, 30).map((v) => v.multiplyScalar(R * 1.008))));
      const mid = A.clone().add(B).add(C).normalize();
      [A, B, C].forEach((p, i) => {
        dots[i].position.copy(p).multiplyScalar(R * 1.01);
        tags[i].position.copy(p).addScaledVector(mid, -0.22).normalize().multiplyScalar(R * 1.17);
        tags[i].write(`${tri.angles[i].toFixed(0)}°`);
      });
    };
    draw();
    const square = () => tri.angles.every((a) => Math.abs(a - 90) < 1.5);
    const lat = (v) => (v ? `${v > 0 ? '북위' : '남위'} ${Math.abs(v)}°` : '적도');
    return {
      controls: [range('sep', '두 점 사이 벌리기', 10, 160, 1, deg), range('b', '왼쪽 점의 위도', -60, 80, 1, lat), range('c', '오른쪽 점의 위도', -60, 80, 1, lat)],
      goals: [
        { text: '각의 합을 181° 아래로 만들기', hint: '삼각형을 아주 작게 만들어 보세요. 두 점을 북극 가까이 올리면 돼요.', ok: () => tri.sum < 181 },
        { text: '세 각을 모두 직각으로 만들기', hint: '두 점을 적도까지 내리고, 북극의 각을 보세요.', ok: square },
        { text: '각의 합을 360°로 만들기 (358°~362°)', hint: '두 점을 적도보다 남쪽으로 내리고 120°쯤 벌려 보세요.', ok: () => Math.abs(tri.sum - 360) <= 2 },
      ],
      readout: () => `각의 합 ${tri.sum.toFixed(1)}°\n덮은 넓이는 공의 ${((tri.sum - 180) / 7.2).toFixed(1)}%`,
      change: draw,
    };
  },
};

const PIECE = ['#f0b429', '#2f7fc1', '#e9e4d8'];
const ribbon = {
  id: 'ribbon', name: '잘라도 하나인 띠', field: '공간', wall: '#c4553a', view: [0.3, 0.55, 9.5, 1.85],
  start: { twists: 0, where: 2, cut: 0 }, shown: { twists: 1, where: 3, cut: 3 },
  question: '종이띠를 반 바퀴 꼬아 붙였어요. 띠의 한가운데를 따라 끝까지 자르면 어떻게 될까요?',
  options: ['고리 두 개로 나뉜다', '긴 고리 하나가 된다', '서로 걸린 고리 두 개가 된다'], answer: 1,
  why: `<p>반 바퀴 꼰 띠에서는 한 바퀴를 돌면 <b>왼쪽 가장자리가 오른쪽 가장자리로 이어져요</b>. 가장자리도 하나, 면도 하나뿐이에요. 구슬이 두 바퀴를 돌아야 제자리로 오는 것도 그 때문이에요.</p>
    <p>가운데를 자르면 왼쪽 절반과 오른쪽 절반이 이미 이어져 있어서 길이가 두 배인 고리 하나가 돼요. 3분의 1 지점을 자르면 가운데 띠와 가장자리 띠가 따로 떨어지지만 서로 걸려 있어요.</p>
    <p class="formula">꼬임이 홀수 번 → 면이 1개,  짝수 번 → 면이 2개</p>
    <p>가위와 종이, 풀로 직접 해 볼 수 있어요. 늘이고 구부려도 변하지 않는 성질을 다루는 이런 수학을 위상수학이라고 해요.</p>`,
  build(kit, s) {
    const R = 1.6, W = 0.55, SEG = 160;
    const loop = new THREE.Group(); loop.position.y = 1.85; loop.rotation.x = 0.25; kit.root.add(loop);
    const mats = PIECE.map((c) => kit.mat(c, 0.6, { side: THREE.DoubleSide })), dash = kit.mat('#1d2433');
    const strips = mats.map((m) => surface(kit, m, loop)), cuts = [0, 1].map(() => pipe(kit, dash, 0.014, loop));
    const bead = kit.add(new THREE.SphereGeometry(0.13, 24, 16), kit.mat('#1f9d6a', 0.35), 0, 0, 0, loop);
    let gap = s.cut ? 1 : 0, walk = 0;
    const at = (u, v) => { const q = u * s.twists / 2, r = R + v * Math.cos(q); return V(r * Math.cos(u), v * Math.sin(q), r * Math.sin(u)); };
    const list = () => M.pieces(s.twists, s.cut);
    // 잘린 조각을 띠의 면을 따라 바깥으로 밀어 벌린다. 서로 걸린 관계는 바뀌지 않는다
    const push = (p) => { const mid = (p.from + p.to) / 2; return Math.abs(mid) < 0.01 ? 0 : Math.sign(mid) * 0.32 * gap; };
    const thin = () => 1 - 0.3 * gap;
    const edge = (p, side) => { const mid = (p.from + p.to) / 2; return (mid + (p[side] - mid) * thin()) * W + push(p); };
    const draw = () => {
      const now = list();
      strips.forEach((mesh, i) => {
        const p = now[i]; mesh.visible = !!p; if (!p) return;
        const pts = [], idx = [], n = SEG * p.loops;
        for (let k = 0; k <= n; k++) { const u = k / SEG * M.TAU; for (let j = 0; j < 3; j++) pts.push(at(u, edge(p, 'from') + (edge(p, 'to') - edge(p, 'from')) * j / 2).toArray()); }
        for (let k = 0; k < n; k++) for (let j = 0; j < 2; j++) { const a = k * 3 + j; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
        mesh.set(pts, idx);
      });
      cuts.forEach((line, i) => {
        line.visible = !s.cut && (s.where === 3 || i === 0); if (!line.visible) return;
        const v = s.where === 2 ? 0 : (i ? 1 : -1) * W / 3;
        line.set(Array.from({ length: 100 }, (_, k) => at(k / 99 * M.TAU, v)));
      });
    };
    draw();
    const same = (a, b) => a.loops === b.loops && Math.abs((a.to - a.from) - (b.to - b.from)) < 1e-6;
    const settled = () => gap > 0.98;
    const tell = () => {
      const p = list();
      if (p.length === 1) return `고리 1개 · 처음보다 2배 길어요${s.twists === 3 ? '\n게다가 매듭이 묶였어요' : ''}`;
      return `고리 ${p.length}개 · ${s.twists === 0 ? '서로 떨어져요' : '서로 걸려 있어요'}`;
    };
    return {
      controls: [
        pick('twists', '반 바퀴 꼬기 (자르면 새 띠로 시작)', [[0, '0번'], [1, '1번'], [2, '2번'], [3, '3번']]),
        pick('where', '자를 곳', [[2, '한가운데'], [3, '3분의 1 지점']]),
        button('가위로 자르기', () => { s.cut = s.where; gap = kit.calm ? 1 : 0; draw(); }, { primary: true, when: () => !s.cut }),
        button('새 띠로 다시', () => { s.cut = 0; gap = 0; draw(); }, { when: () => s.cut }),
      ],
      goals: [
        { text: '한가운데를 잘랐는데도 고리가 1개로 남게 하기', hint: '꼬지 않은 띠는 두 개로 나뉘어요. 꼬임 수를 바꿔 잘라 보세요.', ok: () => settled() && s.cut === 2 && list().length === 1 },
        { text: '길이가 다른 고리 두 개가 서로 걸리게 하기', hint: '같은 띠에서 자를 곳을 바꿔 보세요.', ok: () => { const p = list(); return settled() && s.cut && p.length === 2 && !same(p[0], p[1]); } },
        { text: '크기가 같은 고리 두 개가 서로 걸리게 하기', hint: '한가운데를 자르되, 꼬임을 짝수 번으로 해 보세요. 0번은 걸리지 않아요.', ok: () => settled() && s.cut === 2 && s.twists === 2 },
      ],
      readout: () => (s.cut ? tell() : `자르기 전 · 면 ${s.twists % 2 ? 1 : 2}개\n구슬이 ${s.twists % 2 ? '두 바퀴' : '한 바퀴'} 만에 제자리로 와요`),
      change(key) { if (key) { s.cut = 0; gap = 0; } draw(); },
      tick(dt) {
        if (s.cut && gap < 1) { gap = Math.min(1, ease(gap, 1.02, dt, 2.5)); draw(); }
        if (!kit.calm) walk += dt * 0.8;
        const p = list()[0], v = (edge(p, 'from') + edge(p, 'to')) / 2, here = at(walk, v);
        const normal = at(walk + 0.01, v).sub(here).cross(at(walk, v + 0.01).sub(here)).normalize();
        bead.position.copy(here).addScaledVector(normal, 0.13);
      },
    };
  },
};

const LANES = [['#f1eee6', -0.8], ['#e2492f', 0], ['#f0b429', 0.8]];
const last = (pts) => M.times(pts).at(-1);
const BEST = last(M.cycloid()), LINE = last(M.straight());
const slide = {
  id: 'slide', name: '직선을 이기는 미끄럼틀', field: '움직임', wall: '#5a5fa8', view: [0.42, 0.25, 10.5, 1.55],
  start: { d0: 0.2, d1: 0.65, d2: 1.15 }, shown: { d0: 0.95, d1: 1.65, d2: 1.8, gold: true },
  question: '높은 곳에서 낮은 곳까지 공이 미끄러져요. 가장 빨리 도착하는 길은 어떤 모양일까요?',
  options: ['가장 짧은 직선', '처음에 가파르게 떨어지는 곡선', '어떤 길이든 똑같다'], answer: 1,
  why: `<p>직선은 가장 <b>짧은</b> 길이지만 가장 <b>빠른</b> 길은 아니에요. 처음에 가파르게 떨어지면 속도를 일찍 얻어서, 조금 돌아가더라도 남은 길을 훨씬 빠르게 지나가요.</p>
    <p>그렇다고 너무 깊이 파면 길이 길어져 손해예요. 둘 사이의 딱 맞는 균형이 금색 길, <b>사이클로이드</b>예요. 굴러가는 바퀴의 한 점이 그리는 곡선을 뒤집은 모양이에요. 도착점보다 더 낮은 곳까지 내려갔다가 올라오는 게 보이나요?</p>
    <p class="formula">직선 ${LINE.toFixed(2)}초,  사이클로이드 ${BEST.toFixed(2)}초</p>
    <p>1696년 요한 베르누이가 이 문제를 냈고, 뉴턴도 답을 보냈어요. 가장 좋은 숫자가 아니라 <b>가장 좋은 모양</b>을 찾는 변분법이 여기서 자라났어요.</p>`,
  build(kit, s) {
    const TOP = 2.75, SLOW = 0.5;
    const at = ([x, y], z) => V(x - M.RUN / 2, TOP - y, z);
    const lanes = LANES.map(([color, z]) => {
      const mat = kit.mat(color, 0.45), rails = [-0.09, 0.09].map((o) => [pipe(kit, mat, 0.03), z + o]);
      return { z, rails, ball: kit.add(new THREE.SphereGeometry(0.13, 32, 16), mat) };
    });
    const post = kit.mat('#2c3152', 0.7);
    for (const [x, h] of [[-2, TOP - 0.05], [2, TOP - M.DROP - 0.05]]) kit.add(new THREE.BoxGeometry(0.1, h, 2.1), post, x, h / 2, 0);
    const knobs = M.KNOTS.map(() => kit.add(new THREE.SphereGeometry(0.1, 24, 12), kit.mat('#ffffff', 0.3)));
    const poles = M.KNOTS.map(() => kit.add(new THREE.CylinderGeometry(0.03, 0.03, 1, 12), post));
    const depths = () => [s.d0, s.d1, s.d2];
    let paths, clocks, run = null, results = null, gold = !!s.gold;
    const ride = (i, t) => {
      const c = clocks[i], p = paths[i];
      let k = 1; while (k < c.length - 1 && c[k] < t) k++;
      const f = Math.min(1, Math.max(0, (t - c[k - 1]) / (c[k] - c[k - 1])));
      lanes[i].ball.position.copy(at(p[k - 1], lanes[i].z).lerp(at(p[k], lanes[i].z), f)).y += 0.13;
    };
    const draw = () => {
      paths = [M.straight(), M.track(depths()), M.cycloid()]; clocks = paths.map(M.times);
      lanes.forEach((lane, i) => {
        const on = i < 2 || gold; lane.ball.visible = on;
        lane.rails.forEach(([rail, z]) => { rail.visible = on; if (on) rail.set(paths[i].filter((_, k) => k % 4 === 0).map((p) => at(p, z))); });
        ride(i, 0);
      });
      knobs.forEach((knob, i) => {
        knob.position.copy(at([M.KNOTS[i] * M.RUN, depths()[i]], 0)); knob.position.y -= 0.1;
        poles[i].scale.y = Math.max(0.01, knob.position.y); poles[i].position.set(knob.position.x, knob.position.y / 2, 0);
      });
    };
    draw();
    const go = () => { run = 0; results = null; kit.say(''); };
    const under = (limit) => () => !!results && results < limit;
    const depth = (v) => `${v.toFixed(2)} m 아래`;
    return {
      controls: [
        range('d0', '첫 번째 기둥', 0.1, 2.3, 0.05, depth), range('d1', '두 번째 기둥', 0.1, 2.3, 0.05, depth), range('d2', '세 번째 기둥', 0.1, 2.3, 0.05, depth),
        button('공 출발', go, { primary: true, off: () => run !== null }),
      ],
      goals: [
        { text: '빨간 길로 흰색 직선 길을 이기기', hint: '첫 번째 기둥을 더 낮춰서 출발을 가파르게 만들어 보세요.', ok: under(LINE - 0.005) },
        { text: '1.25초 안에 도착하기', hint: '세 기둥이 직선보다 충분히 아래에 있어야 해요. 두 번째 기둥을 1.3 m 아래로 내려 보세요.', ok: under(1.25) },
        { text: '1.18초 안에 도착하기', hint: '도착점은 1.6 m 아래예요. 세 번째 기둥을 그보다 조금 더 낮춰 보세요. 첫 번째 기둥은 1 m 근처가 좋아요.', ok: under(1.18) },
      ],
      readout: () => (results ? `빨간 길 ${results.toFixed(3)}초\n직선 ${LINE.toFixed(3)}초${gold ? `, 금색 ${BEST.toFixed(3)}초` : ''}` : run !== null ? '미끄러지는 중…' : '기둥 높이를 바꾸고 공을 출발시키세요\n화면은 실제보다 2배 느려요'),
      change() { run = null; results = null; draw(); },
      tick(dt, goal) {
        if (goal >= 3 && !gold && run === null) { gold = true; const keep = results; draw(); results = keep; lanes.forEach((_, i) => ride(i, 9)); }
        if (run === null) return;
        run += dt * SLOW; lanes.forEach((_, i) => ride(i, run));
        if (run > Math.max(LINE, clocks[1].at(-1)) + 0.05) {
          run = null; results = clocks[1].at(-1);
          kit.say(results < LINE - 0.005 ? '빨간 공이 먼저 도착했어요!' : '직선이 먼저 도착했어요. 모양을 바꿔 다시 해 보세요.');
        }
      },
    };
  },
};

export const ROOMS = [cube, spin, sunflower, strings, slice, globe, ribbon, slide];
