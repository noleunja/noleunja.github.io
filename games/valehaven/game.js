import * as THREE from 'three';
import { createAIAdventurers, updateAIAdventurers } from './ai.js';
import { sound } from './audio.js';
import {
  animateHero,
  animateMonster,
  createHeroMesh,
  createLootMesh,
  createMonsterMesh,
  createNpcMesh,
} from './entities.js';
import { NetworkClient } from './network.js';
import {
  CLASSES,
  MONSTER_TYPES,
  NPCS,
  QUESTS,
  RIVER_CENTER_X,
  RIVER_HALF_WIDTH,
  SHOP_ITEMS,
  SPAWN_POINT,
  TOWN_WALL_RADIUS,
  angleLerp,
  calcStats,
  clamp,
  createInitialMonsterSpawns,
  dist2D,
  getRegionAt,
  getWalkableHeight,
  resolveCollision,
  xpForLevel,
} from './shared.js';
import { buildProceduralEnvMap, loadSky } from './textures.js';
import { SKY_ROTATION_Y, buildWorld } from './world.js';

const SAVE_KEY = 'valehaven_save_v1';

// --- DOM refs ---
const canvas = document.getElementById('game-canvas');
const floatingLayer = document.getElementById('floating-layer');
const titleOverlay = document.getElementById('title-overlay');
const titleNetPill = document.getElementById('title-net-pill');
const titleNetText = document.getElementById('title-net-text');
const nameInput = document.getElementById('player-name-input');
const classGrid = document.getElementById('class-grid');
const enterBtn = document.getElementById('enter-world-btn');

const hud = document.getElementById('hud');
const hudAvatar = document.getElementById('hud-avatar');
const hudName = document.getElementById('hud-name');
const hudLevel = document.getElementById('hud-level');
const hudHpFill = document.getElementById('hud-hp-fill');
const hudHpText = document.getElementById('hud-hp-text');
const hudMpFill = document.getElementById('hud-mp-fill');
const hudMpText = document.getElementById('hud-mp-text');
const hudXpFill = document.getElementById('hud-xp-fill');
const hudGold = document.getElementById('hud-gold');
const hudHpPot = document.getElementById('hud-hp-pot');
const hudMpPot = document.getElementById('hud-mp-pot');
const barHpPot = document.getElementById('bar-hp-pot');
const barMpPot = document.getElementById('bar-mp-pot');
const hudRegion = document.getElementById('hud-region');
const hudNet = document.getElementById('hud-net');
const hudNetLabel = document.getElementById('hud-net-label');
const hudOnline = document.getElementById('hud-online');

const targetFrame = document.getElementById('target-frame');
const targetName = document.getElementById('target-name');
const targetLv = document.getElementById('target-lv');
const targetHpFill = document.getElementById('target-hp-fill');
const targetHpText = document.getElementById('target-hp-text');

const questTitle = document.getElementById('quest-title');
const questDesc = document.getElementById('quest-desc');
const questProgress = document.getElementById('quest-progress');

const chatLog = document.getElementById('chat-log');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');

const interactPrompt = document.getElementById('interact-prompt');
const interactText = document.getElementById('interact-text');
const skillSlotsEl = document.getElementById('skill-slots');
const basicIcon = document.getElementById('basic-icon');
const cdDodge = document.getElementById('cd-dodge');

const minimapCanvas = document.getElementById('minimap');
const minimapCtx = minimapCanvas.getContext('2d');
const bannerToast = document.getElementById('banner-toast');

const npcModal = document.getElementById('npc-modal');
const npcClose = document.getElementById('npc-close');
const npcRole = document.getElementById('npc-role');
const npcName = document.getElementById('npc-name');
const npcGreeting = document.getElementById('npc-greeting');
const npcBody = document.getElementById('npc-body');

const charModal = document.getElementById('char-modal');
const charClose = document.getElementById('char-close');
const charTitle = document.getElementById('char-title');
const charStats = document.getElementById('char-stats');

const helpModal = document.getElementById('help-modal');
const helpClose = document.getElementById('help-close');
const deathOverlay = document.getElementById('death-overlay');
const respawnBtn = document.getElementById('respawn-btn');

// --- Three.js Renderer & Scene ---
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.environment = buildProceduralEnvMap(renderer);
const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.4, 380);
const world = buildWorld(scene);
loadSky(renderer, SKY_ROTATION_Y, (skyTex, envMap) => {
  world.skyDome.material.map = skyTex;
  world.skyDome.material.color.set(0xffffff);
  world.skyDome.material.needsUpdate = true;
  scene.environment = envMap;
  scene.environmentIntensity = 1.35;
});

// --- Game State ---
let started = false;
let selectedClass = 'knight';
let lastRegionId = 'town';
let bannerTimer = 0;

const player = {
  name: '아르투르',
  classId: 'knight',
  level: 1,
  xp: 0,
  gold: 30,
  hpPot: 4,
  mpPot: 3,
  weaponLv: 0,
  armorLv: 0,
  hp: 170,
  maxHp: 170,
  mp: 75,
  maxMp: 75,
  atk: 19,
  def: 8,
  speed: 9.2,
  range: 3.1,
  crit: 0.16,
  x: SPAWN_POINT.x,
  z: SPAWN_POINT.z,
  y: getWalkableHeight(SPAWN_POINT.x, SPAWN_POINT.z),
  yaw: Math.PI,
  basicCd: 0,
  skillCds: [0, 0, 0, 0],
  dodgeCd: 0,
  dodgeTime: 0,
  dodgeDirX: 0,
  dodgeDirZ: 1,
  defBuffTimer: 0,
  speedBuffTimer: 0,
  stepTimer: 0,
  isMoving: false,
  mesh: null,
  questIdx: 0, // index into QUESTS
  questAccepted: false,
  questCount: 0,
};

const cam = {
  yaw: 0,
  pitch: 0.36,
  dist: 10.6,
  dragging: false,
  movedDist: 0,
  lastX: 0,
  lastY: 0,
};

const keys = new Set();
const joyVec = { x: 0, y: 0 };
let targetMonsterId = null;
let nearNpc = null;
let nearLoot = null;

// Entity containers
const monsters = createInitialMonsterSpawns().map((s) => {
  const def = MONSTER_TYPES[s.type];
  const mesh = createMonsterMesh(s.type);
  const y = getWalkableHeight(s.homeX, s.homeZ);
  mesh.position.set(s.homeX, y, s.homeZ);
  scene.add(mesh);
  return {
    id: s.id,
    type: s.type,
    homeX: s.homeX,
    homeZ: s.homeZ,
    x: s.homeX,
    z: s.homeZ,
    y,
    yaw: 0,
    hp: def.hp,
    maxHp: def.hp,
    alive: true,
    respawnTimer: 0,
    atkCd: 0,
    bossSlamCd: 6.5,
    isMoving: false,
    mesh,
  };
});

const npcMeshes = NPCS.map((n) => {
  const m = createNpcMesh(n);
  m.position.y = getWalkableHeight(n.x, n.z);
  scene.add(m);
  return { data: n, mesh: m };
});

const ais = createAIAdventurers();
const aiMeshes = new Map();
for (const ai of ais) {
  const m = createHeroMesh(ai.classId, ai.name, ai.level, false);
  m.position.set(ai.x, ai.y, ai.z);
  scene.add(m);
  aiMeshes.set(ai.id, m);
}

const remotePlayers = new Map(); // id -> { data, mesh }
const lootItems = [];
const projectiles = [];
const effects = []; // expanding rings, meteors, pillars, telegraphs

const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();

