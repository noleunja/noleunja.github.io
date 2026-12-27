import * as THREE from 'three';
import {
  BRIDGE_HALF_WIDTH,
  BRIDGE_Z,
  RIVER_CENTER_X,
  RIVER_HALF_WIDTH,
  TOWN_GATE_ANGLES,
  TOWN_WALL_RADIUS,
  WATER_LEVEL,
  getTerrainHeight,
  mulberry32,
  smoothstep,
} from './shared.js';
import { getPBRTextures } from './textures.js';

function makeCanvasTexture(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function buildWorld(scene) {
  const rand = mulberry32(20261227);
  const pbr = getPBRTextures();

  const animated = {
    banners: [],
    windmillSails: null,
    waterMesh: null,
    fountainWater: null,
    fountainDrops: [],
    smokePuffs: [],
    clouds: [],
    wheatPatches: [],
    flameLights: [],
    flames: [],
    pollen: null,
    portalCrystal: null,
  };

  // Shared PBR material palette (smooth-shaded, textured, bump-mapped)
  const mats = {
    stone: new THREE.MeshStandardMaterial({
      color: 0xe6e0d4,
      map: pbr.stone.map,
      bumpMap: pbr.stone.bumpMap,
      bumpScale: 0.14,
      roughness: 0.88,
      metalness: 0.04,
    }),
    stoneTrim: new THREE.MeshStandardMaterial({
      color: 0xbcb5a6,
      map: pbr.stoneWall.map,
      bumpMap: pbr.stoneWall.bumpMap,
      bumpScale: 0.16,
      roughness: 0.9,
      metalness: 0.05,
    }),
    stoneDark: new THREE.MeshStandardMaterial({
      color: 0x8f8a82,
      map: pbr.stone.map,
      bumpMap: pbr.stone.bumpMap,
      bumpScale: 0.18,
      roughness: 0.92,
      metalness: 0.06,
    }),
    wood: new THREE.MeshStandardMaterial({
      color: 0xc29e7a,
      map: pbr.wood.map,
      bumpMap: pbr.wood.bumpMap,
      bumpScale: 0.1,
      roughness: 0.86,
      metalness: 0.02,
    }),
    woodDark: new THREE.MeshStandardMaterial({
      color: 0x6b4c34,
      map: pbr.wood.map,
      bumpMap: pbr.wood.bumpMap,
      bumpScale: 0.1,
      roughness: 0.9,
      metalness: 0.02,
    }),
    plaster: new THREE.MeshStandardMaterial({
      color: 0xf4ede0,
      map: pbr.plaster.map,
      bumpMap: pbr.plaster.bumpMap,
      bumpScale: 0.08,
      roughness: 0.92,
      metalness: 0.0,
    }),
    roofSlate: new THREE.MeshStandardMaterial({
      color: 0xcbd5e8,
      map: pbr.roofSlate.map,
      bumpMap: pbr.roofSlate.bumpMap,
      bumpScale: 0.15,
      roughness: 0.62,
      metalness: 0.14,
    }),
    roofTerra: new THREE.MeshStandardMaterial({
      color: 0xe6d4cc,
      map: pbr.roofTerra.map,
      bumpMap: pbr.roofTerra.bumpMap,
      bumpScale: 0.16,
      roughness: 0.78,
      metalness: 0.04,
    }),
    roofDark: new THREE.MeshStandardMaterial({
      color: 0xbcb5b0,
      map: pbr.roofDark.map,
      bumpMap: pbr.roofDark.bumpMap,
      bumpScale: 0.16,
      roughness: 0.84,
      metalness: 0.08,
    }),
    iron: new THREE.MeshStandardMaterial({
      color: 0x3a3e46,
      bumpMap: pbr.metalBump,
      bumpScale: 0.04,
      roughness: 0.42,
      metalness: 0.82,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xe5be62,
      bumpMap: pbr.metalBump,
      bumpScale: 0.02,
      roughness: 0.24,
      metalness: 0.92,
    }),
    bark: new THREE.MeshStandardMaterial({
      color: 0xc4ae98,
      map: pbr.bark.map,
      bumpMap: pbr.bark.bumpMap,
      bumpScale: 0.14,
      roughness: 0.96,
      metalness: 0.0,
    }),
    winGlow: new THREE.MeshStandardMaterial({
      color: 0xffd78c,
      emissive: 0xff9e38,
      emissiveIntensity: 0.95,
      roughness: 0.18,
      metalness: 0.2,
    }),
    cloth: new THREE.MeshStandardMaterial({
      color: 0xf0e6d2,
      roughness: 0.94,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
  };

  // Realistic golden-afternoon atmospheric haze
  scene.fog = new THREE.FogExp2(0xc4d3de, 0.0042);
  scene.background = new THREE.Color(0x88b4d8);

  // --- Realistic Daylight Lighting Rig ---
  const hemi = new THREE.HemisphereLight(0xb5d6f5, 0x4f5a38, 0.78);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffe1ad, 2.65);
  sun.position.set(52, 66, 38);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 200;
  const sBound = 48;
  sun.shadow.camera.left = -sBound;
  sun.shadow.camera.right = sBound;
  sun.shadow.camera.top = sBound;
  sun.shadow.camera.bottom = -sBound;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  scene.add(sun.target);

  // Subtle sky-blue fill bounce from opposite side
  const fill = new THREE.DirectionalLight(0x8fb8e6, 0.48);
  fill.position.set(-48, 26, -42);
  scene.add(fill);

  // --- Atmospheric Rayleigh/Mie Sky Dome ---
  const skyGeo = new THREE.SphereGeometry(280, 36, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(0x2862b2) },
      uMidColor: { value: new THREE.Color(0x7cb0dc) },
      uHorizonColor: { value: new THREE.Color(0xdfe5de) },
      uWarmGlow: { value: new THREE.Color(0xffe0b2) },
      uSunDir: { value: new THREE.Vector3(0.52, 0.56, 0.38).normalize() },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uWarmGlow;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, pow(h, 0.52));
        col = mix(col, uTopColor, smoothstep(0.18, 0.85, h));
        float sunDot = max(dot(dir, uSunDir), 0.0);
        // Mie scattering halo
        col = mix(col, uWarmGlow, pow(sunDot, 5.0) * (1.0 - h * 0.65) * 0.45);
        col += vec3(1.0, 0.9, 0.72) * pow(sunDot, 36.0) * 0.65;
        col += vec3(1.0, 0.98, 0.92) * smoothstep(0.9975, 0.9994, sunDot) * 1.4;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // --- Soft Wispy Layered Clouds ---
  const cloudMat = new THREE.MeshBasicMaterial({
    map: pbr.cloud,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 20; i++) {
    const w = 34 + rand() * 34;
    const h = w * 0.45;
    const cm = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cloudMat);
    cm.rotation.x = Math.PI * 0.5;
    const ang = rand() * Math.PI * 2;
    const dist = 35 + rand() * 145;
    cm.position.set(Math.cos(ang) * dist, 52 + rand() * 26, Math.sin(ang) * dist);
    cm.rotation.z = rand() * Math.PI;
    cm.userData = { speed: 0.9 + rand() * 1.3 };
    scene.add(cm);
    animated.clouds.push(cm);
  }

  // --- High-Detail Smooth-Shaded Terrain ---
  const size = 240;
  const segs = 160;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const tmpColor = new THREE.Color();
  const cGrass = new THREE.Color(0x52753a);
  const cGrassLush = new THREE.Color(0x6c8d45);
  const cForest = new THREE.Color(0x3a5932);
  const cCobbleBase = new THREE.Color(0xaba393);
  const cRoad = new THREE.Color(0x9e825a);
  const cSand = new THREE.Color(0xb49f77);
  const cRock = new THREE.Color(0x6e6f6c);
  const cShrine = new THREE.Color(0x88847b);
  const cSnow = new THREE.Color(0xe6ebf2);
  const cWheatSoil = new THREE.Color(0x8f7a44);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = getTerrainHeight(x, z);
    pos.setY(i, h);

    const r = Math.hypot(x, z);
    const rx = RIVER_CENTER_X(z);
    const rd = Math.abs(x - rx);

    const patch = (Math.sin(x * 0.12) * Math.cos(z * 0.11) + 1) * 0.5;
    tmpColor.copy(cGrass).lerp(cGrassLush, patch * 0.72);

    const forestMask = smoothstep(-18, -38, x) * (1 - smoothstep(32, 54, Math.abs(z)));
    tmpColor.lerp(cForest, forestMask * 0.78);

    const wheatMask =
      smoothstep(28, 36, z) *
      (1 - smoothstep(56, 68, z)) *
      (1 - smoothstep(14, 28, Math.abs(x + 2)));
    tmpColor.lerp(cWheatSoil, wheatMask * 0.52);

    const roadNS = (1 - smoothstep(2.4, 4.8, Math.abs(x))) * smoothstep(20, 26, Math.abs(z)) * (1 - smoothstep(58, 70, Math.abs(z)));
    const roadEW = (1 - smoothstep(2.2, 4.6, Math.abs(z))) * smoothstep(20, 26, Math.abs(x)) * (1 - smoothstep(58, 74, Math.abs(x)));
    tmpColor.lerp(cRoad, Math.max(roadNS, roadEW) * 0.88);

    const townMask = 1 - smoothstep(21.5, 25.5, r);
    tmpColor.lerp(cCobbleBase, townMask * 0.9);

    const shrineMask = 1 - smoothstep(16, 21.5, Math.hypot(x, z + 68));
    tmpColor.lerp(cShrine, shrineMask * 0.92);
    const scorchMask = 1 - smoothstep(4, 11, Math.hypot(x, z + 68));
    tmpColor.lerp(new THREE.Color(0x4b3a30), scorchMask * 0.75);

    const bankMask = 1 - smoothstep(RIVER_HALF_WIDTH - 0.5, RIVER_HALF_WIDTH + 3.4, rd);
    tmpColor.lerp(cSand, bankMask * 0.88);

    const rockMask = smoothstep(5.0, 9.2, h);
    tmpColor.lerp(cRock, rockMask * 0.94);
    const snowMask = smoothstep(10.8, 14.5, h);
    tmpColor.lerp(cSnow, snowMask * 0.88);

    const jitter = (rand() - 0.5) * 0.045;
    colors[i * 3] = Math.min(1, Math.max(0, tmpColor.r + jitter));
    colors[i * 3 + 1] = Math.min(1, Math.max(0, tmpColor.g + jitter));
    colors[i * 3 + 2] = Math.min(1, Math.max(0, tmpColor.b + jitter));
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrain = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: pbr.groundDetail.map,
      bumpMap: pbr.groundDetail.bumpMap,
      bumpScale: 0.16,
      roughness: 0.96,
      metalness: 0.0,
    })
  );
  terrain.receiveShadow = true;
  scene.add(terrain);

  // --- Realistic Cobblestone Courtyard Overlay ---
  const plazaGeo = new THREE.CircleGeometry(24.8, 56);
  plazaGeo.rotateX(-Math.PI / 2);
  const plazaMat = new THREE.MeshStandardMaterial({
    color: 0xd4ccbd,
    map: pbr.cobble.map,
    bumpMap: pbr.cobble.bumpMap,
    bumpScale: 0.12,
    roughness: 0.82,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const plaza = new THREE.Mesh(plazaGeo, plazaMat);
  plaza.position.set(0, 0.04, 0);
  plaza.receiveShadow = true;
  scene.add(plaza);

  // --- Distant Layered Realistic Mountains ---
  const mtnStoneMat = new THREE.MeshStandardMaterial({
    color: 0x768291,
    map: pbr.groundDetail.map,
    bumpMap: pbr.groundDetail.bumpMap,
    bumpScale: 0.45,
    roughness: 0.94,
    metalness: 0.02,
  });
  const mtnSnowMat = new THREE.MeshStandardMaterial({
    color: 0xecf1f7,
    roughness: 0.85,
    metalness: 0.04,
  });
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + (rand() - 0.5) * 0.14;
    const d = 110 + rand() * 34;
    const h = 24 + rand() * 28;
    const r = 16 + rand() * 14;
    const mg = new THREE.Group();
    const mGeo = new THREE.ConeGeometry(r, h, 14, 5);
    const mp = mGeo.attributes.position;
    for (let k = 0; k < mp.count; k++) {
      const py = mp.getY(k);
      if (py < h * 0.46) {
        const jag = 0.82 + Math.sin(mp.getX(k) * 0.45 + i) * 0.16 + Math.cos(mp.getZ(k) * 0.42 + i) * 0.14;
        mp.setX(k, mp.getX(k) * jag);
        mp.setZ(k, mp.getZ(k) * jag);
      }
    }
    mGeo.computeVertexNormals();
    const body = new THREE.Mesh(mGeo, mtnStoneMat);
    body.position.y = h * 0.5 - 2.5;
    mg.add(body);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.4, h * 0.36, 12), mtnSnowMat);
    cap.position.y = h * 0.82 - 2.5;
    mg.add(cap);
    mg.position.set(Math.cos(a) * d, 3.5, Math.sin(a) * d);
    mg.rotation.y = rand() * Math.PI;
    scene.add(mg);
  }

  // --- Realistic Reflective Scrolling River ---
  const waterGeo = new THREE.PlaneGeometry(RIVER_HALF_WIDTH * 2.75, 230, 20, 96);
  waterGeo.rotateX(-Math.PI / 2);
  const wPos = waterGeo.attributes.position;
  for (let i = 0; i < wPos.count; i++) {
    const lx = wPos.getX(i);
    const lz = wPos.getZ(i);
    wPos.setX(i, lx + RIVER_CENTER_X(lz));
  }
  waterGeo.computeVertexNormals();
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x26748e,
    roughness: 0.08,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    bumpMap: pbr.waterBump,
    bumpScale: 0.12,
    transparent: true,
    opacity: 0.86,
    envMapIntensity: 1.45,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = WATER_LEVEL;
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);
  animated.waterMesh = waterMesh;

  // --- Build Realistic Architecture ---
  buildBridge(scene, mats);
  buildCastleKeep(scene, mats, animated);
  buildTownWalls(scene, mats, animated);
  buildFountain(scene, mats, pbr, animated);
  buildHouse(scene, -16, -2, 0.3, mats.roofTerra, mats, animated);
  buildHouse(scene, -17, 12, 1.15, mats.roofSlate, mats, animated);
  buildHouse(scene, 16, -1, -0.35, mats.roofTerra, mats, animated);
  buildForge(scene, 17, 13, -1.9, mats, animated);
  buildMarketStall(scene, -8.5, 11.5, 0.35, '#9d2d2a', mats);
  buildMarketStall(scene, 8.5, 11.5, -0.35, '#254c86', mats);

  const lanternCoords = [
    [-4.5, 14], [4.5, 14], [-4.5, -6], [4.5, -6],
    [-11, 2], [11, 2], [-20, 4.5], [20, 4.5],
    [-4.5, 22], [4.5, 22], [-4.5, -22], [4.5, -22],
  ];
  lanternCoords.forEach(([lx, lz]) => buildLantern(scene, lx, lz, mats, animated));

  const cratePositions = [
    [-11.3, 12.2], [-11.9, 10.9], [11.2, 12.0], [13.5, 13.8], [14.6, 10.3], [-12.2, -1.8],
  ];
  cratePositions.forEach(([cx, cz]) => buildCrateCluster(scene, cx, cz, mats));

  buildWindmill(scene, -16, 42, mats, animated);
  buildWheatField(scene, -9, 44, 14, 11, rand, animated);
  buildWheatField(scene, 10, 45, 13, 10, rand, animated);
  buildDragonShrine(scene, mats, animated);
  buildTreesAndRocks(scene, mats, pbr, rand);

  buildSignpost(scene, 5.2, 29, '남: 황금 밀밭 / 서: 속삭이는 숲', mats);
  buildSignpost(scene, -5.2, -29, '북: 화룡의 봉우리', mats);
  buildSignpost(scene, 29, 4.8, '동: 은빛 강 다리', mats);
  buildFlowers(scene, rand);

  // Subtle sunlit pollen motes
  const pCount = 220;
  const pPositions = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const px = (rand() - 0.5) * 140;
    const pz = (rand() - 0.5) * 140;
    pPositions[i * 3] = px;
    pPositions[i * 3 + 1] = getTerrainHeight(px, pz) + 0.7 + rand() * 5.0;
    pPositions[i * 3 + 2] = pz;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const pollen = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0xfff3c8, size: 0.22, transparent: true, opacity: 0.58 })
  );
  scene.add(pollen);
  animated.pollen = pollen;

  return {
    sun,
    update(dt, time, focusPos) {
      if (focusPos) {
        sun.position.set(focusPos.x + 52, 66, focusPos.z + 38);
        sun.target.position.set(focusPos.x, 0, focusPos.z);
        sun.target.updateMatrixWorld();
      }

      for (const b of animated.banners) {
        b.rotation.y = b.userData.baseRot + Math.sin(time * 2.7 + b.userData.phase) * 0.16;
      }

      if (animated.windmillSails) animated.windmillSails.rotation.z += dt * 0.52;

      // Flowing water UV ripple animation
      pbr.waterBump.offset.y -= dt * 0.28;
      pbr.waterBump.offset.x += Math.sin(time * 0.5) * dt * 0.04;
      pbr.fountainBump.offset.x += dt * 0.12;
      pbr.fountainBump.offset.y += dt * 0.09;

      for (const drop of animated.fountainDrops) {
        drop.userData.t = (drop.userData.t + dt * drop.userData.speed) % 1;
        const u = drop.userData.t;
        const a = drop.userData.angle;
        const rad = 0.22 + u * 2.05;
        drop.position.set(
          Math.cos(a) * rad,
          2.65 + Math.sin(u * Math.PI) * 1.2 - u * 1.65,
          4 + Math.sin(a) * rad
        );
        const s = Math.max(0.04, Math.sin(u * Math.PI) * 0.12);
        drop.scale.setScalar(s);
      }

      for (const sp of animated.smokePuffs) {
        sp.userData.t = (sp.userData.t + dt * 0.24) % 1;
        const u = sp.userData.t;
        sp.position.set(
          sp.userData.ox + Math.sin(time * 0.8 + sp.userData.phase) * 0.5 + u * 1.4,
          sp.userData.oy + u * 5.8,
          sp.userData.oz + Math.cos(time * 0.65 + sp.userData.phase) * 0.4
        );
        sp.scale.setScalar(0.38 + u * 1.25);
        sp.material.opacity = (1 - u) * 0.34;
      }

      for (const c of animated.clouds) {
        c.position.x += dt * c.userData.speed;
        if (c.position.x > 180) c.position.x = -180;
      }

      for (let i = 0; i < animated.flames.length; i++) {
        const f = animated.flames[i];
        const flicker = 0.88 + Math.sin(time * 13 + i * 2.1) * 0.12 + Math.cos(time * 19 + i) * 0.08;
        f.scale.set(flicker, flicker * 1.15, flicker);
      }
      for (let i = 0; i < animated.flameLights.length; i++) {
        const l = animated.flameLights[i];
        l.intensity = l.userData.base + Math.sin(time * 11 + i * 1.7) * 0.45;
      }

      if (animated.portalCrystal) {
        animated.portalCrystal.rotation.y += dt * 1.1;
        animated.portalCrystal.position.y = animated.portalCrystal.userData.baseY + Math.sin(time * 2.2) * 0.24;
      }

      if (animated.pollen) {
        animated.pollen.position.x = Math.sin(time * 0.16) * 1.4;
        animated.pollen.position.y = Math.sin(time * 0.38) * 0.3;
      }

      for (let i = 0; i < animated.wheatPatches.length; i++) {
        const w = animated.wheatPatches[i];
        w.rotation.z = Math.sin(time * 1.8 + w.userData.phase) * 0.07;
      }
    },
  };
}

