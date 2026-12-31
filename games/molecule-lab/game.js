import * as THREE from 'three';
import { ELEMENTS, JOINS, KINDS, MAX_ITEMS, METHODS, MOLECULES, REACTIONS, SPLITS, SWAPS, QUESTS, USABLE, atomsOf, bonding, burning, combine, decompose, layout, merge, roomState, sharing, shells, stateAt } from './chem.js';
import { USES } from './uses.js';

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sub = (f) => f.replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>');
const eul = (w) => { const n = w.replace(/ \(.*/, '').charCodeAt(w.replace(/ \(.*/, '').length - 1) - 0xac00; return w + (n % 28 ? '을' : '를'); };
const iga = (w) => eul(w).replace(/을$/, '이').replace(/를$/, '가');
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const RULES = { ...REACTIONS, ...SPLITS };
const isSwap = (r) => r.by?.some((h) => SWAPS[h]);
const STATE = { solid: '고체', liquid: '액체', gas: '기체', dec: '분해' };

// ---------- 저장 ----------
const SAVE = 'molecule-lab-v1';
let found = {}, done = [], muted = false;
try {
  const s = JSON.parse(localStorage.getItem(SAVE)) ?? {};
  for (const [id, states] of Object.entries(s.found ?? {})) if (MOLECULES[id] && Array.isArray(states)) found[id] = states;
  done = (s.done ?? []).filter((k) => RULES[k]);
  muted = !!s.muted;
} catch {}
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify({ found, done, muted })); } catch {} };

// ---------- 소리 ----------
let audio;
function tone({ f = 440, to = f, t = 0.2, type = 'sine', gain = 0.12, noise = false, delay = 0 }) {
  if (muted) return;
  audio ??= new AudioContext();
  const at = audio.currentTime + delay, g = audio.createGain();
  g.gain.setValueAtTime(gain, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + t);
  g.connect(audio.destination);
  let src;
  if (noise) {
    const buf = audio.createBuffer(1, audio.sampleRate * t, audio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    src = audio.createBufferSource(); src.buffer = buf;
    const low = audio.createBiquadFilter();
    low.type = 'lowpass'; low.frequency.setValueAtTime(f, at); low.frequency.exponentialRampToValueAtTime(to, at + t);
    src.connect(low).connect(g);
  } else {
    src = audio.createOscillator(); src.type = type;
    src.frequency.setValueAtTime(f, at); src.frequency.exponentialRampToValueAtTime(to, at + t);
    src.connect(g);
  }
  src.start(at); src.stop(at + t);
}
const sfx = {
  drop: () => tone({ f: 900 + Math.random() * 300, to: 500, t: 0.12 }),
  made: () => [523, 659, 784].forEach((f, i) => tone({ f, t: 0.35, delay: i * 0.08, type: 'triangle' })),
  nope: () => tone({ f: 190, to: 130, t: 0.25, type: 'triangle' }),
  zap: () => { tone({ f: 1800, to: 90, t: 0.4, type: 'sawtooth', gain: 0.08 }); tone({ f: 7000, to: 2000, t: 0.5, noise: true, gain: 0.15 }); },
  fizz: () => tone({ f: 6000, to: 1500, t: 1.6, noise: true, gain: 0.1 }),
  fire: () => tone({ f: 1400, to: 300, t: 1.2, noise: true, gain: 0.25 }),
  boom: () => { tone({ f: 3000, to: 60, t: 1.8, noise: true, gain: 0.7 }); tone({ f: 120, to: 28, t: 0.9, gain: 0.6 }); tone({ f: 9000, to: 5000, t: 0.35, noise: true, gain: 0.2, delay: 0.05 }); },
};

// ---------- 장면 ----------
const canvas = $('scene');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); }
catch (e) { $('message').textContent = '이 브라우저에서 3D 화면(WebGL)을 열 수 없어요. 다른 브라우저로 열어 주세요.'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#b9d3cb');
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

const std = (color, roughness = 0.6, extra) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
function add(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = !mat.transparent; m.receiveShadow = true;
  parent.add(m);
  return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tube = (r, h, r2 = r) => new THREE.CylinderGeometry(r2, r, h, 32);

// 유리 반사용 환경: 밝은 방과 창문 두 개
{
  const room = new THREE.Scene();
  room.add(new THREE.Mesh(box(20, 12, 20), new THREE.MeshBasicMaterial({ color: '#7f9a92', side: THREE.BackSide })));
  for (const [x, y, z, w, h] of [[-9, 2, 2, 5, 7], [8, 3, 6, 3, 5], [0, 5.8, 0, 9, 3]]) {
    const win = new THREE.Mesh(box(w, h, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 9.4, 9.2) }));
    win.position.set(x, y, z); win.lookAt(0, 0, 0); room.add(win);
  }
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(room, 0.03).texture;
  scene.environmentIntensity = 0.55;
}
scene.add(new THREE.HemisphereLight('#f2fff9', '#54685f', 0.9));
const sun = new THREE.DirectionalLight('#fff0d6', 2.6);
sun.position.set(-5, 8, 6); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -0.0006;
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -4 });
scene.add(sun);
const glow = new THREE.PointLight('#ff9a3c', 0, 14);
glow.position.set(0, 1.6, 1.2);
scene.add(glow);

function paint(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// 벽 타일, 실험대, 주기율표, 시약 선반
{
  const tile = paint(128, 128, (g) => { g.fillStyle = '#a5c0b7'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#cfe2db'; g.fillRect(2, 2, 124, 124); });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(60, 14);
  add(scene, new THREE.PlaneGeometry(60, 14), std('#fff', 0.35, { map: tile }), 0, 4, -4.5);
  add(scene, box(60, 0.3, 8), std('#26383a', 0.38), 0, -0.15, -0.6);
  add(scene, box(60, 3, 0.2), std('#d9d2c0', 0.7), 0, -1.8, 3.3);

  const poster = paint(1024, 640, (g) => {
    g.fillStyle = '#fbfaf2'; g.fillRect(0, 0, 1024, 640);
    g.fillStyle = '#14312c'; g.font = '800 40px sans-serif'; g.fillText('원소 주기율표', 150, 62);
    for (const [el, d] of Object.entries(ELEMENTS)) {
      const x = 32 + d.at[0] * 53.4, y = 30 + d.at[1] * 63 + (d.at[1] > 6 ? 18 : 0);
      g.fillStyle = d.color; g.fillRect(x, y, 50, 59);
      g.fillStyle = new THREE.Color(d.color).getHSL({}).l < 0.3 ? '#fff' : '#14312c';
      g.font = '700 24px sans-serif'; g.fillText(el, x + 6, y + 44);
      g.font = '13px sans-serif'; g.fillText(d.n, x + 6, y + 16);
    }
  });
  add(scene, box(5.2, 3.25, 0.05), std('#fff', 0.8, { map: poster, envMapIntensity: 0.3 }), 3.7, 3.2, -4.42);
  add(scene, box(4.6, 0.12, 0.9), std('#a67a4b', 0.7), -3.9, 1.9, -4);
  const bottle = new THREE.LatheGeometry([[0, 0], [0.26, 0], [0.28, 0.05], [0.28, 0.55], [0.12, 0.7], [0.12, 0.85]].map((p) => new THREE.Vector2(...p)), 24);
  ['#8a4b1f', '#2f7fb5', '#8a4b1f', '#c9a227', '#3e8c5a', '#8a4b1f'].forEach((c, i) => {
    const x = -5.75 + i * 0.74;
    add(scene, bottle, std(c, 0.15), x, 1.96, -4);
    add(scene, tube(0.14, 0.14), std('#1e2b2b', 0.5), x, 2.86, -4);
    add(scene, tube(0.285, 0.26), std('#f5f2e6', 0.9), x, 2.24, -4);
  });
}

// 삼발이와 버너
const FLASK_Y = 1.25;
{
  const steel = std('#8d999b', 0.3, { metalness: 0.85 });
  const ring = add(scene, new THREE.TorusGeometry(1.12, 0.045, 12, 64), steel, 0, FLASK_Y - 0.06, 0);
  ring.rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.5;
    const leg = add(scene, tube(0.04, FLASK_Y), steel, Math.cos(a) * 1.2, FLASK_Y / 2 - 0.05, Math.sin(a) * 1.2);
    leg.rotation.set(Math.sin(a) * 0.1, 0, -Math.cos(a) * 0.1);
  }
  for (let i = -4; i <= 4; i++) for (const turn of [0, 1]) {
    const len = 2 * Math.sqrt(1.12 ** 2 - (i * 0.24) ** 2);
    const wire = add(scene, box(len, 0.012, 0.012), steel, turn ? i * 0.24 : 0, FLASK_Y - 0.02, turn ? 0 : i * 0.24);
    wire.rotation.y = turn * Math.PI / 2;
  }
  add(scene, tube(0.4, 0.1, 0.36), std('#33474a', 0.5), 0, 0.05, 0);
  add(scene, tube(0.1, 0.5), steel, 0, 0.33, 0);
}

// 플라스크 (안쪽 반지름은 입자와 액체가 함께 쓴다)
const NECK = 1.95, TOP = 2.7;
const innerR = (y) => (y < NECK ? 1.2 - 0.85 * (y / NECK) : 0.33);
const flask = new THREE.Group();
flask.position.y = FLASK_Y;
scene.add(flask);
const glass = new THREE.MeshPhysicalMaterial({ color: '#dff3ef', roughness: 0.04, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1, envMapIntensity: 2.2 });
{
  const pts = [[0, 0], [1.16, 0], [1.25, 0.05], [1.26, 0.12], [0.42, NECK - 0.05], [0.38, NECK + 0.08], [0.38, TOP - 0.05], [0.46, TOP], [0.43, TOP + 0.03]];
  const body = add(flask, new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 64), glass);
  body.renderOrder = 5;
  const edge = add(flask, body.geometry, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalMatrix*normal; v=-p.xyz; gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec3 n; varying vec3 v; void main(){ float f=1.-abs(dot(normalize(n),normalize(v))); gl_FragColor=vec4(mix(vec3(.93,1.,.98),vec3(.2,.42,.4),smoothstep(.8,1.,f)), pow(f,3.)*.75); }',
  }));
  edge.renderOrder = 6;
  const rim = new THREE.MeshPhysicalMaterial({ color: '#f4fffc', roughness: 0.05, transparent: true, opacity: 0.6, envMapIntensity: 2 });
  for (const [r, y] of [[0.44, TOP + 0.01], [1.22, 0.03]]) add(flask, new THREE.TorusGeometry(r, 0.022, 10, 64), rim, 0, y).rotation.x = Math.PI / 2;
}
const liquidMat = new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.55, roughness: 0.08, depthWrite: false, side: THREE.DoubleSide });
const liquid = add(flask, new THREE.BufferGeometry(), liquidMat);
liquid.renderOrder = 3;
let level = 0, builtLevel = 0;
function buildLiquid() {
  if (Math.abs(level - builtLevel) < 0.004) return;
  builtLevel = level;
  liquid.geometry.dispose();
  liquid.geometry = new THREE.LatheGeometry([[0, 0.03], [innerR(0) - 0.05, 0.03], [innerR(level) - 0.05, level], [0, level]].map((p) => new THREE.Vector2(...p)), 48);
}

