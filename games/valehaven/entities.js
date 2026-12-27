import * as THREE from 'three';
import { CLASSES, MONSTER_TYPES } from './shared.js';
import { getPBRTextures } from './textures.js';

// --- Materials -------------------------------------------------------------

// Game data colours are saturated UI colours; dyed wool and painted wood are far duller.
function muted(hex, sat = 0.55, light = 0.7) {
  const c = new THREE.Color(hex);
  const hsl = {};
  c.getHSL(hsl);
  return c.setHSL(hsl.h, hsl.s * sat, hsl.l * light);
}

function makeMats() {
  const pbr = getPBRTextures();
  return {
    steel: (color = 0x8e949b, rough = 0.36) =>
      new THREE.MeshStandardMaterial({ color, metalness: 0.92, roughness: rough, bumpMap: pbr.metalBump, bumpScale: 0.4 }),
    mail: () =>
      new THREE.MeshStandardMaterial({ color: 0x55585e, metalness: 0.78, roughness: 0.52, bumpMap: pbr.mailBump, bumpScale: 1.4 }),
    cloth: (color) =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.96,
        metalness: 0,
        bumpMap: pbr.clothBump,
        bumpScale: 0.8,
        side: THREE.DoubleSide,
      }),
    leather: (color = 0x3b2a1e) => new THREE.MeshStandardMaterial({ color, roughness: 0.68, metalness: 0 }),
    skin: (color = 0xc2937a) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0 }),
    wood: (color = 0x4a3524) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0 }),
    brass: () => new THREE.MeshStandardMaterial({ color: 0x8a6c34, metalness: 0.9, roughness: 0.42 }),
    dark: () => new THREE.MeshBasicMaterial({ color: 0x050505 }),
  };
}

function part(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

function lathe(points, mat, zScale = 0.64, seg = 18) {
  const m = part(new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat);
  m.scale.z = zScale;
  return m;
}

// --- Nameplates ------------------------------------------------------------

const plateWorldPos = new THREE.Vector3();

// Labels are sized in world units; without this they balloon when the camera is close and
// clutter the horizon when far. Hold them near constant size up close and fade them out by `fadeAt`.
function keepReadable(sprite, w, h, fadeAt) {
  sprite.scale.set(w, h, 1);
  sprite.onBeforeRender = (renderer, scene, camera) => {
    const d = camera.position.distanceTo(sprite.getWorldPosition(plateWorldPos));
    const k = Math.min(1.5, Math.max(0.4, d / 9));
    sprite.scale.set(w * k, h * k, 1);
    sprite.material.opacity = Math.min(1, Math.max(0, (fadeAt - d) / 8));
  };
}

// Floating name + thin health bar, drawn as outlined text with no backing panel.
export function createNameplate(name, level, color = '#f1e3bd', isBoss = false) {
  const canvas = document.createElement('canvas');
  canvas.width = isBoss ? 384 : 288;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;

  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.renderOrder = 20;
  keepReadable(sprite, isBoss ? 4.2 : 2.25, isBoss ? 0.7 : 0.5, isBoss ? 70 : 36);

  let lastKey = '';
  sprite.userData.updatePlate = (hpRatio = 1, customName = name, customLv = level, customTag = '') => {
    const keyVal = hpRatio < 0 ? -1 : Math.round(Math.max(0, Math.min(1, hpRatio)) * 50);
    const key = `${keyVal}|${customName}|${customLv}|${customTag}`;
    if (key === lastKey) return;
    lastKey = key;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.font = '600 22px "Noto Sans KR", "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const label = customTag ? `${customName} · ${customTag}` : `${customName}  Lv.${customLv}`;
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.lineWidth = 5;
    ctx.strokeText(label, w / 2, 24);
    ctx.fillStyle = color;
    ctx.fillText(label, w / 2, 24);

    if (hpRatio >= 0) {
      const clamped = Math.max(0, Math.min(1, hpRatio));
      const barW = isBoss ? 300 : 130;
      const barX = (w - barW) / 2;
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(barX - 1, 45, barW + 2, 8);
      ctx.fillStyle = isBoss || color === '#e8b9ad' ? '#b5382c' : '#5f9e4a';
      ctx.fillRect(barX, 46, barW * clamped, 6);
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
  sp.renderOrder = 25;
  keepReadable(sp, 0.62, 0.62, 44);
  sp.userData.setSymbol = (sym, col = color) => {
    ctx.clearRect(0, 0, 96, 96);
    if (!sym) {
      tex.needsUpdate = true;
      sp.visible = false;
      return;
    }
    sp.visible = true;
    ctx.font = 'bold 84px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.lineWidth = 9;
    ctx.strokeText(sym, 48, 52);
    ctx.fillStyle = col;
    ctx.fillText(sym, 48, 52);
    tex.needsUpdate = true;
  };
  sp.userData.setSymbol(symbol, color);
  return sp;
}

let contactShadowTex = null;
function makeContactShadow(radius = 0.5, opacity = 0.5) {
  if (!contactShadowTex) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0, 'rgba(8,9,10,0.9)');
    g.addColorStop(0.5, 'rgba(8,9,10,0.4)');
    g.addColorStop(1, 'rgba(8,9,10,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    contactShadowTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity, depthWrite: false })
  );
  m.rotation.x = -Math.PI * 0.5;
  m.position.y = 0.04;
  return m;
}

// --- Human figure ----------------------------------------------------------

const TORSO = [
  [0.001, 0.84], [0.135, 0.86], [0.16, 0.93], [0.15, 1.02], [0.135, 1.1], [0.15, 1.22],
  [0.175, 1.34], [0.18, 1.42], [0.15, 1.485], [0.065, 1.52], [0.05, 1.56], [0.001, 1.56],
];

// A 1.8 m articulated figure at roughly 7.5 heads tall. The figure faces +Z, so its right hand is at -X.
// `o` supplies one material per body region plus optional `build` (breadth) and `thick` (limb girth).
function buildHumanoid(o) {
  const body = new THREE.Group();
  const w = o.build || 1;
  const t = o.thick || 1;

  const leg = (sx) => {
    const hip = new THREE.Group();
    hip.position.set(sx * 0.095 * w, 0.92, 0);
    hip.add(part(new THREE.CapsuleGeometry(0.078 * t, 0.34, 4, 10), o.thigh, 0, -0.21, 0));
    const knee = new THREE.Group();
    knee.position.y = -0.44;
    hip.add(knee);
    knee.add(part(new THREE.CapsuleGeometry(0.058 * t, 0.32, 4, 10), o.shin, 0, -0.2, 0));
    knee.add(part(new THREE.BoxGeometry(0.09, 0.075, 0.25), o.foot, 0, -0.44, 0.055));
    body.add(hip);
    return [hip, knee];
  };
  const [legR, kneeR] = leg(-1);
  const [legL, kneeL] = leg(1);

  const torso = lathe(TORSO.map(([r, y]) => [r * w, y]), o.torso, 0.62);
  body.add(torso);

  const arm = (sx) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(sx * 0.215 * w, 1.44, 0);
    shoulder.rotation.z = sx * 0.07;
    shoulder.add(part(new THREE.CapsuleGeometry(0.05 * t, 0.2, 4, 10), o.upper, 0, -0.14, 0));
    const elbow = new THREE.Group();
    elbow.position.y = -0.29;
    elbow.rotation.x = -0.18;
    shoulder.add(elbow);
    elbow.add(part(new THREE.CapsuleGeometry(0.043 * t, 0.19, 4, 10), o.fore, 0, -0.13, 0));
    const hand = new THREE.Group();
    hand.position.y = -0.28;
    elbow.add(hand);
    const palm = part(new THREE.SphereGeometry(0.045, 10, 8), o.hand);
    palm.scale.set(0.75, 1.15, 0.55);
    hand.add(palm);
    body.add(shoulder);
    return [shoulder, elbow, hand];
  };
  const [armR, elbowR, handR] = arm(-1);
  const [armL, elbowL, handL] = arm(1);

  body.add(part(new THREE.CylinderGeometry(0.045, 0.052, 0.1, 10), o.skin, 0, 1.58, 0));

  const head = new THREE.Group();
  head.position.y = 1.69;
  body.add(head);
  if (!o.noFace) {
    const skull = part(new THREE.SphereGeometry(0.105, 18, 14), o.skin);
    skull.scale.set(0.9, 1.1, 1.0);
    head.add(skull);
    const jaw = part(new THREE.SphereGeometry(0.075, 12, 10), o.skin, 0, -0.065, 0.018);
    jaw.scale.set(0.95, 0.85, 1.0);
    head.add(jaw);
    const nose = part(new THREE.ConeGeometry(0.014, 0.045, 6), o.skin, 0, -0.012, 0.107);
    nose.rotation.x = -0.35;
    head.add(nose);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 0.25 });
    for (const ex of [-0.036, 0.036]) {
      head.add(part(new THREE.SphereGeometry(0.011, 8, 6), eyeMat, ex, 0.018, 0.094));
      head.add(part(new THREE.SphereGeometry(0.02, 8, 6), o.skin, ex * 2.55, -0.005, 0.005));
    }
  }

  return { body, torso, head, legL, legR, kneeL, kneeR, armL, armR, elbowL, elbowR, handL, handR };
}

