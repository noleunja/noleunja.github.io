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
import { SKY_THETA, getPBRTextures } from './textures.js';

// Sun position read off the sky photo (48° elevation); the dome is turned so both agree.
export const SUN_DIR = new THREE.Vector3(0.539, 0.744, 0.395).normalize();
export const SKY_ROTATION_Y = -1.267;

const WHEAT_FIELDS = [
  [-9, 44, 14, 11],
  [10, 45, 13, 10],
];
const LOW_END = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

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

function hash2(x, y, seed = 0) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x, z, seed) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const tx = x - ix;
  const tz = z - iz;
  const ux = tx * tx * (3 - 2 * tx);
  const uz = tz * tz * (3 - 2 * tz);
  const a = hash2(ix, iz, seed);
  const b = hash2(ix + 1, iz, seed);
  const c = hash2(ix, iz + 1, seed);
  const d = hash2(ix + 1, iz + 1, seed);
  return (a * (1 - ux) + b * ux) * (1 - uz) + (c * (1 - ux) + d * ux) * uz;
}

// Ridged fractal noise in 0..1: sharp crests like eroded mountain ridgelines.
function ridged(x, z, seed, octaves = 5) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    const n = 1 - Math.abs(valueNoise(x * freq, z * freq, seed + o * 13) * 2 - 1);
    sum += n * n * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.1;
  }
  return sum / norm;
}