// 물질 알갱이: 고체는 쌓여 떨고, 액체는 아래에서 흐르고, 기체는 가득 날아다닌다
const GRAINS = 150, GR = 0.075;
const grains = new THREE.InstancedMesh(new THREE.SphereGeometry(GR, 16, 12), std('#fff', 0.35), GRAINS);
grains.castShadow = true; grains.frustumCulled = false; grains.visible = false;
flask.add(grains);
const heap = [];
for (let y = 0; heap.length < GRAINS; y++) {
  const row = [];
  for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
    const x = (i + (j & 1) / 2 + (y & 1) / 2) * GR * 2.05, z = j * GR * 1.78 + (y & 1) * GR * 0.6;
    if (Math.hypot(x, z) < 0.62 - y * 0.085) row.push([x, GR + 0.03 + y * GR * 1.68, z]);
  }
  if (!row.length) break;
  heap.push(...row);
}
const grain = Array.from({ length: GRAINS }, () => ({ p: new THREE.Vector3(0, 0.8, 0), v: new THREE.Vector3() }));

// 연기·불꽃·김: 점 하나짜리 입자 묶음
const PUFFS = 420;
const puffs = { list: Array.from({ length: PUFFS }, () => ({ life: 0 })), next: 0 };
{
  const g = new THREE.BufferGeometry();
  for (const [k, n] of [['position', 3], ['tint', 4], ['look', 2]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(PUFFS * n), n));
  puffs.uniforms = { scale: { value: 1 } };
  puffs.mesh = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: puffs.uniforms, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec4 tint; attribute vec2 look; uniform float scale; varying vec4 c; varying float hot; void main(){ c=tint; hot=look.y; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=look.x*scale/-p.z; }',
    fragmentShader: 'varying vec4 c; varying float hot; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=c.a*smoothstep(1.,0.,d); gl_FragColor=vec4(c.rgb*a, a*(1.-hot)); }',
  }));
  puffs.mesh.frustumCulled = false; puffs.mesh.renderOrder = 8;
  scene.add(puffs.mesh);
}
const tmpColor = new THREE.Color();
function puff(x, y, z, o) {
  const q = puffs.list[puffs.next = (puffs.next + 1) % PUFFS];
  const { spread = 0.1, speed = 0.3, up = 0.5, size = 0.6, life = 1.5, color = '#ffffff', alpha = 0.3, hot = 0, grow = 1, drag = 0.5 } = o;
  const r = () => Math.random() * 2 - 1;
  tmpColor.set(color);
  Object.assign(q, { x: x + r() * spread, y: y + r() * spread * 0.4, z: z + r() * spread, vx: r() * speed, vy: up + r() * speed * 0.6, vz: r() * speed, size, life, max: life, rgb: tmpColor.convertLinearToSRGB().toArray(), alpha, hot, grow, drag });
}
function stepPuffs(dt) {
  const { position, tint, look } = puffs.mesh.geometry.attributes;
  puffs.list.forEach((q, i) => {
    if (q.life > 0) {
      q.life -= dt;
      const k = Math.exp(-q.drag * dt);
      q.vx *= k; q.vy *= k; q.vz *= k;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      const f = Math.max(q.life / q.max, 0);
      position.setXYZ(i, q.x, q.y, q.z);
      tint.setXYZW(i, ...q.rgb, q.alpha * Math.min(1, (1 - f) * 8) * f);
      look.setXY(i, q.size * (1 + q.grow * (1 - f)), q.hot);
    } else look.setX(i, 0);
  });
  position.needsUpdate = tint.needsUpdate = look.needsUpdate = true;
}

const shards = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.17), new THREE.MeshPhysicalMaterial({ color: '#dff6f1', roughness: 0.05, transparent: true, opacity: 0.6, envMapIntensity: 2 }), 60);
shards.visible = false; shards.frustumCulled = false;
scene.add(shards);
const shard = Array.from({ length: 60 }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), s: new THREE.Vector3() }));