function addHair(h, mat, long = false) {
  const cap = part(new THREE.SphereGeometry(0.112, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), mat, 0, 0.012, -0.012);
  cap.scale.set(0.93, 1.1, 1.04);
  cap.rotation.x = -0.3;
  h.head.add(cap);
  if (long) {
    const back = part(new THREE.SphereGeometry(0.1, 12, 10), mat, 0, -0.07, -0.05);
    back.scale.set(0.95, 1.5, 0.7);
    h.head.add(back);
  }
}

function addBeard(h, mat) {
  const beard = part(new THREE.SphereGeometry(0.07, 12, 8), mat, 0, -0.085, 0.035);
  beard.scale.set(1.0, 0.8, 0.85);
  h.head.add(beard);
}

// Hood open at the face, with a mantle over the shoulders.
function addHood(h, mat, up = true) {
  if (up) {
    const hood = part(new THREE.SphereGeometry(0.128, 18, 12, Math.PI * 0.5 + 0.85, Math.PI * 2 - 1.7), mat, 0, 0.012, -0.008);
    hood.scale.set(0.96, 1.12, 1.1);
    h.head.add(hood);
    const peak = part(new THREE.ConeGeometry(0.06, 0.16, 8), mat, 0, 0.05, -0.13);
    peak.rotation.x = -1.9;
    h.head.add(peak);
  } else {
    const roll = part(new THREE.TorusGeometry(0.085, 0.045, 8, 14), mat, 0, 1.56, -0.05);
    roll.rotation.x = Math.PI * 0.5 - 0.35;
    roll.scale.set(1.15, 1, 1);
    h.body.add(roll);
  }
  h.body.add(lathe([[0.062, 1.6], [0.1, 1.56], [0.2, 1.47], [0.245, 1.37], [0.25, 1.33]], mat, 0.74));
}

// Knee-length garment: tunic, surcoat or (with a longer hem) a robe.
function addSkirted(h, mat, hemY, hemR, w = 1) {
  const pts = [[0.07, 1.515], [0.156, 1.49], [0.188, 1.43], [0.184, 1.34], [0.158, 1.22], [0.146, 1.1]];
  const drop = 1.1 - hemY;
  for (let i = 1; i <= 4; i++) pts.push([0.146 + (hemR - 0.146) * Math.pow(i / 4, 0.8), 1.1 - (drop * i) / 4]);
  h.body.add(lathe(pts.map(([r, y]) => [r * w, y]), mat, hemY < 0.5 ? 0.8 : 0.66));
}

function addBelt(h, mat, buckleMat, w = 1) {
  const belt = part(new THREE.CylinderGeometry(0.152 * w, 0.156 * w, 0.045, 18, 1, true), mat, 0, 1.085, 0);
  belt.scale.z = 0.68;
  h.body.add(belt);
  h.body.add(part(new THREE.BoxGeometry(0.045, 0.05, 0.014), buckleMat, 0, 1.085, 0.107));
}

function addCloak(h, mat, length = 0.98, width = 0.5) {
  const pivot = new THREE.Group();
  pivot.position.set(0, 1.47, -0.105);
  const geo = new THREE.PlaneGeometry(width, length, 12, 6);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const fall = 0.5 - p.getY(i) / length;
    p.setX(i, p.getX(i) * (0.72 + fall * 0.5));
    p.setZ(i, -Math.cos((p.getX(i) / width) * Math.PI) * 0.06 - fall * 0.05 + Math.sin(p.getX(i) * 38) * 0.014 * fall);
  }
  geo.computeVertexNormals();
  pivot.add(part(geo, mat, 0, -length * 0.5, 0));
  pivot.rotation.x = 0.14;
  h.body.add(pivot);
  return pivot;
}

function makeSword(m, bladeLen = 0.82, rusty = false) {
  const g = new THREE.Group();
  const steel = rusty ? m.steel(0x5a4a3c, 0.75) : m.steel(0xb4bac2, 0.22);
  const blade = part(new THREE.CylinderGeometry(0.006, 0.026, bladeLen, 4), steel, 0, 0.1 + bladeLen * 0.5, 0);
  blade.scale.z = 0.22;
  blade.rotation.y = Math.PI * 0.25;
  g.add(blade);
  g.add(part(new THREE.BoxGeometry(0.2, 0.022, 0.028), rusty ? steel : m.steel(0x6e7379, 0.45), 0, 0.09, 0));
  g.add(part(new THREE.CylinderGeometry(0.014, 0.016, 0.15, 8), m.leather(0x2a1c14), 0, 0, 0));
  g.add(part(new THREE.SphereGeometry(0.024, 10, 8), rusty ? steel : m.brass(), 0, -0.09, 0));
  return g;
}

