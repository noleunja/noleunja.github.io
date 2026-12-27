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

function makeCanvasTexture(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMat(color, roughness = 0.88, metalness = 0.04, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    flatShading: true,
    ...opts,
  });
}

function makeStoneMat(color = 0xc9c2b3) {
  return makeMat(color, 0.94, 0.04);
}

export function buildWorld(scene) {
  const rand = mulberry32(20261227);
  const animated = {
    banners: [],
    windmillSails: null,
    waterMesh: null,
    fountainDrops: [],
    smokePuffs: [],
    clouds: [],
    wheatPatches: [],
    flameLights: [],
    flames: [],
    pollen: null,
    portalCrystal: null,
  };

  // Bright fantasy daylight fog
  scene.fog = new THREE.FogExp2(0xcfe4ef, 0.0052);
  scene.background = new THREE.Color(0x9ecdf0);

  // --- Lighting rig ---
  const hemi = new THREE.HemisphereLight(0xcbe8ff, 0x6f9653, 1.05);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff1cf, 2.05);
  sun.position.set(48, 72, 34);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 190;
  const sBound = 46;
  sun.shadow.camera.left = -sBound;
  sun.shadow.camera.right = sBound;
  sun.shadow.camera.top = sBound;
  sun.shadow.camera.bottom = -sBound;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  scene.add(sun);
  scene.add(sun.target);

  // Soft cool rim bounce
  const fill = new THREE.DirectionalLight(0x9bc4f2, 0.42);
  fill.position.set(-45, 28, -40);
  scene.add(fill);

  // --- Sky dome shader ---
  const skyGeo = new THREE.SphereGeometry(260, 28, 18);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(0x3f8de0) },
      uMidColor: { value: new THREE.Color(0x8ec8f0) },
      uHorizonColor: { value: new THREE.Color(0xeef3e8) },
      uSunDir: { value: new THREE.Vector3(0.46, 0.62, 0.34).normalize() },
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
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
        col = mix(col, uTopColor, smoothstep(0.24, 0.82, h));
        float sunDot = max(dot(dir, uSunDir), 0.0);
        col += vec3(1.0, 0.89, 0.68) * pow(sunDot, 22.0) * 0.42;
        col += vec3(1.0, 0.96, 0.85) * smoothstep(0.996, 0.999, sunDot) * 1.1;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // --- Stylized drifting low-poly clouds ---
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.86 });
  for (let i = 0; i < 18; i++) {
    const cg = new THREE.Group();
    const puffs = 3 + Math.floor(rand() * 3);
    for (let p = 0; p < puffs; p++) {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(3.8 + rand() * 3.2, 0), cloudMat);
      m.position.set((p - puffs * 0.5) * 4.2, (rand() - 0.3) * 1.5, (rand() - 0.5) * 2.5);
      m.scale.set(1.35, 0.55 + rand() * 0.25, 0.95);
      cg.add(m);
    }
    const ang = rand() * Math.PI * 2;
    const dist = 55 + rand() * 115;
    cg.position.set(Math.cos(ang) * dist, 42 + rand() * 24, Math.sin(ang) * dist);
    cg.userData = { speed: 1.0 + rand() * 1.4, baseZ: cg.position.z };
    scene.add(cg);
    animated.clouds.push(cg);
  }

  // --- Terrain mesh with biome vertex coloring ---
  const size = 240;
  const segs = 128;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const tmpColor = new THREE.Color();
  const cGrass = new THREE.Color(0x6fae4e);
  const cGrassBright = new THREE.Color(0x88bf57);
  const cForest = new THREE.Color(0x4c8747);
  const cCobble = new THREE.Color(0xcbc4b4);
  const cCobbleDark = new THREE.Color(0xb2aa98);
  const cRoad = new THREE.Color(0xd2b380);
  const cSand = new THREE.Color(0xd8c38d);
  const cRock = new THREE.Color(0x8f8e88);
  const cShrine = new THREE.Color(0xb7b2a6);
  const cSnow = new THREE.Color(0xf1f5fa);
  const cWheat = new THREE.Color(0xbfa94f);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = getTerrainHeight(x, z);
    pos.setY(i, h);

    const r = Math.hypot(x, z);
    const rx = RIVER_CENTER_X(z);
    const rd = Math.abs(x - rx);

    // Base bright meadow grass
    const patch = (Math.sin(x * 0.14) * Math.cos(z * 0.14) + 1) * 0.5;
    tmpColor.copy(cGrass).lerp(cGrassBright, patch * 0.65);

    // Whispering forest moss (west)
    const forestMask = smoothstep(-18, -38, x) * (1 - smoothstep(32, 54, Math.abs(z)));
    tmpColor.lerp(cForest, forestMask * 0.72);

    // Golden wheat meadow soil (south)
    const wheatMask =
      smoothstep(28, 36, z) *
      (1 - smoothstep(56, 68, z)) *
      (1 - smoothstep(14, 28, Math.abs(x + 2)));
    tmpColor.lerp(cWheat, wheatMask * 0.42);

    // Dirt roads radiating from the 4 town gates
    const roadNS = (1 - smoothstep(2.4, 4.6, Math.abs(x))) * smoothstep(20, 26, Math.abs(z)) * (1 - smoothstep(58, 70, Math.abs(z)));
    const roadEW = (1 - smoothstep(2.2, 4.4, Math.abs(z))) * smoothstep(20, 26, Math.abs(x)) * (1 - smoothstep(58, 74, Math.abs(x)));
    const roadMask = Math.max(roadNS, roadEW);
    tmpColor.lerp(cRoad, roadMask * 0.85);

    // Cobblestone town square
    const townMask = 1 - smoothstep(21.5, 25.5, r);
    const cobbleChecker = ((Math.floor(x * 0.9) + Math.floor(z * 0.9)) & 1) === 0 ? cCobble : cCobbleDark;
    tmpColor.lerp(cobbleChecker, townMask * 0.95);

    // Northern shrine stone platform
    const shrineMask = 1 - smoothstep(16, 21.5, Math.hypot(x, z + 68));
    tmpColor.lerp(cShrine, shrineMask * 0.9);
    // Warm scorched ring at the very center of the dragon peak
    const scorchMask = 1 - smoothstep(4, 11, Math.hypot(x, z + 68));
    tmpColor.lerp(new THREE.Color(0x6e584a), scorchMask * 0.65);

    // Sandy river banks & bed
    const bankMask = 1 - smoothstep(RIVER_HALF_WIDTH - 0.5, RIVER_HALF_WIDTH + 3.2, rd);
    tmpColor.lerp(cSand, bankMask * 0.88);

    // Rocky slopes & snow-capped outer mountain ring
    const rockMask = smoothstep(5.5, 9.5, h);
    tmpColor.lerp(cRock, rockMask * 0.9);
    const snowMask = smoothstep(11.0, 14.5, h);
    tmpColor.lerp(cSnow, snowMask * 0.88);

    // Subtle vertex grain
    const jitter = (rand() - 0.5) * 0.04;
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
      roughness: 0.95,
      metalness: 0.02,
      flatShading: true,
    })
  );
  terrain.receiveShadow = true;
  scene.add(terrain);

  // --- Distant mountain peaks framing the valley ---
  const mtnStone = makeStoneMat(0x8894a6);
  const mtnSnow = makeMat(0xf4f7fc, 0.92, 0.02);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + (rand() - 0.5) * 0.14;
    const d = 112 + rand() * 32;
    const h = 22 + rand() * 26;
    const r = 14 + rand() * 11;
    const mg = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mtnStone);
    body.position.y = h * 0.5 - 2;
    mg.add(body);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, h * 0.34, 7), mtnSnow);
    cap.position.y = h * 0.85 - 2;
    mg.add(cap);
    mg.position.set(Math.cos(a) * d, 4, Math.sin(a) * d);
    mg.rotation.y = rand() * Math.PI;
    scene.add(mg);
  }

  // --- River surface ---
  const waterGeo = new THREE.PlaneGeometry(RIVER_HALF_WIDTH * 2.7, 230, 14, 72);
  waterGeo.rotateX(-Math.PI / 2);
  const wPos = waterGeo.attributes.position;
  for (let i = 0; i < wPos.count; i++) {
    const lx = wPos.getX(i);
    const lz = wPos.getZ(i);
    wPos.setX(i, lx + RIVER_CENTER_X(lz));
  }
  waterGeo.computeVertexNormals();
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x3ea8d9,
    emissive: 0x104366,
    emissiveIntensity: 0.25,
    roughness: 0.18,
    metalness: 0.25,
    transparent: true,
    opacity: 0.84,
    flatShading: true,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = WATER_LEVEL;
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);
  animated.waterMesh = waterMesh;

  // --- Stone Arched Bridge over the Silver River ---
  buildBridge(scene);

  // --- Valehaven Castle Town ---
  buildCastleKeep(scene, animated);
  buildTownWalls(scene, animated);
  buildFountain(scene, animated);
  buildHouse(scene, -16, -2, 0.3, 0xc95f44, 0xfff0d4, animated);
  buildHouse(scene, -17, 12, 1.15, 0x4c6f9c, 0xfff3de, animated);
  buildHouse(scene, 16, -1, -0.35, 0xb85a3f, 0xfff0d4, animated);
  buildForge(scene, 17, 13, -1.9, animated);
  buildMarketStall(scene, -8.5, 11.5, 0.35, 0xc94242);
  buildMarketStall(scene, 8.5, 11.5, -0.35, 0x356cb0);

  // Street lanterns around town square
  const lanternCoords = [
    [-4.5, 14], [4.5, 14], [-4.5, -6], [4.5, -6],
    [-11, 2], [11, 2], [-20, 4.5], [20, 4.5],
    [-4.5, 22], [4.5, 22], [-4.5, -22], [4.5, -22],
  ];
  lanternCoords.forEach(([lx, lz]) => buildLantern(scene, lx, lz, animated));

  // Decorative wooden barrels & crates around stalls / forge
  const cratePositions = [
    [-11.3, 12.2], [-11.9, 10.9], [11.2, 12.0], [13.5, 13.8], [14.6, 10.3], [-12.2, -1.8],
  ];
  cratePositions.forEach(([cx, cz]) => buildCrateCluster(scene, cx, cz));

  // --- Southern Golden Wheat Meadow & Windmill ---
  buildWindmill(scene, -16, 42, animated);
  buildWheatField(scene, -9, 44, 14, 11, rand, animated);
  buildWheatField(scene, 10, 45, 13, 10, rand, animated);

  // --- Northern Ancient Shrine & Dragon Peak ---
  buildDragonShrine(scene, animated);

  // --- Trees (Whispering Forest + scattered meadow oaks + river birches) ---
  buildTreesAndRocks(scene, rand);

  // --- Wildflowers & wooden signposts ---
  buildSignpost(scene, 5.2, 29, '남: 황금 밀밭 / 서: 속삭이는 숲');
  buildSignpost(scene, -5.2, -29, '북: 화룡의 봉우리');
  buildSignpost(scene, 29, 4.8, '동: 은빛 강 다리');
  buildFlowers(scene, rand);

  // --- Floating golden pollen / ambient sparkles ---
  const pCount = 260;
  const pPositions = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const px = (rand() - 0.5) * 140;
    const pz = (rand() - 0.5) * 140;
    pPositions[i * 3] = px;
    pPositions[i * 3 + 1] = getTerrainHeight(px, pz) + 0.8 + rand() * 5.2;
    pPositions[i * 3 + 2] = pz;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const pollen = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0xfff5c0, size: 0.28, transparent: true, opacity: 0.72 })
  );
  scene.add(pollen);
  animated.pollen = pollen;

  // Return update callback + sun reference so shadow frustum follows player
  return {
    sun,
    update(dt, time, focusPos) {
      // Keep crisp shadows centered on player
      if (focusPos) {
        sun.position.set(focusPos.x + 48, 72, focusPos.z + 34);
        sun.target.position.set(focusPos.x, 0, focusPos.z);
        sun.target.updateMatrixWorld();
      }

      // Banners waving
      for (const b of animated.banners) {
        b.rotation.y = b.userData.baseRot + Math.sin(time * 2.8 + b.userData.phase) * 0.2;
      }

      // Windmill rotation
      if (animated.windmillSails) {
        animated.windmillSails.rotation.z += dt * 0.62;
      }

      // River shimmer
      if (animated.waterMesh) {
        animated.waterMesh.position.y = WATER_LEVEL + Math.sin(time * 1.6) * 0.04;
        animated.waterMesh.material.emissiveIntensity = 0.2 + Math.sin(time * 2.3) * 0.06;
      }

      // Fountain water droplets
      for (const drop of animated.fountainDrops) {
        drop.userData.t = (drop.userData.t + dt * drop.userData.speed) % 1;
        const u = drop.userData.t;
        const a = drop.userData.angle;
        const rad = 0.25 + u * 2.0;
        drop.position.set(
          Math.cos(a) * rad,
          2.65 + Math.sin(u * Math.PI) * 1.25 - u * 1.65,
          4 + Math.sin(a) * rad
        );
        const s = Math.max(0.05, Math.sin(u * Math.PI) * 0.16);
        drop.scale.setScalar(s);
      }

      // Chimney & forge smoke puffs
      for (const sp of animated.smokePuffs) {
        sp.userData.t = (sp.userData.t + dt * 0.28) % 1;
        const u = sp.userData.t;
        sp.position.set(
          sp.userData.ox + Math.sin(time * 0.9 + sp.userData.phase) * 0.45 + u * 1.1,
          sp.userData.oy + u * 5.4,
          sp.userData.oz + Math.cos(time * 0.7 + sp.userData.phase) * 0.35
        );
        sp.scale.setScalar(0.32 + u * 0.95);
        sp.material.opacity = (1 - u) * 0.45;
      }

      // Clouds drift gently
      for (const c of animated.clouds) {
        c.position.x += dt * c.userData.speed;
        if (c.position.x > 165) c.position.x = -165;
      }

      // Torches / shrine flames flicker
      for (let i = 0; i < animated.flames.length; i++) {
        const f = animated.flames[i];
        const flicker = 0.88 + Math.sin(time * 13 + i * 2.1) * 0.14 + Math.cos(time * 19 + i) * 0.08;
        f.scale.set(flicker, flicker * 1.12, flicker);
      }
      for (let i = 0; i < animated.flameLights.length; i++) {
        const l = animated.flameLights[i];
        l.intensity = l.userData.base + Math.sin(time * 11 + i * 1.7) * 0.45;
      }

      // Portal crystal bobbing
      if (animated.portalCrystal) {
        animated.portalCrystal.rotation.y += dt * 1.2;
        animated.portalCrystal.position.y = animated.portalCrystal.userData.baseY + Math.sin(time * 2.2) * 0.35;
      }

      // Floating pollen drift
      if (animated.pollen) {
        animated.pollen.position.x = Math.sin(time * 0.18) * 1.6;
        animated.pollen.position.y = Math.sin(time * 0.42) * 0.35;
      }

      // Swaying wheat
      for (let i = 0; i < animated.wheatPatches.length; i++) {
        const w = animated.wheatPatches[i];
        w.rotation.z = Math.sin(time * 1.9 + w.userData.phase) * 0.06;
      }
    },
  };
}