// ---------- 공·막대 모형 ----------
const ballGeo = new THREE.SphereGeometry(1, 32, 24), stickGeo = new THREE.CylinderGeometry(0.065, 0.065, 1, 14);
const stickMat = std('#cfd6d3', 0.45);
// 원소가 118개라서 재질과 글자 그림은 처음 쓸 때 만든다
const lazy = (make) => { const made = {}; return (el) => (made[el] ??= make(el)); };
const ballMat = lazy((el) => { const d = ELEMENTS[el]; return new THREE.MeshPhysicalMaterial({ color: d.color, roughness: d.metal ? 0.3 : 0.38, metalness: d.metal ? 0.35 : 0, clearcoat: 0.6 }); });
const labelMat = lazy((el) => new THREE.SpriteMaterial({ map: paint(128, 128, (g) => {
  g.font = '800 68px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 12; g.strokeStyle = 'rgba(12,32,28,.85)'; g.strokeText(el, 64, 68); g.fillStyle = '#fff'; g.fillText(el, 64, 68);
}) }));
function ball(parent, el, p, k = 1) {
  const m = add(parent, ballGeo, ballMat(el), ...p);
  m.scale.setScalar(ELEMENTS[el].r * k);
  return m;
}
const layouts = new Map();
function model(id) {
  const g = new THREE.Group();
  if (ELEMENTS[id]) {
    ball(g, id, [0, 0, 0]);
    const s = new THREE.Sprite(labelMat(id)); s.scale.setScalar(0.62); g.add(s); g.userData.label = s;
    g.userData.size = 0.45;
    return g;
  }
  if (!layouts.has(id)) layouts.set(id, layout(MOLECULES[id]));
  const { atoms, bonds } = layouts.get(id);
  for (const a of atoms) ball(g, a.el, a.p, bonds.length ? 0.85 : 1);
  const up = new THREE.Vector3(0, 1, 0);
  for (const b of bonds) {
    if (!b.o) continue; // 이온 결합은 전자를 나누지 않으므로 막대를 그리지 않는다
    const A = new THREE.Vector3(...atoms[b.a].p), B = new THREE.Vector3(...atoms[b.b].p), dir = B.clone().sub(A);
    const side = new THREE.Vector3().crossVectors(dir, Math.abs(dir.z) < 0.8 * dir.length() ? new THREE.Vector3(0, 0, 1) : up).normalize();
    for (let k = 0; k < b.o; k++) {
      const s = add(g, stickGeo, stickMat);
      s.position.copy(A).add(B).multiplyScalar(0.5).addScaledVector(side, (k - (b.o - 1) / 2) * 0.17);
      s.quaternion.setFromUnitVectors(up, dir.clone().normalize());
      s.scale.y = dir.length();
    }
  }
  g.userData.size = Math.max(...atoms.map((a) => Math.hypot(...a.p) + ELEMENTS[a.el].r));
  return g;
}
// 전자 껍질 모형: 가운데 원자핵, 고리마다 전자. 바깥 껍질 전자는 주황색
const electronGeo = new THREE.SphereGeometry(0.055, 14, 10), orbitMat = std('#5f7f78', 0.5);
const electronMats = [std('#2d7fd0', 0.35), std('#f0641e', 0.35, { emissive: '#7a2400' })];
const atomModel = lazy((el) => {
  const g = new THREE.Group(), counts = shells(el), gap = Math.min(0.4, 0.95 / counts.length);
  add(g, ballGeo, ballMat(el)).scale.setScalar(0.27);
  const s = new THREE.Sprite(labelMat(el)); s.scale.setScalar(0.42); s.position.y = 0.3; g.add(s);
  g.userData.shells = counts.map((n, i) => {
    const shell = new THREE.Group(), r = 0.3 + gap * (i + 1);
    add(shell, new THREE.TorusGeometry(r, 0.013, 8, 80), orbitMat).rotation.x = Math.PI / 2;
    for (let k = 0; k < n; k++) add(shell, electronGeo, electronMats[+(i === counts.length - 1)], Math.cos((k / n) * Math.PI * 2) * r, 0, Math.sin((k / n) * Math.PI * 2) * r);
    g.add(shell);
    return shell;
  });
  g.userData.size = 1.25;
  return g;
});
const stand = new THREE.Group();
stand.position.set(2.75, 0, 0.3);
scene.add(stand);
add(stand, tube(0.62, 0.16, 0.56), std('#f2f0e4', 0.6), 0, 0.08, 0);
const show = new THREE.Group();
show.position.y = 1.62; show.rotation.x = 0.35;
stand.add(show);
function showModel(id) {
  show.clear();
  if (!id) return;
  const m = ELEMENTS[id] ? atomModel(id) : model(id);
  show.rotation.x = ELEMENTS[id] ? 0.95 : 0.35; // 전자 고리는 위에서 비스듬히 봐야 겹치지 않는다
  m.scale.setScalar(Math.min(1.25 / m.userData.size, 1));
  show.add(m);
  show.scale.setScalar(calm ? 1 : 0.01);
}

// ---------- 게임 상태 ----------
const board = Array(30).fill(null); // 칸마다 null 또는 타일(원소 기호나 물질 id 목록)
let active = -1;       // 플라스크에 담은 타일의 칸
let items = [];        // 플라스크 안: board[active]와 같다
let made = [];         // 플라스크 속 완성된 물질. 원자 뭉치나 섞은 물질이면 비어 있다
let peek = null;       // 카드에 펼쳐 둔 원소
let joining = false, busy = false, temp = 25, hintOn = false;
let quest = null, shake = 0, lastEq = '', lastUse = '';
let fire = [];         // 발화점을 넘어 타고 있는 물질
const tokens = [];     // 플라스크에 떠 있는 모형 { id, mesh, slot }

// 100°C 안팎을 세밀하게, 양 끝은 넓게
const toTemp = (v) => { const u = (v - 50) / 50; return Math.round(u < 0 ? 25 - 290 * (-u) ** 1.6 : 25 + 1475 * u ** 2); };
// 좁은 화면에서는 펼친 설명 카드가 결과를 가리므로 새 결과가 나오면 접는다
const say = (html) => { $('message').innerHTML = html; openCard(false); };
const openCard = (open) => { $('card').classList.toggle('open', open); $('card-more').setAttribute('aria-expanded', open); };
const isDone = (k) => (MOLECULES[k] ? !!found[k] : done.includes(k));
const states = () => made.map((m) => stateAt(m, temp));