function makeHeaterShield(m, faceColor) {
  const s = new THREE.Shape();
  s.moveTo(-0.2, 0.27);
  s.lineTo(0.2, 0.27);
  s.lineTo(0.2, 0.03);
  s.quadraticCurveTo(0.19, -0.2, 0, -0.33);
  s.quadraticCurveTo(-0.19, -0.2, -0.2, 0.03);
  s.closePath();
  const g = new THREE.Group();
  const face = new THREE.MeshStandardMaterial({ color: faceColor, roughness: 0.55, metalness: 0.1 });
  g.add(part(new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.008, bevelSegments: 1 }), face));
  g.add(part(new THREE.BoxGeometry(0.4, 0.035, 0.008), m.steel(0x9aa0a6, 0.4), 0, 0.12, 0.034));
  g.add(part(new THREE.BoxGeometry(0.035, 0.56, 0.008), m.steel(0x9aa0a6, 0.4), 0, -0.02, 0.034));
  const boss = part(new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), m.steel(0x9aa0a6, 0.35), 0, 0.12, 0.03);
  boss.rotation.x = Math.PI * 0.5;
  g.add(boss);
  return g;
}

function finishFigure(root, h) {
  root.add(h.body);
  return {
    body: h.body,
    legL: h.legL, legR: h.legR, kneeL: h.kneeL, kneeR: h.kneeR,
    armL: h.armL, armR: h.armR, elbowL: h.elbowL, elbowR: h.elbowR,
    elbowRestR: h.elbowR.rotation.x,
    stride: 0.55,
    armSwingL: 0.4,
    walkT: Math.random() * 6,
    swingT: 0,
    hitFlash: 0,
  };
}

export function createHeroMesh(classId = 'knight', name = '모험가', level = 1, isLocal = false) {
  const m = makeMats();
  const cls = CLASSES[classId] || CLASSES.knight;
  const root = new THREE.Group();
  root.add(makeContactShadow(0.55, 0.5));

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.44, 0.48, 40),
    new THREE.MeshBasicMaterial({ color: 0xf2e2b0, transparent: true, opacity: isLocal ? 0.32 : 0, side: THREE.DoubleSide, depthWrite: false })
  );
  ring.rotation.x = -Math.PI * 0.5;
  ring.position.y = 0.05;
  ring.visible = isLocal;
  root.add(ring);

  const skin = m.skin();
  const leather = m.leather();
  let h;
  let cape = null;
  let orb = null;
  let stride = 0.55;
  let armSwingL = 0.4;

  if (classId === 'knight') {
    const steel = m.steel();
    const mail = m.mail();
    const surcoat = m.cloth(muted(cls.color, 0.6, 0.55));
    h = buildHumanoid({ skin, torso: mail, thigh: mail, shin: steel, foot: steel, upper: mail, fore: steel, hand: steel, thick: 1.08, build: 1.06, noFace: true });

    addSkirted(h, surcoat, 0.6, 0.215, 1.07);
    addBelt(h, leather, m.brass(), 1.09);
    // Plate: knee cops, pauldrons, gorget
    for (const k of [h.kneeL, h.kneeR]) {
      const cop = part(new THREE.SphereGeometry(0.075, 10, 8), steel, 0, 0, 0.02);
      cop.scale.set(1, 1.1, 0.9);
      k.add(cop);
    }
    for (const a of [h.armL, h.armR]) {
      const pauldron = part(new THREE.SphereGeometry(0.092, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), steel, 0, 0.012, 0);
      pauldron.scale.set(1.15, 0.95, 1.2);
      a.add(pauldron);
    }
    for (const e of [h.elbowL, h.elbowR]) e.add(part(new THREE.SphereGeometry(0.058, 10, 8), steel));
    h.body.add(lathe([[0.07, 1.6], [0.085, 1.55], [0.14, 1.5], [0.165, 1.47]], steel, 0.8));

    // Great helm: flat-topped barrel with eye slit and brass cross
    h.head.add(part(new THREE.CylinderGeometry(0.108, 0.118, 0.25, 18), steel, 0, -0.012, 0));
    const crown = part(new THREE.SphereGeometry(0.108, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), steel, 0, 0.112, 0);
    crown.scale.y = 0.4;
    h.head.add(crown);
    h.head.add(part(new THREE.BoxGeometry(0.15, 0.012, 0.02), m.dark(), 0, 0.03, 0.107));
    h.head.add(part(new THREE.BoxGeometry(0.014, 0.24, 0.012), m.brass(), 0, -0.01, 0.116));
    h.head.add(part(new THREE.BoxGeometry(0.17, 0.014, 0.012), m.brass(), 0, 0.047, 0.108));

    cape = addCloak(h, m.cloth(muted(cls.cape, 0.45, 0.32)));

    // Sword in the right hand, shield strapped to the left forearm
    h.elbowR.rotation.x = -0.55;
    const sword = makeSword(m);
    sword.rotation.x = 1.9;
    h.handR.add(sword);

    h.elbowL.rotation.x = -1.15;
    const mount = new THREE.Group();
    mount.position.set(0.055, -0.13, 0);
    mount.rotation.x = 1.15;
    const shield = makeHeaterShield(m, muted(cls.color, 0.6, 0.5));
    shield.rotation.y = Math.PI * 0.5 - 0.55;
    mount.add(shield);
    h.elbowL.add(mount);
    armSwingL = 0.12;
  } else if (classId === 'archer') {
    const wool = m.cloth(muted(cls.color, 0.45, 0.5));
    const hose = m.cloth(0x4a3f33);
    const hoodMat = m.cloth(muted(cls.cape, 0.4, 0.42));
    h = buildHumanoid({ skin, torso: wool, thigh: hose, shin: leather, foot: leather, upper: wool, fore: wool, hand: skin });

    addSkirted(h, wool, 0.66, 0.2);
    // Leather jerkin over the tunic
    h.body.add(lathe([[0.165, 1.47], [0.192, 1.42], [0.188, 1.34], [0.162, 1.22], [0.152, 1.11]], m.leather(0x4a3626), 0.67));
    addBelt(h, leather, m.brass(), 1.05);
    addHair(h, m.wood(0x3a2a1c));
    addHood(h, hoodMat, true);
    cape = addCloak(h, hoodMat, 0.86, 0.46);
    h.elbowR.add(part(new THREE.CylinderGeometry(0.05, 0.046, 0.14, 10), m.leather(0x2d2016), 0, -0.14, 0));

    // Quiver across the back
    const quiver = new THREE.Group();
    quiver.position.set(-0.07, 1.28, -0.2);
    quiver.rotation.z = 0.4;
    quiver.add(part(new THREE.CylinderGeometry(0.05, 0.04, 0.5, 10), m.leather(0x33241a)));
    for (let i = 0; i < 5; i++) {
      const ax = Math.cos(i * 1.26) * 0.022;
      const az = Math.sin(i * 1.26) * 0.022;
      quiver.add(part(new THREE.CylinderGeometry(0.004, 0.004, 0.2, 5), m.wood(0x8a7453), ax, 0.33, az));
      quiver.add(part(new THREE.BoxGeometry(0.022, 0.07, 0.003), m.cloth(0xb0a898), ax, 0.4, az));
    }
    h.body.add(quiver);

    // Longbow held upright in the left hand
    h.elbowL.rotation.x = -0.6;
    const mount = new THREE.Group();
    mount.rotation.x = 0.6;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.8, -0.11),
      new THREE.Vector3(0, -0.45, 0.02),
      new THREE.Vector3(0, 0, 0.07),
      new THREE.Vector3(0, 0.45, 0.02),
      new THREE.Vector3(0, 0.8, -0.11),
    ]);
    mount.add(part(new THREE.TubeGeometry(curve, 24, 0.014, 6), m.wood(0x5c452c)));
    mount.add(part(new THREE.CylinderGeometry(0.0025, 0.0025, 1.6, 4), m.cloth(0xcfc8b8), 0, 0, -0.11));
    mount.add(part(new THREE.CylinderGeometry(0.019, 0.019, 0.13, 8), m.leather(0x2a1c14), 0, 0, 0.07));
    h.handL.add(mount);
    armSwingL = 0.15;
  } else {
    const robe = m.cloth(muted(cls.color, 0.36, 0.4));
    const trim = m.cloth(muted(cls.cape, 0.45, 0.3));
    h = buildHumanoid({ skin, torso: robe, thigh: robe, shin: robe, foot: leather, upper: robe, fore: robe, hand: skin, build: 0.97 });

    addSkirted(h, robe, 0.07, 0.3);
    // Wide sleeves
    for (const e of [h.elbowL, h.elbowR]) e.add(part(new THREE.CylinderGeometry(0.05, 0.085, 0.24, 12, 1, true), robe, 0, -0.13, 0));
    const sash = part(new THREE.CylinderGeometry(0.155, 0.16, 0.07, 18, 1, true), trim, 0, 1.08, 0);
    sash.scale.z = 0.82;
    h.body.add(sash);
    addHair(h, m.wood(0x6b655c), true);
    addBeard(h, m.wood(0x6b655c));
    addHood(h, trim, true);
    stride = 0.3;

    // Gnarled staff with a clasped crystal
    h.elbowR.rotation.x = -0.5;
    const mount = new THREE.Group();
    mount.rotation.x = 0.5;
    mount.add(part(new THREE.CylinderGeometry(0.014, 0.02, 1.74, 8), m.wood(0x3e2c1c)));
    for (let i = 0; i < 3; i++) {
      const prong = part(new THREE.CylinderGeometry(0.005, 0.009, 0.14, 5), m.wood(0x3e2c1c), Math.cos(i * 2.09) * 0.03, 0.93, Math.sin(i * 2.09) * 0.03);
      prong.rotation.set(Math.sin(i * 2.09) * 0.3, 0, -Math.cos(i * 2.09) * 0.3);
      mount.add(prong);
    }
    orb = part(
      new THREE.OctahedronGeometry(0.042, 0),
      new THREE.MeshPhysicalMaterial({ color: 0x9fd6e6, emissive: 0x3aa6cc, emissiveIntensity: 0.7, roughness: 0.1, clearcoat: 1.0 }),
      0, 0.97, 0
    );
    orb.scale.y = 1.5;
    mount.add(orb);
    h.handR.add(mount);
  }

  const plate = createNameplate(name, level, isLocal ? '#f1e3bd' : '#c9d8ea');
  plate.position.y = 2.16;
  root.add(plate);

  root.userData = { ...finishFigure(root, h), cape, orb, plate, ring, classId, stride, armSwingL };
  return root;
}

