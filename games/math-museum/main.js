import * as THREE from 'three';
import { ROOMS } from './rooms.js';

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = THREE.MathUtils.clamp;

// ---------- 저장: 방마다 { guess: 고른 답, done: 끝낸 목표 수 } ----------
const SAVE = 'math-museum-v1';
let log = {};
try { log = JSON.parse(localStorage.getItem(SAVE)) ?? {}; } catch {}
for (const r of ROOMS) {
  const e = log[r.id];
  log[r.id] = { guess: r.options[e?.guess] ? e.guess : null, done: Number.isInteger(e?.done) ? clamp(e.done, 0, 3) : 0 };
}
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(log)); } catch {} };

// ---------- 장면 ----------
const canvas = $('scene');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); }
catch (e) { $('progress').textContent = '이 브라우저에서 3D 화면(WebGL)을 열 수 없어요. 다른 브라우저로 열어 주세요.'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;
const scene = new THREE.Scene();
scene.background = new THREE.Color();
scene.fog = new THREE.Fog('#fff', 14, 34);
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);
scene.add(new THREE.HemisphereLight('#ffffff', '#8d8a86', 1.7));
const sun = new THREE.DirectionalLight('#fff4e2', 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);

const mat = (color, roughness = 0.6, extra) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
function add(parent, geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.castShadow = !material.transparent; m.receiveShadow = true;
  parent.add(m);
  return m;
}
function label(text, at, size, parent) {
  const c = document.createElement('canvas'); c.width = 192; c.height = 96;
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
  sprite.position.copy(at); sprite.scale.set(size * 2, size, 1); parent.add(sprite);
  let old;
  sprite.write = (t) => {
    if (t === old) return; old = t;
    const g = c.getContext('2d'); g.clearRect(0, 0, 192, 96);
    g.font = '800 60px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 12; g.strokeStyle = '#fff'; g.strokeText(t, 96, 50); g.fillStyle = '#1d2433'; g.fillText(t, 96, 50);
    map.needsUpdate = true;
  };
  sprite.write(text);
  return sprite;
}
const makeKit = (root, say) => ({
  root, say, calm, mat,
  add: (geo, m, x, y, z, parent = root) => add(parent, geo, m, x, y, z),
  line: (color) => new THREE.LineBasicMaterial({ color }),
  label: (text, at, size, parent = root) => label(text, at, size, parent),
});
function clear(group) {
  group.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material ?? []].flat()) { m.map?.dispose(); m.dispose(); } o.isInstancedMesh && o.dispose(); });
  group.removeFromParent();
}

// ---------- 방 ----------
let world = null, room = null, live = null, state = null, held = 0;
const orbit = { yaw: 0, pitch: 0, dist: 10, y: 1.5 };
const total = (r) => r.goalCount;
const solved = (r) => log[r.id].done >= total(r);

function enter(r) {
  room = r; held = 0; state = structuredClone(r.start);
  world = new THREE.Group(); scene.add(world);
  const top = add(world, new THREE.CylinderGeometry(2.9, 2.9, 0.5, 128), mat('#f4f3ef', 0.85), 0, -0.25, 0); top.castShadow = true;
  add(world, new THREE.CylinderGeometry(2.7, 2.7, 1, 128), mat('#dcdad4', 0.9), 0, -1, 0);
  const floor = add(world, new THREE.PlaneGeometry(120, 120), mat(r.wall, 0.95), 0, -1.5, 0); floor.rotation.x = -Math.PI / 2;
  const root = new THREE.Group(); world.add(root);
  live = r.build(makeKit(root, (t) => { $('message').textContent = t; }), state);
  [orbit.yaw, orbit.pitch, orbit.dist, orbit.y] = r.view;
  sun.position.set(-5, 10, 9);
  scene.background.set(r.wall); scene.fog.color.set(r.wall); scene.fog.near = 14; scene.fog.far = 34;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 6, bottom: -5, near: 1, far: 30 }); sun.shadow.camera.updateProjectionMatrix();
  $('stage').style.setProperty('--wall', r.wall);
  $('message').textContent = '';
  buildControls(); showPanel(); $('panel').scrollTop = 0;
}

