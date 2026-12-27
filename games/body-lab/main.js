import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SYSTEMS, ORGANS, CELLS, FACTOR_NAMES, pieceName } from './data.js';
import { body, condition, load, altitude, NORMAL, RANGE, FACTORS, MISSIONS } from './sim.js';
import { glass, createCellView } from './cells.js';
import { ANATOMY, viewOf } from './anatomy.js';
import { createAnatomyView, earPiece } from './models.js';

const $ = (id) => document.getElementById(id);
const clamp = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FACTOR_COLORS = { water: '#8a6a35', oxygen: '#5b3f8f', cold: '#2f7fb8', heat: '#d1491c', fasting: '#77702f', exercise: '#b3243c' };
const COLORS = { // organ colours where they differ from the system's
  'v-vein': '#3f5f9e', 'v-lung': '#6d63b0', 'v-gut': '#7a4b86', 'v-heart': '#d8902f', heart: '#a93338', cerebrum: '#e3b9a8', cerebellum: '#cf9a86', brainstem: '#dcc08f', deepbrain: '#c98f9e', eye: '#f2efe9',
  lung: '#e7a3a0', airway: '#e6d3c0', larynx: '#d9cdb4', diaphragm: '#b65a50', liver: '#7f3326', gallbladder: '#4f7d3a', stomach: '#d98d78', pancreas: '#e0b36e', largebowel: '#b9785a', smallbowel: '#dd9f86', mouth: '#cf6d6d', esophagus: '#c98274',
  spleen: '#7d3350', thymus: '#d8b98a', kidney: '#8d3a30', bladder: '#dcb65c', 'm-back': '#8f3a31', 'm-thigh': '#9d4238', 'm-calf': '#963c33', 'm-head': '#a54a3e', 'm-chest': '#a04136', 'm-abdomen': '#973d33', 'm-arm': '#9b3f35', 'm-forearm': '#a24639', male: '#c98f8f', female: '#cf7f93', thyroid: '#b8543f', ear: '#c98fb4', adrenal: '#e09a35',
};
// How far each system moves out when the body comes apart: [sideways, forward]. Outer layers travel further.
const PUSH = { skeletal: [1.5, 1.4], muscular: [2.3, 2.8], nervous: [1.1, 0.9], endocrine: [1.2, 2.2], circulatory: [0.7, 0.8], respiratory: [2.4, 1.6], lymph: [2.2, 2], digestive: [1.6, 5], urinary: [2.6, -2.2], reproductive: [1.8, 3], skin: [0, 0] };
const MIDDLE = new THREE.Vector3(0, 7.8, 0.8); // body axis at mid height, in decimetres
const HEART = new THREE.Vector3(0.2, 12.3, 1.1);

// ---- scene
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.NeutralToneMapping;
const stage = $('stage');
stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.6;
const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 400);
const lamp = new THREE.DirectionalLight('#fff6ea', 2.2);
const rimLight = new THREE.DirectionalLight('#cfe6ff', 1.3);
rimLight.position.set(-12, 16, -14);
scene.add(rimLight, lamp, lamp.target);
const controls = new OrbitControls(camera, renderer.domElement);
Object.assign(controls, { enableDamping: true, minDistance: 2.5, maxDistance: 190 });

// ---- state
const state = { mode: 'explore', explode: 0, lineup: false, half: true, sex: 'male', solo: false, piece: null, mission: 0, held: 0 };
const shown = new Set(Object.keys(SYSTEMS).filter((s) => s !== 'skin'));
const target = { ...NORMAL }, current = { ...NORMAL };
let vitals = body(current);
const pieces = [], groups = {};
let done, anatomy = null;
try { done = new Set(JSON.parse(localStorage.getItem('body-lab-missions')) ?? []); } catch { done = new Set(); }