function addBanner(parent, x, y, z, color, rotY, animated, mats) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.25, 8), mats.woodDark);
  pole.position.y = 1.12;
  g.add(pole);

  const cloth = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 1.55, 0.92),
    new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0.05 })
  );
  cloth.position.set(0, 1.48, 0.46);
  cloth.userData = { baseRot: 0, phase: Math.random() * 6.28 };
  g.add(cloth);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.94), mats.gold);
  trim.position.set(0, -0.71, 0);
  cloth.add(trim);

  g.position.set(x, y, z);
  g.rotation.y = rotY;
  parent.add(g);
  animated.banners.push(cloth);
}

function buildCastleKeep(scene, mats, animated) {
  const g = new THREE.Group();
  g.position.set(0, getTerrainHeight(0, -17) - 0.1, -17);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(15.6, 2.3, 12.6), mats.stoneDark);
  plinth.position.y = 1.15;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(12.4, 10.6, 9.8), mats.stone);
  body.position.y = 7.5;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Stone molding cornice band
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(12.9, 0.55, 10.3), mats.stoneTrim);
  cornice.position.y = 12.65;
  g.add(cornice);

  // Slate shingled pitched main roof
  const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(8.7, 6.1, 4), mats.roofSlate);
  mainRoof.position.y = 15.8;
  mainRoof.rotation.y = Math.PI * 0.25;
  mainRoof.scale.set(1.06, 1, 0.86);
  mainRoof.castShadow = true;
  g.add(mainRoof);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.15, 2.7, 10), mats.gold);
  spire.position.y = 19.6;
  g.add(spire);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), mats.gold);
  orb.position.y = 20.9;
  g.add(orb);

  // Arched recessed castle gate with iron portcullis bars
  const archFrame = new THREE.Mesh(new THREE.BoxGeometry(4.0, 4.8, 1.1), mats.stoneDark);
  archFrame.position.set(0, 4.3, 4.8);
  g.add(archFrame);
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.7, 3.85, 0.4), mats.woodDark);
  door.position.set(0, 3.9, 5.18);
  g.add(door);
  for (let bx = -1.0; bx <= 1.0; bx += 0.5) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.7, 6), mats.iron);
    bar.position.set(bx, 3.9, 5.42);
    g.add(bar);
  }
  for (let by = 2.6; by <= 5.0; by += 0.8) {
    const hbar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.06), mats.iron);
    hbar.position.set(0, by, 5.42);
    g.add(hbar);
  }

  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(4.9 + i * 0.65, 0.45, 1.2 + i * 0.65), mats.stoneTrim);
    step.position.set(0, 1.6 - i * 0.4, 6.2 + i * 0.65);
    step.receiveShadow = true;
    g.add(step);
  }

  // Rose stained-glass window with stone surround
  const roseRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.16, 10, 24), mats.stoneTrim);
  roseRing.position.set(0, 9.2, 4.94);
  g.add(roseRing);
  const roseWin = new THREE.Mesh(new THREE.CircleGeometry(1.32, 24), mats.winGlow);
  roseWin.position.set(0, 9.2, 4.95);
  g.add(roseWin);
  for (const wx of [-3.7, 3.7]) {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.25, 0.25), mats.stoneTrim);
    wf.position.set(wx, 8.6, 4.86);
    g.add(wf);
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.9, 0.22), mats.winGlow);
    w.position.set(wx, 8.6, 4.92);
    g.add(w);
  }

  // Smooth rounded corner turrets
  const turretCoords = [
    [-7.4, 4.5, 12.6],
    [7.4, 4.5, 12.6],
    [-6.6, -4.4, 15.2],
    [6.6, -4.4, 15.2],
  ];
  turretCoords.forEach(([tx, tz, th], i) => {
    const tur = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.38, th, 20), mats.stone);
    tur.position.set(tx, th * 0.5, tz);
    tur.castShadow = true;
    tur.receiveShadow = true;
    g.add(tur);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(2.52, 2.28, 0.95, 20), mats.stoneDark);
    collar.position.set(tx, th + 0.1, tz);
    g.add(collar);

    const tRoof = new THREE.Mesh(new THREE.ConeGeometry(2.92, 5.4, 20), mats.roofSlate);
    tRoof.position.set(tx, th + 3.15, tz);
    tRoof.castShadow = true;
    g.add(tRoof);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mats.gold);
    tip.position.set(tx, th + 5.9, tz);
    g.add(tip);

    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.3, 0.2), mats.winGlow);
    slit.position.set(tx, th * 0.65, tz + 2.15);
    g.add(slit);

    addBanner(g, tx, th + 5.2, tz, i % 2 === 0 ? 0x1e4c94 : 0x992b24, 0.3, animated, mats);
  });

  for (let cx = -5.4; cx <= 5.4; cx += 1.8) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.05, 0.85), mats.stoneDark);
    m.position.set(cx, 13.0, 4.78);
    g.add(m);
  }

  addBanner(g, -3.3, 6.5, 5.05, 0x1e4c94, Math.PI * 0.5, animated, mats);
  addBanner(g, 3.3, 6.5, 5.05, 0x992b24, Math.PI * 0.5, animated, mats);

  scene.add(g);
}