// Shared walk cycle for any jointed figure.
function animateLimbs(u, dt, time, isMoving, rate = 9.5) {
  if (isMoving) {
    u.walkT += dt * rate;
    const sw = Math.sin(u.walkT);
    const cw = Math.cos(u.walkT);
    u.legL.rotation.x = sw * u.stride;
    u.legR.rotation.x = -sw * u.stride;
    u.kneeL.rotation.x = Math.max(0, cw) * u.stride * 1.5;
    u.kneeR.rotation.x = Math.max(0, -cw) * u.stride * 1.5;
    u.armL.rotation.x = -sw * u.armSwingL;
    if (u.swingT <= 0) u.armR.rotation.x = sw * 0.3;
    u.body.position.y = Math.abs(cw) * 0.035 - 0.02;
  } else {
    u.legL.rotation.x *= 0.82;
    u.legR.rotation.x *= 0.82;
    u.kneeL.rotation.x *= 0.82;
    u.kneeR.rotation.x *= 0.82;
    u.armL.rotation.x *= 0.82;
    u.body.position.y = Math.sin(time * 1.6 + u.walkT) * 0.006;
  }
}

export function animateHero(mesh, dt, time, isMoving, isDodging = false) {
  const u = mesh.userData;
  if (!u || !u.body) return;

  animateLimbs(u, dt, time, isMoving);

  if (u.swingT > 0) {
    u.swingT = Math.max(0, u.swingT - dt * 3.6);
    const s = Math.sin(u.swingT * Math.PI);
    u.armR.rotation.x = -1.9 * s;
    u.elbowR.rotation.x = u.elbowRestR * (1 - s * 0.8);
    u.body.rotation.y = -0.3 * s;
  } else {
    if (!isMoving) u.armR.rotation.x *= 0.85;
    u.elbowR.rotation.x = u.elbowRestR;
    u.body.rotation.y *= 0.85;
  }

  if (isDodging) {
    u.body.rotation.x = (u.body.rotation.x + dt * 16) % (Math.PI * 2);
  } else {
    u.body.rotation.x *= 0.78;
  }

  if (u.cape) {
    u.cape.rotation.x = isMoving ? 0.34 + Math.abs(Math.sin(u.walkT)) * 0.14 : 0.12 + Math.sin(time * 1.4) * 0.03;
  }
  if (u.orb) u.orb.rotation.y += dt * 1.2;
}