// Flat-shaded polygon mesh whose UVs are measured in metres along each face, so tiled
// textures (roof tiles, plaster) keep their real-world size on sloped surfaces.
function polyGeo(faces, tile) {
  const P = [];
  const N = [];
  const U = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const n = new THREE.Vector3();
  const t = new THREE.Vector3();
  const bt = new THREE.Vector3();
  const p = new THREE.Vector3();
  for (const f of faces) {
    p.set(...f[0]);
    a.set(...f[1]).sub(p);
    b.set(...f[2]).sub(p);
    n.crossVectors(a, b).normalize();
    t.set(0, 1, 0).cross(n);
    if (t.lengthSq() < 1e-6) t.set(1, 0, 0);
    t.normalize();
    bt.crossVectors(n, t);
    for (let i = 1; i < f.length - 1; i++) {
      for (const v of [f[0], f[i], f[i + 1]]) {
        p.set(...v);
        P.push(v[0], v[1], v[2]);
        N.push(n.x, n.y, n.z);
        U.push(p.dot(t) / tile, p.dot(bt) / tile);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  geo.userData.worldUV = true;
  return geo;
}

// Rewrites a primitive's UVs to metres / tile so every wall, beam and floor shares one texel density.
function applyWorldUV(mesh, tile) {
  const geo = mesh.geometry;
  if (!geo.attributes.uv || !geo.attributes.normal || geo.userData.worldUV) return;
  geo.userData.worldUV = true;
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  const uv = geo.attributes.uv;
  const s = mesh.scale;
  const prm = geo.parameters || {};
  const round = geo.type === 'CylinderGeometry' || geo.type === 'ConeGeometry';
  let around = 1;
  let slant = 1;
  if (round) {
    const rTop = geo.type === 'ConeGeometry' ? 0 : prm.radiusTop;
    const rBot = geo.type === 'ConeGeometry' ? prm.radius : prm.radiusBottom;
    const girth = 2 * Math.PI * Math.max(rTop, rBot) * 0.85 * Math.max(s.x, s.z);
    around = Math.max(1, Math.round(girth / tile));
    slant = Math.hypot(prm.height * s.y, rBot - rTop) / (prm.height * s.y);
  }
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) * s.x;
    const y = pos.getY(i) * s.y;
    const z = pos.getZ(i) * s.z;
    const ax = Math.abs(nor.getX(i));
    const ay = Math.abs(nor.getY(i));
    const az = Math.abs(nor.getZ(i));
    if (round && ay < 0.98) uv.setXY(i, uv.getX(i) * around, (y * slant) / tile);
    else if (ay >= ax && ay >= az) uv.setXY(i, x / tile, z / tile);
    else if (ax >= az) uv.setXY(i, z / tile, y / tile);
    else uv.setXY(i, x / tile, y / tile);
  }
  uv.needsUpdate = true;
}

function mergeGeos(list) {
  const parts = list.map((g) => (g.index ? g.toNonIndexed() : g));
  const total = parts.reduce((sum, g) => sum + g.attributes.position.count, 0);
  const P = new Float32Array(total * 3);
  const N = new Float32Array(total * 3);
  const U = new Float32Array(total * 2);
  let o = 0;
  for (const g of parts) {
    P.set(g.attributes.position.array, o * 3);
    N.set(g.attributes.normal.array, o * 3);
    U.set(g.attributes.uv.array, o * 2);
    o += g.attributes.position.count;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  return geo;
}

function inWheat(x, z) {
  return WHEAT_FIELDS.some(([cx, cz, w, d]) => Math.abs(x - cx) < w * 0.5 && Math.abs(z - cz) < d * 0.5);
}

// Where each ground type lives. Shared by the terrain shader weights and the grass scatter.
function groundMasks(x, z, h) {
  const r = Math.hypot(x, z);
  const rd = Math.abs(x - RIVER_CENTER_X(z));
  const wobble = Math.sin(x * 0.83 + z * 0.61) * 0.45;
  const roadNS =
    (1 - smoothstep(1.7, 3.5, Math.abs(x) + wobble)) *
    smoothstep(20, 26, Math.abs(z)) *
    (1 - smoothstep(58, 70, Math.abs(z)));
  const roadEW =
    (1 - smoothstep(1.6, 3.4, Math.abs(z) + wobble)) *
    smoothstep(20, 26, Math.abs(x)) *
    (1 - smoothstep(58, 74, Math.abs(x)));
  const shrineDist = Math.hypot(x, z + 68);
  return {
    road: Math.max(roadNS, roadEW),
    town: 1 - smoothstep(23.5, 28 + wobble, r),
    shrine: 1 - smoothstep(16, 21.5, shrineDist),
    scorch: 1 - smoothstep(4, 11, shrineDist),
    bank: 1 - smoothstep(RIVER_HALF_WIDTH - 0.5, RIVER_HALF_WIDTH + 2.6 + wobble, rd),
    rock: smoothstep(10, 15, h + wobble * 2),
    snow: smoothstep(18, 22, h + wobble * 2),
    forest: smoothstep(-18, -38, x) * (1 - smoothstep(32, 54, Math.abs(z))),
    wheat: inWheat(x, z) ? 1 : 0,
  };
}

export function buildWorld(scene) {
  const rand = mulberry32(20261227);
  const pbr = getPBRTextures();

  const animated = {
    banners: [],
    windmillSails: null,
    fountainDrops: [],
    smokePuffs: [],
    flameLights: [],
    flames: [],
    pollen: null,
    portalCrystal: null,
  };

  // `userData.tile` = metres covered by one repeat of the photo; applyWorldUV() uses it.
  const surfaceMat = (tex, tile, opts = {}) => {
    const m = new THREE.MeshStandardMaterial({
      map: tex.map,
      normalMap: tex.normalMap,
      roughness: 0.9,
      metalness: 0,
      ...opts,
    });
    m.userData.tile = tile;
    return m;
  };

  const mats = {
    stone: surfaceMat(pbr.stone, 2.6, { color: 0xd9d5cc, roughness: 0.94 }),
    stoneTrim: surfaceMat(pbr.stone, 2.0, { color: 0xffffff, roughness: 0.92 }),
    stoneDark: surfaceMat(pbr.stone, 2.6, { color: 0x9c978d, roughness: 0.95 }),
    wood: surfaceMat(pbr.wood, 1.6, { color: 0xe8ddd0, roughness: 0.85 }),
    woodDark: surfaceMat(pbr.woodDark, 1.4, { color: 0x8c7c6c, roughness: 0.88 }),
    plaster: surfaceMat(pbr.plaster, 2.5, { color: 0xfff8ea, roughness: 0.95 }),
    roofSlate: surfaceMat(pbr.roofSlate, 2.4, { color: 0x8c97a6, roughness: 0.7, side: THREE.DoubleSide }),
    roofTerra: surfaceMat(pbr.roofTerra, 2.4, { color: 0xf2e6dc, roughness: 0.86, side: THREE.DoubleSide }),
    roofDark: surfaceMat(pbr.roofDark, 2.0, { color: 0xe8e0d6, roughness: 0.86, side: THREE.DoubleSide }),
    bark: surfaceMat(pbr.bark, 1.4, { roughness: 0.96 }),
    iron: new THREE.MeshStandardMaterial({
      color: 0x2c2d30,
      bumpMap: pbr.metalBump,
      bumpScale: 0.04,
      roughness: 0.58,
      metalness: 0.85,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0x9a7a3a,
      bumpMap: pbr.metalBump,
      bumpScale: 0.02,
      roughness: 0.42,
      metalness: 0.9,
    }),
    // Daylight windows: dark glass that mirrors the sky, with only a hint of hearth light inside.
    winGlow: new THREE.MeshStandardMaterial({
      color: 0x1b222b,
      emissive: 0xff9a3c,
      emissiveIntensity: 0.1,
      roughness: 0.08,
      metalness: 0.2,
      envMapIntensity: 1.6,
    }),
    cloth: new THREE.MeshStandardMaterial({
      color: 0xb7ab94,
      bumpMap: pbr.clothBump,
      bumpScale: 0.6,
      roughness: 0.96,
      metalness: 0,
      side: THREE.DoubleSide,
    }),
  };

  // --- Atmosphere & light ---
  scene.fog = new THREE.FogExp2(0xa3b1c6, 0.0024);
  scene.background = new THREE.Color(0xa6bbd6);

  const hemi = new THREE.HemisphereLight(0xc4d8f2, 0x6a6452, 0.85);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff0da, 3.1);
  sun.position.copy(SUN_DIR).multiplyScalar(90);
  sun.castShadow = true;
  sun.shadow.mapSize.set(LOW_END ? 1024 : 2048, LOW_END ? 1024 : 2048);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 220;
  const sBound = 46;
  sun.shadow.camera.left = -sBound;
  sun.shadow.camera.right = sBound;
  sun.shadow.camera.top = sBound;
  sun.shadow.camera.bottom = -sBound;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  scene.add(sun);
  scene.add(sun.target);

  // Photographic sky; the texture is assigned by game.js once it has loaded.
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(300, 48, 20, 0, Math.PI * 2, 0, Math.PI * SKY_THETA),
    new THREE.MeshBasicMaterial({ color: 0xa6bbd6, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })
  );
  skyDome.rotation.y = SKY_ROTATION_Y;
  skyDome.renderOrder = -10;
  skyDome.frustumCulled = false;
  scene.add(skyDome);

  // --- Terrain: grass / dirt / rock / sand / snow blended per vertex ---
  const size = 240;
  const segs = 176;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const splat = new Float32Array(pos.count * 4);
  const pave = new Float32Array(pos.count);
  const tint = new THREE.Color();
  const cMeadow = new THREE.Color(0.35, 0.64, 0.29);
  const cLush = new THREE.Color(0.41, 0.68, 0.31);
  const cForest = new THREE.Color(0.3, 0.46, 0.26);
  const cScorch = new THREE.Color(0.32, 0.28, 0.26);
  const cWhite = new THREE.Color(1, 1, 1);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = getTerrainHeight(x, z);
    pos.setY(i, h);
    const m = groundMasks(x, z, h);

    const dirt = Math.max(m.road * 0.95, m.town * 0.85, m.wheat * 0.55);
    const rock = m.rock;
    pave[i] = m.shrine;
    splat[i * 4] = dirt;
    splat[i * 4 + 1] = rock;
    splat[i * 4 + 2] = m.bank * 0.9;
    splat[i * 4 + 3] = m.snow;

    const patch = valueNoise(x * 0.06, z * 0.06, 77);
    tint.copy(cMeadow).lerp(cLush, patch).lerp(cForest, m.forest * 0.85);
    tint.lerp(cWhite, Math.max(dirt, rock, m.bank * 0.9, m.snow, m.shrine));
    tint.lerp(cScorch, m.scorch * 0.8);
    colors[i * 3] = tint.r;
    colors[i * 3 + 1] = tint.g;
    colors[i * 3 + 2] = tint.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.setAttribute('splat', new THREE.BufferAttribute(splat, 4));
  terrainGeo.setAttribute('pave', new THREE.BufferAttribute(pave, 1));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: pbr.grass.map,
    normalMap: pbr.grass.normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughness: 0.97,
    metalness: 0,
  });
  terrainMat.onBeforeCompile = (sh) => {
    sh.uniforms.tDirt = { value: pbr.dirt.map };
    sh.uniforms.tRock = { value: pbr.rock.map };
    sh.uniforms.tSand = { value: pbr.sand };
    sh.uniforms.tGrass2 = { value: pbr.grass2 };
    sh.uniforms.tCobble = { value: pbr.cobble.map };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 splat;\nattribute float pave;\nvarying vec4 vSplat;\nvarying float vPave;\nvarying vec2 vWxz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSplat = splat;\nvPave = pave;\nvWxz = position.xz;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform sampler2D tDirt;\nuniform sampler2D tRock;\nuniform sampler2D tSand;\nuniform sampler2D tGrass2;\nuniform sampler2D tCobble;\nvarying vec4 vSplat;\nvarying float vPave;\nvarying vec2 vWxz;'
      )
      .replace(
        '#include <map_fragment>',
        `
        vec2 tuv = vWxz * 0.22;
        // Two scales of the same photo plus a second grass break up visible tiling.
        vec3 grassNear = texture2D(map, tuv).rgb;
        vec3 grassFar = texture2D(map, tuv * 0.19 + 0.37).rgb;
        vec3 grassAlt = texture2D(tGrass2, tuv * 0.53).rgb * 1.7;
        float macro = texture2D(tRock, vWxz * 0.013).r * 1.7;
        vec3 ground = mix(mix(grassNear, grassFar, 0.4), grassAlt, clamp(macro - 0.55, 0.0, 0.6));
        vec3 rockCol = texture2D(tRock, tuv * 0.9).rgb;
        ground = mix(ground, texture2D(tDirt, tuv * 1.3).rgb * 1.25, vSplat.x);
        ground = mix(ground, texture2D(tSand, tuv).rgb, vSplat.z);
        ground = mix(ground, rockCol, vSplat.y);
        ground = mix(ground, texture2D(tCobble, vWxz * 0.588).rgb * 0.82, vPave);
        ground = mix(ground, vec3(0.86, 0.89, 0.93) + rockCol * 0.12, vSplat.w);
        diffuseColor.rgb *= ground;
        `
      );
  };
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  scene.add(terrain);

  // --- Cobbled town square ---
  const plazaGeo = new THREE.RingGeometry(0.001, 24.8, 96, 22);
  plazaGeo.rotateX(-Math.PI / 2);
  const plazaPos = plazaGeo.attributes.position;
  for (let i = 0; i < plazaPos.count; i++) {
    plazaPos.setY(i, getTerrainHeight(plazaPos.getX(i), plazaPos.getZ(i)));
  }
  plazaGeo.computeVertexNormals();
  const plaza = new THREE.Mesh(
    plazaGeo,
    surfaceMat(pbr.cobble, 1.7, { color: 0xffffff, roughness: 0.86, polygonOffset: true, polygonOffsetFactor: -1 })
  );
  plaza.position.set(0, 0.05, 0);
  plaza.receiveShadow = true;
  scene.add(plaza);

  buildMountains(scene, pbr);

  // --- River ---
  const waterGeo = new THREE.PlaneGeometry(RIVER_HALF_WIDTH * 2.75, 230, 20, 96);
  waterGeo.rotateX(-Math.PI / 2);
  const wPos = waterGeo.attributes.position;
  for (let i = 0; i < wPos.count; i++) {
    wPos.setX(i, wPos.getX(i) + RIVER_CENTER_X(wPos.getZ(i)));
  }
  waterGeo.computeVertexNormals();
  const waterMesh = new THREE.Mesh(
    waterGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0x24433f,
      roughness: 0.06,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      bumpMap: pbr.waterBump,
      bumpScale: 0.1,
      transparent: true,
      opacity: 0.84,
      envMapIntensity: 1.5,
    })
  );
  waterMesh.position.y = WATER_LEVEL;
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);

  // --- Architecture ---
  buildBridge(scene, mats);
  buildCastleKeep(scene, mats, animated);
  buildTownWalls(scene, mats, animated);
  buildFountain(scene, mats, pbr, animated);
  buildHouse(scene, -16, -2, 0.3, mats.roofTerra, mats, animated);
  buildHouse(scene, -17, 12, 1.15, mats.roofSlate, mats, animated);
  buildHouse(scene, 16, -1, -0.35, mats.roofTerra, mats, animated);
  buildForge(scene, 17, 13, -1.9, mats, animated);
  buildMarketStall(scene, -8.5, 11.5, 0.35, '#7c312c', mats);
  buildMarketStall(scene, 8.5, 11.5, -0.35, '#2f4a6e', mats);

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
  buildDragonShrine(scene, mats, animated);
  buildTreesAndRocks(scene, mats, pbr, rand);

  buildSignpost(scene, 5.2, 29, '남: 황금 밀밭 / 서: 속삭이는 숲', mats);
  buildSignpost(scene, -5.2, -29, '북: 화룡의 봉우리', mats);
  buildSignpost(scene, 29, 4.8, '동: 은빛 강 다리', mats);
  buildFlowers(scene, rand);

  const grass = buildGrass(scene, pbr, rand);

  // Drifting dust motes catching the sun
  const pCount = 140;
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
    new THREE.PointsMaterial({ color: 0xfff6dc, size: 0.07, transparent: true, opacity: 0.4, depthWrite: false })
  );
  scene.add(pollen);
  animated.pollen = pollen;

  scene.traverse((o) => {
    const tile = o.isMesh && o.material && o.material.userData && o.material.userData.tile;
    if (tile) applyWorldUV(o, tile);
  });

  return {
    sun,
    skyDome,
    update(dt, time, focusPos) {
      if (focusPos) {
        sun.position.set(focusPos.x + SUN_DIR.x * 90, SUN_DIR.y * 90, focusPos.z + SUN_DIR.z * 90);
        sun.target.position.set(focusPos.x, 0, focusPos.z);
        sun.target.updateMatrixWorld();
        skyDome.position.set(focusPos.x, -6, focusPos.z);
        grass.update(time, focusPos);
      }

      for (const b of animated.banners) {
        b.rotation.y = b.userData.baseRot + Math.sin(time * 2.7 + b.userData.phase) * 0.16;
      }

      if (animated.windmillSails) animated.windmillSails.rotation.z += dt * 0.52;

      pbr.waterBump.offset.y -= dt * 0.22;
      pbr.waterBump.offset.x += Math.sin(time * 0.5) * dt * 0.03;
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
        drop.scale.setScalar(Math.max(0.04, Math.sin(u * Math.PI) * 0.1));
      }

      for (const sp of animated.smokePuffs) {
        sp.userData.t = (sp.userData.t + dt * 0.2) % 1;
        const u = sp.userData.t;
        sp.position.set(
          sp.userData.ox + Math.sin(time * 0.8 + sp.userData.phase) * 0.4 + u * 1.8,
          sp.userData.oy + u * 5.8,
          sp.userData.oz + Math.cos(time * 0.65 + sp.userData.phase) * 0.3
        );
        sp.scale.setScalar(0.5 + u * 2.4);
        sp.material.opacity = Math.sin(u * Math.PI) * 0.1;
      }

      for (let i = 0; i < animated.flames.length; i++) {
        const f = animated.flames[i];
        const flicker = 0.9 + Math.sin(time * 13 + i * 2.1) * 0.1 + Math.cos(time * 19 + i) * 0.06;
        f.scale.set(flicker, flicker * 1.12, flicker);
      }
      for (let i = 0; i < animated.flameLights.length; i++) {
        const l = animated.flameLights[i];
        l.intensity = l.userData.base + Math.sin(time * 11 + i * 1.7) * 0.45;
      }

      if (animated.portalCrystal) {
        animated.portalCrystal.rotation.y += dt * 0.6;
      }

      if (animated.pollen) {
        animated.pollen.position.x = Math.sin(time * 0.16) * 1.4;
        animated.pollen.position.y = Math.sin(time * 0.38) * 0.3;
      }
    },
  };
}

