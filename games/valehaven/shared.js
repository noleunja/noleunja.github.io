// Shared world constants, terrain math, classes, monsters, quests, and items.

export const WORLD_RADIUS = 110;
export const RIVER_CENTER_X = (z) => 38 + Math.sin(z * 0.048) * 9 + Math.cos(z * 0.022) * 4;
export const RIVER_HALF_WIDTH = 6.2;
export const BRIDGE_Z = 0;
export const BRIDGE_HALF_WIDTH = 4.6;

export const SPAWN_POINT = { x: 0, z: 12.2 };

// Deterministic pseudo-random helper for identical world layout on server & client.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function dist2D(ax, az, bx, bz) {
  return Math.hypot(ax - bx, az - bz);
}

export function angleLerp(a, b, t) {
  let diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return a + diff * t;
}

// Flat plateau for Valehaven castle town, gently rolling meadows, river channel, elevated northern shrine.
export function getTerrainHeight(x, z) {
  const r = Math.hypot(x, z);

  // Subtle rolling hills outside the town core
  const hillNoise =
    Math.sin(x * 0.042) * Math.cos(z * 0.038) * 1.9 +
    Math.sin((x + z) * 0.025) * 1.4 +
    Math.cos(x * 0.09 - z * 0.07) * 0.45;

  const townFlat = 1 - smoothstep(18, 34, r);
  let h = hillNoise * (1 - townFlat * 0.96);

  // Slight elevation for the castle keep terrace at north side of town
  const keepDist = Math.hypot(x, z + 15);
  h += (1 - smoothstep(10, 20, keepDist)) * 0.7;

  // Elevated northern boss sanctuary arena
  const arenaDist = Math.hypot(x, z + 68);
  const arenaFactor = 1 - smoothstep(18, 34, arenaDist);
  const arenaLift = 3.2;
  // Ramp from town north gate (0, -28) up to shrine (0, -52)
  const rampMask = (1 - smoothstep(5, 11, Math.abs(x))) * smoothstep(-25, -48, z) * (1 - smoothstep(-50, -58, z));
  h = lerp(h, arenaLift, arenaFactor * 0.94);
  if (rampMask > 0.01 && z < -25 && z > -56) {
    const rampH = lerp(0.15, arenaLift, smoothstep(-25, -50, z));
    h = Math.max(h, lerp(h, rampH, rampMask));
  }

  // Gentle slope toward outer mountain ring
  const outerRim = smoothstep(82, 112, r);
  h += outerRim * 11.5;

  // Carve river basin (except smooth deck height under the bridge)
  const rx = RIVER_CENTER_X(z);
  const rd = Math.abs(x - rx);
  const riverFactor = 1 - smoothstep(RIVER_HALF_WIDTH * 0.55, RIVER_HALF_WIDTH + 5.5, rd);
  if (riverFactor > 0) {
    h = lerp(h, -1.75, riverFactor);
  }

  // Keep roads reasonably gentle
  const mainRoadNS = 1 - smoothstep(2.6, 6.2, Math.abs(x));
  const roadSouthFlat = mainRoadNS * smoothstep(20, 32, z) * (1 - smoothstep(64, 78, z));
  if (roadSouthFlat > 0) {
    h = lerp(h, Math.max(0.05, h * 0.65), roadSouthFlat * 0.45);
  }

  // Keep bridge approaches level with deck y = 0.55
  const bridgeApproach =
    (1 - smoothstep(BRIDGE_HALF_WIDTH + 1.5, BRIDGE_HALF_WIDTH + 6, Math.abs(z - BRIDGE_Z))) *
    (1 - smoothstep(RIVER_HALF_WIDTH + 1.5, RIVER_HALF_WIDTH + 7, rd));
  if (bridgeApproach > 0 && rd > RIVER_HALF_WIDTH - 1.5) {
    h = lerp(h, 0.35, bridgeApproach * 0.75);
  }

  return h;
}

export const WATER_LEVEL = -0.35;

export function getWalkableHeight(x, z) {
  const rx = RIVER_CENTER_X(z);
  const rd = Math.abs(x - rx);
  // Stone arched bridge deck
  if (Math.abs(z - BRIDGE_Z) <= BRIDGE_HALF_WIDTH - 0.35 && rd <= RIVER_HALF_WIDTH + 2.8) {
    const t = clamp(rd / (RIVER_HALF_WIDTH + 2.8), 0, 1);
    const arch = Math.cos(t * Math.PI * 0.5) * 1.15 + 0.35;
    return Math.max(getTerrainHeight(x, z), arch);
  }
  return getTerrainHeight(x, z);
}