function nextQuest(after = null) {
  const start = after === null ? 0 : QUESTS.indexOf(after) + 1;
  quest = [...QUESTS.slice(start), ...QUESTS.slice(0, start)].find((k) => !isDone(k)) ?? null;
  hintOn = false;
}
function drawQuest() {
  const total = QUESTS.filter(isDone).length;
  $('count').textContent = `${total}/${QUESTS.length}`;
  $('hint').hidden = $('skip').hidden = !quest;
  $('hint').setAttribute('aria-pressed', hintOn);
  if (!quest) { $('quest-text').textContent = '모든 물질과 반응을 찾았어요! 이제 진짜 화학자예요.'; return; }
  const m = MOLECULES[quest], r = RULES[m?.via ?? quest];
  const recipe = m && !m.via ? Object.entries(m.counts).map(([e, n]) => `${ELEMENTS[e].name} ${n}`).join(' + ') + (m.alloy ? `, ${m.mp}°C 이상` : '') : r.how === 'heat' ? `온도 올리기 (${r.minT}°C 이상)` : r.how ? `${METHODS[r.how]} 분해${r.minT > 25 ? `, ${r.minT}°C 이상` : r.how === 'electric' ? ', 액체 상태에서' : ''}` : `${r.from.map((x) => sub(x.id)).join(' + ')}${r.by ? `, ${r.by.map((h) => JOINS[h] ?? SWAPS[h] ?? '온도 올리기').join(' 또는 ')}${r.minT ? ` (${r.minT}°C 이상)` : ''}` : ''}`;
  $('quest-text').innerHTML = (isDone(quest) ? '다시 도전: ' : '') + (m ?? r).q + (hintOn ? `<br>→ ${recipe}` : '');
}
// 타일에 적을 글자: 원자 뭉치는 화학식처럼, 섞은 물질은 +로 잇는다
function face(tile) {
  const rank = (id) => (ELEMENTS[id]?.metal ? 0 : id === 'C' ? 1 : id === 'H' ? 2 : 3);
  const ids = [...new Set(tile)].sort((a, b) => rank(a) - rank(b)), count = (id) => tile.filter((x) => x === id).length;
  if (ids.length === 1) return { html: sub(ids[0]), n: tile.length, name: (ELEMENTS[ids[0]] ?? MOLECULES[ids[0]]).name };
  if (ids.some((id) => MOLECULES[id])) return { html: ids.map(sub).join(' + '), n: 1, name: '섞임' };
  return { html: ids.map((id) => id + (count(id) > 1 ? `<sub>${count(id)}</sub>` : '')).join(''), n: 1, name: '뭉치' };
}
function drawBoard() {
  const from = dragFrom >= 0 ? dragFrom : joining ? active : -1;
  cells.forEach((cell, i) => {
    const tile = board[i], f = tile && face(tile), one = tile && new Set(tile).size === 1;
    cell.dataset.kind = !tile ? '' : !one ? 'mix' : ELEMENTS[tile[0]] ? 'atom' : 'molecule';
    cell.style.setProperty('--c', one ? (ELEMENTS[tile[0]] ?? MOLECULES[tile[0]]).color : '');
    cell.innerHTML = tile ? `<b class="${f.html.replace(/<[^>]*>/g, '').length > 4 ? 'long' : ''}">${f.html}</b><small>${f.name.replace(/ \(.*| 기체$/, '')}</small>${f.n > 1 ? `<i>×${f.n}</i>` : ''}` : '';
    cell.setAttribute('aria-label', `${i + 1}번 칸, ${tile ? `${f.html.replace(/<[^>]*>/g, '')} ${f.name}${f.n > 1 ? ` ${f.n}개` : ''}` : '비어 있음'}`);
    cell.setAttribute('aria-pressed', i === active);
    cell.classList.toggle('pale', cell.dataset.kind === 'atom' && tmpColor.set(ELEMENTS[tile[0]].color).getHSL({}).l > 0.6);
    cell.classList.toggle('dragging', i === dragFrom);
    cell.classList.toggle('fits', from >= 0 && from !== i && !!tile && !!merge(board[from], tile));
  });
  $('fill').textContent = `판에 놓인 타일 ${board.length - room()}/${board.length}`;
  $('spawn').disabled = !room();
  $('trash').disabled = !board.some(Boolean);
  const all = board.flatMap((t) => t ?? []);
  document.querySelectorAll('#table [data-add]').forEach((b) => { const n = all.filter((id) => id === b.dataset.add).length; if (n) b.dataset.count = n; else delete b.dataset.count; });
}
function drawShelf() {
  $('shelf').innerHTML = Object.keys(found).map((id) => `<button type="button" data-add="${id}" style="--c:${MOLECULES[id].color}"><b>${sub(id)}</b><small>${MOLECULES[id].name}</small></button>`).join('') || '<p>아직 만든 물질이 없어요. 원소를 넣고 합치면 여기에 모여요.</p>';
}
const electronText = (el) => {
  const s = shells(el), n = ELEMENTS[el].n;
  return { total: `전자 ${n}개 (양성자도 ${n}개)`, shells: `안쪽 껍질부터 ${s.join(' · ')}개, 가장 바깥 껍질에 ${s.at(-1)}개`, bond: bonding(el) };
};
function drawCard(full = true) {
  const [m] = made;
  $('card').hidden = !m && !peek;
  $('card-use').hidden = !USES[m?.id];
  $('card-fire').hidden = !burning([m?.id ?? peek], temp).length;
  if (!m && !peek) return;
  if (!m) {
    if (!full) return;
    const d = ELEMENTS[peek], t = electronText(peek), room = roomState(d);
    $('card-formula').textContent = peek;
    $('card-name').textContent = `${d.name}, ${KINDS[d.kind].name}`;
    $('card-state').textContent = room ? `실온에서 ${STATE[room]}` : '실온 상태 모름';
    $('card-state').dataset.state = room ?? '';
    $('card-toxic').hidden = true;
    $('card-temps').textContent = t.total;
    $('card-fact').textContent = `${t.shells} 있어요.`;
    $('card-eq').textContent = t.bond;
    return;
  }
  const s = stateAt(m, temp);
  $('card-state').textContent = STATE[s];
  $('card-state').dataset.state = s;
  if (!full) return;
  $('card-formula').innerHTML = sub(m.id);
  $('card-name').textContent = m.name;
  $('card-toxic').hidden = !m.toxic;
  $('card-temps').textContent = m.sub !== undefined ? `승화점 ${m.sub}°C (고체에서 바로 기체로)` : [m.mp !== undefined && `녹는점 ${m.mp}°C`, m.bp !== undefined && `끓는점 ${m.bp}°C`, m.dec !== undefined && `분해 약 ${m.dec}°C`].filter(Boolean).join(' · ');
  if (m.ignite) $('card-temps').textContent += ` · 발화점 약 ${m.ignite}°C`;
  $('card-use').innerHTML = `${lastUse && `<b>이 실험의 쓰임</b> ${lastUse}<br>`}<b>생활 속 쓰임</b> ${USES[m.id] ?? ''}`;
  $('card-fact').textContent = m.fact ?? `${electronText(m.id).shells} 있어요.`;
  $('card-eq').innerHTML = (MOLECULES[m.id] ? sharing(m) : bonding(m.id)) + (lastEq && `<br>${lastEq}`);
}
function recordStates() {
  let changed = false;
  for (const m of made) {
    const s = stateAt(m, temp);
    if (s === 'dec' || !found[m.id] || found[m.id].includes(s)) continue;
    found[m.id].push(s); changed = true;
  }
  if (changed) save();
}
function clearTokens() { for (const t of tokens.splice(0)) flask.remove(t.mesh); }
function addToken(id) {
  const mesh = model(id), small = ELEMENTS[id] ? 0.6 : 0.42 / mesh.userData.size;
  mesh.scale.setScalar(small);
  mesh.position.set(0, TOP + 1.3, 0);
  flask.add(mesh);
  tokens.push({ id, mesh, small, seed: Math.random() * 9 });
}
// ---------- 합치는 판 ----------
const cells = board.map((_, i) => {
  const cell = document.createElement('button');
  cell.type = 'button'; cell.className = 'cell'; cell.dataset.i = i;
  $('board').append(cell);
  return cell;
});
let dragFrom = -1, dragAt = null, ghost = null;
const room = () => board.filter((t) => !t).length;
const emptySpot = () => pick(board.flatMap((t, i) => (t ? [] : [i])));
const full = () => { say('판이 꽉 찼어요. 타일을 합치거나 버려서 자리를 만들어 주세요.'); sfx.nope(); };
const hop = (i) => { if (!calm) cells[i].animate([{ scale: 0.55 }, { scale: 1.14 }, { scale: 1 }], 240); };
// 뽑기: 대개 이번 목표에 아직 모자란 원소를, 가끔은 다른 흔한 원소를 준다
function nextElement() {
  const r = RULES[MOLECULES[quest]?.via ?? quest];
  const need = r ? atomsOf(r.from.map((x) => x.id)) : atomsOf(quest ? [quest] : []), left = need.slice();
  for (const el of atomsOf(board.flatMap((t) => t ?? []))) { const i = left.indexOf(el); if (i >= 0) left.splice(i, 1); }
  return pick(need.length && Math.random() < 0.8 ? (left.length ? left : need) : ['H', 'H', 'O', 'O', 'C', 'N', 'Na', 'Cl']);
}