// ---- organ materials: one per group. Vessels also widen or narrow away from the heart and carry a pulse wave.
const uniforms = { swell: { value: 0 }, beatPhase: { value: 0 }, pulse: { value: 0 } };
function materialFor(g) {
  const sys = ORGANS[g].sys;
  const m = new THREE.MeshPhysicalMaterial({ color: COLORS[g] ?? SYSTEMS[sys].color, roughness: sys === 'skeletal' ? 0.62 : 0.42, clearcoat: ['digestive', 'circulatory', 'urinary'].includes(sys) ? 0.35 : 0.08, clearcoatRoughness: 0.35 });
  if (g === 'lung') Object.assign(m, { transparent: true, opacity: 0.62, depthWrite: false });
  if (g === 'v-artery' || g === 'v-vein') m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float swell; varying float vFar;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vFar = distance((modelMatrix * vec4(transformed, 1.0)).xyz, vec3(0.2, 12.3, 1.1));
        mvPosition.xyz += normalize(transformedNormal) * swell * smoothstep(2.5, 6.0, vFar);
        gl_Position = projectionMatrix * mvPosition;`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float beatPhase, pulse; varying float vFar;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * pulse * pow(max(0.0, cos(6.2832 * (beatPhase - vFar * 0.09))), 12.0);`);
  };
  return m;
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
loader.loadAsync('body.glb').then((gltf) => {
  gltf.scene.updateMatrixWorld(true);
  const meshes = [];
  gltf.scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
  for (const mesh of meshes) {
    let owner = mesh; while (!owner.userData.g) owner = owner.parent;
    const { g, n } = owner.userData, box = new THREE.Box3().setFromObject(mesh);
    const rest = box.getCenter(new THREE.Vector3()), pivot = new THREE.Group();
    pivot.position.copy(rest);
    mesh.matrixWorld.decompose(mesh.position, mesh.quaternion, mesh.scale);
    mesh.position.sub(rest);
    groups[g] ??= { mat: g === 'skin' ? new THREE.MeshPhysicalMaterial({ color: SYSTEMS.skin.color, roughness: 0.6 }) : materialFor(g), base: new THREE.Color(COLORS[g] ?? SYSTEMS[ORGANS[g].sys].color), pieces: [] };
    mesh.material = groups[g].mat;
    pivot.add(mesh);
    scene.add(pivot);
    const piece = { g, n, sys: ORGANS[g].sys, mesh, pivot, rest, box, radius: box.getSize(new THREE.Vector3()).length() / 2, offset: new THREE.Vector3(), goal: new THREE.Vector3() };
    mesh.userData.piece = piece;
    pieces.push(piece);
    groups[g].pieces.push(piece);
  }
  groups.ear = { mat: materialFor('ear'), base: new THREE.Color(COLORS.ear), pieces: [] };
  for (const side of [1, -1]) {
    const rest = new THREE.Vector3(side * 0.42, 15.12, 0.72), pivot = new THREE.Group(), mesh = new THREE.Mesh(earPiece(side), groups.ear.mat);
    pivot.position.copy(rest); pivot.add(mesh); scene.add(pivot);
    const box = new THREE.Box3().setFromObject(pivot), piece = { g: 'ear', n: `${side > 0 ? 'Left' : 'Right'} ear`, sys: 'nervous', mesh, pivot, rest, box, radius: 0.3, offset: new THREE.Vector3(), goal: new THREE.Vector3() };
    mesh.userData.piece = piece; pieces.push(piece); groups.ear.pieces.push(piece);
  }
  anatomy = createAnatomyView({ renderer, stage, environment: scene.environment, groups, still, onPick: (id) => { focusPart(id); $(`part-${id}`).scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); } });
  for (const b of $('views').querySelectorAll('button')) b.disabled = false;
  groups.skin.glass = glass('#6fa6bd', { strength: 0.6, base: 0.03 });
  groups.skin.solid = groups.skin.mat;
  $('status').hidden = true;
  arrange();
  resetView();
}).catch((error) => { console.error(error); $('status').textContent = '인체 모델을 불러오지 못했습니다. 연결을 확인하고 새로고침해 주세요.'; });