function addBanner(parent, x, y, z, color, rotY, animated) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), makeMat(0x6b4b2a));
  pole.position.y = 1.1;
  g.add(pole);
  const cloth = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 1.5, 0.9),
    makeMat(color, 0.8, 0.05)
  );
  cloth.position.set(0, 1.45, 0.45);
  cloth.userData = { baseRot: 0, phase: Math.random() * 6.28 };
  g.add(cloth);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.92), makeMat(0xf2c95e, 0.45, 0.45));
  trim.position.set(0, -0.7, 0);
  cloth.add(trim);
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  parent.add(g);
  animated.banners.push(cloth);
}

function buildCastleKeep(scene, animated) {
  const g = new THREE.Group();
  const baseY = getTerrainHeight(0, -17);
  g.position.set(0, baseY - 0.1, -17);

  const stone = makeStoneMat(0xd6cfc0);
  const stoneDark = makeStoneMat(0xa8a296);
  const roofBlue = makeMat(0x2d5da3, 0.55, 0.15);
  const gold = makeMat(0xf0c457, 0.35, 0.65);
  const wood = makeMat(0x6b472a, 0.9);
  const winGlow = makeMat(0xffd27a, 0.3, 0.0, { emissive: 0xffa63d, emissiveIntensity: 0.9 });

  // Broad raised base plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(15.2, 2.2, 12.2), stoneDark);
  plinth.position.y = 1.1;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  // Main keep body
  const body = new THREE.Mesh(new THREE.BoxGeometry(12.2, 10.5, 9.6), stone);
  body.position.y = 7.4;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Grand central pitched roof
  const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(8.5, 5.8, 4), roofBlue);
  mainRoof.position.y = 15.5;
  mainRoof.rotation.y = Math.PI * 0.25;
  mainRoof.scale.set(1.05, 1, 0.85);
  mainRoof.castShadow = true;
  g.add(mainRoof);

  // Gold finial spire
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 2.6, 6), gold);
  spire.position.y = 19.2;
  g.add(spire);
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), gold);
  orb.position.y = 20.6;
  g.add(orb);

  // Front arched grand wooden door
  const archFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.6, 1.0), stoneDark);
  archFrame.position.set(0, 4.2, 4.7);
  g.add(archFrame);
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.7, 0.4), wood);
  door.position.set(0, 3.85, 5.12);
  g.add(door);

  // Entrance steps
  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(4.8 + i * 0.6, 0.45, 1.2 + i * 0.6), stoneDark);
    step.position.set(0, 1.6 - i * 0.4, 6.2 + i * 0.65);
    step.receiveShadow = true;
    g.add(step);
  }

  // Front glowing stained-glass window & side windows
  const roseWin = new THREE.Mesh(new THREE.CircleGeometry(1.3, 8), winGlow);
  roseWin.position.set(0, 9.2, 4.86);
  g.add(roseWin);
  for (const wx of [-3.6, 3.6]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 0.2), winGlow);
    w.position.set(wx, 8.6, 4.84);
    g.add(w);
  }

  // Four corner round turrets
  const turretCoords = [
    [-7.4, 4.5, 12.6],
    [7.4, 4.5, 12.6],
    [-6.6, -4.4, 15.2],
    [6.6, -4.4, 15.2],
  ];
  turretCoords.forEach(([tx, tz, th], i) => {
    const tur = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.35, th, 10), stone);
    tur.position.set(tx, th * 0.5, tz);
    tur.castShadow = true;
    tur.receiveShadow = true;
    g.add(tur);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.25, 0.9, 10), stoneDark);
    collar.position.set(tx, th + 0.1, tz);
    g.add(collar);

    const tRoof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 5.2, 10), roofBlue);
    tRoof.position.set(tx, th + 3.1, tz);
    tRoof.castShadow = true;
    g.add(tRoof);

    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), gold);
    tip.position.set(tx, th + 5.8, tz);
    g.add(tip);

    // Small glowing slit window
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.3, 0.2), winGlow);
    slit.position.set(tx, th * 0.65, tz + 2.1);
    g.add(slit);

    addBanner(g, tx, th + 5.2, tz, i % 2 === 0 ? 0x2f63b8 : 0xc83e37, 0.3, animated);
  });

  // Crenellations across keep parapet
  for (let cx = -5.4; cx <= 5.4; cx += 1.8) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.0, 0.8), stoneDark);
    m.position.set(cx, 12.9, 4.75);
    g.add(m);
  }

  // Hanging royal banners flanking the keep door
  addBanner(g, -3.2, 6.4, 5.0, 0x2f63b8, Math.PI * 0.5, animated);
  addBanner(g, 3.2, 6.4, 5.0, 0xc83e37, Math.PI * 0.5, animated);

  scene.add(g);
}

