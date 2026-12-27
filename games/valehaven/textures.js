// Texture library for Valehaven Online.
// Surfaces use CC0 photo-scanned textures from Poly Haven (assets/tex/*.webp);
// cut-out foliage, water ripples and a few detail bumps are still drawn on canvas.

import * as THREE from 'three';

const TEX_BASE = new URL('./assets/tex/', import.meta.url).href;
const loader = new THREE.TextureLoader();

function photo(name, isColor = true, onLoad) {
  const tex = loader.load(TEX_BASE + name + '.webp', onLoad);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return tex;
}

function surface(name, withNormal = true) {
  return { map: photo(name + '_d'), normalMap: withNormal ? photo(name + '_n', false) : null };
}

function hash2D(x, y, seed = 0) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function configureTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function fbmValue(x, y, period, seed) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let o = 0; o < 4; o++) {
    const p = period * freq;
    const fx = x * freq;
    const fy = y * freq;
    const x0 = Math.floor(fx) % p;
    const y0 = Math.floor(fy) % p;
    const x1 = (x0 + 1) % p;
    const y1 = (y0 + 1) % p;
    const tx = fx - Math.floor(fx);
    const ty = fy - Math.floor(fy);
    const ux = tx * tx * (3 - 2 * tx);
    const uy = ty * ty * (3 - 2 * ty);
    const a = hash2D(x0, y0, seed + o * 17);
    const b = hash2D(x1, y0, seed + o * 17);
    const c = hash2D(x0, y1, seed + o * 17);
    const d = hash2D(x1, y1, seed + o * 17);
    sum += ((a * (1 - ux) + b * ux) * (1 - uy) + (c * (1 - ux) + d * ux) * uy) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function clamp255(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

const rgb = (r, g, b) => `rgb(${clamp255(r)},${clamp255(g)},${clamp255(b)})`;

function cutout(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Dense cluster of small individual leaves with ragged, see-through edges.
function makeLeafTex(baseHex, seed) {
  const [c, ctx] = makeCanvas(512, 512);
  const col = new THREE.Color(baseHex);
  const count = 620;
  for (let i = 0; i < count; i++) {
    const a = hash2D(i, 1, seed) * Math.PI * 2;
    const d = Math.pow(hash2D(i, 2, seed), 0.62) * 232;
    const lx = 256 + Math.cos(a) * d;
    const ly = 256 + Math.sin(a) * d * 0.94;
    const rx = 9 + hash2D(i, 3, seed) * 9;
    const ry = rx * (0.36 + hash2D(i, 4, seed) * 0.2);
    // Painted back-to-front: early leaves are the dark interior, late ones catch the light.
    const bright = 0.42 + (i / count) * 0.62 + (hash2D(i, 6, seed) - 0.5) * 0.3;
    const warm = (hash2D(i, 7, seed) - 0.5) * 0.14;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(hash2D(i, 5, seed) * Math.PI * 2);
    ctx.fillStyle = rgb(col.r * 255 * (bright + warm), col.g * 255 * bright, col.b * 255 * (bright - warm));
    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.quadraticCurveTo(0, -ry * 1.5, rx, 0);
    ctx.quadraticCurveTo(0, ry * 1.5, -rx, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,20,6,0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.lineTo(rx, 0);
    ctx.stroke();
    ctx.restore();
  }
  return cutout(c);
}

// One conifer tier, wrapped around a cone: drooping boughs with needles and a ragged lower edge.
function makePineTex(seed) {
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#1a2416';
  ctx.fillRect(0, 0, 512, 70);
  ctx.lineCap = 'round';
  for (let i = 0; i < 64; i++) {
    const x0 = (i / 64) * 512 + (hash2D(i, 1, seed) - 0.5) * 10;
    const len = 150 + hash2D(i, 2, seed) * 104;
    const lean = (hash2D(i, 3, seed) - 0.5) * 34;
    const shade = 0.6 + hash2D(i, 4, seed) * 0.75;
    for (const dx of [-512, 0, 512]) {
      ctx.strokeStyle = rgb(40 * shade, 58 * shade, 36 * shade);
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(x0 + dx, 0);
      ctx.quadraticCurveTo(x0 + dx + lean * 0.3, len * 0.5, x0 + dx + lean, len);
      ctx.stroke();
      ctx.lineWidth = 1.6;
      for (let k = 0; k < 44; k++) {
        const t = k / 44;
        const px = x0 + dx + lean * t * t;
        const py = len * t;
        const nl = 10 + (1 - t) * 9 + hash2D(i, k, seed + 9) * 6;
        const tone = shade * (0.75 + hash2D(k, i, seed + 5) * 0.6);
        ctx.strokeStyle = rgb(54 * tone, 80 * tone, 44 * tone);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - nl, py + nl * 0.7);
        ctx.moveTo(px, py);
        ctx.lineTo(px + nl, py + nl * 0.7);
        ctx.stroke();
      }
    }
  }
  const tex = cutout(c);
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

// Tuft of individual tapered blades growing from the bottom edge. `ears` adds seed heads (wheat).
function makeTuftTex(seed, ears = false) {
  const [c, ctx] = makeCanvas(256, 256);
  const n = ears ? 30 : 96;
  for (let i = 0; i < n; i++) {
    const x0 = 28 + hash2D(i, 1, seed) * 200;
    const h = (ears ? 190 : 80) + hash2D(i, 2, seed) * (ears ? 50 : 168);
    const lean = (hash2D(i, 3, seed) - 0.5) * (ears ? 46 : 120);
    const w = ears ? 2.2 : 1.3 + hash2D(i, 4, seed) * 1.6;
    const tone = 0.72 + hash2D(i, 5, seed) * 0.5;
    const tipX = Math.max(6, Math.min(250, x0 + lean));
    const tipY = 256 - h;
    const midX = x0 + (tipX - x0) * 0.25;
    const midY = 256 - h * 0.55;
    const g = ctx.createLinearGradient(0, 256, 0, tipY);
    if (ears) {
      g.addColorStop(0, rgb(120 * tone, 104 * tone, 52 * tone));
      g.addColorStop(1, rgb(205 * tone, 172 * tone, 88 * tone));
    } else {
      g.addColorStop(0, rgb(62 * tone, 76 * tone, 36 * tone));
      g.addColorStop(1, rgb(126 * tone, 138 * tone, 72 * tone));
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x0 - w, 256);
    ctx.quadraticCurveTo(midX - w * 0.7, midY, tipX, tipY);
    ctx.quadraticCurveTo(midX + w * 0.7, midY, x0 + w, 256);
    ctx.fill();
    if (ears) {
      ctx.save();
      ctx.translate(tipX, tipY + 16);
      ctx.rotate(Math.atan2(tipX - x0, h) * 0.75);
      ctx.fillStyle = rgb(214 * tone, 176 * tone, 84 * tone);
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.5, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  return cutout(c);
}

let cached = null;

export function getPBRTextures() {
  if (cached) return cached;

  // Organic scrolling water ripple bump
  const [wtC, wt] = makeCanvas(256, 256);
  const wtImg = wt.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const u = (x / 256) * Math.PI * 2;
      const v = (y / 256) * Math.PI * 2;
      const w1 = Math.sin(u * 3 + v * 2) * 0.5 + 0.5;
      const w2 = Math.cos(u * 5 - v * 4) * 0.5 + 0.5;
      const n = fbmValue((x / 256) * 8, (y / 256) * 8, 8, 907);
      const val = clamp255((w1 * 0.3 + w2 * 0.2 + n * 0.5) * 255);
      const idx = (y * 256 + x) * 4;
      wtImg.data[idx] = wtImg.data[idx + 1] = wtImg.data[idx + 2] = val;
      wtImg.data[idx + 3] = 255;
    }
  }
  wt.putImageData(wtImg, 0, 0);

  // Dragon scales
  const [scC, sc] = makeCanvas(256, 256);
  const [scBC, scB] = makeCanvas(256, 256);
  sc.fillStyle = '#2a0f0b';
  sc.fillRect(0, 0, 256, 256);
  scB.fillStyle = '#181818';
  scB.fillRect(0, 0, 256, 256);
  for (let ry = 0; ry < 10; ry++) {
    const off = (ry % 2) * 16;
    for (let rx = -1; rx <= 9; rx++) {
      const x = rx * 32 + off;
      const y = ry * 26;
      const h = hash2D(rx + 6, ry, 1901);
      const g = sc.createRadialGradient(x, y - 4, 2, x, y, 18);
      g.addColorStop(0, rgb(120 + (h - 0.5) * 36, 44 + (h - 0.5) * 16, 34));
      g.addColorStop(1, '#3a120d');
      sc.fillStyle = g;
      sc.beginPath();
      sc.arc(x, y, 16, 0, Math.PI * 2);
      sc.fill();
      const bv = 185 + (h - 0.5) * 45;
      scB.fillStyle = rgb(bv, bv, bv);
      scB.beginPath();
      scB.arc(x, y, 14, 0, Math.PI * 2);
      scB.fill();
    }
  }

  // Brushed steel grain
  const [mtC, mt] = makeCanvas(128, 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const v = 175 + (fbmValue((x / 128) * 2, (y / 128) * 14, 14, 2003) - 0.5) * 70;
      mt.fillStyle = rgb(v, v, v);
      mt.fillRect(x, y, 1, 1);
    }
  }

  // Woven cloth (plain weave) bump
  const [clC, cl] = makeCanvas(64, 64);
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const over = ((x >> 2) + (y >> 2)) % 2 === 0;
      const t = Math.sin((((over ? x : y) % 4) + 0.5) * Math.PI * 0.25);
      const v = 90 + t * 130 + (hash2D(x, y, 2203) - 0.5) * 30;
      cl.fillStyle = rgb(v, v, v);
      cl.fillRect(x, y, 1, 1);
    }
  }

  // Chainmail rings bump
  const [mlC, ml] = makeCanvas(64, 64);
  ml.fillStyle = '#202020';
  ml.fillRect(0, 0, 64, 64);
  ml.strokeStyle = '#e8e8e8';
  ml.lineWidth = 2;
  for (let ry = -1; ry <= 8; ry++) {
    for (let rx = -1; rx <= 8; rx++) {
      ml.beginPath();
      ml.arc(rx * 8 + (ry % 2 ? 4 : 0), ry * 8, 4.2, 0, Math.PI * 2);
      ml.stroke();
    }
  }

  const grass = surface('grass');
  grass.normalMap.repeat.set(52.8, 52.8); // matches the terrain shader's 0.22 tiles per metre

  cached = {
    stone: surface('stone'),
    cobble: surface('cobble'),
    grass,
    grass2: photo('grass2_d'),
    dirt: surface('dirt'),
    rock: surface('rock'),
    sand: photo('sand_d'),
    roofSlate: surface('slate'),
    roofTerra: surface('clay'),
    roofDark: surface('tiles'),
    wood: surface('wood'),
    woodDark: surface('wooddark'),
    plaster: surface('plaster'),
    bark: surface('bark'),
    waterBump: configureTex(wtC, 8, 28, false),
    fountainBump: configureTex(wtC, 2, 2, false),
    dragonScale: { map: configureTex(scC, 2, 2, true), bumpMap: configureTex(scBC, 2, 2, false) },
    metalBump: configureTex(mtC, 2, 2, false),
    clothBump: configureTex(clC, 10, 10, false),
    mailBump: configureTex(mlC, 9, 9, false),
    leafOak: makeLeafTex('#55752f', 3203),
    leafBirch: makeLeafTex('#8f8a34', 3307),
    pine: makePineTex(3101),
    grassTuft: makeTuftTex(4101),
    wheatTuft: makeTuftTex(4203, true),
  };

  return cached;
}

// The sky image holds the top 55% of the panorama (zenith down to just below the horizon).
export const SKY_THETA = 0.55;
const SKY_GROUND = 0x6f6a58;

function envFromScene(renderer, envScene) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(envScene, 0.02);
  pmrem.dispose();
  return rt.texture;
}