// One continuous eroded range ringing the valley, instead of separate cone peaks.
function buildMountains(scene, pbr) {
  const aSeg = 260;
  const rSeg = 30;
  const R0 = 103;
  const R1 = 235;
  const count = (aSeg + 1) * (rSeg + 1);
  const P = new Float32Array(count * 3);
  const U = new Float32Array(count * 2);
  const C = new Float32Array(count * 3);
  const idx = [];
  const rockTint = new THREE.Color(0.33, 0.33, 0.36);
  const scrub = new THREE.Color(0.3, 0.46, 0.22);
  const snow = new THREE.Color(1.2, 1.24, 1.32);
  const c = new THREE.Color();

  for (let ia = 0; ia <= aSeg; ia++) {
    const ang = (ia / aSeg) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let ir = 0; ir <= rSeg; ir++) {
      const r = R0 + (R1 - R0) * Math.pow(ir / rSeg, 1.25);
      const x = ca * r;
      const z = sa * r;
      // Grassy foothills first, then the range proper further out.
      const foot = smoothstep(108, 150, r);
      const rise = smoothstep(135, 215, r);
      const ridge = ridged(x * 0.011 + 40, z * 0.011 + 40, 501, 3); // finer detail would alias on this mesh
      const broad = valueNoise(x * 0.006 + 9, z * 0.006 + 9, 733);
      const peak = foot * (4 + ridge * 14) + rise * rise * (14 + ridge * 68 * (0.45 + broad * 0.9));
      const h = getTerrainHeight(x, z) - 1.2 * (1 - smoothstep(104, 114, r)) + peak;
      const i = ia * (rSeg + 1) + ir;
      P[i * 3] = x;
      P[i * 3 + 1] = h;
      P[i * 3 + 2] = z;
      // Wrap around the ring and run up the slope, so steep faces are not smeared.
      U[i * 2] = (ia / aSeg) * 118;
      U[i * 2 + 1] = (r + h * 0.9) / 10.7;

      const snowLine = 58 + valueNoise(x * 0.05, z * 0.05, 91) * 14;
      c.copy(scrub).lerp(rockTint, smoothstep(20, 38, h + ridge * 12));
      c.multiplyScalar(0.72 + ridge * 0.55); // gullies sit in shade, crests catch the light
      c.lerp(snow, smoothstep(snowLine - 8, snowLine + 8, h) * 0.9);
      C[i * 3] = c.r;
      C[i * 3 + 1] = c.g;
      C[i * 3 + 2] = c.b;

      if (ia < aSeg && ir < rSeg) {
        const b = i + rSeg + 1;
        idx.push(i, b, i + 1, i + 1, b, b + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      map: pbr.rock.map,
      normalMap: pbr.rock.normalMap,
      normalScale: new THREE.Vector2(1.6, 1.6),
      vertexColors: true,
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0,
    })
  );
  mesh.receiveShadow = false;
  scene.add(mesh);
}

// Double-sided cards normally flip their normal on back faces, which leaves half of every
// tuft or leaf cluster unlit. Foliage is shaded by its authored normal on both sides instead.
const KEEP_NORMALS = `#include <normal_fragment_begin>
normal = normalize(vNormal);
nonPerturbedNormal = normal;`;

// --- Grass: cross-quad tufts generated in cells around the player, swaying in the wind ---
const windUniforms = { uTime: { value: 0 }, uFocus: { value: new THREE.Vector3() } };