function buildTownWalls(scene, mats, animated) {
  const count = 48;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    let skip = false;
    for (const ga of TOWN_GATE_ANGLES) {
      const diff = Math.abs(((ang - ga + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (diff < 0.22) {
        skip = true;
        break;
      }
    }
    if (skip) continue;

    const x = Math.cos(ang) * TOWN_WALL_RADIUS;
    const z = Math.sin(ang) * TOWN_WALL_RADIUS;
    const y = getTerrainHeight(x, z);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(3.85, 4.3, 1.65), mats.stone);
    wall.position.set(x, y + 1.95, z);
    wall.rotation.y = -ang + Math.PI * 0.5;
    wall.castShadow = true;
    wall.receiveShadow = true;
    scene.add(wall);

    const mer = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.95, 1.78), mats.stoneDark);
    mer.position.set(x, y + 4.42, z);
    mer.rotation.y = wall.rotation.y;
    mer.castShadow = true;
    scene.add(mer);
  }

  TOWN_GATE_ANGLES.forEach((ga, idx) => {
    const gg = new THREE.Group();
    const gx = Math.cos(ga) * TOWN_WALL_RADIUS;
    const gz = Math.sin(ga) * TOWN_WALL_RADIUS;
    gg.position.set(gx, getTerrainHeight(gx, gz), gz);
    gg.rotation.y = -ga + Math.PI * 0.5;

    for (const px of [-5.2, 5.2]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.25, 7.6, 16), mats.stone);
      pillar.position.set(px, 3.8, 0);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      gg.add(pillar);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(2.58, 3.7, 16), mats.roofSlate);
      cap.position.set(px, 9.25, 0);
      cap.castShadow = true;
      gg.add(cap);

      addBanner(gg, px, 10.6, 0, idx === 3 ? 0x992b24 : 0x1e4c94, 0, animated, mats);
    }

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(11.4, 2.15, 2.85), mats.stoneDark);
    lintel.position.set(0, 6.25, 0);
    lintel.castShadow = true;
    gg.add(lintel);

    scene.add(gg);
  });
}