// Plain gradient environment used until the sky photo has finished loading.
export function buildProceduralEnvMap(renderer) {
  const envScene = new THREE.Scene();
  envScene.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(50, 24, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader:
          'varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `
          varying vec3 vDir;
          void main() {
            vec3 sky = mix(vec3(0.82, 0.86, 0.9), vec3(0.3, 0.5, 0.82), smoothstep(0.0, 0.65, vDir.y));
            gl_FragColor = vec4(vDir.y >= 0.0 ? sky : vec3(0.19, 0.17, 0.12), 1.0);
          }
        `,
      })
    )
  );
  return envFromScene(renderer, envScene);
}

// Loads the sky panorama and calls back with (texture, environmentMap), so reflections and
// ambient light come from the same photo the player sees. `rotationY` must match the visible dome.
export function loadSky(renderer, rotationY, onReady) {
  photo('sky', true, (tex) => {
    tex.wrapT = THREE.ClampToEdgeWrapping;
    const envScene = new THREE.Scene();
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(50, 48, 20, 0, Math.PI * 2, 0, Math.PI * SKY_THETA),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide })
    );
    dome.rotation.y = rotationY;
    envScene.add(dome);
    envScene.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(49, 24, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
        new THREE.MeshBasicMaterial({ color: SKY_GROUND, side: THREE.BackSide })
      )
    );
    onReady(tex, envFromScene(renderer, envScene));
  });
}