function tuftMaterial(map, color, fadeNear, fadeFar) {
  const mat = new THREE.MeshStandardMaterial({
    map,
    color,
    vertexColors: true,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 1,
    metalness: 0,
  });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = windUniforms.uTime;
    sh.uniforms.uFocus = windUniforms.uFocus;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aH;\nuniform float uTime;\nuniform vec3 uFocus;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float gFade = 1.0 - smoothstep(${fadeNear.toFixed(1)}, ${fadeFar.toFixed(1)}, distance(transformed.xz, uFocus.xz));
        transformed.y -= aH * (1.0 - gFade);
        float gSway = sin(uTime * 1.7 + transformed.x * 0.31 + transformed.z * 0.23) + 0.5 * sin(uTime * 2.9 + transformed.x * 0.7);
        transformed.x += gSway * 0.08 * aH;
        transformed.z += gSway * 0.05 * aH;`
      );
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', KEEP_NORMALS);
  };
  return mat;
}

// tufts: flat array of [x, y, z, width, height, yaw, r, g, b] per tuft
function tuftGeo(tufts) {
  const n = tufts.length / 9;
  const P = new Float32Array(n * 24);
  const N = new Float32Array(n * 24);
  const U = new Float32Array(n * 16);
  const H = new Float32Array(n * 8);
  const C = new Float32Array(n * 24);
  const index = new (n * 8 > 65535 ? Uint32Array : Uint16Array)(n * 12);
  for (let t = 0; t < n; t++) {
    const [x, y, z, w, h, yaw, r, g, b] = tufts.slice(t * 9, t * 9 + 9);
    for (let q = 0; q < 2; q++) {
      const a = yaw + q * Math.PI * 0.5;
      const dx = Math.cos(a) * w * 0.5;
      const dz = Math.sin(a) * w * 0.5;
      const v0 = t * 8 + q * 4;
      const corners = [
        [x - dx, y, z - dz, 0, 0, 0],
        [x + dx, y, z + dz, 1, 0, 0],
        [x + dx, y + h, z + dz, 1, 1, h],
        [x - dx, y + h, z - dz, 0, 1, h],
      ];
      corners.forEach(([px, py, pz, u, v, ah], k) => {
        const i = v0 + k;
        P.set([px, py, pz], i * 3);
        N.set([0, 1, 0], i * 3);
        U.set([u, v], i * 2);
        H[i] = ah;
        C.set([r, g, b], i * 3);
      });
      index.set([v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3], (t * 2 + q) * 6);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  geo.setAttribute('aH', new THREE.BufferAttribute(H, 1));
  geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
  geo.setIndex(new THREE.BufferAttribute(index, 1));
  return geo;
}

function buildGrass(scene, pbr, rand) {
  const CELL = 12;
  const RANGE = LOW_END ? 30 : 42;
  const PER_CELL = LOW_END ? 220 : 620;
  const grassMat = tuftMaterial(pbr.grassTuft, 0xffffff, RANGE - 13, RANGE - 1);
  const cells = new Map();

  const buildCell = (cx, cz) => {
    const cellRand = mulberry32((cx * 73856093) ^ (cz * 19349663) ^ 0x5bd1e995);
    const tufts = [];
    for (let i = 0; i < PER_CELL; i++) {
      const x = (cx + cellRand()) * CELL;
      const z = (cz + cellRand()) * CELL;
      const h = getTerrainHeight(x, z);
      const pick = cellRand();
      const yaw = cellRand() * Math.PI;
      const sizeRoll = cellRand();
      const shade = cellRand();
      if (Math.hypot(x, z) > 112) continue;
      const m = groundMasks(x, z, h);
      const density = (1 - Math.max(m.road, m.town, m.shrine, m.bank, m.rock, m.wheat)) * (1 - m.forest * 0.45);
      if (pick > density) continue;
      const lush = valueNoise(x * 0.06, z * 0.06, 77);
      const tone = (0.78 + shade * 0.34) * (1 - m.forest * 0.3);
      tufts.push(
        x, h - 0.03, z,
        0.5 + sizeRoll * 0.45,
        0.24 + sizeRoll * 0.26 + lush * 0.18,
        yaw,
        tone * (0.95 - lush * 0.1), tone, tone * (0.78 + lush * 0.08)
      );
    }
    if (!tufts.length) return null;
    const mesh = new THREE.Mesh(tuftGeo(tufts), grassMat);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };

  // Wheat is permanent scenery, not streamed.
  const wheatMat = tuftMaterial(pbr.wheatTuft, 0xffffff, 150, 170);
  for (const [cx, cz, w, d] of WHEAT_FIELDS) {
    const tufts = [];
    const count = Math.round(w * d * (LOW_END ? 3 : 6));
    for (let i = 0; i < count; i++) {
      const x = cx + (rand() - 0.5) * w;
      const z = cz + (rand() - 0.5) * d;
      const tone = 0.82 + rand() * 0.3;
      tufts.push(x, getTerrainHeight(x, z) - 0.03, z, 0.8 + rand() * 0.4, 1.0 + rand() * 0.3, rand() * Math.PI, tone, tone, tone);
    }
    const mesh = new THREE.Mesh(tuftGeo(tufts), wheatMat);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  let lastKey = '';
  return {
    update(time, focus) {
      windUniforms.uTime.value = time;
      windUniforms.uFocus.value.set(focus.x, 0, focus.z);
      const fx = Math.floor(focus.x / CELL);
      const fz = Math.floor(focus.z / CELL);
      const key = fx + ',' + fz;
      if (key === lastKey) return;
      lastKey = key;
      const span = Math.ceil(RANGE / CELL);
      const near = (cx, cz) => Math.hypot(cx - fx, cz - fz) <= span + 0.5;
      for (const [k, mesh] of cells) {
        const [cx, cz] = k.split(',').map(Number);
        if (Math.hypot(cx - fx, cz - fz) > span + 4) {
          // Far behind the player: free it rather than keep the whole map's grass in memory.
          if (mesh) {
            scene.remove(mesh);
            mesh.geometry.dispose();
          }
          cells.delete(k);
        } else if (mesh) {
          mesh.visible = near(cx, cz);
        }
      }
      for (let cx = fx - span; cx <= fx + span; cx++) {
        for (let cz = fz - span; cz <= fz + span; cz++) {
          const k = cx + ',' + cz;
          if (near(cx, cz) && !cells.has(k)) cells.set(k, buildCell(cx, cz));
        }
      }
    },
  };
}

function addBanner(parent, x, y, z, color, rotY, animated, mats) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.25, 8), mats.woodDark);
  pole.position.y = 1.12;
  g.add(pole);

  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 1.5, 4, 1),
    new THREE.MeshStandardMaterial({
      color,
      bumpMap: mats.cloth.bumpMap,
      bumpScale: 0.6,
      roughness: 0.95,
      side: THREE.DoubleSide,
    })
  );
  cloth.rotation.y = -Math.PI * 0.5;
  const pivot = new THREE.Group();
  pivot.position.set(0, 1.48, 0);
  cloth.position.set(0, 0, 0.46);
  pivot.add(cloth);
  pivot.userData = { baseRot: 0, phase: Math.random() * 6.28 };
  g.add(pivot);

  g.position.set(x, y, z);
  g.rotation.y = rotY;
  parent.add(g);
  animated.banners.push(pivot);
}

function shadowed(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

function buildCastleKeep(scene, mats, animated) {
  const g = new THREE.Group();
  g.position.set(0, getTerrainHeight(0, -17) - 0.1, -17);

  const plinth = shadowed(new THREE.Mesh(new THREE.BoxGeometry(15.6, 2.3, 12.6), mats.stoneDark));
  plinth.position.y = 1.15;
  g.add(plinth);

  const body = shadowed(new THREE.Mesh(new THREE.BoxGeometry(12.4, 10.6, 9.8), mats.stone));
  body.position.y = 7.5;
  g.add(body);

  // String courses and cornice break up the wall face
  for (const [cy, grow] of [[5.4, 0.22], [9.9, 0.22], [12.75, 0.55]]) {
    const band = shadowed(new THREE.Mesh(new THREE.BoxGeometry(12.4 + grow, 0.32, 9.8 + grow), mats.stoneTrim));
    band.position.y = cy;
    g.add(band);
  }

  // Corner buttresses
  for (const bx of [-5.6, 5.6]) {
    const butt = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.2, 8.4, 0.9), mats.stoneDark));
    butt.position.set(bx * 0.5, 6.4, 5.1);
    g.add(butt);
  }

  // Steep hipped slate roof
  const roof = shadowed(
    new THREE.Mesh(
      polyGeo(
        [
          [[-6.9, 12.9, 5.6], [6.9, 12.9, 5.6], [2.4, 18.6, 0], [-2.4, 18.6, 0]],
          [[6.9, 12.9, -5.6], [-6.9, 12.9, -5.6], [-2.4, 18.6, 0], [2.4, 18.6, 0]],
          [[-6.9, 12.9, -5.6], [-6.9, 12.9, 5.6], [-2.4, 18.6, 0]],
          [[6.9, 12.9, 5.6], [6.9, 12.9, -5.6], [2.4, 18.6, 0]],
        ],
        mats.roofSlate.userData.tile
      ),
      mats.roofSlate
    )
  );
  g.add(roof);
  for (const fx of [-2.4, 2.4]) {
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 1.5, 8), mats.iron);
    finial.position.set(fx, 19.3, 0);
    g.add(finial);
  }

  // Recessed gate with portcullis
  const archFrame = shadowed(new THREE.Mesh(new THREE.BoxGeometry(4.0, 4.8, 1.1), mats.stoneDark));
  archFrame.position.set(0, 4.3, 4.8);
  g.add(archFrame);
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.7, 3.85, 0.4), mats.woodDark);
  door.position.set(0, 3.9, 5.18);
  g.add(door);
  for (let bx = -1.0; bx <= 1.0; bx += 0.5) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.7, 6), mats.iron);
    bar.position.set(bx, 3.9, 5.42);
    g.add(bar);
  }
  for (let by = 2.6; by <= 5.0; by += 0.8) {
    const hbar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.05), mats.iron);
    hbar.position.set(0, by, 5.42);
    g.add(hbar);
  }

  for (let i = 0; i < 4; i++) {
    const step = shadowed(new THREE.Mesh(new THREE.BoxGeometry(4.9 + i * 0.65, 0.45, 1.2 + i * 0.65), mats.stoneTrim), false);
    step.position.set(0, 1.6 - i * 0.4, 6.2 + i * 0.65);
    g.add(step);
  }

  // Rose window and lancets
  const roseRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.16, 10, 28), mats.stoneTrim);
  roseRing.position.set(0, 9.2, 4.94);
  g.add(roseRing);
  const roseWin = new THREE.Mesh(new THREE.CircleGeometry(1.32, 28), mats.winGlow);
  roseWin.position.set(0, 9.2, 4.95);
  g.add(roseWin);
  for (let k = 0; k < 4; k++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.07, 0.07), mats.stoneTrim);
    spoke.position.set(0, 9.2, 4.98);
    spoke.rotation.z = (k * Math.PI) / 4;
    g.add(spoke);
  }
  for (const wx of [-3.7, 3.7]) {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.4, 0.25), mats.stoneTrim);
    wf.position.set(wx, 8.2, 4.86);
    g.add(wf);
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.0, 0.22), mats.winGlow);
    w.position.set(wx, 8.2, 4.92);
    g.add(w);
  }

  // Round corner turrets
  const turretCoords = [
    [-7.4, 4.5, 12.6],
    [7.4, 4.5, 12.6],
    [-6.6, -4.4, 15.2],
    [6.6, -4.4, 15.2],
  ];
  turretCoords.forEach(([tx, tz, th], i) => {
    const tur = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.38, th, 24), mats.stone));
    tur.position.set(tx, th * 0.5, tz);
    g.add(tur);

    const collar = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(2.52, 2.2, 0.95, 24), mats.stoneDark));
    collar.position.set(tx, th + 0.1, tz);
    g.add(collar);

    const tRoof = shadowed(new THREE.Mesh(new THREE.ConeGeometry(2.92, 5.4, 24), mats.roofSlate));
    tRoof.position.set(tx, th + 3.15, tz);
    g.add(tRoof);

    for (const sy of [0.4, 0.68]) {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.2, 0.2), mats.winGlow);
      slit.position.set(tx, th * sy, tz + 2.2);
      g.add(slit);
    }

    addBanner(g, tx, th + 5.2, tz, i % 2 === 0 ? 0x24406e : 0x6e2622, 0.3, animated, mats);
  });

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
    const seg = new THREE.Group();
    seg.position.set(x, y, z);
    seg.rotation.y = -ang + Math.PI * 0.5;

    const wall = shadowed(new THREE.Mesh(new THREE.BoxGeometry(3.85, 4.6, 1.65), mats.stone));
    wall.position.y = 1.8;
    seg.add(wall);
    const walk = shadowed(new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.28, 2.0), mats.stoneTrim));
    walk.position.y = 4.2;
    seg.add(walk);
    for (const mx of [-0.95, 0.95]) {
      const mer = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.95, 0.5), mats.stone), true, false);
      mer.position.set(mx, 4.8, 0.75);
      seg.add(mer);
    }
    scene.add(seg);
  }

  TOWN_GATE_ANGLES.forEach((ga, idx) => {
    const gg = new THREE.Group();
    const gx = Math.cos(ga) * TOWN_WALL_RADIUS;
    const gz = Math.sin(ga) * TOWN_WALL_RADIUS;
    gg.position.set(gx, getTerrainHeight(gx, gz), gz);
    gg.rotation.y = -ga + Math.PI * 0.5;

    for (const px of [-5.2, 5.2]) {
      const pillar = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.25, 7.6, 22), mats.stone));
      pillar.position.set(px, 3.8, 0);
      gg.add(pillar);
      const collar = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(2.32, 2.05, 0.7, 22), mats.stoneDark));
      collar.position.set(px, 7.5, 0);
      gg.add(collar);
      const cap = shadowed(new THREE.Mesh(new THREE.ConeGeometry(2.62, 3.9, 22), mats.roofSlate));
      cap.position.set(px, 9.7, 0);
      gg.add(cap);
      addBanner(gg, px, 11.1, 0, idx === 3 ? 0x6e2622 : 0x24406e, 0, animated, mats);
    }

    const lintel = shadowed(new THREE.Mesh(new THREE.BoxGeometry(8.2, 2.15, 2.6), mats.stoneDark));
    lintel.position.set(0, 6.25, 0);
    gg.add(lintel);
    for (const mx of [-2.6, -0.9, 0.9, 2.6]) {
      const mer = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 0.5), mats.stone), true, false);
      mer.position.set(mx, 7.75, 1.0);
      gg.add(mer);
    }

    scene.add(gg);
  });
}

function buildFountain(scene, mats, pbr, animated) {
  const g = new THREE.Group();
  g.position.set(0, getTerrainHeight(0, 4), 4);

  const base = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.55, 0.88, 32), mats.stoneTrim));
  base.position.y = 0.44;
  g.add(base);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.12, 0.2, 10, 40), mats.stoneDark);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = 0.88;
  g.add(rim);

  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(2.94, 2.94, 0.16, 32),
    new THREE.MeshPhysicalMaterial({
      color: 0x2d5560,
      roughness: 0.05,
      metalness: 0.1,
      clearcoat: 1.0,
      bumpMap: pbr.fountainBump,
      bumpScale: 0.06,
      transparent: true,
      opacity: 0.86,
      envMapIntensity: 1.6,
    })
  );
  water.position.y = 0.76;
  g.add(water);

  const pillar = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.7, 2.3, 18), mats.stoneDark));
  pillar.position.y = 1.65;
  g.add(pillar);

  const bowl = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(1.42, 0.55, 0.5, 26), mats.stoneTrim));
  bowl.position.y = 2.6;
  g.add(bowl);

  // Weathered bronze finial (doubles as the town portal crystal the game animates)
  const finial = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.3, 0),
    new THREE.MeshStandardMaterial({ color: 0x4f7a78, emissive: 0x1c6a78, emissiveIntensity: 0.25, roughness: 0.3, metalness: 0.7 })
  );
  finial.scale.set(1, 1.5, 1);
  finial.position.y = 3.3;
  g.add(finial);
  animated.portalCrystal = finial;

  scene.add(g);

  const dropMat = new THREE.MeshBasicMaterial({ color: 0xeaf4f8, transparent: true, opacity: 0.6 });
  const dropGeo = new THREE.SphereGeometry(0.55, 6, 5);
  for (let i = 0; i < 24; i++) {
    const d = new THREE.Mesh(dropGeo, dropMat);
    d.userData = { angle: (i / 24) * Math.PI * 2, t: Math.random(), speed: 0.78 + Math.random() * 0.42 };
    scene.add(d);
    animated.fountainDrops.push(d);
  }
}

// Half-timbered cottage: stone ground floor, jettied plaster upper floor, gabled roof.
function buildHouse(scene, x, z, rotY, roofMat, mats, animated) {
  const g = new THREE.Group();
  const y = getTerrainHeight(x, z);
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const W = 6.2;
  const D = 5.3;
  const eave = 4.1;
  const ridge = 6.9;

  const base = shadowed(new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.7, 4.9), mats.stoneDark));
  base.position.y = 0.85;
  g.add(base);

  const upper = shadowed(new THREE.Mesh(new THREE.BoxGeometry(W, eave - 1.7, D), mats.plaster));
  upper.position.y = (eave + 1.7) * 0.5;
  g.add(upper);

  // Timber frame, proud of the plaster
  const beam = (bw, bh, bd, bx, by, bz, rz = 0) => {
    const b = shadowed(new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mats.woodDark), true, false);
    b.position.set(bx, by, bz);
    b.rotation.z = rz;
    g.add(b);
  };
  const midY = (eave + 1.7) * 0.5;
  const postH = eave - 1.7;
  for (const sz of [-1, 1]) {
    const fz = sz * (D * 0.5 + 0.02);
    beam(W + 0.16, 0.24, 0.14, 0, 1.76, fz);
    beam(W + 0.16, 0.22, 0.14, 0, eave - 0.1, fz);
    for (const px of [-W * 0.5 + 0.1, -1.05, 1.05, W * 0.5 - 0.1]) beam(0.2, postH, 0.14, px, midY, fz);
    beam(0.16, 2.3, 0.12, -2.05, midY, fz, 0.72);
    beam(0.16, 2.3, 0.12, 2.05, midY, fz, -0.72);
  }
  for (const sx of [-1, 1]) {
    const fx = sx * (W * 0.5 + 0.02);
    const side = (bd, bh, bz, by) => {
      const b = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.14, bh, bd), mats.woodDark), true, false);
      b.position.set(fx, by, bz);
      g.add(b);
    };
    side(D + 0.16, 0.24, 0, 1.76);
    side(D + 0.16, 0.22, 0, eave - 0.1);
    for (const pz of [-D * 0.5 + 0.1, 0, D * 0.5 - 0.1]) side(0.2, postH, pz, midY);
    side(0.16, ridge - eave, 0, (ridge + eave) * 0.5);
  }

  // Gable ends and roof slabs
  const gables = shadowed(
    new THREE.Mesh(
      polyGeo(
        [
          [[-W * 0.5, eave, D * 0.5], [-W * 0.5, ridge - 0.1, 0], [-W * 0.5, eave, -D * 0.5]],
          [[W * 0.5, eave, -D * 0.5], [W * 0.5, ridge - 0.1, 0], [W * 0.5, eave, D * 0.5]],
        ],
        mats.plaster.userData.tile
      ),
      mats.plaster
    )
  );
  g.add(gables);

  const over = 0.55;
  const slope = (ridge - eave) / (D * 0.5);
  const ey = eave - over * slope;
  const rx = W * 0.5 + 0.45;
  const rz = D * 0.5 + over;
  const roof = shadowed(
    new THREE.Mesh(
      polyGeo(
        [
          [[-rx, ey, rz], [rx, ey, rz], [rx, ridge, 0], [-rx, ridge, 0]],
          [[rx, ey, -rz], [-rx, ey, -rz], [-rx, ridge, 0], [rx, ridge, 0]],
        ],
        roofMat.userData.tile
      ),
      roofMat
    )
  );
  g.add(roof);
  const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(rx * 2, 0.14, 0.3), mats.stoneDark);
  ridgeCap.position.y = ridge + 0.02;
  g.add(ridgeCap);

  const chimney = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.4, 0.85), mats.stoneDark));
  chimney.position.set(1.9, 5.9, -1.1);
  g.add(chimney);
  const chimCap = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.16, 1.05), mats.stoneTrim);
  chimCap.position.set(1.9, 7.65, -1.1);
  g.add(chimCap);

  const worldChim = new THREE.Vector3(1.9, 7.9, -1.1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  addSmoke(scene, x + worldChim.x, y + worldChim.y, z + worldChim.z, animated);

  // Door with stone step
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.72, 0.12), mats.woodDark);
  doorFrame.position.set(0, 0.86, 2.46);
  g.add(doorFrame);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.58, 0.14), mats.wood);
  door.position.set(0, 0.8, 2.48);
  g.add(door);
  const handle = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), mats.iron);
  handle.position.set(0.38, 0.85, 2.58);
  g.add(handle);
  const step = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 0.6), mats.stoneTrim), false);
  step.position.set(0, 0.08, 2.75);
  g.add(step);

  // Leaded windows with shutters
  const fz = D * 0.5;
  for (const wx of [-2.05, 2.05]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, 0.12), mats.woodDark);
    frame.position.set(wx, 2.95, fz + 0.03);
    g.add(frame);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 0.1), mats.winGlow);
    win.position.set(wx, 2.95, fz + 0.06);
    g.add(win);
    const mv = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.9, 0.12), mats.iron);
    mv.position.set(wx, 2.95, fz + 0.07);
    g.add(mv);
    const mh = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.12), mats.iron);
    mh.position.set(wx, 2.95, fz + 0.07);
    g.add(mh);
    for (const sx of [-0.72, 0.72]) {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.0, 0.06), mats.wood);
      shutter.position.set(wx + sx, 2.95, fz + 0.06);
      g.add(shutter);
    }
  }

  scene.add(g);
}

function buildForge(scene, x, z, rotY, mats, animated) {
  buildHouse(scene, x, z, rotY, mats.roofDark, mats, animated);
  const g = new THREE.Group();
  const y = getTerrainHeight(x, z);
  g.position.set(x - 3.6, y, z - 2.6);

  const hearth = shadowed(new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 1.8), mats.stoneDark));
  hearth.position.y = 0.7;
  g.add(hearth);

  const coal = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.3, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x2a1408, emissive: 0xff4a12, emissiveIntensity: 1.3, roughness: 0.9 })
  );
  coal.position.set(0, 1.38, 0.15);
  g.add(coal);
  animated.flames.push(coal);

  const light = new THREE.PointLight(0xff7e33, 2.8, 12);
  light.position.set(0, 2.2, 0.4);
  light.userData = { base: 2.8 };
  g.add(light);
  animated.flameLights.push(light);

  // Anvil: waist, face and horn on an oak stump
  const stump = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.5, 12), mats.woodDark));
  stump.position.set(-1.7, 0.25, 0.7);
  g.add(stump);
  const waist = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.26), mats.iron);
  waist.position.set(-1.7, 0.62, 0.7);
  g.add(waist);
  const face = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.3), mats.iron));
  face.position.set(-1.7, 0.82, 0.7);
  g.add(face);
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 10), mats.iron);
  horn.rotation.z = Math.PI * 0.5;
  horn.position.set(-2.25, 0.82, 0.7);
  g.add(horn);

  scene.add(g);
}

function buildMarketStall(scene, x, z, rotY, stripeHex, mats) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  g.rotation.y = rotY;
  const clothTex = makeCanvasTexture(128, 64, (ctx, w, h) => {
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? stripeHex : '#cfc4ac';
      ctx.fillRect((i * w) / 8, 0, w / 8, h);
    }
    // sun-bleached, grubby canvas
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(${i % 2 ? 60 : 255},${i % 2 ? 50 : 250},${i % 2 ? 40 : 230},0.05)`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 10, 2 + Math.random() * 5);
    }
  });

  const counter = shadowed(new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.95, 1.5), mats.wood));
  counter.position.y = 0.48;
  g.add(counter);
  const top = shadowed(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 1.7), mats.woodDark));
  top.position.y = 0.99;
  g.add(top);

  for (const px of [-1.65, 1.65]) {
    const p = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.75, 0.11), mats.woodDark), true, false);
    p.position.set(px, 1.37, -0.75);
    g.add(p);
    const p2 = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.3, 0.11), mats.woodDark), true, false);
    p2.position.set(px, 1.15, 0.75);
    g.add(p2);
  }

  const awning = shadowed(
    new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.04, 2.3),
      new THREE.MeshStandardMaterial({ map: clothTex, bumpMap: mats.cloth.bumpMap, bumpScale: 0.6, roughness: 0.95 })
    )
  );
  awning.position.set(0, 2.55, 0.05);
  awning.rotation.x = 0.22;
  g.add(awning);

  // Wares: stoppered bottles, a sack and a small crate
  const glassColors = [0x6e2420, 0x23405c, 0x5c4a1c, 0x2f4a2c];
  for (let i = 0; i < 6; i++) {
    const bottle = new THREE.Group();
    const glass = new THREE.MeshPhysicalMaterial({
      color: glassColors[i % 4],
      roughness: 0.12,
      metalness: 0,
      clearcoat: 0.8,
      transparent: true,
      opacity: 0.88,
    });
    const bodyB = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.17, 10), glass);
    bodyB.position.y = 0.085;
    bottle.add(bodyB);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.035, 0.08, 8), glass);
    neck.position.y = 0.21;
    bottle.add(neck);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 6), mats.wood);
    cork.position.y = 0.26;
    bottle.add(cork);
    bottle.position.set(-1.25 + i * 0.24 + (i % 2) * 0.03, 1.03, 0.25 - (i % 3) * 0.14);
    g.add(bottle);
  }
  const sack = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), mats.cloth));
  sack.scale.set(1, 0.8, 0.9);
  sack.position.set(0.75, 1.2, 0.1);
  g.add(sack);
  const box = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.4), mats.wood));
  box.position.set(1.3, 1.18, -0.1);
  box.rotation.y = 0.2;
  g.add(box);

  scene.add(g);
}