// --- Network (Hybrid online + seamless AI offline fallback) ---
const net = new NetworkClient({
  onStatus(mode, ping) {
    const isOnline = mode === 'online';
    titleNetPill.classList.toggle('online', isOnline);
    hudNet.classList.toggle('online', isOnline);
    if (mode === 'online') {
      titleNetText.textContent = ping ? `실시간 서버 연결됨 (${ping}ms)` : '실시간 서버 연결됨';
      hudNetLabel.textContent = ping ? `온라인 ${ping}ms` : '온라인';
    } else if (mode === 'connecting') {
      titleNetText.textContent = '서버 확인 중...';
      hudNetLabel.textContent = '연결 중';
    } else {
      titleNetText.textContent = '솔로 + AI 모험가 모드 (즉시 플레이)';
      hudNetLabel.textContent = 'AI 모드';
    }
  },
  onMessage(msg) {
    if (msg.type === 'welcome') {
      addChat('시스템', '실시간 멀티플레이 서버에 연결되었습니다!', true);
      return;
    }
    if (msg.type === 'chat') {
      addChat(msg.name, msg.text, !!msg.system);
      return;
    }
    if (msg.type === 'snapshot') {
      syncRemoteSnapshot(msg);
      return;
    }
    if (msg.type === 'vfx_hit') {
      const m = monsters.find((x) => x.id === msg.monsterId);
      if (m) {
        m.mesh.userData.hitFlash = 1;
        if (msg.attackerId !== net.playerId) {
          spawnFloatingNumber(m.x, m.y + 2.1, m.z, `${msg.dmg}`, msg.crit ? 'crit' : '');
        }
      }
      return;
    }
    if (msg.type === 'monster_attack' && msg.targetId === net.playerId) {
      damagePlayer(msg.dmg);
      return;
    }
    if (msg.type === 'boss_telegraph') {
      spawnBossTelegraph(msg.x, msg.z, msg.radius, msg.dmg);
      return;
    }
    if (msg.type === 'monster_dead') {
      const m = monsters.find((x) => x.id === msg.monsterId);
      if (m) {
        const def = MONSTER_TYPES[m.type];
        m.alive = false;
        m.mesh.visible = false;
        if (targetMonsterId === m.id) targetMonsterId = null;
        if (msg.killerId === net.playerId) {
          grantKillReward(def, m.x, m.z);
        }
      }
      return;
    }
    if (msg.type === 'player_swing') {
      const rp = remotePlayers.get(msg.id);
      if (rp) rp.mesh.userData.swingT = 1;
    }
  },
});

function syncRemoteSnapshot(snap) {
  const seen = new Set();
  for (const p of snap.players || []) {
    if (p.id === net.playerId) continue;
    seen.add(p.id);
    let entry = remotePlayers.get(p.id);
    if (!entry) {
      const mesh = createHeroMesh(p.classId, p.name, p.level, false);
      mesh.position.set(p.x, p.y, p.z);
      scene.add(mesh);
      entry = { data: p, mesh };
      remotePlayers.set(p.id, entry);
    } else {
      entry.data = p;
      entry.mesh.userData.plate.userData.updatePlate(p.hp / Math.max(1, p.maxHp), p.name, p.level);
    }
  }
  for (const [id, entry] of remotePlayers) {
    if (!seen.has(id)) {
      scene.remove(entry.mesh);
      remotePlayers.delete(id);
    }
  }

  for (const sm of snap.monsters || []) {
    const m = monsters.find((x) => x.id === sm.id);
    if (!m) continue;
    m.x = sm.x;
    m.z = sm.z;
    m.y = getWalkableHeight(sm.x, sm.z);
    m.yaw = sm.yaw;
    m.hp = sm.hp;
    m.maxHp = sm.maxHp;
    m.alive = sm.alive;
    m.mesh.visible = sm.alive;
  }
}

// --- Persistence ---
function loadSavedProfile() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveProfile() {
  if (!started) return;
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        name: player.name,
        classId: player.classId,
        level: player.level,
        xp: player.xp,
        gold: player.gold,
        hpPot: player.hpPot,
        mpPot: player.mpPot,
        weaponLv: player.weaponLv,
        armorLv: player.armorLv,
        questIdx: player.questIdx,
        questAccepted: player.questAccepted,
        questCount: player.questCount,
      })
    );
  } catch {}
}

function recalcPlayerStats(fullHeal = false) {
  const s = calcStats(player.classId, player.level, player.weaponLv, player.armorLv);
  player.maxHp = s.maxHp;
  player.maxMp = s.maxMp;
  player.atk = s.atk;
  player.def = s.def + (player.defBuffTimer > 0 ? 5 : 0);
  player.speed = s.speed + (player.speedBuffTimer > 0 ? 4 : 0);
  player.range = s.range;
  player.crit = s.crit;
  if (fullHeal) {
    player.hp = player.maxHp;
    player.mp = player.maxMp;
  } else {
    player.hp = Math.min(player.hp, player.maxHp);
    player.mp = Math.min(player.mp, player.maxMp);
  }
}

// Pre-populate class/name from save
const savedInit = loadSavedProfile();
if (savedInit) {
  if (savedInit.name) nameInput.value = savedInit.name;
  if (savedInit.classId && CLASSES[savedInit.classId]) selectedClass = savedInit.classId;
}
function syncClassCards() {
  classGrid.querySelectorAll('.class-card').forEach((btn) => {
    btn.classList.toggle('selected', btn.dataset.class === selectedClass);
  });
}
syncClassCards();

// Check server status quietly while on title screen
net.connect({ name: nameInput.value.trim() || '모험가', classId: selectedClass, level: 1 });

classGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('.class-card');
  if (!btn) return;
  selectedClass = btn.dataset.class;
  syncClassCards();
  sound.unlock();
  sound.click();
});

enterBtn.addEventListener('click', () => {
  sound.unlock();
  sound.questDone();
  startGame();
});

function startGame() {
  const rawName = nameInput.value.trim() || '아르투르';
  const saved = loadSavedProfile();
  player.name = rawName.slice(0, 12);
  player.classId = selectedClass;

  if (saved && saved.classId === selectedClass) {
    player.level = saved.level || 1;
    player.xp = saved.xp || 0;
    player.gold = saved.gold ?? 30;
    player.hpPot = saved.hpPot ?? 4;
    player.mpPot = saved.mpPot ?? 3;
    player.weaponLv = saved.weaponLv || 0;
    player.armorLv = saved.armorLv || 0;
    player.questIdx = saved.questIdx || 0;
    player.questAccepted = !!saved.questAccepted;
    player.questCount = saved.questCount || 0;
  }

  recalcPlayerStats(true);
  player.x = SPAWN_POINT.x;
  player.z = SPAWN_POINT.z;
  player.y = getWalkableHeight(player.x, player.z);
  player.yaw = Math.PI;

  if (player.mesh) scene.remove(player.mesh);
  player.mesh = createHeroMesh(player.classId, player.name, player.level, true);
  player.mesh.position.set(player.x, player.y, player.z);
  scene.add(player.mesh);

  buildSkillBar();
  updateQuestUI();
  updateHud();
  titleOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  started = true;

  if (net.mode === 'online') {
    net.send({ type: 'join', name: player.name, classId: player.classId, level: player.level });
  } else {
    net.connect({ name: player.name, classId: player.classId, level: player.level });
  }

  addChat('수호대장 마르쿠스', '광장 북쪽의 저에게 말을 걸어(E) 첫 임무를 받아주세요.');
  showBanner('베일헤이븐 성채 광장');
}

function buildSkillBar() {
  const cls = CLASSES[player.classId];
  hudAvatar.textContent = player.classId === 'knight' ? '🛡️' : player.classId === 'archer' ? '🏹' : '🔮';
  basicIcon.textContent = player.classId === 'knight' ? '⚔' : player.classId === 'archer' ? '🏹' : '✦';
  skillSlotsEl.innerHTML = '';
  cls.skills.forEach((sk, idx) => {
    const btn = document.createElement('button');
    btn.className = 'skill-btn';
    btn.type = 'button';
    btn.title = `${sk.name} (MP ${sk.mp})`;
    btn.innerHTML = `
      <span class="sk-icon">${sk.icon}</span>
      <span class="sk-key">${sk.key}</span>
      <div class="cd-overlay" id="cd-skill-${idx}"></div>
    `;
    btn.addEventListener('click', () => triggerSkill(idx));
    skillSlotsEl.appendChild(btn);
  });
}