function buildTownWalls(scene, animated) {
  const stone = makeStoneMat(0xc9c2b3);
  const stoneDark = makeStoneMat(0xa59e90);
  const roof = makeMat(0x2f5fa8, 0.6, 0.12);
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

    const wall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.2, 1.65), stone);
    wall.position.set(x, y + 1.9, z);
    wall.rotation.y = -ang + Math.PI * 0.5;
    wall.castShadow = true;
    wall.receiveShadow = true;
    scene.add(wall);

    // Merlon tooth
    const mer = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.95, 1.75), stoneDark);
    mer.position.set(x, y + 4.35, z);
    mer.rotation.y = wall.rotation.y;
    mer.castShadow = true;
    scene.add(mer);
  }

  // Four Gatehouse Arches
  TOWN_GATE_ANGLES.forEach((ga, idx) => {
    const gg = new THREE.Group();
    const gx = Math.cos(ga) * TOWN_WALL_RADIUS;
    const gz = Math.sin(ga) * TOWN_WALL_RADIUS;
    gg.position.set(gx, getTerrainHeight(gx, gz), gz);
    gg.rotation.y = -ga + Math.PI * 0.5;

    for (const px of [-5.2, 5.2]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.25, 7.6, 8), stone);
      pillar.position.set(px, 3.8, 0);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      gg.add(pillar);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(2.55, 3.6, 8), roof);
      cap.position.set(px, 9.2, 0);
      cap.castShadow = true;
      gg.add(cap);

      addBanner(gg, px, 10.6, 0, idx === 3 ? 0xc83e37 : 0x2f63b8, 0, animated);
    }

    // Archway lintel bridge across top of gate
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(11.4, 2.1, 2.8), stoneDark);
    lintel.position.set(0, 6.2, 0);
    lintel.castShadow = true;
    gg.add(lintel);

    scene.add(gg);
  });
}