function buildLantern(scene, x, z, mats, animated) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  const post = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 3.4, 10), mats.iron), true, false);
  post.position.y = 1.7;
  g.add(post);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.3, 10), mats.iron);
  foot.position.y = 0.15;
  g.add(foot);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.05), mats.iron);
  arm.position.set(0.26, 3.35, 0);
  g.add(arm);

  // Iron-framed lantern with a small flame behind glass
  const cage = new THREE.Group();
  cage.position.set(0.5, 3.05, 0);
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.27, 0.19),
    new THREE.MeshStandardMaterial({
      color: 0x58492e,
      emissive: 0xffa040,
      emissiveIntensity: 0.55,
      roughness: 0.2,
      transparent: true,
      opacity: 0.85,
    })
  );
  cage.add(glass);
  animated.flames.push(glass);
  for (const [cx, cz] of [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.3, 0.02), mats.iron);
    bar.position.set(cx, 0, cz);
    cage.add(bar);
  }
  const lid = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.13, 4), mats.iron);
  lid.rotation.y = Math.PI * 0.25;
  lid.position.y = 0.2;
  cage.add(lid);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.24), mats.iron);
  floor.position.y = -0.15;
  cage.add(floor);
  g.add(cage);

  scene.add(g);
}

function buildCrateCluster(scene, x, z, mats) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  const crate = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), mats.wood));
  crate.position.set(0, 0.43, 0);
  crate.rotation.y = 0.35;
  g.add(crate);

  // Coopered barrel: bulged staves with iron hoops
  const barrel = shadowed(
    new THREE.Mesh(
      new THREE.LatheGeometry(
        [[0, 0], [0.3, 0], [0.36, 0.25], [0.38, 0.47], [0.36, 0.7], [0.3, 0.95], [0, 0.95]].map(
          ([r, yy]) => new THREE.Vector2(r, yy)
        ),
        18
      ),
      mats.woodDark
    )
  );
  barrel.position.set(0.85, 0, 0.25);
  g.add(barrel);
  for (const [hy, hr] of [[0.2, 0.355], [0.75, 0.355]]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(hr, 0.014, 6, 20), mats.iron);
    hoop.rotation.x = Math.PI * 0.5;
    hoop.position.set(0.85, hy, 0.25);
    g.add(hoop);
  }
  scene.add(g);
}

