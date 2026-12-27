import * as THREE from 'three';
import { CLASSES, MONSTER_TYPES } from './shared.js';

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.72,
    metalness: 0.08,
    flatShading: true,
    ...opts,
  });
}

// Crisp floating nameplate sprite (name + level + HP bar).
export function createNameplate(name, level, color = '#f5d27a', isBoss = false) {
  const canvas = document.createElement('canvas');
  canvas.width = isBoss ? 360 : 256;
  canvas.height = 76;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;

  const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(isBoss ? 5.8 : 3.2, isBoss ? 1.25 : 0.92, 1);
  sprite.renderOrder = 20;

  let lastKey = '';
  sprite.userData.updatePlate = (hpRatio = 1, customName = name, customLv = level, customTag = '') => {
    const keyVal = hpRatio < 0 ? -1 : Math.round(Math.max(0, Math.min(1, hpRatio)) * 50);
    const key = `${keyVal}|${customName}|${customLv}|${customTag}`;
    if (key === lastKey) return;
    lastKey = key;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Translucent dark pill background
    ctx.fillStyle = 'rgba(18, 22, 30, 0.72)';
    const bw = Math.min(w - 16, Math.max(150, (customName.length + 5) * 16));
    const bx = (w - bw) / 2;
    ctx.beginPath();
    ctx.roundRect(bx, 10, bw, hpRatio < 0 ? 40 : 54, 14);
    ctx.fill();
    ctx.strokeStyle = isBoss ? 'rgba(255,112,72,0.85)' : 'rgba(218,184,112,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Text
    ctx.font = 'bold 21px "Noto Sans KR", "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    const label = customTag ? `[${customTag}] ${customName}` : `Lv.${customLv} ${customName}`;
    ctx.fillText(label, w / 2, 29);

    // HP bar (skip when hpRatio < 0, e.g. friendly NPCs)
    if (hpRatio >= 0) {
      const clamped = Math.max(0, Math.min(1, hpRatio));
      const barW = bw - 26;
      const barX = (w - barW) / 2;
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(barX, 46, barW, 10);
      ctx.fillStyle = isBoss ? '#ff573d' : color === '#8ee09c' ? '#4ed471' : '#e05348';
      if (color === '#a6d2ff' || color === '#f5d27a') ctx.fillStyle = '#58c96b';
      ctx.fillRect(barX, 46, barW * clamped, 10);
    }

    tex.needsUpdate = true;
  };
  sprite.userData.updatePlate(1);
  return sprite;
}

export function createQuestMarker(symbol = '!', color = '#ffda59') {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(1.15, 1.15, 1);
  sp.renderOrder = 25;
  sp.userData.setSymbol = (sym, col = color) => {
    ctx.clearRect(0, 0, 96, 96);
    if (!sym) {
      tex.needsUpdate = true;
      sp.visible = false;
      return;
    }
    sp.visible = true;
    ctx.fillStyle = 'rgba(20,24,32,0.75)';
    ctx.beginPath();
    ctx.arc(48, 48, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sym, 48, 52);
    tex.needsUpdate = true;
  };
  sp.userData.setSymbol(symbol, color);
  return sp;
}

