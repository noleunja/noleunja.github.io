import * as THREE from 'three';
import { CLASSES, MONSTER_TYPES } from './shared.js';
import { getPBRTextures } from './textures.js';

function pbrMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.72,
    metalness: 0.08,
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

    ctx.fillStyle = 'rgba(14, 18, 24, 0.74)';
    const bw = Math.min(w - 16, Math.max(150, (customName.length + 5) * 16));
    const bx = (w - bw) / 2;
    ctx.beginPath();
    ctx.roundRect(bx, 10, bw, hpRatio < 0 ? 40 : 54, 14);
    ctx.fill();
    ctx.strokeStyle = isBoss ? 'rgba(255,112,72,0.85)' : 'rgba(218,184,112,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = 'bold 21px "Noto Sans KR", "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    const label = customTag ? `[${customTag}] ${customName}` : `Lv.${customLv} ${customName}`;
    ctx.fillText(label, w / 2, 29);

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
  sp.scale.set(1.12, 1.12, 1);
  sp.renderOrder = 25;
  sp.userData.setSymbol = (sym, col = color) => {
    ctx.clearRect(0, 0, 96, 96);
    if (!sym) {
      tex.needsUpdate = true;
      sp.visible = false;
      return;
    }
    sp.visible = true;
    ctx.fillStyle = 'rgba(18,22,30,0.78)';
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

let contactShadowTex = null;
function makeContactShadow(radius = 0.85, opacity = 0.42) {
  if (!contactShadowTex) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0, 'rgba(10,12,16,0.92)');
    g.addColorStop(0.55, 'rgba(10,12,16,0.42)');
    g.addColorStop(1, 'rgba(10,12,16,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    contactShadowTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity, depthWrite: false })
  );
  m.rotation.x = -Math.PI * 0.5;
  m.position.y = 0.05;
  return m;
}