export function createNpcMesh(npc) {
  const m = makeMats();
  const root = new THREE.Group();
  root.add(makeContactShadow(0.55, 0.5));

  const skin = m.skin(npc.id === 'blacksmith' ? 0xb07f62 : 0xc79a82);
  const leather = m.leather();
  const main = m.cloth(muted(npc.color, 0.5, npc.id === 'healer' ? 0.82 : 0.55));
  let h;

  if (npc.id === 'commander') {
    const steel = m.steel();
    const mail = m.mail();
    h = buildHumanoid({ skin, torso: mail, thigh: mail, shin: steel, foot: steel, upper: mail, fore: steel, hand: steel, thick: 1.08, build: 1.08 });
    addSkirted(h, main, 0.6, 0.215, 1.09);
    addBelt(h, leather, m.brass(), 1.11);
    for (const a of [h.armL, h.armR]) {
      const pauldron = part(new THREE.SphereGeometry(0.092, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), steel, 0, 0.012, 0);
      pauldron.scale.set(1.15, 0.95, 1.2);
      a.add(pauldron);
    }
    h.body.add(lathe([[0.07, 1.6], [0.085, 1.55], [0.14, 1.5], [0.165, 1.47]], steel, 0.8));
    addHair(h, m.wood(0x5a5650));
    addBeard(h, m.wood(0x5a5650));
    addCloak(h, m.cloth(muted(npc.color, 0.5, 0.4)), 1.05, 0.54);
    // Sheathed sword at the left hip
    const scabbard = makeSword(m, 0.78);
    scabbard.position.set(0.19, 1.02, -0.02);
    scabbard.rotation.set(Math.PI - 0.25, 0, 0.08);
    h.body.add(scabbard);
  } else if (npc.id === 'blacksmith') {
    h = buildHumanoid({ skin, torso: main, thigh: m.cloth(0x3d352d), shin: leather, foot: leather, upper: main, fore: skin, hand: skin, thick: 1.2, build: 1.16 });
    // Leather apron, bib to knee
    const apron = part(new THREE.CylinderGeometry(0.2, 0.22, 0.86, 14, 1, true, -0.95, 1.9), m.leather(0x36271c), 0, 0.98, 0);
    apron.scale.z = 0.7;
    apron.material.side = THREE.DoubleSide;
    h.body.add(apron);
    addBelt(h, leather, m.steel(), 1.26);
    addBeard(h, m.wood(0x2a1e16));
    h.elbowR.rotation.x = -0.9;
    const hammer = new THREE.Group();
    hammer.rotation.x = 1.6;
    hammer.add(part(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 6), m.wood(), 0, 0.14, 0));
    hammer.add(part(new THREE.BoxGeometry(0.12, 0.055, 0.055), m.steel(0x55585c, 0.6), 0, 0.31, 0));
    h.handR.add(hammer);
  } else {
    // Healer and merchant: full-length gown with a head covering
    h = buildHumanoid({ skin, torso: main, thigh: main, shin: main, foot: leather, upper: main, fore: main, hand: skin, build: 0.92, thick: 0.9 });
    addSkirted(h, main, 0.06, 0.3, 0.94);
    const accent = m.cloth(muted(npc.accent, 0.45, 0.6));
    const sash = part(new THREE.CylinderGeometry(0.146, 0.15, 0.06, 18, 1, true), accent, 0, 1.09, 0);
    sash.scale.z = 0.82;
    h.body.add(sash);
    addHair(h, m.wood(npc.id === 'healer' ? 0x9a8358 : 0x4a3222), true);
    if (npc.id === 'healer') {
      addHood(h, main, true);
      h.elbowL.rotation.x = -1.5;
      h.elbowR.rotation.x = -1.5;
      h.armL.rotation.z = -0.25;
      h.armR.rotation.z = 0.25;
    } else {
      // Merchant: linen coif and apron
      const coif = part(new THREE.SphereGeometry(0.118, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), m.cloth(0xc9bfa8), 0, 0.02, -0.01);
      coif.scale.set(0.95, 1.05, 1.08);
      coif.rotation.x = -0.35;
      h.head.add(coif);
      const apron = part(new THREE.CylinderGeometry(0.16, 0.26, 0.9, 14, 1, true, -0.8, 1.6), m.cloth(0xbdb39c), 0, 0.62, 0);
      apron.scale.z = 0.86;
      h.body.add(apron);
      h.elbowR.rotation.x = -1.1;
    }
  }
  root.add(h.body);

  const plate = createNameplate(npc.name, 0, '#b9d6a8');
  plate.userData.updatePlate(-1, npc.name, 0, npc.role.split(' · ')[0]);
  plate.position.y = 2.12;
  root.add(plate);

  const marker = createQuestMarker('', '#ffd659');
  marker.position.y = 2.6;
  root.add(marker);

  root.position.set(npc.x, 0, npc.z);
  root.rotation.y = npc.yaw || 0;
  root.userData = { body: h.body, marker, npc };
  return root;
}

// --- Monsters --------------------------------------------------------------