function buildFountain(scene, mats, pbr, animated) {
  const g = new THREE.Group();
  g.position.set(0, getTerrainHeight(0, 4), 4);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.55, 0.88, 24), mats.stoneTrim);
  base.position.y = 0.44;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.12, 0.22, 10, 28), mats.stone);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = 0.88;
  g.add(rim);

  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(2.9, 2.9, 0.16, 28),
    new THREE.MeshPhysicalMaterial({
      color: 0x3596b8,
      roughness: 0.06,
      metalness: 0.14,
      clearcoat: 1.0,
      bumpMap: pbr.fountainBump,
      bumpScale: 0.08,
      transparent: true,
      opacity: 0.88,
      envMapIntensity: 1.6,
    })
  );
  water.position.y = 0.78;
  g.add(water);
  animated.fountainWater = water;

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.76, 2.3, 16), mats.stoneDark);
  pillar.position.y = 1.65;
  pillar.castShadow = true;
  g.add(pillar);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 0.62, 0.55, 20), mats.stoneTrim);
  bowl.position.y = 2.6;
  bowl.castShadow = true;
  g.add(bowl);

  const finial = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.38, 1),
    new THREE.MeshPhysicalMaterial({
      color: 0x7de8ff,
      emissive: 0x1ca0cc,
      emissiveIntensity: 0.55,
      roughness: 0.08,
      metalness: 0.25,
      clearcoat: 1.0,
    })
  );
  finial.position.y = 3.32;
  finial.userData.baseY = 3.32;
  g.add(finial);
  animated.portalCrystal = finial;

  scene.add(g);

  const dropMat = new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.78 });
  const dropGeo = new THREE.SphereGeometry(0.55, 6, 5);
  for (let i = 0; i < 20; i++) {
    const d = new THREE.Mesh(dropGeo, dropMat);
    d.userData = { angle: (i / 20) * Math.PI * 2, t: Math.random(), speed: 0.78 + Math.random() * 0.42 };
    scene.add(d);
    animated.fountainDrops.push(d);
  }
}