// ---------- 진열장 ----------
const NICHE = [3.3, 3.3], PLATE = 0.62;
let columns = 0, exhibits = [];
function lobby() {
  room = live = null; exhibits = [];
  columns = $('stage').clientWidth > $('stage').clientHeight ? 4 : 2;
  world = new THREE.Group(); scene.add(world);
  const flat = (m) => { m.castShadow = false; }; // 선반 그림자가 칸 안을 어둡게 덮지 않게 한다
  const rows = ROOMS.length / columns, [w, h] = NICHE, W = columns * w, H = rows * h, white = mat('#f7f7f5', 0.85);
  for (let c = 0; c <= columns; c++) flat(add(world, new THREE.BoxGeometry(0.12, H + 0.12, 2.6), white, c * w - W / 2, 0, 0));
  for (let i = 0; i <= rows; i++) flat(add(world, new THREE.BoxGeometry(W + 0.12, 0.12, 2.6), white, 0, H / 2 - i * h, 0));
  ROOMS.forEach((r, i) => {
    const x = (i % columns + 0.5) * w - W / 2, y = H / 2 - (Math.floor(i / columns) + 1) * h;
    add(world, new THREE.PlaneGeometry(w, h), mat(r.wall, 0.95, { emissive: r.wall, emissiveIntensity: 0.35 }), x, y + h / 2, -1.25);
    flat(add(world, new THREE.BoxGeometry(w, PLATE, 0.1), white, x, y + PLATE / 2, 1.28));
    const root = new THREE.Group(); root.position.set(x, y + PLATE + 0.05, 0); root.scale.setScalar(0.52);
    world.add(root);
    const s = { ...structuredClone(r.start), ...(solved(r) ? structuredClone(r.shown) : {}) };
    const spin = new THREE.Group(); spin.rotation.set(r.tilt ?? 0, -r.view[0] * 0.8, 0); spin.position.y = r.lift ?? 0; root.add(spin);
    exhibits.push({ r, spin, live: r.build(makeKit(spin, () => {}), s), i });
  });
  sun.position.set(-3, 4, 14); // 정면에 가까운 빛이라 그림자가 아랫칸으로 넘어가지 않는다
  scene.background.set('#c9d0d9'); scene.fog.near = 60; scene.fog.far = 80;
  $('stage').style.setProperty('--wall', '#c9d0d9');
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); sun.shadow.camera.updateProjectionMatrix();
  $('shelf').innerHTML = ROOMS.map((r) => `<a href="#${r.id}"><span>${r.name}<small>${solved(r) ? '✓ 다 풀었어요' : log[r.id].done ? `${log[r.id].done} / ${total(r)}` : r.field}</small></span></a>`).join('');
}