// ---- layout of the pieces: together, exploded, or one body per system
const order = Object.keys(SYSTEMS);
const cell = { w: 8.6, h: 20 };
const columns = () => (camera.aspect > 2.4 ? 11 : camera.aspect > 0.95 ? 6 : 4);
function slot(sys) {
  const cols = columns(), i = order.indexOf(sys), rows = Math.ceil(order.length / cols), row = Math.floor(i / cols), inRow = row === rows - 1 ? order.length - cols * row : cols;
  return new THREE.Vector3((i % cols - (inRow - 1) / 2) * cell.w, ((rows - 1) / 2 - row) * cell.h, 0);
}
function visible(p) {
  if (p.g === (state.sex === 'male' ? 'female' : 'male')) return false;
  if (state.lineup) return true;
  if (p.g === 'skin') return !state.explode || shown.has('skin');
  if (state.solo) return p.g === state.piece?.g;
  if (!shown.has(p.sys)) return false;
  // Half view keeps the muscles of the right side and drops the ones that wrap the whole trunk.
  if (p.sys === 'muscular' && state.half && !state.explode) return p.n.startsWith('Right');
  return true;
}
function arrange() {
  closeView();
  const e = state.lineup ? 0 : state.explode;
  for (const p of pieces) {
    const [side, front] = PUSH[p.sys];
    if (state.lineup) p.goal.copy(slot(p.sys));
    else p.goal.set(p.rest.x / (1 + Math.abs(p.rest.x) * 0.22) * side * e, (p.rest.y - MIDDLE.y) * 0.45 * e, ((p.rest.z - MIDDLE.z) * 1.6 + front * 0.8 * (p.sys === 'skeletal' || p.sys === 'muscular' ? Math.sign(p.rest.z - MIDDLE.z) : 1)) * side * e);
    p.pivot.visible = visible(p);
  }
  if (groups.skin) {
    const opaque = state.lineup || (shown.has('skin') && !state.solo);
    groups.skin.mat = opaque ? groups.skin.solid : groups.skin.glass;
    for (const p of groups.skin.pieces) { p.mesh.material = groups.skin.mat; p.mesh.renderOrder = opaque ? 0 : 5; }
  }
  buildLabels();
}
function buildLabels() {
  $('labels').replaceChildren(...(state.lineup ? order.map((s) => { const el = document.createElement('span'); el.textContent = SYSTEMS[s].name; el.dataset.sys = s; return el; }) : []));
}

// ---- camera
let flight = null;
function fly(center, w, h, instant) {
  const tan = Math.tan(camera.fov * Math.PI / 360), dist = Math.max(h / 2 / tan, w / 2 / tan / camera.aspect) * 1.06;
  const dir = instant || state.lineup ? new THREE.Vector3(0, 0, 1) : camera.position.clone().sub(controls.target).normalize();
  flight = { to: center.clone(), eye: center.clone().addScaledVector(dir, dist), until: performance.now() + 1600 };
  if (instant) { controls.target.copy(flight.to); camera.position.copy(flight.eye); flight = null; }
}
function resetView(instant = true) {
  if (state.lineup) { const cols = columns(); return fly(MIDDLE, cols * cell.w, Math.ceil(order.length / cols) * cell.h + 1, instant); }
  if (!state.explode) return fly(MIDDLE, 7.4, 17.6, instant);
  frameBox(pieces.filter(visible), 1.08, instant);
}
controls.addEventListener('start', () => { flight = null; });
function resize() {
  const { clientWidth: w, clientHeight: h } = stage, before = columns();
  if (!w || !h) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  if (state.lineup && before !== columns()) { arrange(); resetView(); }
}
new ResizeObserver(resize).observe(stage);
resize();
resetView();

// ---- picking
const ray = new THREE.Raycaster();
let press = null;
renderer.domElement.addEventListener('pointerdown', (e) => { press = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!press || Math.hypot(e.clientX - press[0], e.clientY - press[1]) > 6) return;
  const r = renderer.domElement.getBoundingClientRect();
  const at = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
  if (anatomy?.id) return anatomy.pick(at.x, at.y);
  ray.setFromCamera(at, camera);
  const hit = ray.intersectObjects(pieces.filter((p) => p.pivot.visible && p.mesh.material !== groups.skin.glass).map((p) => p.mesh), false)[0];
  if (!hit) return;
  select(hit.object.userData.piece);
  if (matchMedia('(max-width: 960px)').matches) $('organ').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
});

const highlight = new THREE.MeshPhysicalMaterial({ roughness: 0.4, emissive: '#ffb020', emissiveIntensity: 0.35 });
let cellView = null;
function select(piece) {
  if (state.piece && state.piece.g !== 'skin') state.piece.mesh.material = groups[state.piece.g].mat;
  state.piece = piece;
  if (piece.g !== 'skin') piece.mesh.material = highlight;
  const organ = ORGANS[piece.g], name = pieceName(piece);
  $('organName').textContent = name;
  $('organMeta').textContent = `${SYSTEMS[organ.sys].name}${name === organ.name ? '' : ` · ${organ.name}`} · 『인체』 ${SYSTEMS[organ.sys].page}쪽부터`;
  $('organFn').textContent = organ.fn;
  $('organBody').hidden = false;
  $('cellName').textContent = `${CELLS[organ.cell].name}의 모습`;
  $('cell').setAttribute('aria-label', `${CELLS[organ.cell].name} 3D 모형`);
  cellView ??= createCellView($('cell'));
  cellView.show(organ.cell);
  drawEffects(true);
  if (state.solo) focusSolo(); else if (anatomy.id && anatomy.id !== viewOf(piece.g)) openView(viewOf(piece.g));
}