function buildHouse(scene, x, z, rotY, roofMat, mats, animated) {
  const g = new THREE.Group();
  const y = getTerrainHeight(x, z);
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.5, 4.8), mats.stoneDark);
  base.position.y = 0.75;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const upper = new THREE.Mesh(new THREE.BoxGeometry(6.1, 2.7, 5.2), mats.plaster);
  upper.position.y = 2.85;
  upper.castShadow = true;
  upper.receiveShadow = true;
  g.add(upper);

  for (const tx of [-3.06, 0, 3.06]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.78, 5.36), mats.woodDark);
    beam.position.set(tx, 2.85, 0);
    g.add(beam);
  }
  const belt = new THREE.Mesh(new THREE.BoxGeometry(6.28, 0.25, 5.4), mats.woodDark);
  belt.position.y = 1.55;
  g.add(belt);

  const rMesh = new THREE.Mesh(new THREE.ConeGeometry(4.65, 3.65, 4), roofMat);
  rMesh.position.y = 5.95;
  rMesh.rotation.y = Math.PI * 0.25;
  rMesh.scale.set(1.18, 1, 0.98);
  rMesh.castShadow = true;
  g.add(rMesh);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.6, 0.95), mats.stoneDark);
  chimney.position.set(1.9, 5.8, -1.1);
  chimney.castShadow = true;
  g.add(chimney);

  const worldChim = new THREE.Vector3(1.9, 7.2, -1.1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  addSmoke(scene, x + worldChim.x, y + worldChim.y, z + worldChim.z, animated);

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.22), mats.wood);
  door.position.set(0, 0.85, 2.45);
  g.add(door);

  for (const wx of [-1.7, 1.7]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.14, 1.14, 0.16), mats.woodDark);
    frame.position.set(wx, 2.9, 2.58);
    g.add(frame);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.2), mats.winGlow);
    win.position.set(wx, 2.9, 2.61);
    g.add(win);
    // Leaded medieval window crossbars
    const mv = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.94, 0.24), mats.iron);
    mv.position.set(wx, 2.9, 2.63);
    g.add(mv);
    const mh = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.07, 0.24), mats.iron);
    mh.position.set(wx, 2.9, 2.63);
    g.add(mh);
  }

  scene.add(g);
}