// Build articulated hero mesh (local player, remote player, or AI adventurer).
export function createHeroMesh(classId = 'knight', name = '모험가', level = 1, isLocal = false) {
  const cls = CLASSES[classId] || CLASSES.knight;
  const root = new THREE.Group();

  // Selection / footing aura ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.82, 24),
    new THREE.MeshBasicMaterial({
      color: isLocal ? 0xffe07d : cls.color,
      transparent: true,
      opacity: isLocal ? 0.65 : 0.32,
      side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI * 0.5;
  ring.position.y = 0.06;
  root.add(ring);

  const body = new THREE.Group();
  root.add(body);

  const skin = mat(0xf2cbb0);
  const armor = mat(cls.color, { metalness: classId === 'knight' ? 0.45 : 0.12 });
  const accent = mat(cls.accent, { metalness: 0.5, roughness: 0.35 });
  const capeMat = mat(cls.cape, { roughness: 0.9, side: THREE.DoubleSide });
  const dark = mat(0x2a2d36);

  // Legs
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.68, 0.3), dark);
  legL.position.set(-0.19, 0.34, 0);
  legL.castShadow = true;
  body.add(legL);

  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.68, 0.3), dark);
  legR.position.set(0.19, 0.34, 0);
  legR.castShadow = true;
  body.add(legR);

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 0.48), armor);
  torso.position.y = 1.08;
  torso.castShadow = true;
  body.add(torso);

  // Gold belt
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 0.52), accent);
  belt.position.y = 0.78;
  body.add(belt);

  // Cape
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.05, 0.08), capeMat);
  cape.position.set(0, 1.02, -0.32);
  cape.rotation.x = 0.18;
  cape.castShadow = true;
  body.add(cape);

  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.56), skin);
  head.position.y = 1.84;
  head.castShadow = true;
  body.add(head);

  // Eyes (facing +Z local forward)
  const eyeMat = mat(0x1f2229);
  for (const ex of [-0.12, 0.12]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.06), eyeMat);
    eye.position.set(ex, 1.86, 0.28);
    body.add(eye);
  }

  // Class headgear
  if (classId === 'knight') {
    const helm = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.34, 0.66), mat(0xcad2dd, { metalness: 0.6, roughness: 0.32 }));
    helm.position.y = 2.08;
    helm.castShadow = true;
    body.add(helm);
    const plume = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.56), mat(0xe64c43));
    plume.position.set(0, 2.34, -0.04);
    body.add(plume);
  } else if (classId === 'archer') {
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.58, 6), capeMat);
    hood.position.set(0, 2.22, -0.06);
    hood.rotation.x = -0.25;
    hood.castShadow = true;
    body.add(hood);
    const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.72, 6), mat(0x6e4726));
    quiver.position.set(0.24, 1.38, -0.34);
    quiver.rotation.z = -0.35;
    body.add(quiver);
  } else {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 8), capeMat);
    brim.position.y = 2.12;
    body.add(brim);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.86, 7), capeMat);
    hat.position.set(0, 2.52, -0.05);
    hat.rotation.x = -0.18;
    hat.castShadow = true;
    body.add(hat);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.1, 7), accent);
    band.position.y = 2.2;
    body.add(band);
  }

  // Arms + Weapon
  const armR = new THREE.Group();
  armR.position.set(0.52, 1.38, 0);
  const rMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.24), armor);
  rMesh.position.y = -0.26;
  rMesh.castShadow = true;
  armR.add(rMesh);
  body.add(armR);

  const armL = new THREE.Group();
  armL.position.set(-0.52, 1.38, 0);
  const lMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.24), armor);
  lMesh.position.y = -0.26;
  lMesh.castShadow = true;
  armL.add(lMesh);
  body.add(armL);

  let orb = null;
  if (classId === 'knight') {
    // Broadsword
    const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.12), accent);
    hilt.position.set(0, -0.52, 0.22);
    armR.add(hilt);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.35, 0.06), mat(0xdde6f2, { metalness: 0.72, roughness: 0.25 }));
    blade.position.set(0, -0.45, 0.85);
    blade.rotation.x = Math.PI * 0.42;
    blade.castShadow = true;
    armR.add(blade);
    // Heater shield on left arm
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.78, 0.12), mat(cls.color, { metalness: 0.4 }));
    shield.position.set(-0.14, -0.35, 0.22);
    shield.castShadow = true;
    armL.add(shield);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.15), accent);
    cross.position.set(-0.14, -0.35, 0.22);
    armL.add(cross);
  } else if (classId === 'archer') {
    // Recurve bow on left hand
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.055, 6, 12, Math.PI), mat(0x7c4f28));
    bow.position.set(0, -0.38, 0.36);
    bow.rotation.y = Math.PI * 0.5;
    bow.rotation.z = -Math.PI * 0.5;
    armL.add(bow);
  } else {
    // Arcane staff with glowing crystal orb
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.95, 6), mat(0x5c3e2a));
    staff.position.set(0, -0.1, 0.35);
    staff.rotation.x = 0.22;
    armR.add(staff);
    orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      mat(0x88f0ff, { emissive: 0x3ec8ff, emissiveIntensity: 1.4, metalness: 0.2 })
    );
    orb.position.set(0, 0.96, 0.58);
    armR.add(orb);
  }

  const plate = createNameplate(name, level, isLocal ? '#f5d27a' : '#a6d2ff');
  plate.position.y = 3.1;
  root.add(plate);

  root.userData = {
    body, legL, legR, armL, armR, cape, orb, plate, ring,
    swingT: 0,
    walkT: 0,
    hitFlash: 0,
    classId,
  };
  return root;
}

