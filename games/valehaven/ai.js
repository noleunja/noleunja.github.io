// Living AI adventurers so Valehaven feels like a bustling medieval MMORPG
// in offline/hybrid solo mode (and when few human players are online).

import { CLASSES, angleLerp, dist2D, getWalkableHeight, resolveCollision } from './shared.js';

const AI_ROSTER = [
  { id: 'ai_1', name: '기사 가렌', classId: 'knight', level: 4, homeX: -3, homeZ: 12, huntZone: { x: 0, z: 46, r: 16 } },
  { id: 'ai_2', name: '궁수 세라', classId: 'archer', level: 5, homeX: 5, homeZ: 8, huntZone: { x: -45, z: 2, r: 16 } },
  { id: 'ai_3', name: '마법사 루나', classId: 'mage', level: 6, homeX: -7, homeZ: 2, huntZone: { x: 0, z: -42, r: 12 } },
  { id: 'ai_4', name: '성기사 아서', classId: 'knight', level: 8, homeX: 2, homeZ: -9, huntZone: { x: 0, z: -66, r: 12 } },
  { id: 'ai_5', name: '명사수 카이', classId: 'archer', level: 3, homeX: 11, homeZ: 7, huntZone: { x: 56, z: -6, r: 14 } },
  { id: 'ai_6', name: '현자 민지', classId: 'mage', level: 5, homeX: -12, homeZ: 7, huntZone: { x: 6, z: 54, r: 14 } },
];

const CHAT_LINES = [
  '북쪽 화룡 이그니스 파티 구합니다! 🐉',
  '대장장이 로완님 강화 성공했어요 ⚒',
  '황금 밀밭 풍차 쪽 경치 정말 좋네요!',
  '속삭이는 숲 늑대들이 생각보다 빨라요.',
  '베일헤이븐 광장 분수대 앞에서 모이실 분?',
  '유적 해골병사 잡으러 가실 분 손!',
  '오늘도 평화로운 베일헤이븐 왕국이군요.',
  '치유사 리아님 덕분에 살았어요 ✨',
];

export function createAIAdventurers() {
  return AI_ROSTER.map((a, idx) => {
    const cls = CLASSES[a.classId];
    return {
      ...a,
      x: a.homeX,
      z: a.homeZ,
      y: getWalkableHeight(a.homeX, a.homeZ),
      yaw: idx * 1.0,
      hp: cls.maxHp + a.level * 22,
      maxHp: cls.maxHp + a.level * 22,
      atk: cls.atk + a.level * 4.2,
      range: cls.range,
      speed: cls.speed * 0.78,
      state: idx % 2 === 0 ? 'town' : 'hunt',
      timer: 4 + idx * 3,
      attackCd: 0.5 + Math.random(),
      goalX: a.homeX,
      goalZ: a.homeZ,
      isMoving: false,
      chatTimer: 9 + idx * 7,
      swingPending: false,
    };
  });
}

export function updateAIAdventurers(ais, dt, monsters, callbacks) {
  for (const ai of ais) {
    ai.timer -= dt;
    ai.attackCd = Math.max(0, ai.attackCd - dt);
    ai.chatTimer -= dt;
    ai.swingPending = false;

    if (ai.chatTimer <= 0) {
      ai.chatTimer = 24 + Math.random() * 28;
      if (Math.random() < 0.6) {
        const line = CHAT_LINES[Math.floor(Math.random() * CHAT_LINES.length)];
        callbacks.onChat?.(ai.name, line, ai.classId);
      }
    }

    // Regenerate slowly in town
    if (ai.state === 'town') {
      ai.hp = Math.min(ai.maxHp, ai.hp + dt * 16);
    }

    // Switch between bustling town & active hunting
    if (ai.timer <= 0) {
      if (ai.state === 'town') {
        ai.state = 'hunt';
        ai.timer = 22 + Math.random() * 18;
      } else {
        ai.state = Math.random() < 0.35 ? 'town' : 'hunt';
        ai.timer = 14 + Math.random() * 12;
      }
      if (ai.state === 'town') {
        const a = Math.random() * Math.PI * 2;
        const r = 5 + Math.random() * 8;
        ai.goalX = Math.cos(a) * r;
        ai.goalZ = 4 + Math.sin(a) * r;
      } else {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * ai.huntZone.r;
        ai.goalX = ai.huntZone.x + Math.cos(a) * r;
        ai.goalZ = ai.huntZone.z + Math.sin(a) * r;
      }
    }

    // Look for nearby live monster when hunting
    let target = null;
    if (ai.state === 'hunt') {
      let best = 16;
      for (const m of monsters) {
        if (!m.alive) continue;
        const d = dist2D(ai.x, ai.z, m.x, m.z);
        if (d < best) {
          best = d;
          target = m;
        }
      }
    }

    let moveX = 0;
    let moveZ = 0;
    if (target) {
      const d = dist2D(ai.x, ai.z, target.x, target.z);
      const desiredYaw = Math.atan2(target.x - ai.x, target.z - ai.z);
      ai.yaw = angleLerp(ai.yaw, desiredYaw, Math.min(1, dt * 8));
      if (d > ai.range * 0.85) {
        moveX = (target.x - ai.x) / (d || 1);
        moveZ = (target.z - ai.z) / (d || 1);
      } else if (ai.attackCd <= 0) {
        ai.attackCd = 1.35 + Math.random() * 0.5;
        ai.swingPending = true;
        callbacks.onAttack?.(ai, target);
      }
    } else {
      const d = dist2D(ai.x, ai.z, ai.goalX, ai.goalZ);
      if (d > 1.2) {
        moveX = (ai.goalX - ai.x) / d;
        moveZ = (ai.goalZ - ai.z) / d;
        const desiredYaw = Math.atan2(moveX, moveZ);
        ai.yaw = angleLerp(ai.yaw, desiredYaw, Math.min(1, dt * 6));
      } else if (ai.state === 'town' && Math.random() < dt * 0.25) {
        const a = Math.random() * Math.PI * 2;
        ai.goalX = Math.cos(a) * (6 + Math.random() * 7);
        ai.goalZ = 4 + Math.sin(a) * (5 + Math.random() * 8);
      }
    }

    ai.isMoving = Math.abs(moveX) > 0.01 || Math.abs(moveZ) > 0.01;
    if (ai.isMoving) {
      const next = resolveCollision(ai.x + moveX * ai.speed * dt, ai.z + moveZ * ai.speed * dt, 0.65);
      ai.x = next.x;
      ai.z = next.z;
      ai.y = getWalkableHeight(ai.x, ai.z);
    }
  }
}