// ---- structure view: a labelled model of one organ takes the place of the body
const settings = {};
let playing = 0;
function openView(id) {
  const view = ANATOMY[id];
  closeView();
  for (const [k, [, , , value]] of Object.entries(view.controls ?? {})) settings[k] = value;
  anatomy.open(id, settings, vitals);
  controls.enabled = false;
  stage.classList.add('viewing');
  $('structure').setAttribute('aria-pressed', true); $('structure').textContent = '몸으로 돌아가기';
  $('anatomy').hidden = false;
  $('organName').textContent = view.name;
  $('anatomyIntro').textContent = view.intro + (view.live ? ' 실험하기에서 조건을 바꾸면 이 모형도 함께 변합니다.' : '');
  $('anatomyControls').replaceChildren(...Object.entries(view.controls ?? {}).map(([k, [name, min, max, value, unit]]) => {
    const { label, input, out } = slider(name), show = () => { settings[k] = +input.value; out.textContent = view.format?.[k]?.(settings[k]) ?? input.value + unit; input.setAttribute('aria-valuetext', out.textContent); $('anatomySay').textContent = view.say(settings); };
    Object.assign(input, { min, max, step: 1, value }); input.oninput = show; show();
    return label;
  }));
  $('anatomySay').hidden = !view.say;
  $('steps').replaceChildren(...view.steps.map(([title, text], i) => { const li = document.createElement('li'), b = button('', () => { play(false); focusStep(i); }), strong = document.createElement('strong'); strong.textContent = title; b.append(strong, text); li.append(b); return li; }));
  $('parts').replaceChildren(...Object.entries(view.parts).map(([part, [name, text]]) => { const li = document.createElement('li'), b = button('', () => focusPart(part)), strong = document.createElement('strong'); b.id = `part-${part}`; strong.textContent = name; b.append(strong, text); li.append(b); return li; }));
}
function closeView() {
  if (!anatomy?.id) return;
  play(false); anatomy.close(); controls.enabled = true; stage.classList.remove('viewing');
  $('structure').setAttribute('aria-pressed', false); $('structure').textContent = '구조와 작동 보기'; $('anatomy').hidden = true;
  $('organName').textContent = pieceName(state.piece);
}
function mark(stepIndex, part) {
  [...$('steps').children].forEach((li, i) => press2(li.firstChild, i === stepIndex));
  for (const li of $('parts').children) press2(li.firstChild, li.firstChild.id === `part-${part}`);
}
function focusPart(part) { play(false); mark(-1, part); anatomy.light([part]); }
function focusStep(i) { mark(i); anatomy.light(ANATOMY[anatomy.id].steps[i][2]); $('steps').children[i].scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); }
function play(on) {
  clearTimeout(playing); playing = 0;
  $('play').textContent = on ? '멈추기' : '순서대로 재생'; press2($('play'), on);
  if (!on) return;
  const { steps } = ANATOMY[anatomy.id];
  const next = (i) => { if (i === steps.length) return play(false); focusStep(i); playing = setTimeout(next, 2500 + steps[i][1].length * 75, i + 1); }; // time to read each step
  next(0);
}
$('play').onclick = () => play(!playing);
$('structure').onclick = () => { if (anatomy.id) return closeView(); if (state.solo) setSolo(false); openView(viewOf(state.piece.g)); };
function frameBox(list, margin, instant) {
  const box = new THREE.Box3();
  for (const p of list) box.union(p.box.clone().translate(p.goal));
  const size = box.getSize(new THREE.Vector3());
  fly(box.getCenter(new THREE.Vector3()), Math.max(size.x, size.z) * margin, size.y * margin, instant);
}
function focusSolo() {
  arrange();
  if (!state.solo) return resetView(false);
  frameBox(groups[state.piece.g].pieces, 1.35);
}
function setSolo(on) { state.solo = on; $('solo').setAttribute('aria-pressed', on); $('solo').textContent = on ? '전체 보기' : '이 부위만 보기'; if (state.piece) focusSolo(); }

// ---- panels
const press2 = (el, on) => el.setAttribute('aria-pressed', on);
const button = (text, onclick) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = onclick; return b; };