// ---------- 패널 ----------
const goalIndex = () => Math.min(log[room.id].done, live.goals.length);
let refreshers = [];
const setText = (el, t) => { if (el.textContent !== t) el.textContent = t; };
function refresh() {
  if (!live) return;
  refreshers.forEach((f) => f());
  setText($('readout'), live.readout());
}
function makeButton(b) {
  const el = document.createElement('button'); el.type = 'button';
  if (b.primary) el.className = 'primary';
  const text = document.createElement('span');
  if (b.color) { const sw = document.createElement('i'); sw.className = 'swatch'; sw.style.background = b.color; el.append(sw); }
  el.append(text);
  el.onclick = () => { b.run(); held = 0; refresh(); };
  refreshers.push(() => { setText(text, typeof b.label === 'function' ? b.label() : b.label); el.disabled = !!b.off?.(); });
  return el;
}
function buildControls() {
  refreshers = [];
  $('controls').replaceChildren(...live.controls.map((c, n) => {
    let el;
    if (c.type === 'button') el = makeButton(c);
    else {
      el = document.createElement('div'); el.className = 'field';
      const title = document.createElement(c.type === 'range' ? 'label' : 'span'); title.textContent = c.label; el.append(title);
      const set = (v) => { state[c.key] = v; held = 0; $('message').textContent = ''; live.change?.(c.key); refresh(); };
      if (c.type === 'range') {
        const out = document.createElement('output'), row = document.createElement('div'), input = document.createElement('input');
        Object.assign(input, { type: 'range', id: `c${n}`, min: c.min, max: c.max, step: c.step, value: state[c.key] });
        title.htmlFor = out.htmlFor = input.id; row.className = 'step';
        const tidy = (v) => clamp(Math.round(v / c.step) * c.step, c.min, c.max).toFixed(4) * 1;
        input.oninput = () => set(tidy(+input.value));
        const nudge = (sign, text, name) => {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.ariaLabel = `${c.label} ${name}`;
          b.onclick = () => set(tidy(state[c.key] + sign * c.step)); return b;
        };
        row.append(nudge(-1, '−', '조금 줄이기'), input, nudge(1, '+', '조금 늘리기')); el.append(out, row);
        refreshers.push(() => { input.value = state[c.key]; setText(out, c.fmt(state[c.key])); input.setAttribute('aria-valuetext', out.textContent); });
      } else {
        const row = document.createElement('div'); row.className = 'picks'; row.role = 'group'; row.ariaLabel = c.label;
        if (c.type === 'group') row.append(...c.buttons.map(makeButton));
        else row.append(...c.options.map(([v, text]) => {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = () => set(v);
          refreshers.push(() => b.setAttribute('aria-pressed', state[c.key] === v)); return b;
        }));
        el.append(row);
      }
    }
    if (c.when) refreshers.push(() => { el.hidden = !c.when(); });
    return el;
  }));
}
function showPanel() {
  const e = log[room.id], guessed = e.guess !== null, i = goalIndex(), end = i >= live.goals.length;
  $('guess').hidden = guessed; $('play').hidden = !guessed; $('why').hidden = !(guessed && end);
  if (!guessed) {
    $('question').textContent = room.question;
    $('options').replaceChildren(...room.options.map((text, n) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = text;
      b.onclick = () => { e.guess = n; save(); showPanel(); $('message').textContent = '좋아요. 이제 직접 확인해 보세요.'; $('title').focus(); };
      return b;
    }));
    return;
  }
  $('goals').replaceChildren(...live.goals.map((g, n) => {
    const li = document.createElement('li'); li.textContent = g.text;
    if (n < i) li.className = 'done'; else if (n === i) li.setAttribute('aria-current', 'step');
    return li;
  }));
  $('hint').hidden = end;
  $('progress').textContent = end ? '다 풀었어요' : `${i} / ${live.goals.length}`;
  if (end) {
    $('verdict').textContent = `내 예상: ${room.options[e.guess]}\n${e.guess === room.answer ? '예상이 맞았어요!' : `확인한 답: ${room.options[room.answer]}`}`;
    $('why-text').innerHTML = room.why;
    const at = ROOMS.indexOf(room), next = [...ROOMS.slice(at + 1), ...ROOMS.slice(0, at)].find((r) => !solved(r));
    $('next').href = next ? `#${next.id}` : '#';
    $('next').textContent = next ? `다음 방: ${next.name}` : '진열장으로 돌아가기';
  }
  refresh();
}
$('hint').onclick = () => { $('message').textContent = live.goals[goalIndex()].hint; };

function judge(dt) { // 목표 모습을 0.6초 유지해야 인정한다. 슬라이더가 스쳐 지나간 것은 세지 않는다
  if (log[room.id].guess === null) return;
  const i = goalIndex(), goal = live.goals[i];
  if (!goal) return;
  held = goal.ok() ? held + dt : 0;
  if (held < 0.6) return;
  held = 0; log[room.id].done = i + 1; save(); showPanel();
  const end = i + 1 >= live.goals.length;
  $('message').textContent = end ? '이 방의 목표를 모두 풀었어요! 이제 자유롭게 움직여 보세요.' : '해냈어요! 다음 목표로 넘어가요.';
  if (end) $('why').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
}