function buildFountain(scene, animated) {
  const g = new THREE.Group();
  const y = getTerrainHeight(0, 4);
  g.position.set(0, y, 4);

  const stone = makeStoneMat(0xd5cfc2);
  const darkStone = makeStoneMat(0xada699);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.55, 0.85, 10), stone);
  base.position.y = 0.42;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(2.85, 2.85, 0.16, 12),
    new THREE.MeshStandardMaterial({ color: 0x4cc4f0, emissive: 0x1a6891, emissiveIntensity: 0.3, roughness: 0.12, metalness: 0.25 })
  );
  water.position.y = 0.78;
  g.add(water);

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, 2.3, 8), darkStone);
  pillar.position.y = 1.65;
  pillar.castShadow = true;
  g.add(pillar);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.6, 0.55, 10), stone);
  bowl.position.y = 2.6;
  bowl.castShadow = true;
  g.add(bowl);

  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), makeMat(0x7be0ff, 0.2, 0.35, { emissive: 0x2ca9d9, emissiveIntensity: 0.45 }));
  finial.position.y = 3.35;
  g.add(finial);
  animated.portalCrystal = finial;
  finial.userData.baseY = 3.35;

  scene.add(g);

  // Fountain droplets
  const dropMat = new THREE.MeshBasicMaterial({ color: 0xc2f2ff, transparent: true, opacity: 0.85 });
  const dropGeo = new THREE.OctahedronGeometry(0.65, 0);
  for (let i = 0; i < 16; i++) {
    const d = new THREE.Mesh(dropGeo, dropMat);
    d.userData = { angle: (i / 16) * Math.PI * 2, t: Math.random(), speed: 0.75 + Math.random() * 0.4 };
    scene.add(d);
    animated.fountainDrops.push(d);
  }
}