const canPolymerize = (id) => REACTIONS['+' + id]?.by?.includes('polymerize');
const synthesisButton = $('tray').querySelector('[data-join="catalyst"]');
// 칸의 타일을 플라스크에 담는다. -1이면 비운다
function load(at) {
  active = at; items = board[at] ?? []; made = []; peek = null; lastEq = lastUse = ''; joining = false;
  clearTokens(); grains.visible = false;
  const one = new Set(items).size === 1 ? items[0] : null;
  // 원료 한 종류만 선택했을 때 촉매 자리를 중합으로 바꾼다.
  const polymerize = canPolymerize(one);
  synthesisButton.dataset.join = polymerize ? 'polymerize' : 'catalyst';
  synthesisButton.querySelector('small').textContent = polymerize ? '중합' : '촉매';
  synthesisButton.title = polymerize ? '중합 (같은 분자를 길게 잇기)' : '촉매 넣기 (합성)';
  synthesisButton.setAttribute('aria-label', synthesisButton.title);
  if (!MOLECULES[one]) { items.forEach(addToken); showModel(peek = one); return; }
  made = [MOLECULES[one]];
  const c = new THREE.Color(made[0].color);
  grain.forEach((g, i) => {
    g.p.set((Math.random() - 0.5) * 0.7, 0.4 + Math.random() * 0.8, (Math.random() - 0.5) * 0.7);
    g.v.randomDirection().multiplyScalar(1.5);
    grains.setColorAt(i, c);
  });
  grains.instanceColor.needsUpdate = true;
  grains.visible = true;
  showModel(one);
  recordStates();
}
// 플라스크의 타일을 새 타일들로 바꾼다. 첫 타일은 제자리에, 나머지는 가까운 빈칸에 놓는다
function settle(tiles) {
  if (tiles.length > room() + 1) { full(); return false; }
  const spots = board.flatMap((t, i) => (t ? [] : [i])).sort((a, b) => Math.abs(a - active) - Math.abs(b - active));
  tiles.forEach((t, i) => { board[i ? spots[i - 1] : active] = t; if (i) hop(spots[i - 1]); });
  load(active);
  return true;
}
function put(id, n = 1) {
  if (busy) return;
  if (!room()) { full(); return; }
  const at = emptySpot(), d = ELEMENTS[id] ?? MOLECULES[id];
  board[at] = Array(n).fill(id);
  load(at); hop(at); sfx.drop();
  say(`${n > 1 ? `${d.name} ${n}개를` : eul(d.name)} 놓았어요.${d.kind ? ` ${bonding(id)}` : ''}`);
  draw();
}
function drop(from, to) {
  if (busy || from === to || !board[from]) return;
  if (!board[to]) { board[to] = board[from]; board[from] = null; if (active === from) active = to; joining = false; return; }
  const next = merge(board[from], board[to]);
  if (!next) {
    const all = [...board[from], ...board[to]];
    say(all.length > MAX_ITEMS || atomsOf(all).length > MAX_ITEMS ? `한 타일에는 ${MAX_ITEMS}개까지만 뭉칠 수 있어요.` : all.some((id) => MOLECULES[id]) ? '이 둘은 합쳐지지도 반응하지도 않아요. 다른 짝을 찾아보세요.' : combine(all, temp).text);
    sfx.nope(); return;
  }
  const out = combine(next, temp);
  if (out.products?.length > room() + 2) { full(); return; }
  board[from] = null; board[to] = next;
  load(to); hop(to); sfx.drop(); draw();
  if (out.type === 'none' || out.type === 'cold') say(out.text); else react(out);
}
function tap(i) {
  if (busy) return;
  if (joining && i !== active) drop(active, i);
  else if (board[i]) {
    load(i);
    const split = SPLITS[`-${made[0]?.id}`];
    if (canPolymerize(made[0]?.id)) say(REACTIONS['+' + made[0].id].q);
    if (split?.how === 'heat') say(`${made[0].name}: ${temp < split.minT ? `온도를 ${split.minT}°C 넘게 올리면 분해돼요.` : '분해될 만큼 뜨거워요. 온도를 조금 움직이면 분해돼요.'}`);
  }
  joining = false;
  draw();
}
function discard(i) {
  if (busy || !board[i]) return;
  const f = face(board[i]);
  board[i] = null;
  if (active === i) load(-1);
  say(`${f.html} 타일을 버렸어요.`);
  draw();
}
function draw() { drawBoard(); drawCard(); drawQuest(); checkFire(); }
// 새로 불이 붙었거나 다 꺼졌으면 알린다. fresh: 앞선 안내를 지우고 새로 쓴다
function checkFire(fresh = false) {
  const now = burning(items, temp), lit = now.filter((m) => !fire.includes(m)), out = fire.length && !now.length && items.length;
  fire = now;
  if (lit.length) sfx.fire();
  const text = lit.length ? `🔥 ${lit.map((m) => `${m.name}(발화점 약 ${m.ignite}°C)`).join(', ')}에 불이 붙었어요! 발화점을 넘으면 불꽃을 대지 않아도 공기 속 산소와 만나 스스로 타요.`
    : out ? '발화점 아래로 식어서 불이 꺼졌어요. 실제로는 한번 붙은 불은 온도를 낮춰도 계속 탈 수 있어요.' : '';
  if (text) say(fresh ? text : `${$('message').innerHTML} ${text}`);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let gather = 0;
async function gatherUp(ms) {
  busy = true; gather = 1;
  await wait(calm ? 150 : ms);
  gather = 0;
}
function mix(how) {
  if (busy) return;
  if (!items.length) { say('플라스크가 비었어요. 판에서 타일을 눌러 담으세요.'); sfx.nope(); return; }
  const out = combine(items, temp, how);
  if (how === 'spark') { sfx.zap(); burst('#7fd0ff'); }
  if (how === 'light') { glow.color.set('#fff3b0'); glow.intensity = calm ? 25 : 120; }
  if (out.type === 'none') { say(out.text); sfx.nope(); if (!calm) shake = Math.max(shake, 0.12); return; }
  if (out.type === 'cold') { say(out.text); sfx.nope(); return; }
  return react(out);
}
function split(how) {
  if (busy) return;
  if (how === 'atoms' && (made.length || items.length > 1)) return breakUp();
  const out = decompose(items, temp, how);
  if (out.type === 'none') { say(out.text); sfx.nope(); return; }
  return react(out);
}
// 한 가지 물질은 원자로 쪼개고, 뭉치거나 섞은 것은 종류별로 떼어 놓는다
function breakUp() {
  const [m] = made, parts = m || new Set(items).size === 1 ? atomsOf(items) : items;
  const single = parts.length <= room() + 1;
  if (!settle(single ? parts.map((id) => [id]) : [...new Set(parts)].map((id) => parts.filter((x) => x === id)))) return;
  if (m) { sfx.zap(); burst('#9fd8ff'); } else sfx.drop();
  say(m ? `${eul(m.name)} 원자 ${parts.length}개로 쪼갰어요. 결합을 모두 끊으려면 큰 에너지가 필요해요. 이 원자들로 다시 합쳐 보세요.` : '뭉쳐 있던 것을 다시 떼어 놓았어요.');
  draw();
}
async function react(out) {
  const { products, reaction } = out;
  if (products.length > room() + 1) { full(); return; }
  await gatherUp(reaction ? 550 : 250);
  const known = products.filter((m) => MOLECULES[m.id]); // 홑원소 물질은 도감에 없다
  const fresh = [...known.map((m) => m.id), reaction?.key].filter((k) => k && !isDone(k));
  for (const m of known) found[m.id] ??= [];
  if (reaction && !done.includes(reaction.key)) done.push(reaction.key);
  const eq = reaction ? sub(reaction.eq) : '';
  const bang = products.some((m) => m.boom) || reaction?.fx === 'boom';
  const cleared = reaction?.key === quest || known.some((m) => m.id === quest); // 이미 찾은 것을 다시 하는 목표도 있어 isDone으로는 모른다
  const star = fresh.length ? '새 발견! ' : cleared ? '다시 성공! ' : '';
  // shortcut: 계수비는 따지지 않고 적은 쪽 반응물 수만큼 만든다. 양을 맞추는 게임이 되면 reaction.from의 k로 계산한다
  const amount = out.amount ?? Math.min(...[...new Set(items)].map((id) => items.filter((x) => x === id).length));
  settle(products.map((m) => Array(amount).fill(m.id)));
  lastEq = eq; lastUse = USES[reaction?.key] ?? '';
  hop(active);
  if (bang) {
    explode(reaction?.flame);
    say(`${star}펑! ${reaction ? `${reaction.title}: ${reaction.note}` : `${iga(products[0].name)} 폭발했어요. ${products[0].fact}`}`);
  } else {
    const fx = reaction?.fx;
    if (fx === 'spark') { burst('#7fd0ff'); sfx.zap(); } else if (fx === 'glow') { glow.color.set('#fff3b0'); glow.intensity = calm ? 25 : 120; } else if (fx === 'fire') burst(reaction.flame ?? '#ffa030'); else if (fx === 'fizz' || fx === 'smoke') foam(fx); else if (fx === 'warm') steam();
    (fx === 'fire' ? sfx.fire : fx === 'fizz' ? sfx.fizz : sfx.made)();
    const tip = canPolymerize(products[0].id) ? '‘중합’을 눌러 같은 분자를 길게 이어 보세요.' : '온도를 바꿔 상태를 살펴보세요.';
    say(star + (reaction ? `${reaction.title}: ${reaction.note}` : `${out.amount > 1 ? `${products[0].name} ${out.amount}개를` : eul(products[0].name)} 만들었어요. ${tip}`));
  }
  save();
  if (cleared) nextQuest(quest);
  drawShelf(); draw();
  if (bang) {
    await wait(2300);
    level = 0;
    if (!reaction) { board[active] = null; load(-1); draw(); } // 반응 뒤 남은 물질은 새 플라스크에 담아 준다
    flask.visible = true; flask.position.y = FLASK_Y + (calm ? 0 : 3.5);
  }
  busy = false;
}

// ---------- 효과 ----------
function burst(color) {
  glow.color.set(color); glow.intensity = calm ? 25 : 90;
  for (let i = 0; i < 60; i++) puff(0, FLASK_Y + 1.6 + Math.random() * 1.6, 0, { spread: 0.25, speed: 0.6, up: 1.6, size: 0.9, life: 0.5 + Math.random() * 0.9, color: pick([color, '#ffd27a']), alpha: 0.6, hot: 1 });
  for (let i = 0; i < 20; i++) puff(0, FLASK_Y + TOP, 0, { spread: 0.2, up: 1.1, size: 1.2, life: 2.5, color: '#eef0ee', alpha: 0.3, grow: 2 });
}
function foam(kind) {
  for (let i = 0; i < 150; i++) setTimeout(() => puff(0, FLASK_Y + TOP - (kind === 'fizz' ? 0.1 : 0.5), 0, kind === 'fizz'
    ? { spread: 0.18, speed: 0.55, up: 0.9 - Math.random() * 1.6, size: 0.42, life: 1.5, color: '#ffffff', alpha: 0.9, grow: 0.3 }
    : { spread: 0.25, speed: 0.35, up: 0.8, size: 1.1, life: 2.6, color: '#ffffff', alpha: 0.5, grow: 2 }), i * 10);
}
function steam() {
  glow.color.set('#ffb469'); glow.intensity = 16;
  for (let i = 0; i < 40; i++) setTimeout(() => puff(0, FLASK_Y + TOP, 0, { spread: 0.2, speed: 0.2, up: 0.9, size: 0.8, life: 2, alpha: 0.3, grow: 2 }), i * 30);
}
function explode(color = '#ff8a2a') {
  sfx.boom();
  if (!calm) shake = 1;
  glow.color.set(color); glow.intensity = calm ? 40 : 320;
  flask.visible = false; shards.visible = true;
  for (const s of shard) {
    s.p.set(0, FLASK_Y + 0.8, 0).add(new THREE.Vector3().randomDirection().multiplyScalar(0.6));
    s.v.randomDirection().multiplyScalar(3 + Math.random() * 5); s.v.y = Math.abs(s.v.y) + 1.5;
    s.s.set(0.4 + Math.random(), 0.4 + Math.random(), 0.15);
  }
  const y = FLASK_Y + 1;
  for (let i = 0; i < 130; i++) puff(0, y, 0, { spread: 0.4, speed: 5.5, up: 1.4, size: 1.5, life: 0.4 + Math.random() * 0.7, color: pick([color, color, '#ffdf8a', '#ff5a1c']), alpha: 0.24, hot: 1, drag: 3.5, grow: 1.2 });
  for (let i = 0; i < 70; i++) puff(0, y, 0, { spread: 0.9, speed: 3.2, up: 2, size: 1.3, life: 1.2 + Math.random() * 1.8, color: pick(['#7b8280', '#a3a9a5', '#5c6361']), alpha: 0.28, drag: 1.8, grow: 1.6 });
  for (let i = 0; i < 90; i++) puff(0, y, 0, { spread: 0.2, speed: 9, up: 3, size: 0.13, life: 0.6 + Math.random(), color: '#ffd06a', alpha: 1, hot: 1, drag: 1.2, grow: 0 });
}

// ---------- 매 프레임 ----------
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), ONE = new THREE.Vector3(1, 1, 1), V = new THREE.Vector3();
let emit = 0, yaw = 0, pitch = 0, clock = 0;