function buildForge(scene, x, z, rotY, mats, animated) {
  buildHouse(scene, x, z, rotY, mats.roofDark, mats, animated);
  const g = new THREE.Group();
  const y = getTerrainHeight(x, z);
  g.position.set(x - 3.6, y, z - 2.6);

  const hearth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 1.8), mats.stoneDark);
  hearth.position.y = 0.7;
  hearth.castShadow = true;
  g.add(hearth);

  const coal = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.35, 1.1),
    new THREE.MeshStandardMaterial({ color: 0xff6b2b, emissive: 0xff4500, emissiveIntensity: 1.6, roughness: 0.5 })
  );
  coal.position.set(0, 1.38, 0.15);
  g.add(coal);
  animated.flames.push(coal);

  const light = new THREE.PointLight(0xff7e33, 2.8, 12);
  light.position.set(0, 2.2, 0.4);
  light.userData = { base: 2.8 };
  g.add(light);
  animated.flameLights.push(light);

  const anvil = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.46), mats.iron);
  anvil.position.set(-1.7, 0.56, 0.7);
  anvil.castShadow = true;
  g.add(anvil);
  const anvilBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.42, 10), mats.woodDark);
  anvilBase.position.set(-1.7, 0.21, 0.7);
  g.add(anvilBase);

  scene.add(g);
}

function buildMarketStall(scene, x, z, rotY, stripeHex, mats) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  g.rotation.y = rotY;
  const clothTex = makeCanvasTexture(128, 64, (ctx, w, h) => {
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? stripeHex : '#ebe0ca';
      ctx.fillRect((i * w) / 8, 0, w / 8, h);
    }
  });

  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.0, 1.6), mats.wood);
  counter.position.y = 0.5;
  counter.castShadow = true;
  counter.receiveShadow = true;
  g.add(counter);

  for (const px of [-1.5, 1.5]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.7, 10), mats.woodDark);
    p.position.set(px, 1.35, -0.65);
    g.add(p);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.25, 10), mats.woodDark);
    p2.position.set(px, 1.12, 0.65);
    g.add(p2);
  }

  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(3.7, 0.14, 2.2),
    new THREE.MeshStandardMaterial({ map: clothTex, roughness: 0.92 })
  );
  awning.position.set(0, 2.55, 0.05);
  awning.rotation.x = 0.25;
  awning.castShadow = true;
  g.add(awning);

  const itemColors = [0xc93535, 0x2f78c9, 0xd4a635, 0x3fa358];
  for (let i = 0; i < 4; i++) {
    const jar = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 12, 10),
      new THREE.MeshPhysicalMaterial({ color: itemColors[i], roughness: 0.12, metalness: 0.1, clearcoat: 0.9 })
    );
    jar.position.set(-1.1 + i * 0.72, 1.18, 0.1);
    g.add(jar);
  }

  scene.add(g);
}

function buildLantern(scene, x, z, mats, animated) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 3.6, 10), mats.iron);
  post.position.y = 1.8;
  post.castShadow = true;
  g.add(post);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.09, 0.09), mats.iron);
  arm.position.set(0.28, 3.5, 0);
  g.add(arm);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xffdf94, emissive: 0xffa63d, emissiveIntensity: 1.6, roughness: 0.2 })
  );
  bulb.position.set(0.5, 3.22, 0);
  g.add(bulb);
  animated.flames.push(bulb);

  scene.add(g);
}

function buildCrateCluster(scene, x, z, mats) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), mats.wood);
  crate.position.set(0, 0.47, 0);
  crate.rotation.y = 0.35;
  crate.castShadow = true;
  g.add(crate);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.95, 14), mats.woodDark);
  barrel.position.set(0.85, 0.47, 0.25);
  barrel.castShadow = true;
  g.add(barrel);
  scene.add(g);
}

function addSmoke(scene, ox, oy, oz, animated) {
  const geo = new THREE.SphereGeometry(0.55, 8, 6);
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xdad7d0, transparent: true, opacity: 0.32, depthWrite: false });
    const puff = new THREE.Mesh(geo, mat);
    puff.userData = { ox, oy, oz, t: i * 0.25, phase: Math.random() * 6.28 };
    scene.add(puff);
    animated.smokePuffs.push(puff);
  }
}