// --- UI Helpers ---
function addChat(name, text, isSystem = false) {
  const div = document.createElement('div');
  div.className = `chat-line${isSystem ? ' sys' : ''}`;
  const b = document.createElement('b');
  b.textContent = `${name}:`;
  div.appendChild(b);
  div.appendChild(document.createTextNode(` ${text}`));
  chatLog.appendChild(div);
  while (chatLog.children.length > 35) chatLog.removeChild(chatLog.firstChild);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function showBanner(text) {
  bannerToast.textContent = text;
  bannerToast.classList.remove('hidden');
  bannerTimer = 2.8;
}

function spawnFloatingNumber(wx, wy, wz, text, kind = '') {
  const p = new THREE.Vector3(wx, wy, wz).project(camera);
  if (p.z > 1) return;
  const sx = (p.x * 0.5 + 0.5) * window.innerWidth;
  const sy = (-p.y * 0.5 + 0.5) * window.innerHeight;
  const el = document.createElement('div');
  el.className = `float-num ${kind}`;
  el.textContent = text;
  el.style.left = `${sx + (Math.random() - 0.5) * 26}px`;
  el.style.top = `${sy}px`;
  floatingLayer.appendChild(el);
  setTimeout(() => el.remove(), 960);
}

// --- Combat VFX ---
function spawnRingEffect(x, z, maxRadius, color, dur = 0.45) {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 1.0, 28),
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  mesh.rotation.x = -Math.PI * 0.5;
  mesh.position.set(x, getWalkableHeight(x, z) + 0.16, z);
  scene.add(mesh);
  effects.push({ kind: 'ring', mesh, t: 0, dur, maxRadius });
}

function spawnPillarEffect(x, z, color, dur = 0.65) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.55, 7.5, 12, 1, true),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  mesh.position.set(x, getWalkableHeight(x, z) + 3.6, z);
  scene.add(mesh);
  effects.push({ kind: 'pillar', mesh, t: 0, dur });
}

function spawnMeteorEffect(x, z, onImpact) {
  const ty = getWalkableHeight(x, z);
  const rock = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.45, 0),
    new THREE.MeshStandardMaterial({ color: 0xff6b35, emissive: 0xff3b00, emissiveIntensity: 1.5, flatShading: true })
  );
  rock.position.set(x + 4, ty + 18, z + 3);
  scene.add(rock);
  spawnRingEffect(x, z, 5.5, 0xff6a35, 0.58);
  effects.push({ kind: 'meteor', mesh: rock, t: 0, dur: 0.52, sx: x + 4, sy: ty + 18, sz: z + 3, tx: x, ty, tz: z, onImpact });
}

function spawnBossTelegraph(x, z, radius, dmg) {
  sound.bossRoar();
  const baseY = getWalkableHeight(x, z) + 0.14;
  const outer = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.35, radius, 40),
    new THREE.MeshBasicMaterial({ color: 0xff4224, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  outer.rotation.x = -Math.PI * 0.5;
  outer.position.set(x, baseY, z);
  scene.add(outer);

  const fill = new THREE.Mesh(
    new THREE.CircleGeometry(1, 36),
    new THREE.MeshBasicMaterial({ color: 0xff6030, side: THREE.DoubleSide, transparent: true, opacity: 0.32, depthWrite: false })
  );
  fill.rotation.x = -Math.PI * 0.5;
  fill.position.set(x, baseY + 0.02, z);
  scene.add(fill);

  effects.push({ kind: 'telegraph', mesh: fill, outer, t: 0, dur: 1.55, x, z, radius, dmg });
}

function spawnProjectile(fromX, fromY, fromZ, target, color, speed, onHit) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 10, 8),
    new THREE.MeshBasicMaterial({ color, toneMapped: false })
  );
  mesh.position.set(fromX, fromY, fromZ);
  scene.add(mesh);
  projectiles.push({ mesh, target, x: fromX, y: fromY, z: fromZ, speed, life: 2.0, onHit });
}

// --- Targeting & Combat ---
function findBestTarget(maxDist = 18) {
  if (targetMonsterId) {
    const cur = monsters.find((m) => m.id === targetMonsterId && m.alive);
    if (cur && dist2D(player.x, player.z, cur.x, cur.z) <= maxDist + 4) return cur;
  }
  let best = null;
  let bestD = maxDist;
  for (const m of monsters) {
    if (!m.alive) continue;
    const d = dist2D(player.x, player.z, m.x, m.z);
    if (d < bestD) {
      bestD = d;
      best = m;
    }
  }
  return best;
}

function cycleTarget() {
  const live = monsters
    .filter((m) => m.alive && dist2D(player.x, player.z, m.x, m.z) < 28)
    .sort((a, b) => dist2D(player.x, player.z, a.x, a.z) - dist2D(player.x, player.z, b.x, b.z));
  if (!live.length) {
    targetMonsterId = null;
    return;
  }
  const idx = live.findIndex((m) => m.id === targetMonsterId);
  targetMonsterId = live[(idx + 1) % live.length].id;
  sound.click();
}

function applyDamageToMonster(m, mult = 1.0, showRing = false) {
  if (!m || !m.alive) return;
  const def = MONSTER_TYPES[m.type];
  const isCrit = Math.random() < player.crit;
  const raw = Math.max(4, player.atk * mult - def.def * 0.45);
  const dmg = Math.round(raw * (isCrit ? 1.65 : 1.0) * (0.9 + Math.random() * 0.2));

  m.mesh.userData.hitFlash = 1;
  sound.hit(isCrit);
  spawnFloatingNumber(m.x, m.y + (def.isBoss ? 5.2 : 2.1), m.z, isCrit ? `${dmg}!` : `${dmg}`, isCrit ? 'crit' : '');
  if (showRing) spawnRingEffect(m.x, m.z, 2.2, isCrit ? 0xffe066 : 0xffffff, 0.3);

  if (net.mode === 'online') {
    net.send({ type: 'hit_monster', monsterId: m.id, dmg, crit: isCrit });
  } else {
    m.hp = Math.max(0, m.hp - dmg);
    if (m.hp <= 0) {
      handleMonsterDeath(m, true);
    }
  }
}

function handleMonsterDeath(m, byPlayer) {
  const def = MONSTER_TYPES[m.type];
  m.alive = false;
  m.respawnTimer = def.respawn;
  m.mesh.visible = false;
  spawnRingEffect(m.x, m.z, def.isBoss ? 7.5 : 2.5, def.isBoss ? 0xffaa42 : 0xffe69c, 0.55);
  if (targetMonsterId === m.id) targetMonsterId = null;

  if (byPlayer) {
    grantKillReward(def, m.x, m.z);
    // Drop glowing loot item on ground
    const isPot = Math.random() < 0.28 || def.isBoss;
    const lootMesh = createLootMesh(def.gold, isPot ? 'potion' : 'gold');
    const ly = getWalkableHeight(m.x, m.z);
    lootMesh.position.set(m.x, ly, m.z);
    scene.add(lootMesh);
    lootItems.push({ x: m.x, z: m.z, y: ly, gold: def.gold, potion: isPot ? 1 : 0, mesh: lootMesh, age: 0 });
  }
}

function grantKillReward(def, x, z) {
  player.xp += def.xp;
  player.gold += Math.round(def.gold * 0.5);
  spawnFloatingNumber(x, getWalkableHeight(x, z) + 2.8, z, `+${def.xp} XP`, 'gold');

  if (def.isBoss) {
    sound.questDone();
    showBanner('🔥 화룡 이그니스 토벌 성공!');
    addChat('시스템', `${player.name}님이 고대 화룡 이그니스를 토벌했습니다!`, true);
  }

  // Quest progression
  const q = QUESTS[player.questIdx];
  if (q && player.questAccepted && q.targetType === def.id && player.questCount < q.need) {
    player.questCount++;
    updateQuestUI();
    if (player.questCount >= q.need) {
      sound.questDone();
      showBanner(`임무 달성: ${q.title}`);
      addChat('시스템', `'${q.title}' 달성! 수호대장 마르쿠스에게 보고하세요.`, true);
    }
  }

  // Level up check
  while (player.xp >= xpForLevel(player.level)) {
    player.xp -= xpForLevel(player.level);
    player.level++;
    recalcPlayerStats(true);
    sound.levelUp();
    spawnPillarEffect(player.x, player.z, 0xffe066, 0.9);
    showBanner(`🎉 레벨 업! Lv.${player.level}`);
    addChat('시스템', `${player.name}님이 Lv.${player.level}을 달성했습니다!`, true);
    if (player.mesh) player.mesh.userData.plate.userData.updatePlate(1, player.name, player.level);
  }
  saveProfile();
  updateHud();
}