function stepGrains(dt) {
  if (!grains.visible) { level += (0 - level) * Math.min(1, dt * 6); return; }
  const st = states();
  const wet = st.filter((s) => s === 'liquid').length / st.length;
  level += ((wet ? 0.45 + wet * 0.45 : 0) - level) * Math.min(1, dt * 2.5);
  const heat = THREE.MathUtils.clamp((temp + 273) / 300, 0.15, 3);
  const slot = {};
  grain.forEach((g, i) => {
    const s = st[i % st.length];
    if (s === 'solid') {
      const n = slot.n = (slot.n ?? -1) + 1, h = heap[n % heap.length], k = Math.min(1, dt * 5), j = calm ? 0 : 0.006 * heat;
      g.p.x += (h[0] - g.p.x) * k + (Math.random() - 0.5) * j;
      g.p.y += (h[1] + Math.floor(n / heap.length) * 0.02 - g.p.y) * k + (Math.random() - 0.5) * j;
      g.p.z += (h[2] - g.p.z) * k + (Math.random() - 0.5) * j;
      g.v.set(0, 0, 0);
    } else {
      const fluid = s === 'liquid', max = fluid ? 0.5 * Math.sqrt(heat) : 1.7 * Math.sqrt(heat);
      V.randomDirection().multiplyScalar(dt * (fluid ? 5 : 7));
      g.v.add(V);
      if (g.v.length() > max) g.v.setLength(max);
      if (!fluid && g.v.length() < max * 0.6) g.v.setLength(max * 0.6);
      const top = fluid ? Math.max(level - GR, 0.12) : TOP - 0.1;
      if (fluid && g.p.y > top + 0.05) g.v.y = -2.2;
      g.p.addScaledVector(g.v, calm ? dt * 0.3 : dt);
      if (g.p.y < GR + 0.03) { g.p.y = GR + 0.03; g.v.y = Math.abs(g.v.y); }
      if (g.p.y > top && !(fluid && g.p.y > top + 0.05)) { g.p.y = top; g.v.y = -Math.abs(g.v.y); }
    }
    const lim = innerR(Math.min(Math.max(g.p.y, 0), TOP)) - GR - 0.05, r = Math.hypot(g.p.x, g.p.z);
    if (r > lim) {
      const nx = g.p.x / r, nz = g.p.z / r, out = g.v.x * nx + g.v.z * nz;
      g.p.x = nx * lim; g.p.z = nz * lim;
      if (out > 0) { g.v.x -= 2 * out * nx; g.v.z -= 2 * out * nz; g.v.y -= out * 0.5; }
    }
    grains.setMatrixAt(i, M4.makeTranslation(g.p));
  });
  grains.instanceMatrix.needsUpdate = true;
  const [wetOne] = made;
  if (wetOne && wet) liquidMat.color.lerp(tmpColor.set(wetOne.color), Math.min(1, dt * 4));
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.04, (now - clock) / 1000 || 0.016);
  clock = now;
  const t = now / 1000;

  // 넣은 원자들은 병목을 지나 떨어져 둥둥 떠 있다가, 합칠 때 가운데로 모인다
  tokens.forEach((k, i) => {
    const y = 0.32 + (i / Math.max(tokens.length, 5)) * 1.0, r = (innerR(y) - 0.38) * Math.sqrt(((i * 0.618) % 1) * 0.8 + 0.2), a = i * 2.4 + (calm ? 0 : t * 0.15);
    V.set(Math.cos(a) * r, y + (calm ? 0 : Math.sin(t * 1.6 + k.seed) * 0.05), Math.sin(a) * r);
    if (gather) V.set(Math.cos(t * 14 + i) * 0.12, 0.8, Math.sin(t * 14 + i) * 0.12);
    const p = k.mesh.position;
    k.mesh.scale.setScalar(k.small * Math.min(1, Math.cbrt(24 / tokens.length))); // 많이 넣으면 작게 그려 겹치지 않게 한다
    if (p.y > NECK && !gather) V.set(0, 0.9, 0);
    p.lerp(V, 1 - Math.exp(-dt * (gather ? 12 : p.y > NECK ? 9 : 5)));
    if (MOLECULES[k.id] && !calm) k.mesh.rotation.y += dt * 0.7;
    // 기호를 공 앞면에 붙여야 앞뒤로 겹친 원자의 글자가 비치지 않는다
    k.mesh.userData.label?.position.copy(camera.position).sub(k.mesh.getWorldPosition(V)).setLength(ELEMENTS[k.id].r * 1.15);
  });
  stepGrains(dt);
  buildLiquid();
  liquid.visible = level > 0.05;
  if (flask.position.y > FLASK_Y) flask.position.y = Math.max(FLASK_Y, flask.position.y - dt * 7);

  // 버너 불꽃, 냉기, 새어 나오는 기체
  emit += dt * 60;
  while (emit >= 1) {
    emit--;
    if (temp > 40 && !(busy && !flask.visible)) {
      const h = Math.min(1, (temp - 40) / 700);
      puff(0, 0.62, 0, { spread: 0.05 + h * 0.05, speed: 0.1, up: 0.9 + h * 0.9, size: 0.3 + h * 0.4, life: 0.4 + h * 0.15, color: h > 0.35 ? '#5aa2ff' : '#ff9b38', alpha: 0.7, hot: 1, grow: -0.6, drag: 0 });
    }
    if (fire.length && flask.visible) {
      // 플라스크 안에서 넓게 일어나 병목으로 좁아지는 불꽃. 밝은 벽 앞에서도 제 색이 보이게 hot을 낮춰 배경을 가린다
      const c = pick(fire).flame ?? '#ff7a1a';
      for (let k = 0; k < 2; k++) puff(0, FLASK_Y + 0.35, 0, { spread: 0.55, speed: 0.12, up: 2.1, size: 0.85, life: 0.5 + Math.random() * 0.5, color: c, alpha: 0.42, hot: 0.12, grow: -0.75, drag: 0.3 });
      puff(0, FLASK_Y + TOP - 0.15, 0, { spread: 0.18, speed: 0.12, up: 1.5, size: 0.6, life: 0.3 + Math.random() * 0.3, color: c, alpha: 0.6, hot: 0.12, grow: -0.7, drag: 0.4 });
      glow.color.set(fire[0].flame ?? '#ff8a2a'); glow.intensity = Math.max(glow.intensity, calm ? 14 : 18 + Math.random() * 10);
    }
    if (temp < 0 && Math.random() < 0.35) {
      const a = Math.random() * 6.28;
      puff(Math.cos(a) * 1.25, FLASK_Y + 0.2, Math.sin(a) * 1.25, { speed: 0.12, up: -0.35, size: 1, life: 2.2, color: '#eefaff', alpha: 0.22, grow: 1 });
    }
    if (made.length && flask.visible && Math.random() < 0.22) {
      const m = pick(made), s = stateAt(m, temp);
      if (s === 'gas' || s === 'dec') puff(0, FLASK_Y + (Math.random() < 0.5 ? TOP : 1.2), 0, { spread: 0.22, speed: 0.12, up: 0.45, size: 0.9, life: 2.4, color: s === 'dec' ? '#59503f' : m.color, alpha: s === 'dec' ? 0.4 : 0.22, grow: 1.6 });
    }
  }
  stepPuffs(dt);
  const frost = THREE.MathUtils.clamp(-temp / 150, 0, 1);
  glass.color.set('#dff3ef').lerp(tmpColor.set('#ffffff'), frost);
  glass.opacity = 0.2 + frost * 0.22; glass.roughness = 0.04 + frost * 0.5;
  glow.intensity *= Math.exp(-dt * 3.2);

  if (shards.visible) {
    shard.forEach((s, i) => {
      if (s.p.y > 0.04) { s.v.y -= 12 * dt; s.p.addScaledVector(s.v, dt); s.r.x += dt * 7; s.r.y += dt * 5; } else s.p.y = 0.04;
      shards.setMatrixAt(i, M4.compose(s.p, Q.setFromEuler(s.r), s.s));
    });
    shards.instanceMatrix.needsUpdate = true;
    if (!busy) shards.visible = false;
  }

  show.scale.lerp(ONE, Math.min(1, dt * 7));
  if (!calm) show.rotation.y += dt * 0.45;
  if (!calm) show.children[0]?.userData.shells?.forEach((s, i) => { s.rotation.y += dt * (0.9 / (i + 1)); });
  shake *= Math.exp(-dt * 3.5);
  const j = () => (Math.random() - 0.5) * shake * 0.35;
  camera.position.set(FOCUS.x + Math.sin(yaw) * Math.cos(pitch) * dist + j(), FOCUS.y + Math.sin(pitch) * dist + j(), Math.cos(yaw) * Math.cos(pitch) * dist);
  camera.lookAt(FOCUS.x + j(), FOCUS.y, 0);
  renderer.render(scene, camera);
}