for (const group of new Set(Object.values(ANATOMY).map((a) => a.group))) {
  const h = document.createElement('h3'), row = document.createElement('div');
  h.textContent = group; row.className = 'chips';
  for (const [id, a] of Object.entries(ANATOMY)) if (a.group === group) {
    const b = button(a.name, () => {
      if (state.lineup) setLineup(false); if (state.solo) setSolo(false);
      if (id === 'male' || id === 'female') document.querySelector(`[name=sex][value=${id}]`).click();
      select(groups[a.organs[0]].pieces[0]); if (anatomy.id !== id) openView(id);
      if (matchMedia('(max-width: 960px)').matches) $('organ').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    });
    b.disabled = true; row.append(b);
  }
  $('views').append(h, row);
}
for (const [id, s] of Object.entries(SYSTEMS)) {
  const b = button('', () => { if (state.lineup) setLineup(false); if (state.solo) setSolo(false); shown.has(id) ? shown.delete(id) : shown.add(id); press2(b, shown.has(id)); arrange(); });
  b.append(document.createElement('i'), s.name);
  b.style.setProperty('--c', s.color);
  press2(b, shown.has(id));
  $('systems').append(b);
}
function setMode(mode) {
  state.mode = mode;
  for (const b of $('modes').children) press2(b, b.dataset.mode === mode);
  for (const el of document.querySelectorAll('[data-for]')) el.hidden = !el.dataset.for.split(' ').includes(mode);
  for (const el of document.querySelectorAll('.lab-only')) el.hidden = mode !== 'lab';
  if (mode === 'mission') startMission(state.mission); else { lock([]); if (mode === 'explore') setConditions(NORMAL); }
}
$('modes').onclick = (e) => { if (e.target.dataset.mode) setMode(e.target.dataset.mode); };
function setLineup(on) { state.lineup = on; if (on && state.solo) setSolo(false); press2($('lineup'), on); arrange(); resetView(false); }
$('lineup').onclick = () => setLineup(!state.lineup);
$('explode').oninput = (e) => { if (state.lineup) setLineup(false); state.explode = e.target.value / 100; $('explodeOut').textContent = `${e.target.value}%`; arrange(); };
$('explode').onchange = () => (state.solo ? focusSolo() : resetView(false));
$('half').onchange = (e) => { state.half = e.target.checked; arrange(); };
for (const r of document.querySelectorAll('[name=sex]')) r.onchange = () => { state.sex = r.value; if (state.piece && !visible(state.piece) && state.solo) setSolo(false); arrange(); };
$('solo').onclick = () => { if (state.lineup) setLineup(false); setSolo(!state.solo); };
$('home').onclick = () => { if (anatomy?.id) return anatomy.reset(); if (state.solo) setSolo(false); resetView(); };

function slider(name) {
  const label = document.createElement('label'), out = document.createElement('output');
  label.className = 'slider';
  label.innerHTML = '<span></span><input type="range">';
  label.firstChild.append(name, out);
  return { label, input: label.lastChild, out };
}
const SLIDERS = {
  water: ['물 부족', 0.5, (v) => (v ? `체중의 ${v}%를 잃음` : '충분함')],
  oxygen: ['들이마시는 산소', 0.5, (v) => `${v}% · 해발 ${(Math.round(altitude(v) / 100) * 100).toLocaleString('ko')} m와 비슷`],
  ambient: ['기온', 1, (v) => `${v}℃`],
  fasting: ['굶은 시간', 1, (v) => `${v}시간`],
  exercise: ['운동 강도', 5, (v) => `${v}%`],
};
const inputs = {};
for (const [k, [name, step, format]] of Object.entries(SLIDERS)) {
  const { label, input, out } = slider(name);
  Object.assign(input, { min: RANGE[k][0], max: RANGE[k][1], step });
  input.oninput = () => { target[k] = +input.value; show(); };
  const show = () => { out.textContent = format(target[k]); input.setAttribute('aria-valuetext', out.textContent); };
  inputs[k] = { label, input, set() { input.value = target[k]; show(); } };
  $('controls').append(label);
}
function setConditions(c) { Object.assign(target, c); for (const i of Object.values(inputs)) i.set(); }
function lock(keys) { for (const [k, { label, input }] of Object.entries(inputs)) { input.disabled = keys.includes(k); label.classList.toggle('locked', input.disabled); } }
setConditions(NORMAL);
for (const [name, c] of Object.entries({ 평소: {}, 탈수: { water: 8 }, '높은 산': { oxygen: 11 }, 한겨울: { ambient: -10 }, 폭염: { ambient: 46, water: 5 }, '이틀 굶기': { fasting: 48 }, 달리기: { exercise: 75, ambient: 18 } })) $('presets').append(button(name, () => setConditions({ ...NORMAL, ...c })));