export function animateHero(mesh, dt, time, isMoving, isDodging = false) {
  const u = mesh.userData;
  if (!u || !u.body) return;

  if (u.swingT > 0) {
    u.swingT = Math.max(0, u.swingT - dt * 3.6);
    const s = Math.sin(u.swingT * Math.PI);
    u.armR.rotation.x = -1.7 * s;
    u.body.rotation.y = 0.28 * s;
  } else {
    u.armR.rotation.x *= 0.85;
    u.body.rotation.y *= 0.85;
  }

  if (isDodging) {
    u.body.rotation.x = (u.body.rotation.x + dt * 16) % (Math.PI * 2);
  } else {
    u.body.rotation.x *= 0.78;
  }

  if (isMoving) {
    u.walkT += dt * 10.5;
    const sw = Math.sin(u.walkT);
    u.legL.rotation.x = sw * 0.65;
    u.legR.rotation.x = -sw * 0.65;
    u.armL.rotation.x = -sw * 0.45;
    u.body.position.y = Math.abs(sw) * 0.1;
    u.cape.rotation.x = 0.35 + Math.abs(sw) * 0.2;
  } else {
    u.legL.rotation.x *= 0.82;
    u.legR.rotation.x *= 0.82;
    u.armL.rotation.x *= 0.82;
    u.body.position.y = Math.sin(time * 2.8) * 0.03;
    u.cape.rotation.x = 0.15 + Math.sin(time * 2.0) * 0.06;
  }

  if (u.orb) {
    u.orb.rotation.y += dt * 2.5;
  }
}

