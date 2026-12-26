export const FIELD_WIDTH = 1000;
export const BASE_X = [75, 925];
export const ALLY_HP = 950;
export const BLAST_CHARGE = 20;
export const FARM_COSTS = [100, 180, 280];
export const INCOME = [30, 40, 53, 68];

export const MERCENARIES = [
  { name: '돌격버섯', role: '근접 · 속도', cost: 55, wait: 2.6, hp: 99, damage: 27, rate: 0.78, speed: 71, range: 26, size: 1, glow: '#784155' },
  { name: '방패버섯', role: '전열 · 방어', cost: 90, wait: 4.6, hp: 340, damage: 17, rate: 1, speed: 39, range: 31, size: 1.24, glow: '#4f6763' },
  { name: '침버섯', role: '원거리', cost: 125, wait: 4.2, hp: 74, damage: 39, rate: 1.08, speed: 49, range: 116, size: .93, glow: '#526a4f' },
  { name: '포탄버섯', role: '범위 공격', cost: 185, wait: 7, hp: 140, damage: 78, rate: 1.68, speed: 33, range: 91, size: 1.22, splash: 58, glow: '#79583d' },
  { name: '치료버섯', role: '아군 회복', cost: 150, wait: 6.5, hp: 120, damage: 17, rate: 1.15, speed: 41, range: 76, size: 1.04, heal: 42, glow: '#61507f' }
];

const ENEMIES = [
  { hp: 100, damage: 17, rate: .83, speed: 55, range: 26, size: .91, reward: 20 },
  { hp: 290, damage: 34, rate: 1.1, speed: 34, range: 31, size: 1.19, reward: 41 },
  { hp: 115, damage: 27, rate: 1.12, speed: 42, range: 106, size: .98, reward: 33 },
  { hp: 820, damage: 69, rate: 1.5, speed: 29, range: 49, size: 1.73, splash: 44, reward: 94 }
];

export const STAGES = [
  {
    name: '노을숲 입구', short: '노을숲', detail: '등불이 꺼지기 전에', hp: 1150, factor: .86, spawnSpacing: 2.55,
    waves: [
      { at: 5, units: [0, 0, 1, 0, 2, 0] },
      { at: 24, units: [1, 0, 2, 0, 1, 0, 2] },
      { at: 40, units: [3, 0, 1, 2, 0, 1, 0, 2] }
    ],
    reinforcements: 9
  },
  {
    name: '안개버섯 습지', short: '습지', detail: '안개 속 매복', hp: 1750, factor: 1, spawnSpacing: 2.2,
    waves: [
      { at: 3, units: [0, 2, 0, 1, 0, 2, 1, 0] },
      { at: 23, units: [1, 2, 0, 2, 0, 1, 2, 0, 1] },
      { at: 45, units: [3, 2, 1, 2, 0, 1, 2, 0, 2, 1] }
    ],
    reinforcements: 7.5
  },
  {
    name: '검은뿌리 성역', short: '성역', detail: '그림자의 근원', hp: 2300, factor: 1.16, spawnSpacing: 2.12,
    waves: [
      { at: 2, units: [1, 0, 2, 0, 0, 2, 1, 0, 2] },
      { at: 24, units: [1, 0, 2, 1, 2, 0, 1, 0, 2, 0, 1] },
      { at: 46, units: [3, 1, 2, 0, 0, 1, 2, 0, 1, 2, 1, 0] }
    ],
    reinforcements: 6
  }
];

export function createBattle(stageIndex = 0) {
  const stage = STAGES[stageIndex];
  const schedule = stage.waves.flatMap((wave, index) => wave.units.map((type, order) => ({
    type, at: wave.at + order * stage.spawnSpacing, wave: index + 1
  }))).sort((a, b) => a.at - b.at);

  return {
    phase: 'ready', stageIndex, stage, schedule, nextSpawn: 0, wave: 0, time: 0,
    reinforcementsAt: schedule.at(-1).at + stage.reinforcements, reserve: 0,
    hp: [ALLY_HP, stage.hp], units: [], nextId: 1, effects: [],
    energy: 300, farm: 0, cooldowns: MERCENARIES.map(() => 0),
    blastAt: 12
  };
}

function addUnit(battle, side, type) {
  const stats = side ? ENEMIES[type] : MERCENARIES[type];
  const multiplier = side ? battle.stage.factor : 1;
  const maxHP = Math.round(stats.hp * multiplier);
  const unit = {
    ...stats, id: battle.nextId++, type, side, maxHP, hp: maxHP,
    x: BASE_X[side] + (side ? -17 : 17),
    damage: Math.round(stats.damage * multiplier), timer: .3,
    flash: 0, swing: 0, moving: true
  };
  battle.units.push(unit);
  return unit;
}

export function summon(battle, type) {
  const unit = MERCENARIES[type];
  if (!unit || battle.phase !== 'running' || battle.cooldowns[type] > 0 || battle.energy < unit.cost) return false;
  battle.energy -= unit.cost;
  battle.cooldowns[type] = unit.wait;
  const spawned = addUnit(battle, 0, type);
  battle.effects.push({ kind: 'spawn', x: spawned.x, time: battle.time });
  return true;
}