// ---- missions
const missionButtons = MISSIONS.map((m, i) => { const b = button(m.title, () => startMission(i)), li = document.createElement('li'); li.append(b); $('missions').append(li); return b; });
function drawScore() { $('score').textContent = `${done.size} / ${MISSIONS.length}`; missionButtons.forEach((b, i) => { b.classList.toggle('done', done.has(i)); press2(b, i === state.mission); b.setAttribute('aria-label', MISSIONS[i].title + (done.has(i) ? ', 완료' : '')); }); }
function startMission(i) {
  const m = MISSIONS[i];
  Object.assign(state, { mission: i, held: 0, solved: false });
  const card = $('mission');
  card.hidden = false;
  card.querySelector('h3').textContent = m.title;
  $('brief').textContent = m.brief;
  $('hint').textContent = m.hint;
  card.querySelector('details').open = false;
  card.querySelector('progress').value = 0;
  $('why').hidden = true;
  setConditions({ ...NORMAL, ...m.start });
  Object.assign(current, target); // start in the patient's condition, not on the way to it
  lock(m.lock);
  drawScore();
}
$('next').onclick = () => startMission((state.mission + 1) % MISSIONS.length);
function checkMission(dt) {
  if (state.mode !== 'mission' || state.solved) return;
  state.held = MISSIONS[state.mission].goal(vitals) ? state.held + dt : 0;
  $('mission').querySelector('progress').value = state.held;
  if (state.held < 2) return;
  state.solved = true;
  done.add(state.mission);
  try { localStorage.setItem('body-lab-missions', JSON.stringify([...done])); } catch { /* private mode: progress lasts for this visit */ }
  $('why').querySelector('p').textContent = MISSIONS[state.mission].why;
  $('why').hidden = false;
  drawScore();
}

// ---- readouts, a few times a second
const VITALS = [
  ['체온', (v) => v.core.toFixed(1), '℃', (v) => v.core < 36 || v.core > 38], ['심박', (v) => Math.round(v.heart), '회/분', (v) => v.heart < 50 || v.heart > 100],
  ['산소포화도', (v) => Math.round(v.spo2), '%', (v) => v.spo2 < 94], ['혈압', (v) => `${Math.round(v.systolic)}/${Math.round(v.diastolic)}`, '', (v) => v.systolic < 95 || v.systolic > 140],
  ['호흡', (v) => Math.round(v.breath), '회/분', (v) => v.breath < 11 || v.breath > 20], ['소변', (v) => v.urine.toFixed(1), 'mL/분', (v) => v.urine < 0.5 || v.urine > 1.45],
  ['혈당', (v) => Math.round(v.glucose), 'mg/dL', (v) => v.glucose < 72], ['케톤', (v) => v.ketone.toFixed(1), 'mmol/L', (v) => v.ketone > 0.6],
  ['떨림', (v) => Math.round(v.shiver), '%', (v) => v.shiver > 5], ['의식', (v) => Math.round(v.awareness), '%', (v) => v.awareness < 95],
].map(([name, read, unit, off]) => { const row = document.createElement('div'); row.innerHTML = `<dt>${name}</dt><dd><b></b> <small>${unit}</small></dd>`; $('vitals').append(row); return { row, value: row.querySelector('b'), read, off }; });
const LEVEL = { steady: '#2e7d4f', adapt: '#7a6212', strain: '#a9540f', danger: '#a01f2b', critical: '#7a0f1a' };
const ranks = Array.from({ length: 6 }, () => { const li = document.createElement('li'), b = button('', () => { const p = groups[b.dataset.g]?.pieces[0]; if (p) { if (!shown.has(p.sys) || (p.sys === 'muscular' && !visible(p))) setSolo(true); select(p); } }); b.innerHTML = '<span></span><i></i>'; li.append(b); $('ranking').append(li); return { li, b }; });