function addSmoke(scene, ox, oy, oz, animated) {
  const geo = new THREE.SphereGeometry(0.55, 8, 6);
  for (let i = 0; i < 5; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xf2f0ec, transparent: true, opacity: 0.1, depthWrite: false, toneMapped: false });
    const puff = new THREE.Mesh(geo, mat);
    puff.userData = { ox, oy, oz, t: i * 0.2, phase: Math.random() * 6.28 };
    scene.add(puff);
    animated.smokePuffs.push(puff);
  }
}

function buildBridge(scene, mats) {
  const g = new THREE.Group();
  const cx = RIVER_CENTER_X(BRIDGE_Z);
  const span = RIVER_HALF_WIDTH * 2 + 5.8;
  const segs = 16;
  for (let i = 0; i < segs; i++) {
    const u = i / (segs - 1);
    const t = u * 2 - 1;
    const x = cx + t * (span * 0.5);
    const archY = Math.cos(t * Math.PI * 0.5) * 1.15 + 0.15;
    const slab = shadowed(new THREE.Mesh(new THREE.BoxGeometry(span / segs + 0.3, 0.78, BRIDGE_HALF_WIDTH * 2), mats.stone));
    slab.position.set(x, archY, BRIDGE_Z);
    g.add(slab);

    for (const sz of [-BRIDGE_HALF_WIDTH + 0.3, BRIDGE_HALF_WIDTH - 0.3]) {
      const rail = shadowed(new THREE.Mesh(new THREE.BoxGeometry(span / segs + 0.2, 0.95, 0.45), mats.stoneDark));
      rail.position.set(x, archY + 0.72, BRIDGE_Z + sz);
      g.add(rail);
    }
  }
  // Mid-river pier
  const pier = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.2, BRIDGE_HALF_WIDTH * 2 + 0.6), mats.stoneDark));
  pier.position.set(cx, -0.5, BRIDGE_Z);
  g.add(pier);
  scene.add(g);
}