// 화면을 가리는 패널을 뺀 빈 영역 한가운데에 실험대를 맞춘다
const FOCUS = new THREE.Vector3(1.2, 2.1, 0), VIEW = { w: 6, h: 4.5 };
const narrow = matchMedia('(max-width: 760px), (max-width: 1100px) and (orientation: portrait)'); // style.css의 좁은 화면 조건과 같다
let dist = 12;
pitch = 0.12;
function resize() {
  const w = innerWidth, h = innerHeight, dock = $('dock').offsetHeight + 12, phone = narrow.matches;
  document.documentElement.style.setProperty('--dock', `${$('dock').offsetHeight}px`);
  const top = h <= 480 ? 84 : h <= 700 ? 120 : 176, right = phone ? 0 : 332, below = phone ? dock + 72 : dock; // 폰은 설명 카드 자리까지 비운다
  const fw = Math.max(w - right, 200), fh = Math.max(h - top - below, 120), k = 2 * Math.tan((camera.fov * Math.PI) / 360);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  dist = Math.max((VIEW.h * h) / fh / k, (VIEW.w * h) / fw / k);
  camera.setViewOffset(w, h, right / 2, (below - top) / 2, w, h);
  puffs.uniforms.scale.value = (h * renderer.getPixelRatio()) / k;
}
new ResizeObserver(resize).observe($('dock'));
addEventListener('resize', resize);