function basicAttack() {
  if (!started || player.hp <= 0 || player.basicCd > 0) return;
  player.basicCd = player.classId === 'archer' ? 0.42 : player.classId === 'mage' ? 0.52 : 0.46;
  const target = findBestTarget(Math.max(player.range + 2.5, 10));
  if (target) {
    targetMonsterId = target.id;
    player.yaw = Math.atan2(target.x - player.x, target.z - player.z);
  }
  if (player.mesh) player.mesh.userData.swingT = 1;
  if (net.mode === 'online') net.send({ type: 'swing', skillId: 'basic' });

  if (player.classId === 'knight') {
    sound.sword();
    spawnRingEffect(player.x + Math.sin(player.yaw) * 1.4, player.z + Math.cos(player.yaw) * 1.4, 2.6, 0x99d6ff, 0.24);
    for (const m of monsters) {
      if (!m.alive) continue;
      if (dist2D(player.x, player.z, m.x, m.z) <= player.range + 1.4) {
        applyDamageToMonster(m, 1.0);
      }
    }
  } else if (player.classId === 'archer') {
    sound.bow();
    if (target && dist2D(player.x, player.z, target.x, target.z) <= player.range + 2) {
      spawnProjectile(player.x, player.y + 1.3, player.z, target, 0xfff08a, 34, () => applyDamageToMonster(target, 1.0));
    }
  } else {
    sound.fire();
    if (target && dist2D(player.x, player.z, target.x, target.z) <= player.range + 2) {
      spawnProjectile(player.x, player.y + 1.4, player.z, target, 0x9c7bff, 28, () => applyDamageToMonster(target, 1.05));
    }
  }
}

function triggerSkill(idx) {
  if (!started || player.hp <= 0) return;
  const cls = CLASSES[player.classId];
  const sk = cls.skills[idx];
  if (!sk) return;
  if (player.skillCds[idx] > 0) return;
  if (player.mp < sk.mp) {
    spawnFloatingNumber(player.x, player.y + 2.5, player.z, 'MP 부족', 'hurt');
    return;
  }

  player.mp -= sk.mp;
  player.skillCds[idx] = sk.cd;
  if (player.mesh) player.mesh.userData.swingT = 1;
  if (net.mode === 'online') net.send({ type: 'swing', skillId: sk.id });

  if (sk.heal) {
    const amt = Math.round(player.maxHp * sk.heal);
    player.hp = Math.min(player.maxHp, player.hp + amt);
    sound.heal();
    spawnPillarEffect(player.x, player.z, sk.color, 0.72);
    spawnFloatingNumber(player.x, player.y + 2.5, player.z, `+${amt}`, 'heal');
    if (sk.buffDef) player.defBuffTimer = 7;
    if (sk.buffSpeed) player.speedBuffTimer = 6;
    recalcPlayerStats(false);
    updateHud();
    return;
  }

  const target = findBestTarget(sk.range + 3);
  if (target) {
    targetMonsterId = target.id;
    player.yaw = Math.atan2(target.x - player.x, target.z - player.z);
  }

  if (sk.dash) {
    const next = resolveCollision(player.x + Math.sin(player.yaw) * 5.2, player.z + Math.cos(player.yaw) * 5.2, 0.65);
    player.x = next.x;
    player.z = next.z;
    player.y = getWalkableHeight(player.x, player.z);
    sound.thunder();
    spawnRingEffect(player.x, player.z, 4.2, sk.color, 0.42);
    monsters.filter((m) => m.alive && dist2D(player.x, player.z, m.x, m.z) <= 4.6).forEach((m) => applyDamageToMonster(m, sk.mult, true));
  } else if (sk.meteor && target) {
    sound.fire();
    spawnMeteorEffect(target.x, target.z, () => {
      sound.thunder();
      spawnRingEffect(target.x, target.z, 6.2, 0xff7040, 0.52);
      monsters.filter((m) => m.alive && dist2D(target.x, target.z, m.x, m.z) <= 6.2).forEach((m) => applyDamageToMonster(m, sk.mult, true));
    });
  } else if (sk.projectile && target) {
    if (player.classId === 'mage') sound.fire();
    else sound.bow();
    spawnProjectile(player.x, player.y + 1.4, player.z, target, sk.color, 30, () => {
      if (sk.aoe) {
        spawnRingEffect(target.x, target.z, 4.5, sk.color, 0.4);
        monsters.filter((m) => m.alive && dist2D(target.x, target.z, m.x, m.z) <= 4.6).forEach((m) => applyDamageToMonster(m, sk.mult, true));
      } else {
        applyDamageToMonster(target, sk.mult, true);
      }
    });
  } else if (sk.aoe) {
    const cx = target && sk.range > 8 ? target.x : player.x;
    const cz = target && sk.range > 8 ? target.z : player.z;
    if (sk.id === 'frostnova') sound.frost();
    else if (sk.id === 'judgment') sound.thunder();
    else sound.sword();
    spawnRingEffect(cx, cz, sk.range > 8 ? 5.2 : sk.range, sk.color, 0.46);
    if (sk.id === 'judgment') spawnPillarEffect(cx, cz, sk.color, 0.5);
    const hitR = sk.range > 8 ? 5.5 : sk.range + 0.8;
    monsters.filter((m) => m.alive && dist2D(cx, cz, m.x, m.z) <= hitR).forEach((m) => applyDamageToMonster(m, sk.mult, true));
  }
  updateHud();
}

function triggerDodge() {
  if (!started || player.hp <= 0 || player.dodgeCd > 0) return;
  player.dodgeCd = 2.4;
  player.dodgeTime = 0.28;
  player.dodgeDirX = Math.sin(player.yaw);
  player.dodgeDirZ = Math.cos(player.yaw);
  sound.dodge();
  spawnRingEffect(player.x, player.z, 1.8, 0xfff0c2, 0.25);
}

function usePotion(kind) {
  if (!started || player.hp <= 0) return;
  if (kind === 'hp' && player.hpPot > 0 && player.hp < player.maxHp) {
    player.hpPot--;
    const amt = Math.round(player.maxHp * 0.55);
    player.hp = Math.min(player.maxHp, player.hp + amt);
    sound.potion();
    spawnFloatingNumber(player.x, player.y + 2.4, player.z, `+${amt} HP`, 'heal');
    saveProfile();
    updateHud();
  } else if (kind === 'mp' && player.mpPot > 0 && player.mp < player.maxMp) {
    player.mpPot--;
    const amt = Math.round(player.maxMp * 0.65);
    player.mp = Math.min(player.maxMp, player.mp + amt);
    sound.potion();
    spawnFloatingNumber(player.x, player.y + 2.4, player.z, `+${amt} MP`, 'gold');
    saveProfile();
    updateHud();
  }
}

function damagePlayer(rawDmg) {
  if (player.dodgeTime > 0 || player.hp <= 0) return;
  const dmg = Math.max(2, Math.round(rawDmg - player.def * 0.55));
  player.hp = Math.max(0, player.hp - dmg);
  spawnFloatingNumber(player.x, player.y + 2.2, player.z, `-${dmg}`, 'hurt');
  sound.hit(false);
  if (player.hp <= 0) {
    deathOverlay.classList.remove('hidden');
  }
  updateHud();
}

respawnBtn.addEventListener('click', () => {
  deathOverlay.classList.add('hidden');
  player.x = SPAWN_POINT.x;
  player.z = SPAWN_POINT.z;
  player.y = getWalkableHeight(player.x, player.z);
  player.hp = player.maxHp;
  player.mp = player.maxMp;
  sound.heal();
  spawnPillarEffect(player.x, player.z, 0x7effa6, 0.75);
  updateHud();
});