function buildWindmill(scene, x, z, mats, animated) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  g.rotation.y = 0.55;

  const tower = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.15, 10.6, 24), mats.stone));
  tower.position.y = 5.3;
  g.add(tower);

  const cap = shadowed(new THREE.Mesh(new THREE.ConeGeometry(2.58, 2.9, 24), mats.roofDark));
  cap.position.y = 11.75;
  g.add(cap);

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.9, 0.2), mats.woodDark);
  door.position.set(0, 0.95, 3.02);
  g.add(door);
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.2), mats.winGlow);
  win.position.set(0, 5.6, 2.52);
  g.add(win);

  const sails = new THREE.Group();
  sails.position.set(0, 8.9, 2.45);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.7, 14), mats.woodDark);
  hub.rotation.x = Math.PI * 0.5;
  sails.add(hub);

  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Group();
    blade.rotation.z = (i * Math.PI) / 2;
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 6.2, 0.12), mats.woodDark);
    spar.position.y = 3.1;
    blade.add(spar);
    // Lattice sail frame with canvas stretched over it
    const canvas = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.25, 4.8, 0.03), mats.cloth), true, false);
    canvas.position.set(0.7, 3.5, 0.05);
    blade.add(canvas);
    for (let k = 0; k < 7; k++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, 0.05), mats.woodDark);
      slat.position.set(0.7, 1.2 + k * 0.76, 0.09);
      blade.add(slat);
    }
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.8, 0.06), mats.woodDark);
    edge.position.set(1.34, 3.5, 0.09);
    blade.add(edge);
    sails.add(blade);
  }
  g.add(sails);
  animated.windmillSails = sails;

  // Hay bales beside the fields
  const hay = new THREE.MeshStandardMaterial({ color: 0xa08a4a, bumpMap: mats.cloth.bumpMap, bumpScale: 1.2, roughness: 1 });
  for (const [hx, hz, hr] of [[5.6, 2.2, 0.2], [6.6, 3.4, 1.3], [5.2, 4.0, 2.2]]) {
    const bale = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.1, 18), hay));
    bale.rotation.z = Math.PI * 0.5;
    bale.rotation.y = hr;
    bale.position.set(hx, 0.68, hz);
    g.add(bale);
  }
  scene.add(g);
}

let flameTex = null;
// Soft additive fire: two crossed cards with a teardrop gradient.
function makeFlame(size) {
  if (!flameTex) {
    flameTex = makeCanvasTexture(64, 128, (ctx) => {
      const g = ctx.createRadialGradient(32, 92, 2, 32, 80, 60);
      g.addColorStop(0, 'rgba(255,244,200,1)');
      g.addColorStop(0.25, 'rgba(255,170,60,0.85)');
      g.addColorStop(0.6, 'rgba(220,70,10,0.35)');
      g.addColorStop(1, 'rgba(120,20,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(32, 2);
      ctx.bezierCurveTo(52, 50, 62, 80, 54, 104);
      ctx.bezierCurveTo(46, 126, 18, 126, 10, 104);
      ctx.bezierCurveTo(2, 80, 12, 50, 32, 2);
      ctx.fill();
    });
  }
  const mat = new THREE.MeshBasicMaterial({
    map: flameTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const g = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.7, size * 1.4), mat);
    card.position.y = size * 0.55;
    card.rotation.y = (i * Math.PI) / 2;
    g.add(card);
  }
  return g;
}

function buildDragonShrine(scene, mats, animated) {

  const arch = new THREE.Group();
  arch.position.set(0, getTerrainHeight(0, -52), -52);
  for (const px of [-5.2, 5.2]) {
    const col = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.38, 8.5, 18), mats.stoneDark));
    col.position.set(px, 4.2, 0);
    arch.add(col);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 1.3, 8), mats.iron);
    stand.position.set(px, 0.65, 2.2);
    arch.add(stand);
    const brazier = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.4, 0.5, 14), mats.iron));
    brazier.position.set(px, 1.5, 2.2);
    arch.add(brazier);
    const flame = makeFlame(1.0);
    flame.position.set(px, 1.7, 2.2);
    arch.add(flame);
    animated.flames.push(flame);
    const light = new THREE.PointLight(0xff7a30, 2.2, 10);
    light.position.set(px, 2.6, 2.2);
    light.userData = { base: 2.2 };
    arch.add(light);
    animated.flameLights.push(light);
  }
  const top = shadowed(new THREE.Mesh(new THREE.BoxGeometry(13.2, 1.7, 2.1), mats.stoneDark));
  top.position.set(0, 8.6, 0);
  arch.add(top);
  scene.add(arch);

  // Broken standing columns ring the arena
  const pillars = [
    [-14, -60], [14, -60], [-16, -72], [16, -72], [-9, -81], [9, -81],
  ];
  pillars.forEach(([px, pz], idx) => {
    const h = 5.4 + (idx % 3) * 1.4;
    const py = getTerrainHeight(px, pz);
    const p = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.28, h, 18), mats.stoneDark));
    p.position.set(px, py + h * 0.5, pz);
    scene.add(p);
    const capStone = shadowed(new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.5, 2.5), mats.stone));
    capStone.position.set(px, py + h + 0.25, pz);
    capStone.rotation.y = idx * 0.4;
    scene.add(capStone);
    const f = makeFlame(0.8);
    f.position.set(px, py + h + 0.5, pz);
    scene.add(f);
    animated.flames.push(f);
  });

  const arenaLight = new THREE.PointLight(0xff6b35, 2.6, 36);
  arenaLight.position.set(0, getTerrainHeight(0, -68) + 6, -68);
  arenaLight.userData = { base: 2.6 };
  scene.add(arenaLight);
  animated.flameLights.push(arenaLight);
}