function buildHouse(scene, x, z, rotY, roofColor, wallColor, animated) {
  const g = new THREE.Group();
  const y = getTerrainHeight(x, z);
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const stone = makeStoneMat(0xb3aba0);
  const plaster = makeMat(wallColor, 0.9);
  const timber = makeMat(0x5e3e24, 0.92);
  const roof = makeMat(roofColor, 0.78);
  const glow = makeMat(0xffd27a, 0.3, 0, { emissive: 0xffa642, emissiveIntensity: 0.75 });

  // Stone foundation
  const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.5, 4.8), stone);
  base.position.y = 0.75;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Second story slight overhang
  const upper = new THREE.Mesh(new THREE.BoxGeometry(6.1, 2.7, 5.2), plaster);
  upper.position.y = 2.85;
  upper.castShadow = true;
  upper.receiveShadow = true;
  g.add(upper);

  // Timber frame accents
  for (const tx of [-3.06, 0, 3.06]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.78, 5.36), timber);
    beam.position.set(tx, 2.85, 0);
    g.add(beam);
  }
  const belt = new THREE.Mesh(new THREE.BoxGeometry(6.28, 0.25, 5.4), timber);
  belt.position.y = 1.55;
  g.add(belt);

  // Pitched roof
  const rGeo = new THREE.ConeGeometry(4.6, 3.6, 4);
  const rMesh = new THREE.Mesh(rGeo, roof);
  rMesh.position.y = 5.95;
  rMesh.rotation.y = Math.PI * 0.25;
  rMesh.scale.set(1.18, 1, 0.98);
  rMesh.castShadow = true;
  g.add(rMesh);

  // Chimney + smoke
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.6, 0.95), stone);
  chimney.position.set(1.9, 5.8, -1.1);
  chimney.castShadow = true;
  g.add(chimney);

  const worldChim = new THREE.Vector3(1.9, 7.2, -1.1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  addSmoke(scene, x + worldChim.x, y + worldChim.y, z + worldChim.z, animated);

  // Door + windows
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.2), timber);
  door.position.set(0, 0.85, 2.45);
  g.add(door);
  for (const wx of [-1.7, 1.7]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.2), glow);
    win.position.set(wx, 2.9, 2.62);
    g.add(win);
  }

  scene.add(g);
}