export function isOnBridge(x, z) {
  const rx = RIVER_CENTER_X(z);
  return Math.abs(z - BRIDGE_Z) <= BRIDGE_HALF_WIDTH - 0.25 && Math.abs(x - rx) <= RIVER_HALF_WIDTH + 3.0;
}

export function isInWater(x, z) {
  if (isOnBridge(x, z)) return false;
  return getTerrainHeight(x, z) < WATER_LEVEL - 0.2;
}

export const REGIONS = [
  { id: 'town', name: '베일헤이븐 성채 광장', cx: 0, cz: 0, radius: 29, color: '#e8c477' },
  { id: 'meadow', name: '황금 밀밭', cx: -2, cz: 48, radius: 28, color: '#d7c861' },
  { id: 'forest', name: '속삭이는 숲', cx: -46, cz: 4, radius: 32, color: '#6dbf73' },
  { id: 'river', name: '은빛 강변', cx: 40, cz: 2, radius: 24, color: '#6fbce0' },
  { id: 'ruins', name: '고대 성소 유적', cx: 0, cz: -46, radius: 18, color: '#a8b0c4' },
  { id: 'dragon', name: '화룡의 봉우리', cx: 0, cz: -68, radius: 24, color: '#e87654' },
  { id: 'east', name: '동부 초원 구릉', cx: 64, cz: -14, radius: 30, color: '#8ac770' },
];

export function getRegionAt(x, z) {
  if (Math.hypot(x, z) < 28) return REGIONS[0];
  if (Math.hypot(x, z + 68) < 22) return REGIONS[5];
  if (Math.hypot(x, z + 46) < 16) return REGIONS[4];
  if (Math.abs(x - RIVER_CENTER_X(z)) < 11) return REGIONS[3];
  if (x < -24 && Math.abs(z) < 38) return REGIONS[2];
  if (z > 24 && Math.abs(x) < 34) return REGIONS[1];
  if (x > 46) return REGIONS[6];
  return REGIONS[1];
}

// World static circular colliders (buildings, fountain, towers, windmill, shrine pillars).
export const STATIC_COLLIDERS = [
  // Central fountain
  { x: 0, z: 4, r: 3.1, kind: 'fountain' },
  // Castle Keep (north side of town square)
  { x: 0, z: -17, r: 7.4, kind: 'keep' },
  { x: -7.5, z: -12.5, r: 2.3, kind: 'tower' },
  { x: 7.5, z: -12.5, r: 2.3, kind: 'tower' },
  // Town cottages & forge
  { x: -16, z: -2, r: 4.1, kind: 'house' },
  { x: -17, z: 12, r: 4.0, kind: 'house' },
  { x: 16, z: -1, r: 4.2, kind: 'house' },
  { x: 17, z: 13, r: 3.8, kind: 'forge' },
  // Market stalls
  { x: -8.5, z: 11.5, r: 2.1, kind: 'stall' },
  { x: 8.5, z: 11.5, r: 2.1, kind: 'stall' },
  // Gatehouse side pillars (South gate, North path, West gate, East gate)
  { x: -6.5, z: 24.5, r: 2.1, kind: 'gate' },
  { x: 6.5, z: 24.5, r: 2.1, kind: 'gate' },
  { x: -6.5, z: -24.5, r: 2.1, kind: 'gate' },
  { x: 6.5, z: -24.5, r: 2.1, kind: 'gate' },
  { x: -24.5, z: -5.5, r: 2.1, kind: 'gate' },
  { x: -24.5, z: 5.5, r: 2.1, kind: 'gate' },
  { x: 24.5, z: -5.5, r: 2.1, kind: 'gate' },
  { x: 24.5, z: 5.5, r: 2.1, kind: 'gate' },
  // Windmill in southern golden wheat meadow
  { x: -16, z: 42, r: 3.3, kind: 'windmill' },
  // Shrine pillars around northern boss arena
  { x: -14, z: -60, r: 1.4, kind: 'pillar' },
  { x: 14, z: -60, r: 1.4, kind: 'pillar' },
  { x: -16, z: -72, r: 1.4, kind: 'pillar' },
  { x: 16, z: -72, r: 1.4, kind: 'pillar' },
  { x: -9, z: -81, r: 1.4, kind: 'pillar' },
  { x: 9, z: -81, r: 1.4, kind: 'pillar' },
];

// Deterministic wall segments (circular arc openings at gates).
export const TOWN_WALL_RADIUS = 24.8;
export const TOWN_GATE_ANGLES = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]; // East, South, West, North