// --- NPC Interaction & Quests ---
function updateQuestUI() {
  const q = QUESTS[player.questIdx];
  if (!q) {
    questTitle.textContent = '모든 임무 완수!';
    questDesc.textContent = '베일헤이븐의 진정한 영웅이 되셨습니다. 자유롭게 사냥을 즐기세요.';
    questProgress.textContent = '★ 왕국의 수호자';
  } else if (!player.questAccepted) {
    questTitle.textContent = q.title;
    questDesc.textContent = '수호대장 마르쿠스와 대화하여 임무를 수락하세요.';
    questProgress.textContent = '보상 대기 중';
  } else {
    questTitle.textContent = q.title;
    questDesc.textContent = q.desc;
    questProgress.textContent = player.questCount >= q.need ? '완료! 마르쿠스에게 보고' : `진행도: ${player.questCount} / ${q.need}`;
  }

  // Update floating ! / ? markers above Commander Marcus
  const cmd = npcMeshes.find((n) => n.data.id === 'commander');
  if (cmd) {
    const marker = cmd.mesh.userData.marker;
    if (!q) marker.userData.setSymbol('', '#ffd659');
    else if (!player.questAccepted) marker.userData.setSymbol('!', '#ffd659');
    else if (player.questCount >= q.need) marker.userData.setSymbol('?', '#78ff9b');
    else marker.userData.setSymbol('', '#ffd659');
  }
}

function openNpcModal(npc) {
  sound.click();
  npcRole.textContent = npc.role;
  npcName.textContent = npc.name;
  npcGreeting.textContent = npc.greeting;
  npcBody.innerHTML = '';

  if (npc.id === 'commander') {
    const q = QUESTS[player.questIdx];
    if (!q) {
      npcBody.innerHTML = '<div class="shop-row"><div><strong>모든 왕국 임무를 완료했습니다!</strong><small>화룡 이그니스가 부활하면 다시 도전하세요.</small></div></div>';
    } else if (!player.questAccepted) {
      const btn = document.createElement('button');
      btn.className = 'gold-btn';
      btn.textContent = `임무 수락: ${q.title}`;
      btn.addEventListener('click', () => {
        player.questAccepted = true;
        player.questCount = 0;
        sound.questDone();
        updateQuestUI();
        saveProfile();
        showBanner(`새 임무: ${q.title}`);
        npcModal.classList.add('hidden');
      });
      npcBody.innerHTML = `<div class="shop-row"><div><strong>${q.title}</strong><small>${q.desc}</small></div></div>`;
      npcBody.appendChild(btn);
    } else if (player.questCount >= q.need) {
      const btn = document.createElement('button');
      btn.className = 'gold-btn';
      btn.textContent = `보상 받기 (+${q.xp} XP · +${q.gold} G)`;
      btn.addEventListener('click', () => {
        player.xp += q.xp;
        player.gold += q.gold;
        player.hpPot += q.potions;
        player.questIdx++;
        player.questAccepted = false;
        player.questCount = 0;
        sound.levelUp();
        while (player.xp >= xpForLevel(player.level)) {
          player.xp -= xpForLevel(player.level);
          player.level++;
          recalcPlayerStats(true);
        }
        updateQuestUI();
        updateHud();
        saveProfile();
        showBanner('임무 완료 보상 획득!');
        openNpcModal(npc);
      });
      npcBody.innerHTML = `<div class="shop-row"><div><strong>${q.title} 완료!</strong><small>보상: ${q.xp} XP, ${q.gold} 골드, 물약 ${q.potions}개</small></div></div>`;
      npcBody.appendChild(btn);
    } else {
      npcBody.innerHTML = `<div class="shop-row"><div><strong>${q.title}</strong><small>${q.desc} (${player.questCount}/${q.need})</small></div></div>`;
    }
  } else if (npc.id === 'healer') {
    const btn = document.createElement('button');
    btn.className = 'gold-btn';
    btn.textContent = '빛의 축복 받기 (HP·MP 무료 완전 회복)';
    btn.addEventListener('click', () => {
      player.hp = player.maxHp;
      player.mp = player.maxMp;
      sound.heal();
      spawnPillarEffect(player.x, player.z, 0x8dffb8, 0.8);
      spawnFloatingNumber(player.x, player.y + 2.5, player.z, '완전 회복!', 'heal');
      updateHud();
      npcModal.classList.add('hidden');
    });
    npcBody.appendChild(btn);
  } else {
    const items = npc.id === 'blacksmith' ? SHOP_ITEMS.slice(2) : SHOP_ITEMS.slice(0, 2);
    for (const item of items) {
      const price = item.id === 'weapon_upgrade'
        ? item.price + player.weaponLv * 35
        : item.id === 'armor_upgrade'
        ? item.price + player.armorLv * 32
        : item.price;
      const row = document.createElement('div');
      row.className = 'shop-row';
      row.innerHTML = `<div><strong>${item.icon} ${item.name}</strong><small>${item.desc}</small></div>`;
      const buy = document.createElement('button');
      buy.className = 'buy-btn';
      buy.textContent = `${price} G`;
      buy.addEventListener('click', () => {
        if (player.gold < price) {
          spawnFloatingNumber(player.x, player.y + 2.4, player.z, '골드 부족', 'hurt');
          return;
        }
        player.gold -= price;
        if (item.id === 'hp_potion') player.hpPot++;
        else if (item.id === 'mp_potion') player.mpPot++;
        else if (item.id === 'weapon_upgrade') player.weaponLv++;
        else if (item.id === 'armor_upgrade') player.armorLv++;
        recalcPlayerStats(false);
        sound.coin();
        showBanner(`${item.name} 획득!`);
        saveProfile();
        updateHud();
        openNpcModal(npc);
      });
      row.appendChild(buy);
      npcBody.appendChild(row);
    }
  }
  npcModal.classList.remove('hidden');
}

function openCharModal() {
  const cls = CLASSES[player.classId];
  charTitle.textContent = `${player.name} · Lv.${player.level} ${cls.name}`;
  charStats.innerHTML = `
    <div class="stat-cell">최대 HP<b>${player.maxHp}</b></div>
    <div class="stat-cell">최대 MP<b>${player.maxMp}</b></div>
    <div class="stat-cell">공격력<b>${player.atk}</b></div>
    <div class="stat-cell">방어력<b>${player.def}</b></div>
    <div class="stat-cell">치명타 확률<b>${Math.round(player.crit * 100)}%</b></div>
    <div class="stat-cell">강화 단계<b>무기 +${player.weaponLv} / 갑옷 +${player.armorLv}</b></div>
  `;
  charModal.classList.remove('hidden');
}

function interact() {
  if (!started) return;
  if (nearLoot) {
    collectLoot(nearLoot);
    return;
  }
  if (nearNpc) {
    openNpcModal(nearNpc);
  }
}

function collectLoot(item) {
  player.gold += item.gold;
  if (item.potion) player.hpPot += item.potion;
  sound.coin();
  spawnFloatingNumber(item.x, item.y + 1.4, item.z, `+${item.gold}G${item.potion ? ' 🧪' : ''}`, 'gold');
  scene.remove(item.mesh);
  const idx = lootItems.indexOf(item);
  if (idx >= 0) lootItems.splice(idx, 1);
  saveProfile();
  updateHud();
}