function buildForge(scene, x, z, rotY, animated) {
  buildHouse(scene, x, z, rotY, 0x5c514d, 0xe8dfd1, animated);
  const g = new THREE.Group();
  const y = getTerrainHeight(x, z);
  g.position.set(x - 3.6, y, z - 2.6);

  // Glowing forge hearth
  const hearth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 1.8), makeStoneMat(0x706a64));
  hearth.position.y = 0.7;
  hearth.castShadow = true;
  g.add(hearth);

  const coal = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.35, 1.1),
    makeMat(0xff6b2b, 0.4, 0, { emissive: 0xff5212, emissiveIntensity: 1.4 })
  );
  coal.position.set(0, 1.38, 0.15);
  g.add(coal);
  animated.flames.push(coal);

  const light = new THREE.PointLight(0xff8138, 2.4, 11);
  light.position.set(0, 2.2, 0.4);
  light.userData = { base: 2.2 };
  g.add(light);
  animated.flameLights.push(light);

  // Anvil
  const anvil = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.48), makeMat(0x3a3e47, 0.45, 0.75));
  anvil.position.set(-1.7, 0.55, 0.7);
  anvil.castShadow = true;
  g.add(anvil);
  const anvilBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.4, 6), makeMat(0x634024));
  anvilBase.position.set(-1.7, 0.2, 0.7);
  g.add(anvilBase);

  scene.add(g);
}

function buildMarketStall(scene, x, z, rotY, stripeColor) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  g.rotation.y = rotY;
  const wood = makeMat(0x7a512e);
  const clothTex = makeCanvasTexture(128, 64, (ctx, w, h) => {
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? `#${stripeColor.toString(16).padStart(6, '0')}` : '#f6eedc';
      ctx.fillRect((i * w) / 8, 0, w / 8, h);
    }
  });

  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.0, 1.6), wood);
  counter.position.y = 0.5;
  counter.castShadow = true;
  counter.receiveShadow = true;
  g.add(counter);

  for (const px of [-1.5, 1.5]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.7, 6), wood);
    p.position.set(px, 1.35, -0.65);
    g.add(p);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.25, 6), wood);
    p2.position.set(px, 1.12, 0.65);
    g.add(p2);
  }

  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(3.7, 0.14, 2.2),
    new THREE.MeshStandardMaterial({ map: clothTex, roughness: 0.85 })
  );
  awning.position.set(0, 2.55, 0.05);
  awning.rotation.x = 0.25;
  awning.castShadow = true;
  g.add(awning);

  // Potion bottles / fruit props on counter
  const itemColors = [0xe84d4d, 0x4ca6ff, 0xf2c94c, 0x62d478];
  for (let i = 0; i < 4; i++) {
    const jar = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), makeMat(itemColors[i], 0.35, 0.2));
    jar.position.set(-1.1 + i * 0.72, 1.2, 0.1);
    g.add(jar);
  }

  scene.add(g);
}

function buildLantern(scene, x, z, animated) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  const iron = makeMat(0x3a3d45, 0.55, 0.6);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 3.6, 6), iron);
  post.position.y = 1.8;
  post.castShadow = true;
  g.add(post);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.1), iron);
  arm.position.set(0.28, 3.5, 0);
  g.add(arm);

  const bulb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    makeMat(0xffe18a, 0.2, 0, { emissive: 0xffb347, emissiveIntensity: 1.5 })
  );
  bulb.position.set(0.5, 3.22, 0);
  g.add(bulb);
  animated.flames.push(bulb);

  scene.add(g);
}

function buildCrateCluster(scene, x, z) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  const wood = makeMat(0x8e6036);
  const woodDark = makeMat(0x634024);

  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), wood);
  crate.position.set(0, 0.47, 0);
  crate.rotation.y = 0.35;
  crate.castShadow = true;
  g.add(crate);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.95, 8), woodDark);
  barrel.position.set(0.85, 0.47, 0.25);
  barrel.castShadow = true;
  g.add(barrel);

  scene.add(g);
}

function addSmoke(scene, ox, oy, oz, animated) {
  const geo = new THREE.IcosahedronGeometry(0.55, 0);
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xefefef, transparent: true, opacity: 0.4 });
    const puff = new THREE.Mesh(geo, mat);
    puff.userData = { ox, oy, oz, t: i * 0.25, phase: Math.random() * 6.28 };
    scene.add(puff);
    animated.smokePuffs.push(puff);
  }
}

function buildBridge(scene) {
  const g = new THREE.Group();
  const stone = makeStoneMat(0xcac2b3);
  const dark = makeStoneMat(0x9a9386);
  const cx = RIVER_CENTER_X(BRIDGE_Z);
  const span = RIVER_HALF_WIDTH * 2 + 5.8;

  const segs = 9;
  for (let i = 0; i < segs; i++) {
    const u = i / (segs - 1);
    const t = u * 2 - 1;
    const x = cx + t * (span * 0.5);
    const archY = Math.cos(t * Math.PI * 0.5) * 1.15 + 0.15;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(span / segs + 0.35, 0.75, BRIDGE_HALF_WIDTH * 2), stone);
    slab.position.set(x, archY, BRIDGE_Z);
    slab.castShadow = true;
    slab.receiveShadow = true;
    g.add(slab);

    // Low stone side railings
    for (const sz of [-BRIDGE_HALF_WIDTH + 0.35, BRIDGE_HALF_WIDTH - 0.35]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(span / segs + 0.2, 1.0, 0.55), dark);
      rail.position.set(x, archY + 0.72, BRIDGE_Z + sz);
      rail.castShadow = true;
      g.add(rail);
    }
  }

  scene.add(g);
}