export function resolveCollision(x, z, entityRadius = 0.65) {
  let nx = x;
  let nz = z;

  // Keep inside world valley
  const r = Math.hypot(nx, nz);
  const maxR = 88;
  if (r > maxR) {
    nx = (nx / r) * maxR;
    nz = (nz / r) * maxR;
  }

  // Softly prevent wading deep off-bridge into river center
  if (!isOnBridge(nx, nz)) {
    const rx = RIVER_CENTER_X(nz);
    const dx = nx - rx;
    const minDist = RIVER_HALF_WIDTH - 1.2;
    if (Math.abs(dx) < minDist) {
      nx = rx + (dx >= 0 ? minDist : -minDist);
    }
  }

  // Circular static colliders
  for (let i = 0; i < STATIC_COLLIDERS.length; i++) {
    const c = STATIC_COLLIDERS[i];
    const dx = nx - c.x;
    const dz = nz - c.z;
    const d = Math.hypot(dx, dz);
    const minD = c.r + entityRadius;
    if (d < minD) {
      if (d < 0.001) {
        nx = c.x + minD;
      } else {
        nx = c.x + (dx / d) * minD;
        nz = c.z + (dz / d) * minD;
      }
    }
  }

  // Curtain wall ring around Valehaven town (with 4 wide gate openings)
  const wr = Math.hypot(nx, nz);
  const wallHalfThick = 1.15;
  if (Math.abs(wr - TOWN_WALL_RADIUS) < wallHalfThick + entityRadius) {
    const ang = Math.atan2(nz, nx);
    let nearGate = false;
    for (let i = 0; i < TOWN_GATE_ANGLES.length; i++) {
      let diff = Math.abs(((ang - TOWN_GATE_ANGLES[i] + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (diff < 0.23) {
        nearGate = true;
        break;
      }
    }
    if (!nearGate) {
      const targetR = wr < TOWN_WALL_RADIUS ? TOWN_WALL_RADIUS - wallHalfThick - entityRadius : TOWN_WALL_RADIUS + wallHalfThick + entityRadius;
      nx = (nx / wr) * targetR;
      nz = (nz / wr) * targetR;
    }
  }

  // Keep player on bridge railings
  const rx = RIVER_CENTER_X(nz);
  if (Math.abs(nx - rx) <= RIVER_HALF_WIDTH + 1.8 && Math.abs(nz - BRIDGE_Z) <= BRIDGE_HALF_WIDTH + 0.6) {
    if (Math.abs(nz - BRIDGE_Z) > BRIDGE_HALF_WIDTH - 0.85) {
      nz = BRIDGE_Z + Math.sign(nz - BRIDGE_Z) * (BRIDGE_HALF_WIDTH - 0.85);
    }
  }

  return { x: nx, z: nz };
}

export const CLASSES = {
  knight: {
    id: 'knight',
    name: '기사',
    title: '왕국 수호기사',
    color: '#3c78d8',
    accent: '#f0c35e',
    cape: '#254a96',
    maxHp: 170,
    maxMp: 75,
    atk: 19,
    def: 8,
    speed: 9.2,
    range: 3.1,
    crit: 0.16,
    skills: [
      { key: '1', id: 'cleave', name: '회전 베기', cd: 2.2, mp: 10, mult: 1.45, range: 4.1, aoe: true, color: '#6ec4ff', icon: '⚔' },
      { key: '2', id: 'charge', name: '방패 돌진', cd: 5.0, mp: 16, mult: 1.9, range: 7.5, dash: true, color: '#ffd36b', icon: '🛡' },
      { key: '3', id: 'ward', name: '수호의 함성', cd: 9.5, mp: 20, heal: 0.25, buffDef: 5, color: '#ffe58f', icon: '✨' },
      { key: '4', id: 'judgment', name: '천둥 심판', cd: 12.0, mp: 28, mult: 3.0, range: 5.8, aoe: true, color: '#78d8ff', icon: '⚡' },
    ],
  },
  archer: {
    id: 'archer',
    name: '궁수',
    title: '숲의 명사수',
    color: '#3a9b5f',
    accent: '#e8c468',
    cape: '#276b41',
    maxHp: 130,
    maxMp: 95,
    atk: 21,
    def: 5,
    speed: 10.6,
    range: 14.5,
    crit: 0.24,
    skills: [
      { key: '1', id: 'powershot', name: '관통 화살', cd: 2.0, mp: 12, mult: 1.65, range: 16, projectile: 'arrow', color: '#9cf587', icon: '🏹' },
      { key: '2', id: 'volley', name: '화살 비', cd: 5.5, mp: 20, mult: 1.75, range: 15, aoe: true, color: '#d7ff82', icon: '🌧' },
      { key: '3', id: 'windstep', name: '질풍 걸음', cd: 8.5, mp: 16, heal: 0.18, buffSpeed: 4, color: '#96ffda', icon: '🍃' },
      { key: '4', id: 'starfall', name: '성광 연사', cd: 11.5, mp: 26, mult: 3.1, range: 17, projectile: 'star', color: '#fff08a', icon: '✦' },
    ],
  },
  mage: {
    id: 'mage',
    name: '마법사',
    title: '아르카나 현자',
    color: '#7c52d4',
    accent: '#7de8ff',
    cape: '#4c2c96',
    maxHp: 115,
    maxMp: 135,
    atk: 25,
    def: 3,
    speed: 9.6,
    range: 14.0,
    crit: 0.2,
    skills: [
      { key: '1', id: 'fireball', name: '화염구', cd: 1.9, mp: 14, mult: 1.7, range: 16, projectile: 'fireball', aoe: true, color: '#ff8a47', icon: '🔥' },
      { key: '2', id: 'frostnova', name: '서리 폭발', cd: 5.5, mp: 22, mult: 1.85, range: 6.5, aoe: true, color: '#7de8ff', icon: '❄' },
      { key: '3', id: 'sanctuary', name: '치유의 빛', cd: 8.0, mp: 24, heal: 0.38, color: '#9dffb8', icon: '💚' },
      { key: '4', id: 'meteor', name: '운석 낙하', cd: 12.5, mp: 36, mult: 3.5, range: 16, aoe: true, meteor: true, color: '#ff6640', icon: '☄' },
    ],
  },
};

export const MONSTER_TYPES = {
  slime: {
    id: 'slime',
    name: '초원 슬라임',
    level: 1,
    hp: 58,
    atk: 7,
    def: 1,
    speed: 3.4,
    range: 2.0,
    aggro: 9.5,
    xp: 28,
    gold: 10,
    color: '#5ad17a',
    respawn: 9,
    scale: 1.0,
  },
  goblin: {
    id: 'goblin',
    name: '고블린 약탈자',
    level: 3,
    hp: 105,
    atk: 13,
    def: 3,
    speed: 4.8,
    range: 2.4,
    aggro: 11.5,
    xp: 52,
    gold: 20,
    color: '#6e9c46',
    respawn: 11,
    scale: 1.0,
  },
  wolf: {
    id: 'wolf',
    name: '회색 숲 늑대',
    level: 5,
    hp: 145,
    atk: 18,
    def: 4,
    speed: 6.1,
    range: 2.6,
    aggro: 13,
    xp: 78,
    gold: 28,
    color: '#7c8794',
    respawn: 13,
    scale: 1.15,
  },
  skeleton: {
    id: 'skeleton',
    name: '유적 해골병사',
    level: 7,
    hp: 210,
    atk: 24,
    def: 7,
    speed: 4.9,
    range: 2.8,
    aggro: 13.5,
    xp: 120,
    gold: 42,
    color: '#d8d5c8',
    respawn: 15,
    scale: 1.12,
  },
  boss: {
    id: 'boss',
    name: '화룡 이그니스',
    level: 10,
    hp: 1650,
    atk: 38,
    def: 10,
    speed: 5.1,
    range: 4.8,
    aggro: 19,
    xp: 650,
    gold: 260,
    color: '#c73e2c',
    respawn: 45,
    scale: 2.35,
    isBoss: true,
  },
};

export function createInitialMonsterSpawns() {
  const spawns = [];
  let idx = 1;
  const push = (type, x, z) => {
    spawns.push({ id: `m_${idx++}`, type, homeX: x, homeZ: z });
  };

  // Slimes in south golden meadow near town
  [[-6, 36], [5, 39], [14, 34], [-13, 50], [2, 54], [18, 48], [52, 12], [58, -4]].forEach(([x, z]) => push('slime', x, z));
  // Goblins deeper south & east hills
  [[-4, 62], [10, 62], [-20, 60], [24, 56], [58, -22], [68, -10], [64, 24]].forEach(([x, z]) => push('goblin', x, z));
  // Wolves in western whispering forest
  [[-36, -12], [-46, -2], [-40, 14], [-55, 8], [-54, -16], [-64, -2]].forEach(([x, z]) => push('wolf', x, z));
  // Skeletons guarding ancient northern ruins approach
  [[-12, -36], [12, -36], [-8, -45], [9, -45], [0, -39]].forEach(([x, z]) => push('skeleton', x, z));
  // Boss: Ancient Flame Drake Ignis
  push('boss', 0, -68);

  return spawns;
}

export const NPCS = [
  {
    id: 'commander',
    name: '수호대장 마르쿠스',
    role: '퀘스트 · 왕국 수비대',
    x: 0,
    z: -5.5,
    yaw: 0,
    color: '#2e5da8',
    accent: '#f0c465',
    greeting: '베일헤이븐에 온 걸 환영하네, 모험가여! 왕국의 평화가 위태롭다네.',
  },
  {
    id: 'blacksmith',
    name: '대장장이 로완',
    role: '무기 강화 · 대장간',
    x: 13.0,
    z: 9.8,
    yaw: -1.9,
    color: '#8f472e',
    accent: '#f7a245',
    greeting: '좋은 강철이야말로 전장에서 살아남는 비결이지. 장비를 손봐 줄까?',
  },
  {
    id: 'healer',
    name: '치유사 리아',
    role: '완전 회복 · 성소 사제',
    x: -5.6,
    z: 4.4,
    yaw: 1.5,
    color: '#eaf4ff',
    accent: '#63d99c',
    greeting: '빛의 은총이 함께하길. 지쳤다면 언제든 내게 쉬어가세요.',
  },
  {
    id: 'merchant',
    name: '상인 엘레나',
    role: '물약 상점 · 잡화',
    x: -8.2,
    z: 8.6,
    yaw: 0.7,
    color: '#9e4f7c',
    accent: '#f2cd6b',
    greeting: '신선한 붉은 물약과 마나 물약이 있어요! 골드만 넉넉하면 됩니다.',
  },
];

export const QUESTS = [
  {
    id: 'q1',
    title: '황금 밀밭의 소동',
    npc: 'commander',
    desc: '남쪽 황금 밀밭의 초원 슬라임 3마리를 처치하세요.',
    targetType: 'slime',
    need: 3,
    xp: 90,
    gold: 45,
    potions: 2,
  },
  {
    id: 'q2',
    title: '밀밭의 약탈자들',
    npc: 'commander',
    desc: '남쪽·동부에 나타난 고블린 약탈자 3마리를 몰아내세요.',
    targetType: 'goblin',
    need: 3,
    xp: 160,
    gold: 85,
    potions: 2,
  },
  {
    id: 'q3',
    title: '속삭이는 숲의 울음소리',
    npc: 'commander',
    desc: '서쪽 숲의 회색 숲 늑대 3마리를 처치하세요.',
    targetType: 'wolf',
    need: 3,
    xp: 250,
    gold: 130,
    potions: 3,
  },
  {
    id: 'q4',
    title: '유적의 잠든 병사들',
    npc: 'commander',
    desc: '북부 유적의 해골병사 3마리를 정화하세요.',
    targetType: 'skeleton',
    need: 3,
    xp: 360,
    gold: 185,
    potions: 3,
  },
  {
    id: 'q5',
    title: '화룡 이그니스 토벌',
    npc: 'commander',
    desc: '북쪽 화룡의 봉우리에서 고대 화룡 이그니스를 쓰러뜨리세요!',
    targetType: 'boss',
    need: 1,
    xp: 900,
    gold: 480,
    potions: 5,
  },
];

export const SHOP_ITEMS = [
  { id: 'hp_potion', name: '붉은 치유 물약', desc: 'HP 55% 즉시 회복', price: 18, icon: '🧪' },
  { id: 'mp_potion', name: '푸른 마나 물약', desc: 'MP 65% 즉시 회복', price: 16, icon: '🔷' },
  { id: 'weapon_upgrade', name: '무기 제련 (강화)', desc: '공격력 +7, 치명타 +1.5%', price: 65, icon: '⚒' },
  { id: 'armor_upgrade', name: '갑옷 보강 (강화)', desc: '최대 HP +35, 방어력 +3', price: 60, icon: '🛡' },
];

export function xpForLevel(level) {
  return Math.round(80 * Math.pow(level, 1.38));
}

export function calcStats(classId, level, weaponLv = 0, armorLv = 0) {
  const c = CLASSES[classId] || CLASSES.knight;
  const lv = Math.max(1, level);
  return {
    maxHp: Math.round(c.maxHp + (lv - 1) * 26 + armorLv * 35),
    maxMp: Math.round(c.maxMp + (lv - 1) * 14),
    atk: Math.round(c.atk + (lv - 1) * 5.2 + weaponLv * 7),
    def: Math.round(c.def + (lv - 1) * 1.8 + armorLv * 3),
    speed: c.speed,
    range: c.range,
    crit: Math.min(0.65, c.crit + weaponLv * 0.015),
  };
}