export function createNpcMesh(npc) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.94, 0.48), mat(npc.color));
  torso.position.y = 1.04;
  torso.castShadow = true;
  body.add(torso);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.18, 0.52), mat(npc.accent, { metalness: 0.4 }));
  trim.position.y = 0.7;
  body.add(trim);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.56), mat(0xf2cbb0));
  head.position.y = 1.84;
  head.castShadow = true;
  body.add(head);

  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.42), mat(0x3a322e));
  legs.position.y = 0.31;
  legs.castShadow = true;
  body.add(legs);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.24, 0.6), mat(npc.id === 'blacksmith' ? 0x47332a : npc.id === 'healer' ? 0xf5e3b0 : 0x5c422c));
  hair.position.y = 2.15;
  body.add(hair);

  // Role ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.8, 0.98, 24),
    new THREE.MeshBasicMaterial({ color: npc.accent, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI * 0.5;
  ring.position.y = 0.08;
  root.add(ring);

  const plate = createNameplate(npc.name, 0, '#8ee09c');
  plate.userData.updatePlate(-1, npc.name, 0, npc.role.split(' · ')[0]);
  plate.position.y = 2.95;
  root.add(plate);

  const marker = createQuestMarker('', '#ffd659');
  marker.position.y = 3.85;
  root.add(marker);

  root.position.set(npc.x, 0, npc.z);
  root.rotation.y = npc.yaw || 0;
  root.userData = { body, marker, npc };
  return root;
}

export function createMonsterMesh(typeId) {
  const def = MONSTER_TYPES[typeId] || MONSTER_TYPES.slime;
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  let wingL = null;
  let wingR = null;
  let jaw = null;
  let tail = null;

  if (typeId === 'slime') {
    const gel = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.85, 1),
      new THREE.MeshStandardMaterial({
        color: def.color,
        roughness: 0.18,
        metalness: 0.05,
        transparent: true,
        opacity: 0.88,
        flatShading: true,
      })
    );
    gel.scale.set(1.1, 0.85, 1.1);
    gel.position.y = 0.72;
    gel.castShadow = true;
    body.add(gel);
    const eyeMat = mat(0x1b241c);
    for (const ex of [-0.28, 0.28]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.12), eyeMat);
      eye.position.set(ex, 0.78, 0.8);
      body.add(eye);
    }
  } else if (typeId === 'goblin') {
    const skin = mat(0x6d9c46);
    const cloth = mat(0x6a4326);
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.3), skin);
    legs.position.y = 0.22;
    body.add(legs);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.65, 0.44), cloth);
    torso.position.y = 0.72;
    torso.castShadow = true;
    body.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.5), skin);
    head.position.y = 1.28;
    head.castShadow = true;
    body.add(head);
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 4), skin);
      ear.position.set(sx * 0.42, 1.32, 0);
      ear.rotation.z = sx * -1.1;
      body.add(ear);
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.06), mat(0xffc940, { emissive: 0xff8000, emissiveIntensity: 0.7 }));
      eye.position.set(sx * 0.14, 1.3, 0.25);
      body.add(eye);
    }
    const dagger = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 0.16), mat(0xbcc4cc, { metalness: 0.7 }));
    dagger.position.set(0.48, 0.82, 0.35);
    dagger.rotation.x = 0.7;
    body.add(dagger);
  } else if (typeId === 'wolf') {
    const fur = mat(0x7c8691);
    const dark = mat(0x4c535c);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 1.35), fur);
    torso.position.y = 0.78;
    torso.castShadow = true;
    body.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 0.58), fur);
    head.position.set(0, 1.08, 0.8);
    head.castShadow = true;
    body.add(head);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.34), dark);
    snout.position.set(0, 0.98, 1.2);
    body.add(snout);
    for (const sx of [-0.18, 0.18]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 4), dark);
      ear.position.set(sx, 1.4, 0.72);
      body.add(ear);
    }
    tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.72), dark);
    tail.position.set(0, 0.92, -0.88);
    tail.rotation.x = -0.35;
    body.add(tail);
    for (const [lx, lz] of [[-0.24, 0.45], [0.24, 0.45], [-0.24, -0.45], [0.24, -0.45]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.2), dark);
      leg.position.set(lx, 0.26, lz);
      body.add(leg);
    }
  } else if (typeId === 'skeleton') {
    const bone = mat(0xdfd9c6);
    const steel = mat(0x636c7a, { metalness: 0.6, roughness: 0.4 });
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.26), bone);
    legs.position.y = 0.36;
    legs.castShadow = true;
    body.add(legs);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.4), steel);
    torso.position.y = 1.1;
    torso.castShadow = true;
    body.add(torso);
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.52), bone);
    skull.position.y = 1.82;
    skull.castShadow = true;
    body.add(skull);
    for (const ex of [-0.13, 0.13]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.08), mat(0x63f0ff, { emissive: 0x2ad4ff, emissiveIntensity: 1.5 }));
      eye.position.set(ex, 1.84, 0.26);
      body.add(eye);
    }
    const sword = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 0.08), steel);
    sword.position.set(0.55, 1.15, 0.5);
    sword.rotation.x = 0.9;
    body.add(sword);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.78, 0.1), mat(0x4c5361, { metalness: 0.5 }));
    shield.position.set(-0.52, 1.05, 0.35);
    body.add(shield);
  } else {
    // Boss: Ancient Flame Drake Ignis
    const scale = mat(0x9e2b20, { roughness: 0.55, metalness: 0.18 });
    const belly = mat(0xe68b42, { emissive: 0x993514, emissiveIntensity: 0.35 });
    const horn = mat(0x2d2422, { roughness: 0.45 });
    const fireEye = mat(0xffdd59, { emissive: 0xff8c1a, emissiveIntensity: 1.8 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.65, 3.3), scale);
    torso.position.y = 2.15;
    torso.castShadow = true;
    body.add(torso);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.82, 0), belly);
    core.position.set(0, 1.85, 1.35);
    body.add(core);

    const neck = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.6, 1.2), scale);
    neck.position.set(0, 3.25, 1.75);
    neck.rotation.x = 0.35;
    neck.castShadow = true;
    body.add(neck);

    const head = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.9), scale);
    head.position.set(0, 4.15, 2.5);
    head.castShadow = true;
    body.add(head);

    jaw = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 1.6), belly);
    jaw.position.set(0, 3.55, 2.65);
    body.add(jaw);

    for (const sx of [-0.55, 0.55]) {
      const h = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.25, 5), horn);
      h.position.set(sx, 4.9, 1.95);
      h.rotation.x = -0.65;
      body.add(h);
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.14), fireEye);
      eye.position.set(sx * 1.12, 4.25, 3.15);
      body.add(eye);
    }

    // Articulated dragon wings
    wingL = new THREE.Group();
    wingL.position.set(-1.05, 2.9, 0.25);
    const wMeshL = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 2.2), mat(0x781d18, { side: THREE.DoubleSide }));
    wMeshL.position.set(-2.1, 0.5, -0.35);
    wMeshL.rotation.z = 0.28;
    wMeshL.castShadow = true;
    wingL.add(wMeshL);
    body.add(wingL);

    wingR = new THREE.Group();
    wingR.position.set(1.05, 2.9, 0.25);
    const wMeshR = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 2.2), mat(0x781d18, { side: THREE.DoubleSide }));
    wMeshR.position.set(2.1, 0.5, -0.35);
    wMeshR.rotation.z = -0.28;
    wMeshR.castShadow = true;
    wingR.add(wMeshR);
    body.add(wingR);

    tail = new THREE.Mesh(new THREE.ConeGeometry(0.65, 3.6, 5), scale);
    tail.position.set(0, 1.75, -3.1);
    tail.rotation.x = -Math.PI * 0.45;
    tail.castShadow = true;
    body.add(tail);

    for (const [lx, lz] of [[-0.85, 1.0], [0.85, 1.0], [-0.85, -1.0], [0.85, -1.0]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.55, 0.72), scale);
      leg.position.set(lx, 0.78, lz);
      leg.castShadow = true;
      body.add(leg);
    }
  }

  // Target selection ring (visible when targeted)
  const targetRing = new THREE.Mesh(
    new THREE.RingGeometry(def.isBoss ? 2.8 : 0.95, def.isBoss ? 3.25 : 1.2, 28),
    new THREE.MeshBasicMaterial({ color: 0xff5f42, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  targetRing.rotation.x = -Math.PI * 0.5;
  targetRing.position.y = 0.08;
  targetRing.visible = false;
  root.add(targetRing);

  const plate = createNameplate(def.name, def.level, def.isBoss ? '#ff8b66' : '#ffcdc2', !!def.isBoss);
  plate.position.y = def.isBoss ? 6.4 : typeId === 'slime' ? 2.0 : 2.8;
  root.add(plate);

  root.userData = {
    typeId,
    body,
    plate,
    targetRing,
    wingL,
    wingR,
    jaw,
    tail,
    bobT: Math.random() * 6.28,
    hitFlash: 0,
  };
  return root;
}

export function animateMonster(mesh, dt, time, isMoving) {
  const u = mesh.userData;
  u.bobT += dt * (isMoving ? 8.5 : 3.2);

  if (u.typeId === 'slime') {
    const squash = 1 + Math.sin(u.bobT) * 0.14;
    u.body.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    u.body.position.y = isMoving ? Math.abs(Math.sin(u.bobT)) * 0.48 : 0;
  } else if (u.typeId === 'boss') {
    const flap = Math.sin(time * 3.1) * 0.34;
    if (u.wingL) u.wingL.rotation.z = flap;
    if (u.wingR) u.wingR.rotation.z = -flap;
    if (u.tail) u.tail.rotation.y = Math.sin(time * 2.2) * 0.28;
    u.body.position.y = Math.sin(time * 2.2) * 0.22;
  } else {
    u.body.position.y = isMoving ? Math.abs(Math.sin(u.bobT)) * 0.16 : Math.sin(u.bobT * 0.5) * 0.04;
    if (u.tail) u.tail.rotation.y = Math.sin(time * 4.5) * 0.35;
  }

  if (u.hitFlash > 0) {
    u.hitFlash = Math.max(0, u.hitFlash - dt * 6);
    const s = 1 + u.hitFlash * 0.12;
    mesh.scale.setScalar(s);
  } else {
    mesh.scale.setScalar(1);
  }
}

export function createLootMesh(gold = 15, kind = 'gold') {
  const g = new THREE.Group();
  const color = kind === 'potion' ? 0xe84d5e : 0xffd24d;
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    mat(color, { emissive: color, emissiveIntensity: 0.75, metalness: 0.35 })
  );
  gem.position.y = 0.55;
  g.add(gem);

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.28, 3.2, 8, 1, true),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
  );
  beam.position.y = 1.6;
  g.add(beam);
  g.userData = { gem, gold, kind };
  return g;
}