function buildBridge(scene, mats) {
  const g = new THREE.Group();
  const cx = RIVER_CENTER_X(BRIDGE_Z);
  const span = RIVER_HALF_WIDTH * 2 + 5.8;
  const segs = 12;
  for (let i = 0; i < segs; i++) {
    const u = i / (segs - 1);
    const t = u * 2 - 1;
    const x = cx + t * (span * 0.5);
    const archY = Math.cos(t * Math.PI * 0.5) * 1.15 + 0.15;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(span / segs + 0.35, 0.78, BRIDGE_HALF_WIDTH * 2), mats.stone);
    slab.position.set(x, archY, BRIDGE_Z);
    slab.castShadow = true;
    slab.receiveShadow = true;
    g.add(slab);

    for (const sz of [-BRIDGE_HALF_WIDTH + 0.35, BRIDGE_HALF_WIDTH - 0.35]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(span / segs + 0.2, 1.0, 0.55), mats.stoneDark);
      rail.position.set(x, archY + 0.72, BRIDGE_Z + sz);
      rail.castShadow = true;
      g.add(rail);
    }
  }
  scene.add(g);
}

function buildWindmill(scene, x, z, mats, animated) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  g.rotation.y = 0.55;

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.15, 10.6, 18), mats.stone);
  tower.position.y = 5.3;
  tower.castShadow = true;
  tower.receiveShadow = true;
  g.add(tower);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(2.58, 2.9, 18), mats.roofTerra);
  cap.position.y = 11.75;
  cap.castShadow = true;
  g.add(cap);

  const sails = new THREE.Group();
  sails.position.set(0, 8.9, 2.45);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.7, 14), mats.woodDark);
  hub.rotation.x = Math.PI * 0.5;
  sails.add(hub);

  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Group();
    blade.rotation.z = (i * Math.PI) / 2;
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.2, 0.16), mats.woodDark);
    spar.position.y = 3.1;
    blade.add(spar);
    const canvas = new THREE.Mesh(new THREE.BoxGeometry(1.32, 4.9, 0.06), mats.cloth);
    canvas.position.set(0.68, 3.45, 0.08);
    canvas.castShadow = true;
    blade.add(canvas);
    sails.add(blade);
  }
  g.add(sails);
  animated.windmillSails = sails;
  scene.add(g);
}

function buildWheatField(scene, cx, cz, width, depth, rand, animated) {
  const wheatMat = new THREE.MeshStandardMaterial({ color: 0xc9a344, roughness: 0.92, metalness: 0.0 });
  const stalkGeo = new THREE.BoxGeometry(0.24, 1.05, 0.24);
  const group = new THREE.Group();
  for (let gx = -width * 0.5; gx <= width * 0.5; gx += 1.2) {
    for (let gz = -depth * 0.5; gz <= depth * 0.5; gz += 1.2) {
      const x = cx + gx + (rand() - 0.5) * 0.35;
      const z = cz + gz + (rand() - 0.5) * 0.35;
      const s = new THREE.Mesh(stalkGeo, wheatMat);
      const hScale = 0.72 + rand() * 0.55;
      s.scale.set(1.75 + rand() * 0.55, hScale, 1.75 + rand() * 0.55);
      s.position.set(x, getTerrainHeight(x, z) + hScale * 0.44, z);
      s.rotation.y = rand() * Math.PI;
      s.userData = { phase: x * 0.25 + z * 0.18 };
      group.add(s);
      if (animated.wheatPatches.length < 95) animated.wheatPatches.push(s);
    }
  }
  scene.add(group);
  const bale = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.85, 1.35, 14),
    new THREE.MeshStandardMaterial({ color: 0xb89640, roughness: 0.95 })
  );
  bale.rotation.z = Math.PI * 0.5;
  bale.position.set(cx + width * 0.5 + 1.2, getTerrainHeight(cx + width * 0.5 + 1.2, cz) + 0.75, cz);
  bale.castShadow = true;
  scene.add(bale);
}

function buildDragonShrine(scene, mats, animated) {
  const runeGlow = new THREE.MeshStandardMaterial({
    color: 0xff8142,
    emissive: 0xff4512,
    emissiveIntensity: 1.5,
    roughness: 0.3,
  });

  const arch = new THREE.Group();
  arch.position.set(0, getTerrainHeight(0, -52), -52);
  for (const px of [-5.2, 5.2]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.38, 8.5, 14), mats.stoneDark);
    col.position.set(px, 4.2, 0);
    col.castShadow = true;
    arch.add(col);
    const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.55, 0.75, 12), mats.iron);
    brazier.position.set(px, 1.6, 2.2);
    arch.add(brazier);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.3, 10), runeGlow);
    flame.position.set(px, 2.45, 2.2);
    arch.add(flame);
    animated.flames.push(flame);
  }
  const top = new THREE.Mesh(new THREE.BoxGeometry(13.2, 1.7, 2.1), mats.stoneDark);
  top.position.set(0, 8.6, 0);
  top.castShadow = true;
  arch.add(top);
  scene.add(arch);

  const pillars = [
    [-14, -60], [14, -60], [-16, -72], [16, -72], [-9, -81], [9, -81],
  ];
  pillars.forEach(([px, pz], idx) => {
    const h = 5.4 + (idx % 3) * 1.4;
    const py = getTerrainHeight(px, pz);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.28, h, 14), mats.stoneDark);
    p.position.set(px, py + h * 0.5, pz);
    p.castShadow = true;
    p.receiveShadow = true;
    scene.add(p);

    const f = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), runeGlow);
    f.position.set(px, py + h + 0.5, pz);
    scene.add(f);
    animated.flames.push(f);
  });

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(10.8, 11.4, 48),
    new THREE.MeshBasicMaterial({ color: 0xff7038, side: THREE.DoubleSide, transparent: true, opacity: 0.42 })
  );
  ring.rotation.x = -Math.PI * 0.5;
  ring.position.set(0, getTerrainHeight(0, -68) + 0.14, -68);
  scene.add(ring);

  const arenaLight = new THREE.PointLight(0xff6b35, 3.6, 36);
  arenaLight.position.set(0, getTerrainHeight(0, -68) + 6, -68);
  arenaLight.userData = { base: 3.6 };
  scene.add(arenaLight);
  animated.flameLights.push(arenaLight);
}