export function createMonsterMesh(typeId) {
  const pbr = getPBRTextures();
  const m = makeMats();
  const def = MONSTER_TYPES[typeId] || MONSTER_TYPES.slime;
  const root = new THREE.Group();
  root.add(makeContactShadow(def.isBoss ? 3.6 : typeId === 'wolf' ? 0.9 : 0.6, 0.5));
  const body = new THREE.Group();
  root.add(body);

  let figure = null;
  let legs = null;
  let wingL = null;
  let wingR = null;
  let jaw = null;
  let tail = null;
  let plateY = 2.15;

  if (typeId === 'slime') {
    // Translucent gel mound with suspended debris
    const gel = part(
      new THREE.LatheGeometry(
        [[0, 0.02], [0.62, 0.02], [0.74, 0.12], [0.72, 0.34], [0.58, 0.58], [0.34, 0.74], [0, 0.8]].map(([r, y]) => new THREE.Vector2(r, y)),
        24
      ),
      new THREE.MeshPhysicalMaterial({
        color: 0x4f7850,
        roughness: 0.1,
        metalness: 0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: 0.78,
        envMapIntensity: 1.4,
      })
    );
    body.add(gel);
    const core = part(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshStandardMaterial({ color: 0x24402a, roughness: 0.4 }), 0.05, 0.36, 0);
    core.castShadow = false;
    body.add(core);
    for (const [bx, by, bz, br] of [[-0.25, 0.3, 0.2, 0.05], [0.3, 0.2, -0.15, 0.04], [0.1, 0.52, 0.18, 0.03], [-0.15, 0.18, -0.3, 0.045]]) {
      const bubble = part(new THREE.SphereGeometry(br, 8, 6), new THREE.MeshStandardMaterial({ color: 0xa9c8a2, roughness: 0.2, transparent: true, opacity: 0.5 }), bx, by, bz);
      bubble.castShadow = false;
      body.add(bubble);
    }
    plateY = 1.25;
  } else if (typeId === 'goblin') {
    const skin = m.skin(0x66704a);
    const rag = m.cloth(0x4a3d2c);
    const h = buildHumanoid({ skin, torso: skin, thigh: skin, shin: skin, foot: skin, upper: skin, fore: skin, hand: skin, thick: 0.95, build: 1.05 });
    addSkirted(h, rag, 0.72, 0.19, 1.04);
    addBelt(h, m.leather(0x2a1c14), m.steel(0x5a4a3c, 0.8), 1.08);
    h.head.scale.setScalar(1.25);
    for (const sx of [-1, 1]) {
      const ear = part(new THREE.ConeGeometry(0.032, 0.17, 6), skin, sx * 0.13, 0.02, -0.01);
      ear.rotation.z = sx * -1.25;
      ear.scale.z = 0.4;
      h.head.add(ear);
    }
    for (const ex of [-0.036, 0.036]) {
      h.head.add(part(new THREE.SphereGeometry(0.013, 8, 6), new THREE.MeshStandardMaterial({ color: 0xd8b848, emissive: 0xb88a20, emissiveIntensity: 0.5 }), ex, 0.018, 0.094));
    }
    h.elbowR.rotation.x = -0.7;
    const cleaver = new THREE.Group();
    cleaver.rotation.x = 1.8;
    cleaver.add(part(new THREE.CylinderGeometry(0.013, 0.013, 0.16, 6), m.wood()));
    cleaver.add(part(new THREE.BoxGeometry(0.012, 0.3, 0.09), m.steel(0x5c5550, 0.7), 0, 0.22, 0.02));
    h.handR.add(cleaver);
    h.body.rotation.x = 0.16;
    h.body.scale.setScalar(0.74);
    body.add(h.body);
    figure = { ...finishFigure(body, h), stride: 0.6 };
    plateY = 1.7;
  } else if (typeId === 'skeleton') {
    const bone = new THREE.MeshStandardMaterial({ color: 0xb9ae94, roughness: 0.8 });
    const rust = m.steel(0x5a4c40, 0.78);
    const h = buildHumanoid({ skin: bone, torso: bone, thigh: bone, shin: bone, foot: bone, upper: bone, fore: bone, hand: bone, thick: 0.42, build: 0.9, noFace: true });
    h.torso.visible = false;
    // Spine, ribcage and pelvis
    h.body.add(part(new THREE.CylinderGeometry(0.022, 0.026, 0.62, 8), bone, 0, 1.2, -0.03));
    for (let i = 0; i < 6; i++) {
      const rib = part(new THREE.TorusGeometry(0.115 - Math.abs(i - 2) * 0.012, 0.011, 5, 16, Math.PI * 1.55), bone, 0, 1.46 - i * 0.055, 0);
      rib.rotation.set(Math.PI * 0.5, 0, Math.PI * 0.5 + Math.PI * 0.225);
      rib.scale.y = 0.72;
      h.body.add(rib);
    }
    const pelvis = part(new THREE.TorusGeometry(0.1, 0.03, 6, 14), bone, 0, 0.93, 0);
    pelvis.rotation.x = Math.PI * 0.5;
    pelvis.scale.y = 0.7;
    h.body.add(pelvis);
    for (const j of [h.kneeL, h.kneeR, h.elbowL, h.elbowR]) j.add(part(new THREE.SphereGeometry(0.034, 8, 6), bone));
    // Skull
    const skull = part(new THREE.SphereGeometry(0.1, 16, 12), bone);
    skull.scale.set(0.9, 1.05, 1.02);
    h.head.add(skull);
    h.head.add(part(new THREE.BoxGeometry(0.1, 0.06, 0.09), bone, 0, -0.1, 0.035));
    const socketGlow = new THREE.MeshBasicMaterial({ color: 0x6fb8c8 });
    for (const ex of [-0.036, 0.036]) {
      h.head.add(part(new THREE.SphereGeometry(0.026, 8, 6), m.dark(), ex, 0.005, 0.078));
      h.head.add(part(new THREE.SphereGeometry(0.007, 6, 4), socketGlow, ex, 0.005, 0.092));
    }
    h.head.add(part(new THREE.ConeGeometry(0.014, 0.03, 4), m.dark(), 0, -0.04, 0.1));
    // Rusted kettle helm, ragged tabard, shield and blade
    const helmTop = part(new THREE.SphereGeometry(0.112, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), rust, 0, 0.03, 0);
    h.head.add(helmTop);
    h.head.add(part(new THREE.CylinderGeometry(0.17, 0.19, 0.012, 16), rust, 0, 0.035, 0));
    h.body.add(lathe([[0.16, 1.5], [0.165, 1.3], [0.15, 1.05], [0.17, 0.8]], m.cloth(0x3a3530), 0.45, 4));
    h.elbowR.rotation.x = -0.6;
    const sword = makeSword(m, 0.74, true);
    sword.rotation.x = 1.9;
    h.handR.add(sword);
    h.elbowL.rotation.x = -1.1;
    const shield = part(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 18), m.wood(0x3b2f24), 0.05, -0.13, 0);
    shield.rotation.z = Math.PI * 0.5;
    h.elbowL.add(shield);
    const boss = part(new THREE.SphereGeometry(0.06, 10, 6), rust, 0.07, -0.13, 0);
    boss.scale.x = 0.5;
    h.elbowL.add(boss);
    body.add(h.body);
    figure = { ...finishFigure(body, h), stride: 0.42, armSwingL: 0.15 };
    plateY = 2.12;
  } else if (typeId === 'wolf') {
    const fur = new THREE.MeshStandardMaterial({ color: 0x5e5a53, roughness: 0.98, bumpMap: pbr.clothBump, bumpScale: 2.2 });
    const furDark = new THREE.MeshStandardMaterial({ color: 0x3a3733, roughness: 0.98, bumpMap: pbr.clothBump, bumpScale: 2.2 });
    const furPale = new THREE.MeshStandardMaterial({ color: 0x8a8375, roughness: 0.98, bumpMap: pbr.clothBump, bumpScale: 2.2 });
    // Deep chest tapering to narrow loins, along +Z
    const trunk = part(
      new THREE.LatheGeometry(
        [[0, -0.62], [0.13, -0.58], [0.17, -0.35], [0.19, 0], [0.24, 0.3], [0.23, 0.5], [0.15, 0.66], [0, 0.7]].map(([r, y]) => new THREE.Vector2(r, y)),
        16
      ),
      fur
    );
    trunk.rotation.x = Math.PI * 0.5;
    trunk.scale.set(0.82, 1, 1.12);
    trunk.position.y = 0.72;
    body.add(trunk);
    const ruff = part(new THREE.SphereGeometry(0.22, 12, 10), furPale, 0, 0.74, 0.5);
    ruff.scale.set(0.85, 1.05, 1.0);
    body.add(ruff);
    const neck = part(new THREE.CylinderGeometry(0.11, 0.17, 0.36, 12), fur, 0, 0.92, 0.72);
    neck.rotation.x = 0.95;
    body.add(neck);
    const head = new THREE.Group();
    head.position.set(0, 1.03, 0.9);
    head.rotation.x = 0.18;
    const skull = part(new THREE.SphereGeometry(0.125, 14, 12), fur);
    skull.scale.set(0.95, 0.9, 1.1);
    head.add(skull);
    const muzzle = part(new THREE.CylinderGeometry(0.045, 0.078, 0.24, 10), furPale, 0, -0.025, 0.2);
    muzzle.rotation.x = Math.PI * 0.5;
    muzzle.scale.x = 0.9;
    head.add(muzzle);
    head.add(part(new THREE.SphereGeometry(0.026, 8, 6), new THREE.MeshStandardMaterial({ color: 0x0c0b0a, roughness: 0.3 }), 0, -0.01, 0.325));
    for (const sx of [-1, 1]) {
      const ear = part(new THREE.ConeGeometry(0.042, 0.12, 6), furDark, sx * 0.075, 0.12, -0.03);
      ear.rotation.z = sx * -0.2;
      ear.scale.z = 0.5;
      head.add(ear);
      head.add(part(new THREE.SphereGeometry(0.014, 8, 6), new THREE.MeshStandardMaterial({ color: 0xb08a34, roughness: 0.2 }), sx * 0.062, 0.03, 0.1));
    }
    body.add(head);
    tail = new THREE.Group();
    tail.position.set(0, 0.8, -0.6);
    const brush = part(new THREE.ConeGeometry(0.075, 0.55, 10), furDark, 0, -0.26, -0.06);
    brush.rotation.x = Math.PI + 0.35;
    tail.add(brush);
    body.add(tail);
    legs = [];
    for (const [lx, lz, front] of [[-0.13, 0.42, 1], [0.13, 0.42, 1], [-0.12, -0.42, 0], [0.12, -0.42, 0]]) {
      const hip = new THREE.Group();
      hip.position.set(lx, 0.62, lz);
      hip.add(part(new THREE.CapsuleGeometry(front ? 0.055 : 0.07, 0.2, 4, 8), fur, 0, -0.13, front ? 0 : -0.02));
      const lower = part(new THREE.CapsuleGeometry(0.032, 0.26, 4, 8), furDark, 0, -0.42, front ? 0.01 : 0.03);
      hip.add(lower);
      hip.add(part(new THREE.BoxGeometry(0.07, 0.04, 0.11), furDark, 0, -0.6, 0.04));
      body.add(hip);
      legs.push(hip);
    }
    plateY = 1.55;
  } else {
    // Boss: fire drake
    const scale = new THREE.MeshStandardMaterial({
      color: 0x8a3a2c,
      map: pbr.dragonScale.map,
      bumpMap: pbr.dragonScale.bumpMap,
      bumpScale: 2.0,
      roughness: 0.5,
      metalness: 0.15,
    });
    const belly = new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 0.7, bumpMap: pbr.dragonScale.bumpMap, bumpScale: 1.2 });
    const membrane = new THREE.MeshStandardMaterial({ color: 0x4a1c16, roughness: 0.75, side: THREE.DoubleSide });
    const horn = new THREE.MeshStandardMaterial({ color: 0x1e1a18, roughness: 0.45 });
    const ember = new THREE.MeshStandardMaterial({ color: 0x3a1208, emissive: 0xff5a14, emissiveIntensity: 0.9, roughness: 0.6 });

    const trunk = part(
      new THREE.LatheGeometry(
        [[0, -1.7], [0.45, -1.55], [0.8, -0.9], [0.98, 0], [0.95, 0.7], [0.7, 1.35], [0.42, 1.7], [0, 1.8]].map(([r, y]) => new THREE.Vector2(r, y)),
        20
      ),
      scale
    );
    trunk.rotation.x = Math.PI * 0.5;
    trunk.position.y = 2.15;
    body.add(trunk);
    const under = part(new THREE.SphereGeometry(0.8, 14, 10), belly, 0, 1.7, 0.2);
    under.scale.set(0.85, 0.6, 1.7);
    body.add(under);
    // Dorsal spines
    for (let i = 0; i < 9; i++) {
      const spine = part(new THREE.ConeGeometry(0.09, 0.42 - Math.abs(i - 4) * 0.03, 5), horn, 0, 3.12 - Math.abs(i - 4) * 0.06, 1.3 - i * 0.36);
      spine.rotation.x = -0.25;
      body.add(spine);
    }
    // S-curved neck built from tapering segments
    let prev = new THREE.Vector3(0, 2.5, 1.6);
    const neckPts = [[0, 3.1, 2.2], [0, 3.75, 2.55], [0, 4.25, 2.95]];
    neckPts.forEach(([nx, ny, nz], i) => {
      const next = new THREE.Vector3(nx, ny, nz);
      const seg = part(new THREE.CylinderGeometry(0.4 - i * 0.07, 0.52 - i * 0.07, prev.distanceTo(next) + 0.25, 12), scale);
      seg.position.copy(prev).add(next).multiplyScalar(0.5);
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), next.clone().sub(prev).normalize());
      body.add(seg);
      prev = next;
    });
    const head = new THREE.Group();
    head.position.set(0, 4.4, 3.2);
    head.rotation.x = 0.25;
    const skull = part(new THREE.SphereGeometry(0.5, 16, 12), scale);
    skull.scale.set(0.9, 0.75, 1.1);
    head.add(skull);
    const snout = part(new THREE.CylinderGeometry(0.2, 0.4, 0.95, 10), scale, 0, -0.02, 0.72);
    snout.rotation.x = Math.PI * 0.5;
    snout.scale.z = 0.72;
    head.add(snout);
    jaw = part(new THREE.BoxGeometry(0.42, 0.1, 0.92), scale, 0, -0.3, 0.55);
    head.add(jaw);
    const throat = part(new THREE.BoxGeometry(0.3, 0.04, 0.6), ember, 0, -0.23, 0.6);
    head.add(throat);
    for (const sx of [-1, 1]) {
      const h1 = part(new THREE.ConeGeometry(0.11, 1.1, 8), horn, sx * 0.3, 0.42, -0.42);
      h1.rotation.set(-1.05, 0, sx * -0.25);
      head.add(h1);
      const brow = part(new THREE.ConeGeometry(0.06, 0.34, 6), horn, sx * 0.36, 0.2, 0.1);
      brow.rotation.set(-0.9, 0, sx * -0.5);
      head.add(brow);
      head.add(part(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd89a2a, emissive: 0xc86a10, emissiveIntensity: 0.9, roughness: 0.2 }), sx * 0.3, 0.12, 0.36));
      for (let tI = 0; tI < 4; tI++) {
        const tooth = part(new THREE.ConeGeometry(0.03, 0.13, 5), new THREE.MeshStandardMaterial({ color: 0xd8cfb8, roughness: 0.4 }), sx * 0.2, -0.2, 0.35 + tI * 0.2);
        tooth.rotation.x = Math.PI;
        head.add(tooth);
      }
    }
    body.add(head);

    // Membrane wings stretched between finger bones
    const makeWing = (sx) => {
      const wing = new THREE.Group();
      wing.position.set(sx * 0.8, 2.9, 0.4);
      const tips = [[4.6, 1.5, 0.6], [4.9, 0.4, -1.2], [3.8, -0.3, -2.6], [2.0, -0.6, -3.1], [0.4, -0.3, -2.2]];
      const P = [];
      for (let i = 0; i < tips.length - 1; i++) {
        P.push(0, 0, 0, sx * tips[i][0], tips[i][1], tips[i][2], sx * tips[i + 1][0], tips[i + 1][1], tips[i + 1][2]);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      geo.computeVertexNormals();
      wing.add(part(geo, membrane));
      for (const [tx, ty, tz] of tips) {
        const end = new THREE.Vector3(sx * tx, ty, tz);
        const bone = part(new THREE.CylinderGeometry(0.03, 0.09, end.length(), 6), horn);
        bone.position.copy(end).multiplyScalar(0.5);
        bone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().normalize());
        wing.add(bone);
      }
      body.add(wing);
      return wing;
    };
    wingR = makeWing(-1);
    wingL = makeWing(1);

    tail = new THREE.Group();
    tail.position.set(0, 2.0, -1.6);
    const tailGeo = part(new THREE.ConeGeometry(0.5, 4.2, 12), scale, 0, -0.3, -2.0);
    tailGeo.rotation.x = -Math.PI * 0.5 - 0.12;
    tail.add(tailGeo);
    const barb = part(new THREE.ConeGeometry(0.2, 0.7, 4), horn, 0, -0.55, -4.2);
    barb.rotation.x = -Math.PI * 0.5;
    barb.scale.z = 0.3;
    tail.add(barb);
    body.add(tail);

    for (const [lx, lz] of [[-0.85, 1.05], [0.85, 1.05], [-0.9, -1.0], [0.9, -1.0]]) {
      const thigh = part(new THREE.CapsuleGeometry(0.34, 0.7, 6, 10), scale, lx, 1.45, lz);
      thigh.rotation.x = lz > 0 ? 0.25 : -0.3;
      body.add(thigh);
      body.add(part(new THREE.CylinderGeometry(0.17, 0.24, 0.95, 10), scale, lx, 0.6, lz + (lz > 0 ? 0.12 : -0.1)));
      const foot = part(new THREE.BoxGeometry(0.5, 0.2, 0.75), scale, lx, 0.1, lz + 0.25);
      body.add(foot);
      for (const cx of [-0.16, 0, 0.16]) {
        const claw = part(new THREE.ConeGeometry(0.05, 0.3, 5), horn, lx + cx, 0.1, lz + 0.72);
        claw.rotation.x = Math.PI * 0.5 + 0.3;
        body.add(claw);
      }
    }
    plateY = 5.9;
  }

  const targetRing = new THREE.Mesh(
    new THREE.RingGeometry(def.isBoss ? 3.0 : 0.72, def.isBoss ? 3.12 : 0.78, 48),
    new THREE.MeshBasicMaterial({ color: 0xd8482e, side: THREE.DoubleSide, transparent: true, opacity: 0.75, depthWrite: false })
  );
  targetRing.rotation.x = -Math.PI * 0.5;
  targetRing.position.y = 0.07;
  targetRing.visible = false;
  root.add(targetRing);

  const plate = createNameplate(def.name, def.level, '#e8b9ad', !!def.isBoss);
  plate.position.y = plateY;
  root.add(plate);

  root.userData = {
    typeId,
    body,
    plate,
    targetRing,
    figure,
    legs,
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
    const squash = 1 + Math.sin(u.bobT) * (isMoving ? 0.16 : 0.05);
    u.body.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    u.body.position.y = isMoving ? Math.max(0, Math.sin(u.bobT)) * 0.22 : 0;
  } else if (u.typeId === 'boss') {
    const flap = Math.sin(time * 1.6) * 0.2;
    if (u.wingL) u.wingL.rotation.z = flap + 0.15;
    if (u.wingR) u.wingR.rotation.z = -flap - 0.15;
    if (u.tail) u.tail.rotation.y = Math.sin(time * 1.3) * 0.3;
    if (u.jaw) u.jaw.rotation.x = 0.12 + Math.sin(time * 2.2) * 0.08;
    u.body.position.y = Math.sin(time * 1.4) * 0.06;
  } else if (u.figure) {
    animateLimbs(u.figure, dt, time, isMoving, 10.5);
  } else {
    if (u.legs) {
      const sw = isMoving ? Math.sin(u.bobT * 1.4) * 0.6 : 0;
      u.legs[0].rotation.x += (sw - u.legs[0].rotation.x) * 0.4;
      u.legs[1].rotation.x += (-sw - u.legs[1].rotation.x) * 0.4;
      u.legs[2].rotation.x += (-sw - u.legs[2].rotation.x) * 0.4;
      u.legs[3].rotation.x += (sw - u.legs[3].rotation.x) * 0.4;
    }
    u.body.position.y = isMoving ? Math.abs(Math.sin(u.bobT * 1.4)) * 0.05 : Math.sin(u.bobT * 0.5) * 0.008;
    if (u.tail) u.tail.rotation.y = Math.sin(time * 3.2) * 0.25;
  }

  if (u.hitFlash > 0) {
    u.hitFlash = Math.max(0, u.hitFlash - dt * 6);
    mesh.scale.setScalar(1 + u.hitFlash * 0.06);
  } else {
    mesh.scale.setScalar(1);
  }
}