// ---------- 화면 이동 ----------
function route() {
  if (world) clear(world);
  const r = ROOMS.find((x) => x.id === location.hash.slice(1));
  document.body.classList.toggle('in-room', !!r);
  $('panel').hidden = !r; $('shelf').hidden = !!r;
  $('title').textContent = r ? r.name : '신기한 수학 전시관';
  document.title = `${r ? `${r.name} · ` : ''}신기한 수학 전시관 · 노른자 플레이`;
  $('back').href = r ? '#' : '/'; $('back').ariaLabel = r ? '진열장으로 돌아가기' : '노른자 플레이로 돌아가기';
  $('progress').textContent = r ? '' : `${ROOMS.filter(solved).length} / ${ROOMS.length}개 방`;
  if (r) enter(r); else lobby();
  resize();
}
function resize() {
  const w = $('stage').clientWidth, h = $('stage').clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  if (!room && columns !== (w > h ? 4 : 2)) { clear(world); lobby(); }
  if (!room) {
    const W = columns * NICHE[0] + 0.5, H = ROOMS.length / columns * NICHE[1] + 0.5, t = Math.tan(camera.fov * Math.PI / 360);
    camera.position.set(0, 0, Math.max(H / 2 / t, W / 2 / t / camera.aspect) + 1.3); camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    const px = (x, y) => { const p = new THREE.Vector3(x, y, 1.33).project(camera); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h]; };
    [...$('shelf').children].forEach((a, i) => {
      const x = (i % columns) * NICHE[0] - (W - 0.5) / 2, y = (H - 0.5) / 2 - Math.floor(i / columns) * NICHE[1];
      const [l, top] = px(x, y), [right, bottom] = px(x + NICHE[0], y - NICHE[1]);
      Object.assign(a.style, { left: `${l}px`, top: `${top}px`, width: `${right - l}px`, height: `${bottom - top}px` });
      a.style.setProperty('--plate', `${(bottom - top) * PLATE / NICHE[1]}px`);
    });
  }
  camera.updateProjectionMatrix();
}
addEventListener('hashchange', () => { route(); $('title').focus(); });
new ResizeObserver(() => resize()).observe($('stage'));

const fingers = new Map();
const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
const zoom = (k) => { orbit.dist = clamp(orbit.dist * k, 5, 18); };
canvas.onpointerdown = (e) => { if (room) { canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); } };
canvas.onpointermove = (e) => {
  const f = fingers.get(e.pointerId); if (!f) return;
  const before = fingers.size === 2 && spread(), dx = e.clientX - f.x, dy = e.clientY - f.y;
  f.x = e.clientX; f.y = e.clientY;
  if (before) return zoom(before / Math.max(1, spread()));
  if (fingers.size > 1) return;
  orbit.yaw -= dx * 0.008; orbit.pitch = clamp(orbit.pitch + dy * 0.006, -0.1, 1.5);
};
canvas.onpointerup = canvas.onpointercancel = (e) => fingers.delete(e.pointerId);
canvas.addEventListener('wheel', (e) => { if (room) { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.001)); } }, { passive: false });

// ---------- 실행 ----------
{ // 목표 수는 방을 지어 봐야 알 수 있어서 한 번 세어 둔다
  for (const r of ROOMS) { const g = new THREE.Group(); r.goalCount = r.build(makeKit(g, () => {}), structuredClone(r.start)).goals.length; clear(g); }
}
route();
let before = performance.now(), shownText = '';
renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.05, (now - before) / 1000); before = now;
  if (room) {
    live.tick?.(dt, goalIndex()); judge(dt);
    const text = live.readout(); if (text !== shownText) { shownText = text; refresh(); }
    // 세로 화면에서는 전시물이 잘리지 않게 뒤로 물러난다
    const d = orbit.dist * Math.max(1, 1.12 / camera.aspect), c = Math.cos(orbit.pitch);
    camera.position.set(Math.sin(orbit.yaw) * c * d, orbit.y + Math.sin(orbit.pitch) * d, Math.cos(orbit.yaw) * c * d);
    camera.lookAt(0, orbit.y, 0);
  } else for (const e of exhibits) {
    e.live.tick?.(dt, solved(e.r) ? 9 : log[e.r.id].done);
    if (!calm) e.spin.rotation.y = -e.r.view[0] * 0.8 + Math.sin(now / 2600 + e.i) * 0.22;
  }
  renderer.render(scene, camera);
});