function buildTreesAndRocks(scene, mats, pbr, rand) {
  const leafPineMat = new THREE.MeshStandardMaterial({
    map: pbr.foliagePine,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.9,
  });
  const leafOakMat = new THREE.MeshStandardMaterial({
    map: pbr.foliageOak,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.88,
  });
  const leafBirchMat = new THREE.MeshStandardMaterial({
    map: pbr.foliageBirch,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.88,
  });
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x82847e,
    map: pbr.groundDetail.map,
    bumpMap: pbr.groundDetail.bumpMap,
    bumpScale: 0.25,
    roughness: 0.94,
    metalness: 0.02,
  });

  const cardGeo = new THREE.PlaneGeometry(3.2, 2.7);
  const makeLeafCluster = (matRef, scale = 1) => {
    const cg = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const p = new THREE.Mesh(cardGeo, matRef);
      p.rotation.y = (i * Math.PI) / 3;
      p.rotation.x = (rand() - 0.5) * 0.28;
      p.castShadow = true;
      cg.add(p);
    }
    const cap = new THREE.Mesh(cardGeo, matRef);
    cap.rotation.x = -Math.PI * 0.5;
    cap.position.y = 0.55;
    cg.add(cap);
    cg.scale.setScalar(scale);
    return cg;
  };

  const makePine = (scale) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.38, 6.2, 10), mats.bark);
    trunk.position.y = 3.0;
    trunk.castShadow = true;
    g.add(trunk);
    for (let i = 0; i < 4; i++) {
      const c = makeLeafCluster(leafPineMat, 1.32 - i * 0.24);
      c.position.y = 2.6 + i * 1.4;
      c.rotation.y = rand() * Math.PI;
      g.add(c);
    }
    g.scale.setScalar(scale);
    return g;
  };

  const makeOak = (scale, autumn = false) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.46, 3.6, 10), mats.bark);
    trunk.position.y = 1.7;
    trunk.castShadow = true;
    g.add(trunk);
    const lm = autumn ? leafBirchMat : leafOakMat;
    const crown = makeLeafCluster(lm, 1.48);
    crown.position.y = 3.9;
    g.add(crown);
    const s1 = makeLeafCluster(lm, 0.95);
    s1.position.set(1.1, 3.2, 0.5);
    g.add(s1);
    const s2 = makeLeafCluster(lm, 0.92);
    s2.position.set(-1.05, 3.35, -0.45);
    g.add(s2);
    g.scale.setScalar(scale);
    return g;
  };

  const isClear = (x, z) => {
    if (Math.hypot(x, z) < 28.5) return false;
    if (Math.hypot(x, z + 68) < 20) return false;
    if (Math.abs(x) < 6.5 && z > 20 && z < 70) return false;
    if (Math.abs(x) < 8.5 && z < -20 && z > -58) return false;
    if (Math.abs(z) < 6.5 && Math.abs(x) < 65) return false;
    if (Math.abs(x - RIVER_CENTER_X(z)) < RIVER_HALF_WIDTH + 2.2) return false;
    if (Math.hypot(x + 9, z - 44) < 9.5 || Math.hypot(x - 10, z - 45) < 9) return false;
    if (Math.hypot(x + 16, z - 42) < 6.5) return false;
    return true;
  };

  let placed = 0;
  for (let i = 0; i < 420 && placed < 150; i++) {
    const inForest = i < 190;
    const x = inForest ? -30 - rand() * 52 : (rand() - 0.5) * 165;
    const z = inForest ? (rand() - 0.5) * 86 : (rand() - 0.5) * 165;
    if (Math.hypot(x, z) > 84 || !isClear(x, z)) continue;
    const y = getTerrainHeight(x, z);
    if (y > 6.8) continue;

    const scale = 0.85 + rand() * 0.5;
    const tree = inForest
      ? makePine(scale)
      : rand() < 0.22
      ? makeOak(scale, true)
      : rand() < 0.55
      ? makeOak(scale)
      : makePine(scale);
    tree.position.set(x, y - 0.12, z);
    tree.rotation.y = rand() * Math.PI * 2;
    scene.add(tree);
    placed++;
  }

  for (let i = 0; i < 44; i++) {
    const a = rand() * Math.PI * 2;
    const d = 31 + rand() * 52;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    if (!isClear(x, z)) continue;
    const r = 0.8 + rand() * 1.35;
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), rockMat);
    rock.position.set(x, getTerrainHeight(x, z) + r * 0.26, z);
    rock.scale.set(1.25, 0.68, 1.05);
    rock.rotation.set(rand(), rand(), rand());
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
  }
}

function buildSignpost(scene, x, z, label, mats) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 2.3, 10), mats.woodDark);
  post.position.y = 1.15;
  post.castShadow = true;
  g.add(post);

  const tex = makeCanvasTexture(256, 72, (ctx, w, h) => {
    ctx.fillStyle = '#4e351e';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b99352';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.fillStyle = '#f5ead2';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, h / 2);
  });
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.72, 0.14),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })
  );
  board.position.y = 2.05;
  board.castShadow = true;
  g.add(board);
  scene.add(g);
}

function buildFlowers(scene, rand) {
  const colors = [0xe8c95a, 0xd87594, 0xf2f0eb, 0x7cb8e0];
  const geo = new THREE.SphereGeometry(0.14, 6, 5);
  const mats = colors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }));
  for (let i = 0; i < 120; i++) {
    const a = rand() * Math.PI * 2;
    const d = 29 + rand() * 44;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    if (Math.abs(x - RIVER_CENTER_X(z)) < RIVER_HALF_WIDTH + 1.5) continue;
    if (Math.hypot(x, z + 68) < 19) continue;
    const f = new THREE.Mesh(geo, mats[i % mats.length]);
    f.position.set(x, getTerrainHeight(x, z) + 0.14, z);
    f.scale.set(1.1, 0.6, 1.1);
    scene.add(f);
  }
}