function buildWindmill(scene, x, z, animated) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  g.rotation.y = 0.55;

  const stone = makeStoneMat(0xd6cfc0);
  const wood = makeMat(0x704a2b);
  const cloth = makeMat(0xf5ead2, 0.85);
  const roof = makeMat(0xb45338, 0.75);

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.1, 10.5, 8), stone);
  tower.position.y = 5.25;
  tower.castShadow = true;
  tower.receiveShadow = true;
  g.add(tower);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(2.55, 2.8, 8), roof);
  cap.position.y = 11.7;
  cap.castShadow = true;
  g.add(cap);

  const sails = new THREE.Group();
  sails.position.set(0, 8.9, 2.45);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.7, 8), wood);
  hub.rotation.x = Math.PI * 0.5;
  sails.add(hub);

  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Group();
    blade.rotation.z = (i * Math.PI) / 2;
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.25, 6.2, 0.16), wood);
    spar.position.y = 3.1;
    blade.add(spar);
    const canvas = new THREE.Mesh(new THREE.BoxGeometry(1.3, 4.9, 0.08), cloth);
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
  const wheatMat = makeMat(0xe5c14d, 0.88);
  const fenceMat = makeMat(0x805734);
  const stalkGeo = new THREE.BoxGeometry(0.18, 1.05, 0.18);

  const group = new THREE.Group();
  for (let gx = -width * 0.5; gx <= width * 0.5; gx += 1.25) {
    for (let gz = -depth * 0.5; gz <= depth * 0.5; gz += 1.25) {
      const x = cx + gx + (rand() - 0.5) * 0.35;
      const z = cz + gz + (rand() - 0.5) * 0.35;
      const s = new THREE.Mesh(stalkGeo, wheatMat);
      const hScale = 0.75 + rand() * 0.5;
      s.scale.set(1.8 + rand() * 0.6, hScale, 1.8 + rand() * 0.6);
      s.position.set(x, getTerrainHeight(x, z) + hScale * 0.45, z);
      s.rotation.y = rand() * Math.PI;
      s.userData = { phase: x * 0.25 + z * 0.18 };
      group.add(s);
      if (animated.wheatPatches.length < 90) animated.wheatPatches.push(s);
    }
  }
  scene.add(group);

  // Simple hay bale at field corner
  const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.35, 8), makeMat(0xdcb44a));
  bale.rotation.z = Math.PI * 0.5;
  bale.position.set(cx + width * 0.5 + 1.2, getTerrainHeight(cx + width * 0.5 + 1.2, cz) + 0.75, cz);
  bale.castShadow = true;
  scene.add(bale);

  // Low timber fence posts on outer border
  for (let i = -1; i <= 1; i++) {
    const px = cx + i * (width * 0.46);
    const pz = cz - depth * 0.54;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.2, 0.26), fenceMat);
    post.position.set(px, getTerrainHeight(px, pz) + 0.6, pz);
    post.castShadow = true;
    scene.add(post);
  }
}

function buildDragonShrine(scene, animated) {
  const stone = makeStoneMat(0x8c8a86);
  const dark = makeStoneMat(0x5d5a58);
  const runeGlow = makeMat(0xff773d, 0.3, 0.1, { emissive: 0xff4b1c, emissiveIntensity: 1.2 });

  // Grand ancient archway at entrance (0, -52)
  const archY = getTerrainHeight(0, -52);
  const arch = new THREE.Group();
  arch.position.set(0, archY, -52);
  for (const px of [-5.2, 5.2]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.4, 8.5, 7), stone);
    col.position.set(px, 4.2, 0);
    col.castShadow = true;
    arch.add(col);
    const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.55, 0.75, 7), dark);
    brazier.position.set(px, 1.6, 2.2);
    arch.add(brazier);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.3, 6), runeGlow);
    flame.position.set(px, 2.45, 2.2);
    arch.add(flame);
    animated.flames.push(flame);
  }
  const top = new THREE.Mesh(new THREE.BoxGeometry(13.2, 1.7, 2.1), dark);
  top.position.set(0, 8.6, 0);
  top.castShadow = true;
  arch.add(top);
  scene.add(arch);

  // Arena pillar ring matching STATIC_COLLIDERS
  const pillars = [
    [-14, -60], [14, -60], [-16, -72], [16, -72], [-9, -81], [9, -81],
  ];
  pillars.forEach(([px, pz], idx) => {
    const h = 5.4 + (idx % 3) * 1.4;
    const py = getTerrainHeight(px, pz);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.3, h, 7), stone);
    p.position.set(px, py + h * 0.5, pz);
    p.castShadow = true;
    p.receiveShadow = true;
    scene.add(p);

    const f = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), runeGlow);
    f.position.set(px, py + h + 0.55, pz);
    scene.add(f);
    animated.flames.push(f);
  });

  // Glowing altar ring on the ground
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(10.8, 11.6, 36),
    new THREE.MeshBasicMaterial({ color: 0xff7b42, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
  );
  ring.rotation.x = -Math.PI * 0.5;
  ring.position.set(0, getTerrainHeight(0, -68) + 0.14, -68);
  scene.add(ring);

  const arenaLight = new THREE.PointLight(0xff6b35, 3.2, 34);
  arenaLight.position.set(0, getTerrainHeight(0, -68) + 6, -68);
  arenaLight.userData = { base: 3.2 };
  scene.add(arenaLight);
  animated.flameLights.push(arenaLight);
}