function buildTreesAndRocks(scene, mats, pbr, rand) {
  const leafMat = (map, color = 0xffffff) => {
    const mat = new THREE.MeshStandardMaterial({ map, color, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.82, metalness: 0 });
    mat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', KEEP_NORMALS);
    };
    return mat;
  };
  const oakMat = leafMat(pbr.leafOak);
  const birchMat = leafMat(pbr.leafBirch);
  const pineMat = leafMat(pbr.pine, 0xb4bcaa);

  const up = new THREE.Vector3(0, 1, 0);
  const tmpM = new THREE.Matrix4();
  const tmpQ = new THREE.Quaternion();
  const tmpV = new THREE.Vector3();
  const tmpS = new THREE.Vector3(1, 1, 1);
  const zAxis = new THREE.Vector3(0, 0, 1);

  const limb = (rTop, rBot, len, px, py, pz, tiltX, tiltZ) => {
    const geo = new THREE.CylinderGeometry(rTop, rBot, len, 8, 3);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, (uv.getY(i) * len) / 1.4);
    geo.translate(0, len * 0.5, 0);
    geo.applyMatrix4(tmpM.makeRotationFromEuler(new THREE.Euler(tiltX, 0, tiltZ)));
    geo.translate(px, py, pz);
    return geo;
  };

  // Shell of leaf cards facing outward, shaded as one soft volume.
  const crownCards = (parts, cx, cy, cz, rx, ry, cards, cardSize) => {
    for (let i = 0; i < cards; i++) {
      const theta = rand() * Math.PI * 2;
      const yy = rand() * 1.7 - 0.7;
      const rr = Math.sqrt(Math.max(0, 1 - Math.min(1, yy * yy)));
      const dir = new THREE.Vector3(Math.cos(theta) * rr, yy, Math.sin(theta) * rr).normalize();
      const depth = 0.55 + rand() * 0.45;
      const face = dir.clone().add(tmpV.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(0.9)).normalize();
      const s = cardSize * (0.8 + rand() * 0.5);
      const geo = new THREE.PlaneGeometry(s, s);
      tmpQ.setFromUnitVectors(zAxis, face);
      tmpM.compose(tmpV.set(cx + dir.x * rx * depth, cy + dir.y * ry * depth, cz + dir.z * rx * depth), tmpQ, tmpS);
      geo.applyMatrix4(tmpM);
      const p = geo.attributes.position;
      const n = geo.attributes.normal;
      for (let k = 0; k < p.count; k++) {
        tmpV.set((p.getX(k) - cx) / rx, (p.getY(k) - cy) / ry + 0.35, (p.getZ(k) - cz) / rx).normalize().lerp(up, 0.25).normalize();
        n.setXYZ(k, tmpV.x, tmpV.y, tmpV.z);
      }
      parts.push(geo);
    }
  };

  const makeBroadleaf = () => {
    const trunk = [limb(0.2, 0.36, 3.4, 0, 0, 0, 0.04, -0.03)];
    const crown = [];
    crownCards(crown, 0, 5.4, 0, 2.7, 2.2, 26, 2.3);
    for (let b = 0; b < 3; b++) {
      const a = (b / 3) * Math.PI * 2 + rand();
      const tilt = 0.7 + rand() * 0.3;
      trunk.push(limb(0.07, 0.15, 2.4, 0, 2.9 + b * 0.25, 0, Math.cos(a) * tilt, Math.sin(a) * tilt));
      crownCards(crown, Math.sin(a) * -1.9, 4.3 + rand() * 0.6, Math.cos(a) * 1.9, 1.6, 1.3, 9, 1.9);
    }
    trunk.push(limb(0.1, 0.2, 2.2, 0, 3.2, 0, 0.1, 0.08));
    return { trunk: mergeGeos(trunk), crown: mergeGeos(crown) };
  };

  const makePine = () => {
    const trunk = [limb(0.07, 0.3, 9.4, 0, 0, 0, 0, 0)];
    const crown = [];
    const tiers = 8;
    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1);
      const r = 2.5 * (1 - t * 0.82);
      const h = 2.3 * (1 - t * 0.4);
      const geo = new THREE.ConeGeometry(r, h, 11, 1, true);
      const uv = geo.attributes.uv;
      for (let k = 0; k < uv.count; k++) uv.setX(k, uv.getX(k) * 2 + i * 0.37);
      geo.rotateY(rand() * Math.PI);
      geo.translate(0, 2.4 + t * 6.3 + h * 0.5, 0);
      crown.push(geo);
    }
    return { trunk: mergeGeos(trunk), crown: mergeGeos(crown) };
  };

  const variants = [
    { ...makeBroadleaf(), mat: oakMat, list: [] },
    { ...makeBroadleaf(), mat: oakMat, list: [] },
    { ...makeBroadleaf(), mat: birchMat, list: [] },
    { ...makePine(), mat: pineMat, list: [] },
    { ...makePine(), mat: pineMat, list: [] },
  ];

  const isClear = (x, z) => {
    if (Math.hypot(x, z) < 29.5) return false;
    if (Math.hypot(x, z + 68) < 21) return false;
    if (Math.abs(x) < 6.5 && z > 20 && z < 70) return false;
    if (Math.abs(x) < 8.5 && z < -20 && z > -58) return false;
    if (Math.abs(z) < 6.5 && Math.abs(x) < 65) return false;
    if (Math.abs(x - RIVER_CENTER_X(z)) < RIVER_HALF_WIDTH + 2.6) return false;
    if (Math.hypot(x + 9, z - 44) < 10.5 || Math.hypot(x - 10, z - 45) < 10) return false;
    if (Math.hypot(x + 16, z - 42) < 7.5) return false;
    return true;
  };

  let placed = 0;
  for (let i = 0; i < 520 && placed < 190; i++) {
    const inForest = i < 230;
    const x = inForest ? -30 - rand() * 52 : (rand() - 0.5) * 190;
    const z = inForest ? (rand() - 0.5) * 86 : (rand() - 0.5) * 190;
    const roll = rand();
    const scale = 0.8 + rand() * 0.55;
    const yaw = rand() * Math.PI * 2;
    const shade = 0.78 + rand() * 0.3;
    if (Math.hypot(x, z) > 104 || !isClear(x, z)) continue;
    const y = getTerrainHeight(x, z);
    if (y > 9.5) continue;
    const v = inForest ? (roll < 0.72 ? 3 + (roll < 0.36 ? 1 : 0) : roll < 0.9 ? 0 : 1) : roll < 0.3 ? 3 : roll < 0.55 ? 0 : roll < 0.82 ? 1 : 2;
    variants[v].list.push({ x, y: y - 0.15, z, scale, yaw, shade });
    placed++;
  }

  const col = new THREE.Color();
  for (const v of variants) {
    if (!v.list.length) continue;
    const trunks = new THREE.InstancedMesh(v.trunk, mats.bark, v.list.length);
    const crowns = new THREE.InstancedMesh(v.crown, v.mat, v.list.length);
    v.list.forEach((t, i) => {
      tmpQ.setFromAxisAngle(up, t.yaw);
      tmpM.compose(tmpV.set(t.x, t.y, t.z), tmpQ, tmpS.setScalar(t.scale));
      trunks.setMatrixAt(i, tmpM);
      crowns.setMatrixAt(i, tmpM);
      crowns.setColorAt(i, col.setRGB(t.shade, t.shade * 1.02, t.shade * 0.94));
    });
    tmpS.setScalar(1);
    for (const im of [trunks, crowns]) {
      im.castShadow = true;
      im.receiveShadow = im === trunks; // leaf cards shadowing each other turns crowns black
      im.frustumCulled = false;
      scene.add(im);
    }
  }

  // Lichen-stained boulders with irregular, faceted silhouettes
  const rockMat = new THREE.MeshStandardMaterial({
    map: pbr.rock.map,
    normalMap: pbr.rock.normalMap,
    color: 0xd6d2cc,
    roughness: 0.95,
    metalness: 0,
  });
  rockMat.userData.tile = 2.2;
  for (let i = 0; i < 56; i++) {
    const a = rand() * Math.PI * 2;
    const d = 31 + rand() * 60;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    const r = 0.5 + rand() * rand() * 2.0;
    const sx = 0.9 + rand() * 0.6;
    const sy = 0.5 + rand() * 0.4;
    const rot = [rand() * 0.5, rand() * 6.28, rand() * 0.5];
    if (!isClear(x, z)) continue;
    const geo = new THREE.IcosahedronGeometry(r, 2);
    const gp = geo.attributes.position;
    for (let k = 0; k < gp.count; k++) {
      tmpV.fromBufferAttribute(gp, k);
      const key = Math.round(tmpV.x * 40) * 7 + Math.round(tmpV.y * 40) * 131 + Math.round(tmpV.z * 40) * 1777;
      const bump = 0.8 + hash2(key, i, 19) * 0.34 + (valueNoise(tmpV.x * 1.3 + i, tmpV.z * 1.3, 5) - 0.5) * 0.4;
      tmpV.multiplyScalar(bump);
      gp.setXYZ(k, tmpV.x * sx, tmpV.y * sy, tmpV.z);
    }
    geo.computeVertexNormals();
    const rock = shadowed(new THREE.Mesh(geo, rockMat));
    rock.position.set(x, getTerrainHeight(x, z) + r * sy * 0.25, z);
    rock.rotation.set(rot[0], rot[1], rot[2]);
    scene.add(rock);
  }
}

function buildSignpost(scene, x, z, label, mats) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  const post = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.3, 0.14), mats.woodDark), true, false);
  post.position.y = 1.15;
  g.add(post);

  const tex = makeCanvasTexture(256, 72, (ctx, w, h) => {
    ctx.fillStyle = '#5a4630';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(${i % 2 ? 30 : 140},${i % 2 ? 20 : 110},${i % 2 ? 10 : 70},0.12)`;
      ctx.fillRect(0, Math.random() * h, w, 1 + Math.random() * 2);
    }
    ctx.fillStyle = '#1e1710';
    ctx.font = 'bold 20px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, h / 2);
  });
  const board = shadowed(
    new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.66, 0.08), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })),
    true,
    false
  );
  board.position.y = 1.95;
  g.add(board);
  scene.add(g);
}

function buildFlowers(scene, rand) {
  const colors = [0xd8be62, 0xc4728a, 0xe6e2da, 0x7da3c8];
  const geo = new THREE.SphereGeometry(0.06, 6, 4);
  const meshes = colors.map((c) => new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }), 110));
  const counts = [0, 0, 0, 0];
  const m = new THREE.Matrix4();
  for (let i = 0; i < 90; i++) {
    const a = rand() * Math.PI * 2;
    const d = 29 + rand() * 50;
    const cx = Math.cos(a) * d;
    const cz = Math.sin(a) * d;
    const kind = i % 4;
    // Wildflowers grow in loose drifts rather than evenly
    for (let k = 0; k < 5; k++) {
      const x = cx + (rand() - 0.5) * 3.2;
      const z = cz + (rand() - 0.5) * 3.2;
      const h = getTerrainHeight(x, z);
      const gm = groundMasks(x, z, h);
      if (Math.max(gm.road, gm.bank, gm.shrine, gm.rock, gm.wheat) > 0.2 || counts[kind] >= 110) continue;
      m.makeTranslation(x, h + 0.34 + rand() * 0.14, z);
      meshes[kind].setMatrixAt(counts[kind]++, m);
    }
  }
  meshes.forEach((im, i) => {
    im.count = counts[i];
    im.frustumCulled = false;
    scene.add(im);
  });
}