function effects(list, el, active) {
  const key = active.map(([f, s]) => f + (s >= 0.5)).join() + list.name;
  if (el.dataset.key === key) return; // the region is announced politely, so only touch it when the text changes
  el.dataset.key = key;
  el.replaceChildren(...active.filter(([f]) => list.fx[f]).map(([f, s]) => {
    const li = document.createElement('li'), b = document.createElement('b'), [mild, severe] = list.fx[f].split('|');
    b.textContent = FACTOR_NAMES[f];
    b.style.setProperty('--c', FACTOR_COLORS[f]);
    li.append(b, s >= 0.5 && severe ? severe : mild);
    return li;
  }));
  if (!el.children.length) { const li = document.createElement('li'); li.className = 'note'; li.textContent = active.length ? '이 조건에서는 뚜렷한 변화가 없습니다.' : '평소 상태입니다. 실험하기에서 조건을 바꿔 보세요.'; el.append(li); }
}
function drawEffects() {
  if (!state.piece) return;
  const organ = ORGANS[state.piece.g], active = FACTORS.map((f) => [f, vitals.stress[f]]).filter(([, s]) => s > 0.08).sort((a, b) => b[1] - a[1]);
  const l = load(organ.sens, vitals.stress), meter = $('organLoad').children[1];
  meter.value = l; $('organLoad').lastElementChild.textContent = `${Math.round(l * 100)}%`;
  effects(organ, $('organFx'), active);
  effects(CELLS[organ.cell], $('cellFx'), active);
}
function drawReadouts() {
  drawEffects();
  if (state.mode === 'explore') return;
  for (const { row, value, read, off } of VITALS) { value.textContent = read(vitals); row.classList.toggle('off', off(vitals)); }
  const [level, text] = condition(vitals);
  if ($('condition').textContent !== text) $('condition').textContent = text;
  $('state').style.setProperty('--level', LEVEL[level]);
  const top = Object.entries(ORGANS).filter(([g]) => g !== (state.sex === 'male' ? 'female' : 'male')).map(([g, o]) => [g, o, load(o.sens, vitals.stress)]).filter(([, , l]) => l > 0.06).sort((a, b) => b[2] - a[2]);
  ranks.forEach(({ li, b }, i) => {
    li.hidden = !top[i];
    if (!top[i]) return;
    const [g, o, l] = top[i];
    if (b.dataset.g !== g) { b.dataset.g = g; b.firstChild.textContent = o.name; }
    b.lastChild.style.setProperty('--w', `${Math.round(l * 100)}%`);
    b.lastChild.style.setProperty('--c', `color-mix(in oklab, #d9a030, #a01f2b ${Math.round(l * 100)}%)`);
  });
}

// One lead of an ECG, drawn as a sweep.
const ecg = $('ecg').getContext('2d');
let sweep = 0, lastY = 40;
function drawEcg(dt, phase, v) {
  const bump = (c, w, h) => h * Math.exp(-(((phase - c) / w) ** 2));
  const y = 48 - bump(0.12, 0.03, 6) + bump(0.2, 0.012, 7) - bump(0.23, 0.014, 40) + bump(0.262, 0.012, 12) - bump(0.47, 0.05, 9) - (v.core < 32 ? bump(0.3, 0.02, 12) : 0); // deep cold adds the Osborn wave
  const x = sweep + dt * 150;
  ecg.clearRect(sweep, 0, x - sweep + 26, 80);
  ecg.beginPath(); ecg.moveTo(sweep, lastY); ecg.lineTo(x, y); ecg.strokeStyle = '#a01f2b'; ecg.lineWidth = 2.4; ecg.stroke();
  sweep = x > 600 ? 0 : x; lastY = y;
  if (!sweep) ecg.clearRect(0, 0, 26, 80);
}