// --- HUD & Minimap Update ---
function updateHud() {
  hudName.textContent = player.name;
  hudLevel.textContent = `Lv.${player.level}`;
  hudHpFill.style.width = `${(player.hp / Math.max(1, player.maxHp)) * 100}%`;
  hudHpText.textContent = `${Math.round(player.hp)} / ${player.maxHp}`;
  hudMpFill.style.width = `${(player.mp / Math.max(1, player.maxMp)) * 100}%`;
  hudMpText.textContent = `${Math.round(player.mp)} / ${player.maxMp}`;
  hudXpFill.style.width = `${clamp((player.xp / xpForLevel(player.level)) * 100, 0, 100)}%`;
  hudGold.textContent = player.gold;
  hudHpPot.textContent = player.hpPot;
  hudMpPot.textContent = player.mpPot;
  barHpPot.textContent = player.hpPot;
  barMpPot.textContent = player.mpPot;

  const onlineCount = 1 + remotePlayers.size + (net.mode === 'online' ? 0 : ais.length);
  hudOnline.textContent = `👥 ${onlineCount}`;

  // Target frame
  const target = targetMonsterId ? monsters.find((m) => m.id === targetMonsterId && m.alive) : null;
  if (target) {
    const def = MONSTER_TYPES[target.type];
    targetFrame.classList.remove('hidden');
    targetName.textContent = def.name;
    targetLv.textContent = `Lv.${def.level}`;
    targetHpFill.style.width = `${(target.hp / Math.max(1, target.maxHp)) * 100}%`;
    targetHpText.textContent = `${Math.round(target.hp)} / ${target.maxHp}`;
  } else {
    targetFrame.classList.add('hidden');
  }

  // Cooldown overlays
  const cls = CLASSES[player.classId];
  cls.skills.forEach((sk, i) => {
    const el = document.getElementById(`cd-skill-${i}`);
    if (!el) return;
    if (player.skillCds[i] > 0) {
      el.classList.add('active');
      el.textContent = player.skillCds[i].toFixed(1);
    } else {
      el.classList.remove('active');
      el.textContent = '';
    }
  });
  if (player.dodgeCd > 0) {
    cdDodge.classList.add('active');
    cdDodge.textContent = player.dodgeCd.toFixed(1);
  } else {
    cdDodge.classList.remove('active');
    cdDodge.textContent = '';
  }
}