function buildTreesAndRocks(scene, rand) {
  const trunkMat = makeMat(0x6e4b2f, 0.95);
  const pineMats = [makeMat(0x2e6f44), makeMat(0x3a824e), makeMat(0x255e3b)];
  const oakMats = [makeMat(0x4ea147), makeMat(0x64b34b), makeMat(0x7cc452)];
  const birchMat = makeMat(0xdfc14b);
  const rockMat = makeStoneMat(0x8e908a);

  const makePine = (scale) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.44, 2.5, 6), trunkMat);
    trunk.position.y = 1.25;
    trunk.castShadow = true;
    g.add(trunk);
    const mat = pineMats[Math.floor(rand() * pineMats.length)];
    for (let i = 0; i < 3; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(2.1 - i * 0.48, 2.9 - i * 0.35, 7), mat);
      cone.position.y = 2.8 + i * 1.45;
      cone.castShadow = true;
      g.add(cone);
    }
    g.scale.setScalar(scale);
    return g;
  };

  const makeOak = (scale, autumn = false) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 2.8, 6), trunkMat);
    trunk.position.y = 1.4;
    trunk.castShadow = true;
    g.add(trunk);
    const mat = autumn ? birchMat : oakMats[Math.floor(rand() * oakMats.length)];
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(2.05, 0), mat);
    crown.position.y = 3.7;
    crown.scale.set(1.1, 0.92, 1.05);
    crown.castShadow = true;
    g.add(crown);
    const sub = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 0), mat);
    sub.position.set(1.1, 3.2, 0.55);
    sub.castShadow = true;
    g.add(sub);
    g.scale.setScalar(scale);
    return g;
  };

  const isClear = (x, z) => {
    const r = Math.hypot(x, z);
    if (r < 28.5) return false; // town
    if (Math.hypot(x, z + 68) < 20) return false; // boss arena
    if (Math.abs(x) < 6.5 && z > 20 && z < 70) return false; // south road
    if (Math.abs(x) < 8.5 && z < -20 && z > -58) return false; // north shrine path
    if (Math.abs(z) < 6.5 && Math.abs(x) < 65) return false; // east-west road & bridge
    if (Math.abs(x - RIVER_CENTER_X(z)) < RIVER_HALF_WIDTH + 2.2) return false; // river
    if (Math.hypot(x + 9, z - 44) < 9.5 || Math.hypot(x - 10, z - 45) < 9) return false; // wheat fields
    if (Math.hypot(x + 16, z - 42) < 6.5) return false; // windmill
    return true;
  };

  // Dense whispering forest (west) + scattered valley trees
  let placed = 0;
  for (let i = 0; i < 420 && placed < 155; i++) {
    const inForest = i < 190;
    const x = inForest ? -30 - rand() * 52 : (rand() - 0.5) * 165;
    const z = inForest ? (rand() - 0.5) * 86 : (rand() - 0.5) * 165;
    if (Math.hypot(x, z) > 84) continue;
    if (!isClear(x, z)) continue;

    const y = getTerrainHeight(x, z);
    if (y > 6.8) continue;

    const scale = 0.8 + rand() * 0.55;
    const tree = inForest
      ? makePine(scale)
      : rand() < 0.22
      ? makeOak(scale, true)
      : rand() < 0.55
      ? makeOak(scale)
      : makePine(scale);
    tree.position.set(x, y - 0.15, z);
    tree.rotation.y = rand() * Math.PI * 2;
    scene.add(tree);
    placed++;
  }

  // Mossy boulders & outcrops
  for (let i = 0; i < 42; i++) {
    const a = rand() * Math.PI * 2;
    const d = 31 + rand() * 52;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    if (!isClear(x, z)) continue;
    const r = 0.85 + rand() * 1.45;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rockMat);
    rock.position.set(x, getTerrainHeight(x, z) + r * 0.28, z);
    rock.scale.set(1.2, 0.72, 1.0);
    rock.rotation.set(rand(), rand(), rand());
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
  }
}

function buildSignpost(scene, x, z, label) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  const wood = makeMat(0x6b4527);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.3, 6), wood);
  post.position.y = 1.15;
  post.castShadow = true;
  g.add(post);

  const tex = makeCanvasTexture(256, 72, (ctx, w, h) => {
    ctx.fillStyle = '#5c3d22';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c8a15a';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.fillStyle = '#fff3d6';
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
  const colors = [0xffe066, 0xff7da0, 0xffffff, 0x8ad7ff];
  const geo = new THREE.OctahedronGeometry(0.19, 0);
  const mats = colors.map((c) => makeMat(c, 0.7));
  for (let i = 0; i < 120; i++) {
    const a = rand() * Math.PI * 2;
    const d = 29 + rand() * 44;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    if (Math.abs(x - RIVER_CENTER_X(z)) < RIVER_HALF_WIDTH + 1.5) continue;
    if (Math.hypot(x, z + 68) < 19) continue;
    const f = new THREE.Mesh(geo, mats[i % mats.length]);
    f.position.set(x, getTerrainHeight(x, z) + 0.15, z);
    f.scale.y = 0.7;
    scene.add(f);
  }
}