// ---- frame
const clock = new THREE.Clock(), mixed = new THREE.Color(), tmp = new THREE.Color(), v3 = new THREE.Vector3();
const tints = Object.fromEntries(Object.entries({ water: '#9a7c4a', oxygen: '#54406f', cold: '#5f8fb8', heat: '#ff5b2e', fasting: '#b5a873', exercise: '#e2343f' }).map(([k, c]) => [k, new THREE.Color(c)]));
const redBlood = new THREE.Color('#cf1f2c'), darkBlood = new THREE.Color('#4a1c45');
let beatPhase = 0, breathPhase = 0, since = 1;
function frame() {
  const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
  for (const k in target) current[k] = Math.abs(target[k] - current[k]) < 0.002 ? target[k] : damp(current[k], target[k], 2.2, dt);
  vitals = body(current);
  const { stress } = vitals;
  beatPhase = (beatPhase + dt * vitals.heart / 60) % 1;
  breathPhase = (breathPhase + dt * vitals.breath / 60) % 1;
  const beat = Math.exp(-(((beatPhase - 0.3) / 0.11) ** 2)), atrial = Math.exp(-(((beatPhase - 0.14) / 0.07) ** 2)), breath = 0.5 - 0.5 * Math.cos(breathPhase * 2 * Math.PI);
  uniforms.beatPhase.value = beatPhase;
  uniforms.pulse.value = state.mode === 'explore' ? 0.25 : 0.55;
  uniforms.swell.value = 0.035 * stress.heat + 0.02 * stress.exercise - 0.022 * stress.cold - 0.014 * stress.water;

  for (const [g, group] of Object.entries(groups)) {
    const { sens } = ORGANS[g], l = load(sens, stress);
    mixed.setRGB(0, 0, 0); let sum = 0;
    for (const f of FACTORS) { const w = (sens[f] ?? 0) * stress[f]; sum += w; mixed.add(tmp.copy(tints[f]).multiplyScalar(w)); }
    const base = g === 'v-artery' ? tmp.lerpColors(darkBlood, redBlood, clamp((vitals.spo2 - 45) / 50, 0, 1)) : tmp.copy(group.base);
    const color = sum > 0.001 ? base.lerp(mixed.multiplyScalar(1 / sum), l * (g === 'v-artery' ? 0.25 : 0.7)) : base;
    if (g === 'skin') { group.solid.color.copy(color); group.glass.uniforms.color.value.set('#6fa6bd').lerp(color, l * 0.8); } else {
      group.mat.color.copy(color);
      group.mat.emissive.copy(color).multiplyScalar(still ? l * 0.15 : Math.max(0, l - 0.4) * (0.35 + 0.35 * Math.sin(t * 4)));
    }
    if (state.piece?.g === g) highlight.color.copy(color);
  }
  const settle = 1 - Math.exp(-5 * dt), shake = still ? 0 : 0.022 * vitals.shiver / 100, depth = 1 + 0.6 * stress.exercise + 0.4 * stress.oxygen;
  for (const p of pieces) {
    p.offset.lerp(p.goal, settle);
    p.pivot.position.copy(p.rest).add(p.offset);
    if (!p.pivot.visible) continue;
    if (p.g === 'heart' || p.g === 'v-heart') { // both parts scale about one point so they stay joined
      const k = 1 - 0.07 * (p.n === 'Heart atria' ? atrial : beat);
      p.pivot.scale.setScalar(k); p.pivot.position.add(v3.copy(HEART).sub(p.rest).multiplyScalar(1 - k));
    } else if (p.g === 'lung') p.pivot.scale.set(1 + 0.03 * breath * depth, 1 + 0.035 * breath * depth, 1 + 0.045 * breath * depth);
    else if (p.g === 'diaphragm') p.pivot.position.y -= 0.12 * breath * depth;
    else if (p.g === 'ribs' && !state.explode) p.pivot.position.z += 0.035 * breath * depth * clamp((p.rest.z - 0.4) / 1.2, 0, 1);
    else if (p.g === 'cerebrum') p.pivot.scale.setScalar(1 - 0.06 * stress.water);
    else if (p.g === 'bladder' && p.n === 'Urinary bladder') p.pivot.scale.setScalar(0.85 + 0.25 * Math.min(1.4, vitals.urine));
    if (shake && p.sys === 'muscular') { p.pivot.position.x += (Math.random() - 0.5) * shake; p.pivot.position.z += (Math.random() - 0.5) * shake; }
  }
  if (flight) {
    controls.target.lerp(flight.to, settle); camera.position.lerp(flight.eye, settle);
    if (performance.now() > flight.until) flight = null;
  }
  controls.update();
  lamp.position.copy(camera.position).add(v3.set(6, 10, 0).applyQuaternion(camera.quaternion)); // key light follows the viewer
  lamp.target.position.copy(controls.target);
  for (const el of $('labels').children) {
    v3.copy(slot(el.dataset.sys)).add(MIDDLE); v3.y += 9.5; v3.project(camera);
    el.style.transform = `translate(${(v3.x + 1) / 2 * stage.clientWidth}px, ${(1 - v3.y) / 2 * stage.clientHeight}px) translate(-50%, -50%)`;
  }
  if (anatomy?.id) anatomy.render(dt, { vitals, beat, atrial, breath, beatPhase, breathPhase }, settings); else renderer.render(scene, camera);

  checkMission(dt);
  if (state.mode !== 'explore') drawEcg(dt, beatPhase, vitals);
  if (state.piece) cellView.render(dt, vitals, { load: load(ORGANS[state.piece.g].sens, stress), beat, breath, still });
  if ((since += dt) > 0.2) {
    since = 0; drawReadouts();
    const air = tmp.set('#dfe9eb').lerp(mixed.set('#a9cbe6'), stress.cold).lerp(mixed.set('#f3c3a0'), stress.heat).lerp(mixed.set('#c3bccf'), stress.oxygen);
    stage.style.setProperty('--air', `#${air.getHexString()}`);
  }
}
renderer.setAnimationLoop(frame);
drawScore();