// Build realistic articulated hero mesh with smooth proportions & PBR armor/leather/steel.
export function createHeroMesh(classId = 'knight', name = '모험가', level = 1, isLocal = false) {
  const pbr = getPBRTextures();
  const cls = CLASSES[classId] || CLASSES.knight;
  const root = new THREE.Group();
  root.add(makeContactShadow(0.95, 0.45));

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.6, 0.78, 32),
    new THREE.MeshBasicMaterial({
      color: isLocal ? 0xffe07d : cls.color,
      transparent: true,
      opacity: isLocal ? 0.55 : 0.28,
      side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI * 0.5;
  ring.position.y = 0.06;
  root.add(ring);

  const body = new THREE.Group();
  root.add(body);

  const skin = pbrMat(0xe6b898, { roughness: 0.76, metalness: 0.02 });
  const steel = pbrMat(0xbcc4cf, {
    metalness: 0.88,
    roughness: 0.26,
    bumpMap: pbr.metalBump,
    bumpScale: 0.03,
  });
  const armor = classId === 'knight'
    ? pbrMat(0x2d589e, { metalness: 0.72, roughness: 0.34, bumpMap: pbr.metalBump, bumpScale: 0.025 })
    : pbrMat(cls.color, { roughness: 0.84, metalness: 0.08 });
  const leather = pbrMat(0x4c3525, { roughness: 0.86, metalness: 0.04 });
  const accent = pbrMat(0xdcb455, { metalness: 0.9, roughness: 0.26 });
  const capeMat = pbrMat(cls.cape, { roughness: 0.92, side: THREE.DoubleSide });

  // Rounded articulated legs with leather boots
  const makeLeg = (sx) => {
    const lg = new THREE.Group();
    lg.position.set(sx, 0.74, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.44, 6, 12), classId === 'knight' ? steel : leather);
    thigh.position.y = -0.34;
    thigh.castShadow = true;
    lg.add(thigh);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.34), leather);
    boot.position.set(0, -0.62, 0.05);
    boot.castShadow = true;
    lg.add(boot);
    return lg;
  };
  const legL = makeLeg(-0.18);
  const legR = makeLeg(0.18);
  body.add(legL);
  body.add(legR);

  // Tapered armored torso cuirass / tunic
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.86, 14), armor);
  torso.position.y = 1.12;
  torso.scale.set(1.06, 1, 0.76);
  torso.castShadow = true;
  body.add(torso);

  // Leather belt with brass buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.13, 14), leather);
  belt.position.y = 0.78;
  belt.scale.set(1.05, 1, 0.8);
  body.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.08), accent);
  buckle.position.set(0, 0.78, 0.25);
  body.add(buckle);

  // Flowing woven cape
  const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.12, 4, 6), capeMat);
  cape.position.set(0, 1.0, -0.27);
  cape.rotation.x = 0.16;
  cape.castShadow = true;
  body.add(cape);

  // Sculpted shoulder pauldrons
  for (const sx of [-0.42, 0.42]) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(classId === 'knight' ? 0.21 : 0.16, 12, 10),
      classId === 'knight' ? steel : armor
    );
    p.position.set(sx, 1.44, 0);
    p.scale.set(1.05, 0.8, 1.0);
    p.castShadow = true;
    body.add(p);
  }

  // Sculpted rounded head & neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.18, 10), skin);
  neck.position.y = 1.6;
  body.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), skin);
  head.position.y = 1.84;
  head.scale.set(0.94, 1.04, 0.96);
  head.castShadow = true;
  body.add(head);

  // Eyes facing +Z
  const eyeMat = pbrMat(0x1b1e24, { roughness: 0.25 });
  for (const ex of [-0.085, 0.085]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), eyeMat);
    eye.position.set(ex, 1.86, 0.23);
    body.add(eye);
  }

  // Class-specific realistic headgear
  if (classId === 'knight') {
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.295, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), steel);
    helm.position.y = 1.87;
    helm.castShadow = true;
    body.add(helm);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.24), pbrMat(0x282c33, { metalness: 0.8, roughness: 0.3 }));
    visor.position.set(0, 1.94, 0.21);
    body.add(visor);
    const plume = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.3, 0.44), pbrMat(0xb82e28, { roughness: 0.92 }));
    plume.position.set(0, 2.22, -0.04);
    body.add(plume);
  } else if (classId === 'archer') {
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.54, 14), capeMat);
    hood.position.set(0, 2.12, -0.07);
    hood.rotation.x = -0.32;
    hood.castShadow = true;
    body.add(hood);
    const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.68, 12), leather);
    quiver.position.set(0.22, 1.38, -0.28);
    quiver.rotation.z = -0.36;
    body.add(quiver);
  } else {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.06, 20), capeMat);
    brim.position.y = 2.02;
    body.add(brim);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.78, 16), capeMat);
    hat.position.set(0, 2.38, -0.05);
    hat.rotation.x = -0.18;
    hat.castShadow = true;
    body.add(hat);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 18), accent);
    band.rotation.x = Math.PI * 0.5;
    band.position.y = 2.08;
    body.add(band);
  }

  // Articulated arms
  const armR = new THREE.Group();
  armR.position.set(0.45, 1.38, 0);
  const rMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.44, 6, 10), classId === 'knight' ? steel : armor);
  rMesh.position.y = -0.26;
  rMesh.castShadow = true;
  armR.add(rMesh);
  body.add(armR);

  const armL = new THREE.Group();
  armL.position.set(-0.45, 1.38, 0);
  const lMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.44, 6, 10), classId === 'knight' ? steel : armor);
  lMesh.position.y = -0.26;
  lMesh.castShadow = true;
  armL.add(lMesh);
  body.add(armL);

  let orb = null;
  if (classId === 'knight') {
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.07, 0.1), accent);
    guard.position.set(0, -0.5, 0.22);
    armR.add(guard);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.38, 0.04), steel);
    blade.position.set(0, -0.45, 0.88);
    blade.rotation.x = Math.PI * 0.44;
    blade.castShadow = true;
    armR.add(blade);
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.22, 0.09, 14), pbrMat(0x284f8e, { metalness: 0.65, roughness: 0.36 }));
    shield.rotation.x = Math.PI * 0.5;
    shield.scale.set(1.0, 1.0, 1.32);
    shield.position.set(-0.14, -0.35, 0.22);
    shield.castShadow = true;
    armL.add(shield);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), accent);
    boss.position.set(-0.14, -0.35, 0.28);
    armL.add(boss);
  } else if (classId === 'archer') {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 8, 18, Math.PI), leather);
    bow.position.set(0, -0.38, 0.36);
    bow.rotation.y = Math.PI * 0.5;
    bow.rotation.z = -Math.PI * 0.5;
    armL.add(bow);
  } else {
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.0, 10), leather);
    staff.position.set(0, -0.1, 0.34);
    staff.rotation.x = 0.22;
    armR.add(staff);
    orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 14, 12),
      new THREE.MeshPhysicalMaterial({
        color: 0x7de8ff,
        emissive: 0x2bb8ff,
        emissiveIntensity: 1.4,
        roughness: 0.08,
        clearcoat: 1.0,
      })
    );
    orb.position.set(0, 0.96, 0.56);
    armR.add(orb);
  }

  const plate = createNameplate(name, level, isLocal ? '#f5d27a' : '#a6d2ff');
  plate.position.y = 3.05;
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
    u.walkT += dt * 10.2;
    const sw = Math.sin(u.walkT);
    u.legL.rotation.x = sw * 0.6;
    u.legR.rotation.x = -sw * 0.6;
    u.armL.rotation.x = -sw * 0.42;
    u.body.position.y = Math.abs(sw) * 0.08;
    u.cape.rotation.x = 0.34 + Math.abs(sw) * 0.16;
  } else {
    u.legL.rotation.x *= 0.82;
    u.legR.rotation.x *= 0.82;
    u.armL.rotation.x *= 0.82;
    u.body.position.y = Math.sin(time * 2.5) * 0.025;
    u.cape.rotation.x = 0.14 + Math.sin(time * 2.0) * 0.05;
  }
  if (u.orb) u.orb.rotation.y += dt * 2.2;
}