export function createLootMesh(gold = 15, kind = 'gold') {
  const g = new THREE.Group();
  // Drawstring pouch (coins) or a corked vial, with a faint marker so it can be found in tall grass
  const gem = new THREE.Group();
  if (kind === 'potion') {
    gem.add(part(new THREE.SphereGeometry(0.1, 12, 10), new THREE.MeshPhysicalMaterial({ color: 0x8a2028, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.9 })));
    gem.add(part(new THREE.CylinderGeometry(0.03, 0.04, 0.1, 8), new THREE.MeshStandardMaterial({ color: 0x6a4a2a, roughness: 0.9 }), 0, 0.12, 0));
  } else {
    const pouch = part(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshStandardMaterial({ color: 0x5a4028, roughness: 0.85 }));
    pouch.scale.set(1, 0.85, 1);
    gem.add(pouch);
    gem.add(part(new THREE.CylinderGeometry(0.05, 0.03, 0.06, 8), new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: 0.85 }), 0, 0.12, 0));
    gem.add(part(new THREE.CylinderGeometry(0.04, 0.04, 0.012, 12), new THREE.MeshStandardMaterial({ color: 0xc9a040, metalness: 0.9, roughness: 0.3 }), 0.14, -0.08, 0.05));
  }
  gem.position.y = 0.55;
  g.add(gem);

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.12, 1.6, 10, 1, true),
    new THREE.MeshBasicMaterial({ color: kind === 'potion' ? 0xd86a6a : 0xe8cf8a, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })
  );
  beam.position.y = 0.9;
  g.add(beam);
  g.userData = { gem, gold, kind };
  return g;
}