function drawMinimap() {
  const ctx = minimapCtx;
  const w = minimapCanvas.width;
  const r = w / 2;
  const scale = 1.02; // world units per px

  ctx.clearRect(0, 0, w, w);
  ctx.save();
  ctx.beginPath();
  ctx.arc(r, r, r, 0, Math.PI * 2);
  ctx.clip();

  // Meadow backdrop
  ctx.fillStyle = '#5f9e52';
  ctx.fillRect(0, 0, w, w);

  const toMap = (wx, wz) => [r + (wx - player.x) * scale, r + (wz - player.z) * scale];

  // Whispering Forest tint (west)
  ctx.fillStyle = 'rgba(42, 92, 48, 0.7)';
  const [fx, fz] = toMap(-50, 2);
  ctx.beginPath();
  ctx.arc(fx, fz, 26 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Silver River
  ctx.strokeStyle = '#48b2e3';
  ctx.lineWidth = RIVER_HALF_WIDTH * 2 * scale;
  ctx.beginPath();
  for (let wz = -95; wz <= 95; wz += 6) {
    const [mx, mz] = toMap(RIVER_CENTER_X(wz), wz);
    if (wz === -95) ctx.moveTo(mx, mz);
    else ctx.lineTo(mx, mz);
  }
  ctx.stroke();

  // Town cobbled circle & wall ring
  const [tx, tz] = toMap(0, 0);
  ctx.fillStyle = '#cfc5b0';
  ctx.beginPath();
  ctx.arc(tx, tz, TOWN_WALL_RADIUS * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#736c60';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Boss Arena ring
  const [bx, bz] = toMap(0, -68);
  ctx.fillStyle = 'rgba(130, 82, 66, 0.75)';
  ctx.beginPath();
  ctx.arc(bx, bz, 16 * scale, 0, Math.PI * 2);
  ctx.fill();

  // NPCs (green dots)
  ctx.fillStyle = '#6dff8f';
  for (const n of NPCS) {
    const [mx, mz] = toMap(n.x, n.z);
    ctx.beginPath();
    ctx.arc(mx, mz, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Monsters (orange/red dots, bigger star for boss)
  for (const m of monsters) {
    if (!m.alive) continue;
    const [mx, mz] = toMap(m.x, m.z);
    if (m.type === 'boss') {
      ctx.fillStyle = '#ff4d2e';
      ctx.beginPath();
      ctx.arc(mx, mz, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffe375';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ff8c61';
      ctx.beginPath();
      ctx.arc(mx, mz, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Other adventurers (cyan dots)
  ctx.fillStyle = '#66d6ff';
  const others = net.mode === 'online' ? [...remotePlayers.values()].map((e) => e.data) : ais;
  for (const a of others) {
    const [mx, mz] = toMap(a.x, a.z);
    ctx.beginPath();
    ctx.arc(mx, mz, 3.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player arrow at center
  ctx.translate(r, r);
  ctx.rotate(-player.yaw + Math.PI);
  ctx.fillStyle = '#ffe47a';
  ctx.strokeStyle = '#1b1d24';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -6.5);
  ctx.lineTo(5, 5.5);
  ctx.lineTo(0, 2.8);
  ctx.lineTo(-5, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// --- Input Listeners ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener('keydown', (e) => {
  if (document.activeElement === chatInput || document.activeElement === nameInput) {
    if (e.key === 'Escape') {
      document.activeElement.blur();
    }
    return;
  }
  const k = e.key.toLowerCase();
  if (k === 'enter' && started) {
    e.preventDefault();
    chatInput.focus();
    return;
  }
  if (k === 'escape') {
    npcModal.classList.add('hidden');
    charModal.classList.add('hidden');
    helpModal.classList.add('hidden');
    return;
  }
  keys.add(k);
  if (!started) return;

  if (k === ' ') {
    e.preventDefault();
    triggerDodge();
  } else if (k === '1') triggerSkill(0);
  else if (k === '2') triggerSkill(1);
  else if (k === '3') triggerSkill(2);
  else if (k === '4') triggerSkill(3);
  else if (k === 'f') basicAttack();
  else if (k === 'q') usePotion('hp');
  else if (k === 'r') usePotion('mp');
  else if (k === 'e') interact();
  else if (k === 'tab') {
    e.preventDefault();
    cycleTarget();
  } else if (k === 'i') {
    if (charModal.classList.contains('hidden')) openCharModal();
    else charModal.classList.add('hidden');
  } else if (k === 'm') {
    const muted = sound.toggleMute();
    document.getElementById('btn-mute').textContent = muted ? '🔇' : '🔊';
  }
});

window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

canvas.addEventListener('pointerdown', (e) => {
  if (!started) return;
  sound.unlock();
  cam.dragging = true;
  cam.movedDist = 0;
  cam.lastX = e.clientX;
  cam.lastY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (!cam.dragging || !started) return;
  const dx = e.clientX - cam.lastX;
  const dy = e.clientY - cam.lastY;
  cam.lastX = e.clientX;
  cam.lastY = e.clientY;
  cam.movedDist += Math.hypot(dx, dy);
  cam.yaw -= dx * 0.0068;
  cam.pitch = clamp(cam.pitch + dy * 0.0055, 0.16, 1.15);
});

window.addEventListener('pointerup', (e) => {
  if (!cam.dragging) return;
  cam.dragging = false;
  if (!started || e.target !== canvas || cam.movedDist > 7) return;
  if (e.button === 0) {
    // Raycast click to target monster or NPC
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const liveRoots = monsters.filter((m) => m.alive).map((m) => m.mesh);
    const hits = raycaster.intersectObjects(liveRoots, true);
    if (hits.length > 0) {
      let obj = hits[0].object;
      while (obj && !liveRoots.includes(obj)) obj = obj.parent;
      const found = monsters.find((m) => m.mesh === obj);
      if (found) targetMonsterId = found.id;
    }
    basicAttack();
  }
});

canvas.addEventListener('wheel', (e) => {
  if (!started) return;
  cam.dist = clamp(cam.dist + e.deltaY * 0.012, 7.5, 25);
}, { passive: true });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// HUD button bindings
document.getElementById('btn-basic').addEventListener('click', () => basicAttack());
document.getElementById('btn-dodge').addEventListener('click', () => triggerDodge());
document.getElementById('btn-hppot').addEventListener('click', () => usePotion('hp'));
document.getElementById('btn-mppot').addEventListener('click', () => usePotion('mp'));
document.getElementById('btn-char').addEventListener('click', () => openCharModal());
document.getElementById('btn-mute').addEventListener('click', () => {
  sound.unlock();
  const muted = sound.toggleMute();
  document.getElementById('btn-mute').textContent = muted ? '🔇' : '🔊';
});
document.getElementById('btn-help').addEventListener('click', () => helpModal.classList.remove('hidden'));
npcClose.addEventListener('click', () => npcModal.classList.add('hidden'));
charClose.addEventListener('click', () => charModal.classList.add('hidden'));
helpClose.addEventListener('click', () => helpModal.classList.add('hidden'));
document.getElementById('mobile-interact').addEventListener('click', () => interact());

document.getElementById('btn-save-reset').addEventListener('click', () => {
  localStorage.removeItem(SAVE_KEY);
  location.reload();
});
document.getElementById('btn-reconnect').addEventListener('click', () => {
  net.connect({ name: player.name, classId: player.classId, level: player.level });
  charModal.classList.add('hidden');
});

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  chatInput.value = '';
  chatInput.blur();
  if (!text) return;
  if (net.mode === 'online') {
    net.send({ type: 'chat', text });
  } else {
    addChat(player.name, text);
  }
});

// Mobile virtual joystick
const joystick = document.getElementById('joystick');
const joyKnob = document.getElementById('joy-knob');
let joyId = null;
joystick.addEventListener('pointerdown', (e) => {
  joyId = e.pointerId;
  joystick.setPointerCapture(joyId);
});
joystick.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joyId) return;
  const rect = joystick.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clamp((e.clientX - cx) / 36, -1, 1);
  const dy = clamp((e.clientY - cy) / 36, -1, 1);
  joyVec.x = dx;
  joyVec.y = dy;
  joyKnob.style.transform = `translate(${dx * 26}px, ${dy * 26}px)`;
});
const endJoy = () => {
  joyId = null;
  joyVec.x = 0;
  joyVec.y = 0;
  joyKnob.style.transform = 'translate(0, 0)';
};
joystick.addEventListener('pointerup', endJoy);
joystick.addEventListener('pointercancel', endJoy);

// --- Main Loop ---
let prevTime = performance.now();
let minimapTick = 0;
let hudTick = 0;

function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - prevTime) / 1000);
  prevTime = now;
  const elapsed = now * 0.001;

  // Banner timer
  if (bannerTimer > 0) {
    bannerTimer -= dt;
    if (bannerTimer <= 0) bannerToast.classList.add('hidden');
  }

  // Update AI adventurers when offline
  if (net.mode !== 'online') {
    updateAIAdventurers(ais, dt, monsters, {
      onChat(name, line) {
        if (started) addChat(name, line);
      },
      onAttack(ai, target) {
        const m = aiMeshes.get(ai.id);
        if (m) m.userData.swingT = 1;
        if (target.alive && Math.hypot(ai.x - player.x, ai.z - player.z) < 42) {
          target.hp = Math.max(0, target.hp - Math.round(ai.atk * 0.45));
          target.mesh.userData.hitFlash = 0.8;
          if (target.hp <= 0) handleMonsterDeath(target, false);
        }
      },
    });
    for (const ai of ais) {
      const m = aiMeshes.get(ai.id);
      if (!m) continue;
      m.visible = true;
      m.position.set(ai.x, ai.y, ai.z);
      m.rotation.y = ai.yaw;
      animateHero(m, dt, elapsed, ai.isMoving);
    }
  } else {
    for (const m of aiMeshes.values()) m.visible = false;
    for (const entry of remotePlayers.values()) {
      const p = entry.data;
      entry.mesh.position.x += (p.x - entry.mesh.position.x) * Math.min(1, dt * 10);
      entry.mesh.position.z += (p.z - entry.mesh.position.z) * Math.min(1, dt * 10);
      entry.mesh.position.y += (p.y - entry.mesh.position.y) * Math.min(1, dt * 10);
      entry.mesh.rotation.y = angleLerp(entry.mesh.rotation.y, p.yaw, Math.min(1, dt * 10));
      animateHero(entry.mesh, dt, elapsed, p.isMoving, p.isDodging);
    }
  }

  // Title screen scenic orbit camera around Valehaven Castle Keep & Square
  if (!started) {
    world.update(dt, elapsed, { x: 0, z: -2 });
    const ang = elapsed * 0.12 + 0.35;
    camera.position.set(Math.sin(ang) * 44, 14 + Math.sin(elapsed * 0.3) * 1.2, Math.cos(ang) * 42 + 4);
    camera.lookAt(0, 7.5, -6);
    renderer.render(scene, camera);
    return;
  }

  // --- Player cooldowns & regen ---
  player.basicCd = Math.max(0, player.basicCd - dt);
  player.dodgeCd = Math.max(0, player.dodgeCd - dt);
  player.dodgeTime = Math.max(0, player.dodgeTime - dt);
  for (let i = 0; i < 4; i++) player.skillCds[i] = Math.max(0, player.skillCds[i] - dt);

  if (player.defBuffTimer > 0) {
    player.defBuffTimer -= dt;
    if (player.defBuffTimer <= 0) recalcPlayerStats(false);
  }
  if (player.speedBuffTimer > 0) {
    player.speedBuffTimer -= dt;
    if (player.speedBuffTimer <= 0) recalcPlayerStats(false);
  }

  if (player.hp > 0) {
    const inTown = Math.hypot(player.x, player.z) < 25;
    player.mp = Math.min(player.maxMp, player.mp + dt * (inTown ? 10 : 4.2));
    if (inTown) player.hp = Math.min(player.maxHp, player.hp + dt * 9);
  }

  // --- Player Movement ---
  if (player.hp > 0) {
    if (player.dodgeTime > 0) {
      const ds = 18 * dt;
      const next = resolveCollision(player.x + player.dodgeDirX * ds, player.z + player.dodgeDirZ * ds, 0.65);
      player.x = next.x;
      player.z = next.z;
      player.isMoving = true;
    } else {
      let ix = joyVec.x;
      let iz = joyVec.y;
      if (keys.has('w') || keys.has('arrowup')) iz -= 1;
      if (keys.has('s') || keys.has('arrowdown')) iz += 1;
      if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
      if (keys.has('d') || keys.has('arrowright')) ix += 1;

      const len = Math.hypot(ix, iz);
      if (len > 0.05) {
        ix /= Math.max(1, len);
        iz /= Math.max(1, len);
        // Move relative to camera yaw
        const sin = Math.sin(cam.yaw);
        const cos = Math.cos(cam.yaw);
        const wx = ix * cos + iz * sin;
        const wz = -ix * sin + iz * cos;
        const next = resolveCollision(player.x + wx * player.speed * dt, player.z + wz * player.speed * dt, 0.65);
        player.x = next.x;
        player.z = next.z;
        player.yaw = angleLerp(player.yaw, Math.atan2(wx, wz), Math.min(1, dt * 13));
        player.isMoving = true;
        player.stepTimer -= dt;
        if (player.stepTimer <= 0) {
          player.stepTimer = 0.34;
          sound.step();
        }
      } else {
        player.isMoving = false;
      }
    }
  }
  player.y = getWalkableHeight(player.x, player.z);
  player.mesh.position.set(player.x, player.y, player.z);
  player.mesh.rotation.y = player.yaw;
  animateHero(player.mesh, dt, elapsed, player.isMoving, player.dodgeTime > 0);
  player.mesh.userData.plate.userData.updatePlate(player.hp / Math.max(1, player.maxHp), player.name, player.level);

  // Sync local state to server
  if (net.mode === 'online') {
    net.sendState({
      x: player.x,
      z: player.z,
      yaw: player.yaw,
      hp: player.hp,
      maxHp: player.maxHp,
      level: player.level,
      isMoving: player.isMoving,
      isDodging: player.dodgeTime > 0,
    });
  }

  // Region banner check
  const region = getRegionAt(player.x, player.z);
  if (region.id !== lastRegionId) {
    lastRegionId = region.id;
    hudRegion.textContent = region.name;
    showBanner(region.name);
  }

  // --- Local Monsters AI (offline/hybrid mode) ---
  for (const m of monsters) {
    const def = MONSTER_TYPES[m.type];
    if (net.mode !== 'online') {
      if (!m.alive) {
        m.respawnTimer -= dt;
        if (m.respawnTimer <= 0) {
          m.alive = true;
          m.hp = def.hp;
          m.x = m.homeX;
          m.z = m.homeZ;
          m.y = getWalkableHeight(m.x, m.z);
          m.mesh.visible = true;
        }
        continue;
      }

      m.atkCd = Math.max(0, m.atkCd - dt);
      const dPlayer = player.hp > 0 ? dist2D(m.x, m.z, player.x, player.z) : 999;
      const dHome = dist2D(m.x, m.z, m.homeX, m.homeZ);

      if (dPlayer < def.aggro && (dHome < 26 || def.isBoss)) {
        m.yaw = angleLerp(m.yaw, Math.atan2(player.x - m.x, player.z - m.z), Math.min(1, dt * 7));
        if (dPlayer > def.range * 0.85) {
          const step = def.speed * dt;
          const next = resolveCollision(
            m.x + ((player.x - m.x) / dPlayer) * step,
            m.z + ((player.z - m.z) / dPlayer) * step,
            def.isBoss ? 1.8 : 0.7
          );
          m.x = next.x;
          m.z = next.z;
          m.isMoving = true;
        } else {
          m.isMoving = false;
          if (m.atkCd <= 0) {
            m.atkCd = def.isBoss ? 1.8 : 1.45;
            damagePlayer(def.atk);
          }
        }
        if (def.isBoss) {
          m.bossSlamCd -= dt;
          if (m.bossSlamCd <= 0) {
            m.bossSlamCd = 7.2;
            spawnBossTelegraph(m.x, m.z, 9.2, Math.round(def.atk * 1.45));
          }
        }
      } else if (dHome > 1.2) {
        m.yaw = angleLerp(m.yaw, Math.atan2(m.homeX - m.x, m.homeZ - m.z), Math.min(1, dt * 5));
        const step = def.speed * 0.65 * dt;
        m.x += ((m.homeX - m.x) / dHome) * step;
        m.z += ((m.homeZ - m.z) / dHome) * step;
        m.isMoving = true;
      } else {
        m.isMoving = false;
        if (m.hp < m.maxHp) m.hp = Math.min(m.maxHp, m.hp + def.hp * 0.08 * dt);
      }
      m.y = getWalkableHeight(m.x, m.z);
    }

    if (m.alive) {
      m.mesh.position.set(m.x, m.y, m.z);
      m.mesh.rotation.y = m.yaw;
      m.mesh.userData.targetRing.visible = m.id === targetMonsterId;
      m.mesh.userData.plate.userData.updatePlate(m.hp / Math.max(1, m.maxHp));
      animateMonster(m.mesh, dt, elapsed, m.isMoving);
    }
  }

  // --- Loot auto-collect & bob ---
  nearLoot = null;
  for (let i = lootItems.length - 1; i >= 0; i--) {
    const it = lootItems[i];
    it.age += dt;
    it.mesh.userData.gem.rotation.y += dt * 0.8;
    it.mesh.userData.gem.position.y = 0.16 + Math.sin(elapsed * 2.2 + i) * 0.025;
    const d = dist2D(player.x, player.z, it.x, it.z);
    if (d < 2.2) {
      collectLoot(it);
    } else if (d < 4.5 && !nearLoot) {
      nearLoot = it;
    } else if (it.age > 45) {
      scene.remove(it.mesh);
      lootItems.splice(i, 1);
    }
  }

  // --- Nearby NPC prompt ---
  nearNpc = null;
  let bestNpcD = 4.5;
  for (const n of NPCS) {
    const d = dist2D(player.x, player.z, n.x, n.z);
    if (d < bestNpcD) {
      bestNpcD = d;
      nearNpc = n;
    }
  }
  if (nearLoot) {
    interactPrompt.classList.remove('hidden');
    interactText.textContent = '전리품 줍기';
  } else if (nearNpc) {
    interactPrompt.classList.remove('hidden');
    interactText.textContent = `${nearNpc.name}와 대화`;
  } else {
    interactPrompt.classList.add('hidden');
  }

  // --- Projectiles ---
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.life -= dt;
    if (pr.life <= 0 || !pr.target.alive) {
      scene.remove(pr.mesh);
      projectiles.splice(i, 1);
      continue;
    }
    const tx = pr.target.x;
    const ty = pr.target.y + 1.2;
    const tz = pr.target.z;
    const dx = tx - pr.x;
    const dy = ty - pr.y;
    const dz = tz - pr.z;
    const d = Math.hypot(dx, dy, dz);
    if (d < 0.85) {
      pr.onHit?.();
      scene.remove(pr.mesh);
      projectiles.splice(i, 1);
      continue;
    }
    pr.x += (dx / d) * pr.speed * dt;
    pr.y += (dy / d) * pr.speed * dt;
    pr.z += (dz / d) * pr.speed * dt;
    pr.mesh.position.set(pr.x, pr.y, pr.z);
    pr.mesh.rotation.y += dt * 8;
  }

  // --- Visual Effects ---
  for (let i = effects.length - 1; i >= 0; i--) {
    const fx = effects[i];
    fx.t += dt;
    const u = clamp(fx.t / fx.dur, 0, 1);
    if (fx.kind === 'ring') {
      const s = 0.5 + u * fx.maxRadius;
      fx.mesh.scale.set(s, s, 1);
      fx.mesh.material.opacity = (1 - u) * 0.9;
    } else if (fx.kind === 'pillar') {
      fx.mesh.scale.set(1 + u * 0.35, 1, 1 + u * 0.35);
      fx.mesh.material.opacity = (1 - u) * 0.55;
    } else if (fx.kind === 'meteor') {
      fx.mesh.position.set(
        fx.sx + (fx.tx - fx.sx) * u,
        fx.sy + (fx.ty - fx.sy) * u * u,
        fx.sz + (fx.tz - fx.sz) * u
      );
      fx.mesh.rotation.x += dt * 6;
      if (u >= 1) fx.onImpact?.();
    } else if (fx.kind === 'telegraph') {
      const r = Math.max(0.1, u * fx.radius);
      fx.mesh.scale.set(r, r, 1);
      if (u >= 1) {
        scene.remove(fx.outer);
        spawnRingEffect(fx.x, fx.z, fx.radius + 0.8, 0xff5522, 0.45);
        sound.thunder();
        if (dist2D(player.x, player.z, fx.x, fx.z) <= fx.radius) {
          damagePlayer(fx.dmg);
        }
      }
    }
    if (u >= 1) {
      scene.remove(fx.mesh);
      effects.splice(i, 1);
    }
  }

  // --- Camera Follow (pulls in gently if straddling the castle wall ring) ---
  let effDist = cam.dist;
  const playerR = Math.hypot(player.x, player.z);
  const wantCamX = player.x + Math.sin(cam.yaw) * Math.cos(cam.pitch) * effDist;
  const wantCamZ = player.z + Math.cos(cam.yaw) * Math.cos(cam.pitch) * effDist;
  const camR = Math.hypot(wantCamX, wantCamZ);
  if (playerR < 22.8 && camR > 22.8) {
    // Keep camera neatly inside the sunlit town courtyard when standing near the gatehouse
    const scaleIn = 0.72;
    effDist = Math.max(5.8, effDist * scaleIn);
  }
  const camX = player.x + Math.sin(cam.yaw) * Math.cos(cam.pitch) * effDist;
  const camZ = player.z + Math.cos(cam.yaw) * Math.cos(cam.pitch) * effDist;
  const rawCamY = player.y + Math.sin(cam.pitch) * effDist + 1.8;
  const floorY = getWalkableHeight(camX, camZ) + 1.1;
  camera.position.set(camX, Math.max(rawCamY, floorY), camZ);
  camera.lookAt(player.x, player.y + 1.55, player.z - Math.cos(cam.yaw) * 1.4);

  world.update(dt, elapsed, player);

  // Throttled HUD & Minimap updates
  hudTick += dt;
  if (hudTick > 0.08) {
    hudTick = 0;
    updateHud();
  }
  minimapTick += dt;
  if (minimapTick > 0.09) {
    minimapTick = 0;
    drawMinimap();
  }

  renderer.render(scene, camera);
}

requestAnimationFrame(tick);