export function createNpcMesh(npc) {
  const root = new THREE.Group();
  root.add(makeContactShadow(0.85, 0.42));
  const body = new THREE.Group();
  root.add(body);

  const tunic = pbrMat(npc.color, { roughness: 0.82, metalness: npc.id === 'commander' ? 0.45 : 0.05 });
  const accent = pbrMat(npc.accent, { metalness: 0.6, roughness: 0.32 });
  const skin = pbrMat(0xe6b898, { roughness: 0.76 });

  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.7, 12), pbrMat(0x3a322e, { roughness: 0.88 }));
  legs.position.y = 0.35;
  legs.castShadow = true;
  body.add(legs);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.9, 14), tunic);
  torso.position.y = 1.1;
  torso.scale.set(1.04, 1, 0.78);
  torso.castShadow = true;
  body.add(torso);

  const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.15, 14), accent);
  trim.position.y = 0.74;
  body.add(trim);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), skin);
  head.position.y = 1.84;
  head.castShadow = true;
  body.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    pbrMat(npc.id === 'blacksmith' ? 0x3b2a22 : npc.id === 'healer' ? 0xd9c28c : 0x503a28, { roughness: 0.9 })
  );
  hair.position.y = 1.87;
  body.add(hair);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.76, 0.92, 32),
    new THREE.MeshBasicMaterial({ color: npc.accent, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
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
  const pbr = getPBRTextures();
  const def = MONSTER_TYPES[typeId] || MONSTER_TYPES.slime;
  const root = new THREE.Group();
  root.add(makeContactShadow(def.isBoss ? 3.4 : 0.9, 0.46));
  const body = new THREE.Group();
  root.add(body);

  let wingL = null;
  let wingR = null;
  let jaw = null;
  let tail = null;

  if (typeId === 'slime') {
    const gel = new THREE.Mesh(
      new THREE.SphereGeometry(0.82, 20, 16),
      new THREE.MeshPhysicalMaterial({
        color: 0x3fa85e,
        roughness: 0.08,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        transparent: true,
        opacity: 0.84,
      })
    );
    gel.scale.set(1.12, 0.82, 1.12);
    gel.position.y = 0.66;
    gel.castShadow = true;
    body.add(gel);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), pbrMat(0xa6ffbe, { emissive: 0x4de07c, emissiveIntensity: 0.5 }));
    core.position.y = 0.62;
    body.add(core);
  } else if (typeId === 'goblin') {
    const skin = pbrMat(0x557536, { roughness: 0.88, bumpMap: pbr.groundDetail.bumpMap, bumpScale: 0.05 });
    const cloth = pbrMat(0x543822, { roughness: 0.94 });
    const legs = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.34, 6, 10), skin);
    legs.position.y = 0.32;
    body.add(legs);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.64, 12), cloth);
    torso.position.y = 0.78;
    torso.castShadow = true;
    body.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), skin);
    head.position.y = 1.3;
    head.castShadow = true;
    body.add(head);
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.38, 8), skin);
      ear.position.set(sx * 0.34, 1.32, 0);
      ear.rotation.z = sx * -1.15;
      body.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), pbrMat(0xffbe3b, { emissive: 0xff8000, emissiveIntensity: 1.0 }));
      eye.position.set(sx * 0.1, 1.33, 0.22);
      body.add(eye);
    }
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.74, 0.14), pbrMat(0x9ca4ad, { metalness: 0.82, roughness: 0.34 }));
    blade.position.set(0.4, 0.84, 0.34);
    blade.rotation.x = 0.75;
    body.add(blade);
  } else if (typeId === 'wolf') {
    const fur = pbrMat(0x6c737c, { roughness: 0.94, bumpMap: pbr.bark.bumpMap, bumpScale: 0.08 });
    const dark = pbrMat(0x40464e, { roughness: 0.95 });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.9, 8, 14), fur);
    torso.rotation.x = Math.PI * 0.5;
    torso.position.y = 0.78;
    torso.castShadow = true;
    body.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), fur);
    head.position.set(0, 1.06, 0.76);
    head.castShadow = true;
    body.add(head);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 10), dark);
    snout.rotation.x = Math.PI * 0.5;
    snout.position.set(0, 0.98, 1.08);
    body.add(snout);
    for (const sx of [-0.15, 0.15]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 8), dark);
      ear.position.set(sx, 1.34, 0.7);
      body.add(ear);
    }
    tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.58, 6, 8), dark);
    tail.position.set(0, 0.9, -0.84);
    tail.rotation.x = -0.7;
    body.add(tail);
    for (const [lx, lz] of [[-0.22, 0.45], [0.22, 0.45], [-0.22, -0.45], [0.22, -0.45]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.56, 8), dark);
      leg.position.set(lx, 0.28, lz);
      body.add(leg);
    }
  } else if (typeId === 'skeleton') {
    const bone = pbrMat(0xcfc8b4, { roughness: 0.86, bumpMap: pbr.groundDetail.bumpMap, bumpScale: 0.05 });
    const rusted = pbrMat(0x52575e, { metalness: 0.72, roughness: 0.48, bumpMap: pbr.metalBump, bumpScale: 0.04 });
    const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.72, 10), bone);
    legs.position.y = 0.36;
    body.add(legs);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.78, 12), rusted);
    torso.position.y = 1.1;
    torso.castShadow = true;
    body.add(torso);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), bone);
    skull.position.y = 1.82;
    skull.castShadow = true;
    body.add(skull);
    for (const ex of [-0.09, 0.09]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), pbrMat(0x58ecff, { emissive: 0x20d2ff, emissiveIntensity: 1.8 }));
      eye.position.set(ex, 1.84, 0.22);
      body.add(eye);
    }
    const sword = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.38, 0.05), rusted);
    sword.position.set(0.48, 1.15, 0.5);
    sword.rotation.x = 0.9;
    body.add(sword);
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.08, 12), rusted);
    shield.rotation.x = Math.PI * 0.5;
    shield.scale.set(1, 1, 1.3);
    shield.position.set(-0.46, 1.05, 0.3);
    body.add(shield);
  } else {
    // Boss: Realistic Crimson Flame Drake Ignis with scale PBR + ribbed wing membranes
    const scale = new THREE.MeshStandardMaterial({
      color: 0xb84c38,
      map: pbr.dragonScale.map,
      bumpMap: pbr.dragonScale.bumpMap,
      bumpScale: 0.22,
      roughness: 0.48,
      metalness: 0.24,
    });
    const wingMem = new THREE.MeshStandardMaterial({
      color: 0x6e1f18,
      roughness: 0.78,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });
    const magma = pbrMat(0xff7728, { emissive: 0xff4200, emissiveIntensity: 1.4, roughness: 0.35 });
    const horn = pbrMat(0x28201e, { roughness: 0.4, metalness: 0.2 });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 2.2, 10, 18), scale);
    torso.rotation.x = Math.PI * 0.5;
    torso.position.y = 2.18;
    torso.castShadow = true;
    body.add(torso);

    const core = new THREE.Mesh(new THREE.SphereGeometry(0.76, 14, 12), magma);
    core.position.set(0, 1.9, 1.3);
    body.add(core);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.68, 1.9, 14), scale);
    neck.position.set(0, 3.25, 1.8);
    neck.rotation.x = 0.4;
    neck.castShadow = true;
    body.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.78, 16, 14), scale);
    head.scale.set(0.9, 0.72, 1.45);
    head.position.set(0, 4.1, 2.55);
    head.castShadow = true;
    body.add(head);

    jaw = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.28, 1.45), magma);
    jaw.position.set(0, 3.55, 2.75);
    body.add(jaw);

    for (const sx of [-0.46, 0.46]) {
      const h = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.35, 10), horn);
      h.position.set(sx, 4.88, 1.95);
      h.rotation.x = -0.7;
      body.add(h);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), pbrMat(0xffe066, { emissive: 0xff9214, emissiveIntensity: 2.0 }));
      eye.position.set(sx * 1.15, 4.2, 3.12);
      body.add(eye);
    }

    wingL = new THREE.Group();
    wingL.position.set(-0.85, 2.85, 0.2);
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.3), wingMem);
    wl.position.set(-2.2, 0.45, -0.35);
    wl.rotation.x = -0.22;
    wl.castShadow = true;
    wingL.add(wl);
    const boneL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.5, 8), horn);
    boneL.rotation.z = Math.PI * 0.5;
    boneL.position.set(-2.2, 1.0, 0.28);
    wingL.add(boneL);
    body.add(wingL);

    wingR = new THREE.Group();
    wingR.position.set(0.85, 2.85, 0.2);
    const wr = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.3), wingMem);
    wr.position.set(2.2, 0.45, -0.35);
    wr.rotation.x = -0.22;
    wr.castShadow = true;
    wingR.add(wr);
    const boneR = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.5, 8), horn);
    boneR.rotation.z = Math.PI * 0.5;
    boneR.position.set(2.2, 1.0, 0.28);
    wingR.add(boneR);
    body.add(wingR);

    tail = new THREE.Mesh(new THREE.ConeGeometry(0.6, 3.8, 12), scale);
    tail.position.set(0, 1.75, -3.2);
    tail.rotation.x = -Math.PI * 0.46;
    tail.castShadow = true;
    body.add(tail);

    for (const [lx, lz] of [[-0.78, 1.0], [0.78, 1.0], [-0.78, -1.0], [0.78, -1.0]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.65, 10), scale);
      leg.position.set(lx, 0.82, lz);
      leg.castShadow = true;
      body.add(leg);
    }
  }

  const targetRing = new THREE.Mesh(
    new THREE.RingGeometry(def.isBoss ? 2.8 : 0.95, def.isBoss ? 3.22 : 1.18, 36),
    new THREE.MeshBasicMaterial({ color: 0xff5f42, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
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
  u.bobT += dt * (isMoving ? 8.2 : 3.0);

  if (u.typeId === 'slime') {
    const squash = 1 + Math.sin(u.bobT) * 0.14;
    u.body.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    u.body.position.y = isMoving ? Math.abs(Math.sin(u.bobT)) * 0.44 : 0;
  } else if (u.typeId === 'boss') {
    const flap = Math.sin(time * 3.0) * 0.34;
    if (u.wingL) u.wingL.rotation.z = flap;
    if (u.wingR) u.wingR.rotation.z = -flap;
    if (u.tail) u.tail.rotation.y = Math.sin(time * 2.1) * 0.25;
    u.body.position.y = Math.sin(time * 2.0) * 0.2;
  } else {
    u.body.position.y = isMoving ? Math.abs(Math.sin(u.bobT)) * 0.14 : Math.sin(u.bobT * 0.5) * 0.03;
    if (u.tail) u.tail.rotation.y = Math.sin(time * 4.5) * 0.32;
  }

  if (u.hitFlash > 0) {
    u.hitFlash = Math.max(0, u.hitFlash - dt * 6);
    mesh.scale.setScalar(1 + u.hitFlash * 0.12);
  } else {
    mesh.scale.setScalar(1);
  }
}

export function createLootMesh(gold = 15, kind = 'gold') {
  const g = new THREE.Group();
  const color = kind === 'potion' ? 0xd93f54 : 0xf0c248;
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 1),
    new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 0.72, roughness: 0.12, metalness: 0.45, clearcoat: 1.0 })
  );
  gem.position.y = 0.55;
  g.add(gem);

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.25, 3.0, 10, 1, true),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })
  );
  beam.position.y = 1.5;
  g.add(beam);
  g.userData = { gem, gold, kind };
  return g;
}