export function improveFarm(battle) {
  const cost = FARM_COSTS[battle.farm];
  if (battle.phase !== 'running' || cost === undefined || battle.energy < cost) return false;
  battle.energy -= cost;
  battle.farm++;
  return true;
}

function hurt(battle, target, damage) {
  const hpBefore = target.hp;
  target.hp = Math.max(0, target.hp - damage);
  target.flash = .17;
  if (hpBefore > 0 && target.hp === 0) {
    if (target.side === 1) battle.energy = Math.min(999, battle.energy + target.reward);
    battle.effects.push({ kind: 'vanish', x: target.x, time: battle.time });
  }
}

export function blast(battle) {
  if (battle.phase !== 'running' || battle.time < battle.blastAt) return false;
  const targets = battle.units.filter(unit => unit.side && unit.hp > 0);
  if (!targets.length) return false;
  battle.blastAt = battle.time + BLAST_CHARGE;
  for (const target of targets) {
    hurt(battle, target, 110);
    target.x = Math.min(BASE_X[1] - 8, target.x + (target.type === 3 ? 13 : 48));
  }
  battle.effects.push({ kind: 'blast', time: battle.time });
  return true;
}

function closestOpponent(unit, candidates) {
  let closest = null;
  let distance = Infinity;
  for (const candidate of candidates) {
    if (candidate.side === unit.side || candidate.hp <= 0) continue;
    const delta = Math.abs(candidate.x - unit.x);
    if (delta < distance) {
      closest = candidate;
      distance = delta;
    }
  }
  return closest;
}

function healTarget(unit, candidates) {
  let closest = null;
  let distance = 101;
  for (const candidate of candidates) {
    if (candidate.side !== unit.side || candidate.hp <= 0 || candidate.hp >= candidate.maxHP) continue;
    const delta = Math.abs(candidate.x - unit.x);
    if (delta < distance) {
      closest = candidate;
      distance = delta;
    }
  }
  return closest;
}

function act(battle, unit, dt) {
  unit.timer -= dt;
  unit.flash = Math.max(0, unit.flash - dt);
  unit.swing = Math.max(0, unit.swing - dt);
  const opponent = closestOpponent(unit, battle.units);
  const targetBase = BASE_X[1 - unit.side];
  const direction = unit.side ? -1 : 1;
  const targetX = opponent?.x ?? targetBase;
  const distance = Math.abs(targetX - unit.x);
  const inRange = distance <= unit.range + (opponent ? 0 : 19);
  const patient = unit.heal ? healTarget(unit, battle.units) : null;
  unit.moving = !inRange && !patient;

  if (unit.moving) {
    const advance = Math.min(unit.speed * dt, distance);
    unit.x += (Math.sign(targetX - unit.x) || direction) * advance;
    return;
  }

  if (unit.timer > 0) return;
  unit.timer = unit.rate;
  unit.swing = .22;
  if (patient) {
    const recovery = Math.min(unit.heal, patient.maxHP - patient.hp);
    patient.hp += recovery;
    battle.effects.push({ kind: 'heal', x: patient.x, time: battle.time, value: recovery });
    return;
  }

  if (opponent) {
    hurt(battle, opponent, unit.damage);
    if (unit.splash) {
      for (const nearby of battle.units) {
        if (nearby !== opponent && nearby.side === opponent.side && nearby.hp > 0 && Math.abs(nearby.x - targetX) <= unit.splash) {
          hurt(battle, nearby, Math.round(unit.damage * .65));
        }
      }
    }
  } else {
    battle.hp[1 - unit.side] = Math.max(0, battle.hp[1 - unit.side] - unit.damage);
  }
  battle.effects.push({ kind: unit.range >= 70 ? 'shot' : 'hit', x: targetX, from: unit.x, side: unit.side, time: battle.time });
}

export function step(battle, dt) {
  if (battle.phase !== 'running') return;
  battle.time += dt;
  battle.energy = Math.min(999, battle.energy + INCOME[battle.farm] * dt);
  for (let index = 0; index < battle.cooldowns.length; index++) {
    battle.cooldowns[index] = Math.max(0, battle.cooldowns[index] - dt);
  }

  while (battle.nextSpawn < battle.schedule.length && battle.time >= battle.schedule[battle.nextSpawn].at) {
    const entry = battle.schedule[battle.nextSpawn++];
    battle.wave = Math.max(battle.wave, entry.wave);
    addUnit(battle, 1, entry.type);
  }
  if (battle.time >= battle.reinforcementsAt) {
    const reserves = [0, 2, 1];
    addUnit(battle, 1, reserves[battle.reserve++ % reserves.length]);
    battle.reinforcementsAt += battle.stage.reinforcements;
  }

  for (const unit of battle.units) {
    if (unit.hp <= 0) continue;
    act(battle, unit, dt);
    if (!battle.hp[0] || !battle.hp[1]) {
      battle.phase = battle.hp[1] === 0 ? 'won' : 'lost';
      break;
    }
  }
  battle.units = battle.units.filter(unit => unit.hp > 0);
  battle.effects = battle.effects.filter(effect => battle.time - effect.time < .72);
}