// ---------- 입력 ----------
canvas.addEventListener('pointerdown', (e) => canvas.setPointerCapture(e.pointerId));
canvas.addEventListener('pointermove', (e) => {
  if (!canvas.hasPointerCapture(e.pointerId)) return;
  yaw = THREE.MathUtils.clamp(yaw - e.movementX * 0.005, -0.7, 0.7);
  pitch = THREE.MathUtils.clamp(pitch + e.movementY * 0.004, 0.02, 0.7);
});
$('tray').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const { split: way, join, swap } = b.dataset;
  // 빛은 합성과 분해가 함께 쓴다. 반응이 없는 한 가지 물질이면 분해로 본다
  if (way) split(way); else if ('light' in b.dataset && made.length && !combine(items, temp).reaction) split('light'); else mix(join ?? swap ?? 'light');
});
// 물질을 만들 수 있는 원소를 앞에 둔다
$('elements').innerHTML = Object.entries(ELEMENTS).sort(([a], [b]) => USABLE.has(b) - USABLE.has(a)).map(([e, d]) => `<button type="button" data-add="${e}" class="${USABLE.has(e) ? 'usable' : ''}" style="--c:${d.color}" aria-label="${d.n}번 ${d.name} ${e} 넣기${USABLE.has(e) ? ', 물질을 만들 수 있음' : ''}"><i>${d.n}</i><b>${e}</b><small>${d.name}</small></button>`).join('');
// 두 칸을 함께 거르고, 열린 칸에 없으면 다른 칸에 있는지 알려 준다
function filterCards() {
  const q = $('find').value.replace(/[ㄱ-ㅎㅏ-ㅣ]+$/, '').trim().toLowerCase(); // 한글을 치는 도중의 낱자는 뺀다
  const hits = (box) => [...$(box).querySelectorAll('[data-add]')].filter((b) => {
    const id = b.dataset.add, key = id.toLowerCase(), d = MOLECULES[id] ?? ELEMENTS[id];
    b.hidden = !(d.name.toLowerCase().includes(q) || (MOLECULES[id] ? key.includes(q) : key.startsWith(q) || String(d.n) === q));
    return !b.hidden;
  });
  const n = { elements: hits('elements'), shelf: hits('shelf') }, [open, other] = $('shelf').hidden ? ['elements', 'shelf'] : ['shelf', 'elements'];
  $('none').hidden = !q || n[open].length > 0;
  $('none').textContent = n[other].length ? `여기에는 없어요. '${other === 'shelf' ? '만든 물질' : '원소'}'에 ${n[other].length}개 있어요.` : '찾는 이름이 없어요. 아직 만들지 않은 물질은 나오지 않아요.';
  // 설명은 찾은 것 가운데 고른 카드를 따른다. 고른 카드가 없으면 이름이나 기호가 꼭 맞는 것, 그다음 첫 카드를 고른다
  $('atom').hidden = !$('none').hidden;
  if (!q || !n[open].length || n[open].some((b) => b.getAttribute('aria-pressed') === 'true')) return;
  const exact = ({ dataset: { add: id } }) => [id.toLowerCase(), (MOLECULES[id] ?? ELEMENTS[id]).name].includes(q);
  openItem((n[open].find(exact) ?? n[open][0]).dataset.add);
}
$('find').addEventListener('input', () => { filterCards(); document.querySelector('#table .scroll').scrollTop = 0; });
$('open-table').addEventListener('click', () => { drawShelf(); $('find').value = ''; filterCards(); openItem(peek ?? 'O'); $('table').showModal(); });
$('table').addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]'), step = e.target.closest('[data-step]'), tab = e.target.closest('[data-shelf]');
  if (add) { put(add.dataset.add); openItem(add.dataset.add); }
  if (step) put(step.dataset.id, +step.dataset.step);
  if (tab) document.querySelectorAll('[data-shelf]').forEach((b) => { b.setAttribute('aria-pressed', b === tab); $(b.dataset.shelf).hidden = b !== tab; }), filterCards();
});
// 재료 선택 창 아래쪽 설명과 개수 버튼
function openItem(id) {
  const m = MOLECULES[id], { name } = m ?? ELEMENTS[id];
  $('atom').innerHTML = `${m ? `<div class="formula">${sub(id)}</div><div><h3>${name}</h3><p>${m.fact}</p><p class="use"><b>생활 속 쓰임</b> ${USES[id]}</p>` : atomInfo(id)}<div class="puts">${[1, 10].map((n) => `<button type="button" data-id="${id}" data-step="${n}" aria-label="${name} ${n > 1 ? `${n}개 묶어 넣기` : '1개 넣기'}">${n > 1 ? `${n}개 묶어 넣기` : '1개 넣기'}</button>`).join('')}</div></div>`;
  document.querySelectorAll('#table [data-add]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.add === id));
}
function atomInfo(el) {
  const d = ELEMENTS[el], counts = shells(el), t = electronText(el), gap = 72 / counts.length;
  const rings = counts.map((n, i) => {
    const r = 22 + gap * (i + 1), last = i === counts.length - 1;
    return `<circle r="${r}" class="orbit"/>` + Array.from({ length: n }, (_, k) => `<circle cx="${(Math.sin((k / n) * 6.2832) * r).toFixed(1)}" cy="${(-Math.cos((k / n) * 6.2832) * r).toFixed(1)}" r="${n > 18 ? 2.4 : 3.6}" class="${last ? 'outer' : 'inner'}"/>`).join('');
  }).join('');
  return `<svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="18" fill="${d.color}" stroke="#14312c"/>${rings}<text y="5" text-anchor="middle">${el}</text></svg>
    <div><h3>${d.n}번 ${d.name} (${el})</h3><p><b>${t.total}</b></p><p>${t.shells} 있어요.</p><p>${t.bond}</p>`;
}
function heatTo() {
  const before = states(), told = $('message').innerHTML;
  temp = toTemp(+$('temp').value);
  $('temp-out').textContent = `${temp}°C`;
  $('temp').parentElement.style.setProperty('--t', $('temp').value / 100);
  $('temp').parentElement.classList.toggle('cold', temp < 0);
  $('temp').setAttribute('aria-valuetext', `${temp}도`);
  const after = states();
  made.forEach((m, i) => {
    if (before[i] === after[i]) return;
    const pair = `${before[i]}>${after[i]}`;
    const word = { 'solid>liquid': '녹아서 액체가 됐어요 (융해)', 'liquid>solid': '얼어서 고체가 됐어요 (응고)', 'liquid>gas': '끓어서 기체가 됐어요 (기화)', 'gas>liquid': '식어서 액체가 됐어요 (액화)', 'solid>gas': m.sub !== undefined ? '고체에서 바로 기체가 됐어요 (승화)' : '녹고 끓어서 기체가 됐어요', 'gas>solid': m.sub !== undefined ? '기체에서 바로 고체가 됐어요 (승화)' : '식고 얼어서 고체가 됐어요' }[pair] ?? (after[i] === 'dec' ? '너무 뜨거워서 다른 물질로 분해돼요' : '다시 온전한 상태로 보여 드려요');
    say(`${m.name}: ${word}.`);
  });
  recordStates();
  drawCard(false);
  // 섞어 둔 물질이 반응 온도에 닿으면 저절로 반응한다
  if (!busy) { const out = decompose(items, temp, 'heat'); if (out.type === 'reaction') { react(out); return; } }
  if (!busy) { const out = combine(items, temp); if (out.minT) mix('mix'); }
  if (!busy) checkFire($('message').innerHTML === told);
}
$('temp').addEventListener('input', heatTo);
$('room').addEventListener('click', () => { $('temp').value = 50; heatTo(); });
$('hint').addEventListener('click', () => { hintOn = !hintOn; drawQuest(); });
const sayGoal = (lead) => say(`${lead} 원소를 뽑거나 골라 넣어 시작해 보세요. 막히면 힌트를 눌러 보세요.`);
$('skip').addEventListener('click', () => { nextQuest(quest); drawQuest(); if (quest) sayGoal('목표를 바꿨어요.'); else say('도감에서 고르면 다시 해 볼 수 있어요.'); });
$('spawn').addEventListener('click', () => put(nextElement()));
$('trash').addEventListener('click', () => {
  if (busy) return;
  board.fill(null); load(-1);
  say('판을 모두 비웠어요. 하나만 버리려면 타일을 휴지통으로 끌어 놓으세요.');
  draw();
});
// 끌 수 없는 키보드에서는 Delete로 하나만 버린다
$('board').addEventListener('keydown', (e) => { if (e.key === 'Delete' || e.key === 'Backspace') discard(cells.indexOf(e.target)); });
// 끌면 겹쳐 합치고, 움직이지 않고 떼면 플라스크에 담는다
const inside = (el, x, y) => { const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
// 칸 사이를 짚어도 가장 가까운 칸으로 본다. 판 밖이면 undefined
function cellAt(x, y) {
  if (!inside($('board'), x, y)) return;
  const far = (c) => { const r = c.getBoundingClientRect(); return Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2); };
  return cells.reduce((a, b) => (far(b) < far(a) ? b : a));
}
// 놓일 곳은 눈에 보이는 타일의 한가운데로 정한다. 거기에 짝이 없고 손가락 밑에 짝이 있으면 그 짝으로 본다
function target(e) {
  const r = ghost.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  if (inside($('trash'), x, y)) return $('trash');
  const seen = cellAt(x, y), touched = cellAt(e.clientX, e.clientY);
  return !seen?.classList.contains('fits') && touched?.classList.contains('fits') ? touched : seen;
}
const markOver = (el) => [...cells, $('trash')].forEach((c) => c.classList.toggle('over', c === el));
function endDrag() { ghost?.remove(); ghost = null; dragFrom = -1; markOver(); drawBoard(); }
$('board').addEventListener('pointerdown', (e) => {
  if (busy || !e.isPrimary || e.button) return;
  dragAt = { i: cells.indexOf(cellAt(e.clientX, e.clientY)), x: e.clientX, y: e.clientY };
});
addEventListener('pointermove', (e) => {
  if (!dragAt || !e.isPrimary) return;
  if (!ghost && board[dragAt.i] && Math.hypot(e.clientX - dragAt.x, e.clientY - dragAt.y) > 8) {
    dragFrom = dragAt.i; joining = false;
    const { offsetWidth: w, offsetHeight: h } = cells[dragFrom];
    ghost = cells[dragFrom].cloneNode(true);
    ghost.classList.add('ghost'); ghost.setAttribute('aria-hidden', 'true');
    ghost.style.width = `${w}px`; ghost.style.height = `${h}px`; ghost.style.setProperty('--row', getComputedStyle($('board')).getPropertyValue('--row'));
    ghost.style.margin = `${-h / 2 - (e.pointerType === 'mouse' ? 0 : 34)}px 0 0 ${-w / 2}px`; // 손가락에 가리지 않게 띄운다
    document.body.append(ghost);
    drawBoard();
  }
  if (ghost) { ghost.style.translate = `${e.clientX}px ${e.clientY}px`; markOver(target(e)); }
});
addEventListener('pointerup', (e) => {
  if (!dragAt || !e.isPrimary) return;
  const { i } = dragAt, to = ghost && target(e), dragged = !!ghost;
  dragAt = null;
  if (!dragged) { if (cellAt(e.clientX, e.clientY) === cells[i]) tap(i); return; }
  endDrag();
  if (to === $('trash')) discard(i);
  else if (to) { drop(i, cells.indexOf(to)); drawBoard(); }
});
addEventListener('pointercancel', () => { dragAt = null; endDrag(); });
// 키보드로 누르면 포인터 이벤트 없이 click만 온다(detail 0). 끌 수 없으므로 담은 타일을 한 번 더 누르면 합칠 짝을 고른다
$('board').addEventListener('click', (e) => {
  const cell = e.target.closest('.cell');
  if (!cell || e.detail) return;
  if (busy || +cell.dataset.i !== active) { tap(+cell.dataset.i); return; }
  joining = !joining;
  say(joining ? '합칠 타일을 골라 주세요. 테두리가 밝은 타일과 합칠 수 있어요.' : '합치기를 그만뒀어요.');
  drawBoard();
});
const drawMute = () => $('mute').setAttribute('aria-pressed', muted);
$('mute').addEventListener('click', () => { muted = !muted; save(); drawMute(); });
$('card-more').addEventListener('click', () => openCard(!$('card').classList.contains('open')));
$('open-book').addEventListener('click', () => {
  const dots = (id) => ['solid', 'liquid', 'gas'].map((s) => (found[id].includes(s) ? '●' : '○')).join('');
  $('book-molecules').innerHTML = Object.values(MOLECULES).map((m) => found[m.id]
    ? `<button type="button" class="got" data-goal="${m.id}"><b>${sub(m.id)}</b><small>${m.name}</small><span class="dots" aria-label="본 상태: ${found[m.id].map((s) => STATE[s]).join(', ') || '없음'}">${dots(m.id)}</span><span class="use">${USES[m.id]}</span></button>`
    : `<button type="button" data-goal="${m.id}"><b>?</b><small>${m.q}</small></button>`).join('');
  const cards = (rules) => rules.map((r) => done.includes(r.key)
    ? `<button type="button" class="got" data-goal="${r.key}"><b>${r.title}</b><small>${sub(r.eq)}</small><span class="use">${USES[r.key]}</span></button>`
    : `<button type="button" data-goal="${r.key}"><b>?</b><small>${r.q}</small></button>`).join('');
  $('book-reactions').innerHTML = cards(Object.values(REACTIONS).filter((r) => !isSwap(r)));
  $('book-swaps').innerHTML = cards(Object.values(REACTIONS).filter(isSwap));
  $('book-splits').innerHTML = cards(Object.values(SPLITS));
  $('book').showModal();
});
$('book').addEventListener('click', (e) => {
  const b = e.target.closest('[data-goal]');
  if (!b) return;
  quest = b.dataset.goal; hintOn = false; drawQuest(); $('book').close();
  sayGoal('도감에서 고른 목표예요.');
});

nextQuest();
for (let i = 0; i < 3; i++) board[emptySpot()] = [nextElement()];
drawMute(); draw(); heatTo(); resize();
requestAnimationFrame(frame);
