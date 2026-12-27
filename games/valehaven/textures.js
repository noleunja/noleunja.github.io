// Procedural tileable PBR texture library for Valehaven Online.
// Zero external image assets: crisp canvas-generated albedo, bump, roughness, and foliage maps.

import * as THREE from 'three';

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
    const a = hash2D((x0 + p) % p, (y0 + p) % p, seed + o * 17);
    const b = hash2D((x1 + p) % p, (y0 + p) % p, seed + o * 17);
    const c = hash2D((x0 + p) % p, (y1 + p) % p, seed + o * 17);
    const d = hash2D((x1 + p) % p, (y1 + p) % p, seed + o * 17);
    sum += ((a * (1 - ux) + b * ux) * (1 - uy) + (c * (1 - ux) + d * ux) * uy) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

let cached = null;

export function getPBRTextures() {
  if (cached) return cached;

  // --- 1. Weathered Ashlar Castle Stone Masonry ---
  const [stC, st] = makeCanvas(512, 512);
  const [stBC, stB] = makeCanvas(512, 512);
  st.fillStyle = '#6f6a61';
  st.fillRect(0, 0, 512, 512);
  stB.fillStyle = '#252525';
  stB.fillRect(0, 0, 512, 512);
  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const colW = 512 / cols;
    const offset = (r % 2) * (colW * 0.5);
    for (let col = -1; col <= cols; col++) {
      const bx = col * colW + offset + 3;
      const by = r * rowH + 3;
      const bw = colW - 6;
      const bh = rowH - 6;
      const v = hash2D(col + 10, r, 11);
      const base = Math.round(158 + (v - 0.5) * 44);
      const warm = Math.round((hash2D(col + 3, r, 23) - 0.5) * 18);
      st.fillStyle = `rgb(${base + warm}, ${base + Math.round(warm * 0.3) - 4}, ${base - 12})`;
      st.beginPath();
      st.roundRect(bx, by, bw, bh, 5);
      st.fill();

      // Top highlight & bottom occlusion
      const grad = st.createLinearGradient(0, by, 0, by + bh);
      grad.addColorStop(0, 'rgba(255,250,240,0.16)');
      grad.addColorStop(0.5, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(30,26,20,0.28)');
      st.fillStyle = grad;
      st.fillRect(bx, by, bw, bh);

      // Subtle mineral speckles
      for (let s = 0; s < 32; s++) {
        const sx = bx + hash2D(s, r * 13 + col, 41) * bw;
        const sy = by + hash2D(s + 9, r * 7 + col, 59) * bh;
        const alpha = 0.06 + hash2D(s, col, 73) * 0.1;
        st.fillStyle = hash2D(s, r, 89) > 0.5 ? `rgba(255,250,235,${alpha})` : `rgba(55,50,42,${alpha})`;
        st.fillRect(sx, sy, 2 + (s % 4), 2 + ((s + 1) % 3));
      }

      // Bump block
      const bv = Math.round(180 + (v - 0.5) * 60);
      stB.fillStyle = `rgb(${bv},${bv},${bv})`;
      stB.beginPath();
      stB.roundRect(bx + 1, by + 1, bw - 2, bh - 2, 5);
      stB.fill();
    }
  }
  // Subtle weathering & moss streaks
  for (let i = 0; i < 65; i++) {
    const mx = hash2D(i, 1, 101) * 512;
    const my = hash2D(i, 2, 101) * 512;
    const mr = 8 + hash2D(i, 3, 101) * 26;
    const grd = st.createRadialGradient(mx, my, 1, mx, my, mr);
    grd.addColorStop(0, i % 4 === 0 ? 'rgba(72,92,52,0.16)' : 'rgba(62,56,48,0.14)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    st.fillStyle = grd;
    st.beginPath();
    st.arc(mx, my, mr, 0, Math.PI * 2);
    st.fill();
  }

  // --- 2. Ground Detail Noise (subtle grain blended over vertex biome colors) ---
  const [grC, gr] = makeCanvas(256, 256);
  const [grBC, grB] = makeCanvas(256, 256);
  const grImg = gr.createImageData(256, 256);
  const grBImg = grB.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const n1 = fbmValue((x / 256) * 8, (y / 256) * 8, 8, 303);
      const n2 = hash2D(x, y, 409);
      const v = Math.round(196 + (n1 - 0.5) * 68 + (n2 - 0.5) * 26);
      const idx = (y * 256 + x) * 4;
      grImg.data[idx] = Math.min(255, v + 3);
      grImg.data[idx + 1] = Math.min(255, v + 2);
      grImg.data[idx + 2] = Math.max(0, v - 4);
      grImg.data[idx + 3] = 255;

      const bv = Math.round(clamp255(n1 * 210 + n2 * 45));
      grBImg.data[idx] = bv;
      grBImg.data[idx + 1] = bv;
      grBImg.data[idx + 2] = bv;
      grBImg.data[idx + 3] = 255;
    }
  }
  gr.putImageData(grImg, 0, 0);
  grB.putImageData(grBImg, 0, 0);

  // --- 3. Terracotta / Slate Roof Shingles ---
  const makeRoofTex = (rBase, gBase, bBase, seed) => {
    const [c, ctx] = makeCanvas(256, 256);
    const [bc, bctx] = makeCanvas(256, 256);
    ctx.fillStyle = `rgb(${rBase - 35},${gBase - 30},${bBase - 25})`;
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#303030';
    bctx.fillRect(0, 0, 256, 256);
    const rh = 32;
    const cw = 32;
    for (let ry = 0; ry < 8; ry++) {
      const off = (ry % 2) * (cw * 0.5);
      for (let cx = -1; cx <= 8; cx++) {
        const x = cx * cw + off;
        const y = ry * rh;
        const h = hash2D(cx + 5, ry, seed);
        const d = Math.round((h - 0.5) * 34);
        ctx.fillStyle = `rgb(${clamp255(rBase + d)},${clamp255(gBase + d * 0.8)},${clamp255(bBase + d * 0.7)})`;
        ctx.beginPath();
        ctx.roundRect(x + 1, y + 1, cw - 2, rh - 1, [2, 2, 10, 10]);
        ctx.fill();
        ctx.strokeStyle = 'rgba(20,14,10,0.38)';
        ctx.lineWidth = 2;
        ctx.stroke();

        const bval = Math.round(165 + (h - 0.5) * 55);
        bctx.fillStyle = `rgb(${bval},${bval},${bval})`;
        bctx.beginPath();
        bctx.roundRect(x + 2, y + 1, cw - 4, rh - 3, [2, 2, 9, 9]);
        bctx.fill();
      }
    }
    return { map: configureTex(c, 3, 2, true), bumpMap: configureTex(bc, 3, 2, false) };
  };

  // --- 4. Aged Oak Wood Planks ---
  const [wdC, wd] = makeCanvas(256, 256);
  const [wdBC, wdB] = makeCanvas(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const plank = Math.floor(y / 32);
      const seam = y % 32 < 2;
      const grain = fbmValue((x / 256) * 2.5, (y / 256) * 16, 16, 512 + plank * 3);
      const tone = hash2D(plank, 1, 701) * 24 - 12;
      const lum = seam ? 38 : clamp255(104 + tone + (grain - 0.5) * 52);
      wd.fillStyle = `rgb(${clamp255(lum * 1.15)},${clamp255(lum * 0.82)},${clamp255(lum * 0.52)})`;
      wd.fillRect(x, y, 1, 1);
      const bv = seam ? 25 : clamp255(120 + (grain - 0.5) * 110);
      wdB.fillStyle = `rgb(${bv},${bv},${bv})`;
      wdB.fillRect(x, y, 1, 1);
    }
  }

  // --- 5. Plaster Wall (subtle warm stucco) ---
  const [plC, pl] = makeCanvas(256, 256);
  const [plBC, plB] = makeCanvas(256, 256);
  const plImg = pl.createImageData(256, 256);
  const plBImg = plB.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const n = fbmValue((x / 256) * 6, (y / 256) * 6, 6, 809);
      const fine = hash2D(x, y, 811) * 14 - 7;
      const r = clamp255(222 + (n - 0.5) * 28 + fine);
      const g = clamp255(211 + (n - 0.5) * 26 + fine);
      const b = clamp255(190 + (n - 0.5) * 24 + fine);
      const idx = (y * 256 + x) * 4;
      plImg.data[idx] = r;
      plImg.data[idx + 1] = g;
      plImg.data[idx + 2] = b;
      plImg.data[idx + 3] = 255;
      const bv = clamp255(130 + (n - 0.5) * 100 + fine * 2);
      plBImg.data[idx] = bv;
      plBImg.data[idx + 1] = bv;
      plBImg.data[idx + 2] = bv;
      plBImg.data[idx + 3] = 255;
    }
  }
  pl.putImageData(plImg, 0, 0);
  plB.putImageData(plBImg, 0, 0);

  // --- 6. Organic Scrolling Water Bump Map ---
  const [wtC, wt] = makeCanvas(256, 256);
  const wtImg = wt.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const u = (x / 256) * Math.PI * 2;
      const v = (y / 256) * Math.PI * 2;
      const w1 = Math.sin(u * 3 + v * 2) * 0.5 + 0.5;
      const w2 = Math.cos(u * 5 - v * 4) * 0.5 + 0.5;
      const n = fbmValue((x / 256) * 8, (y / 256) * 8, 8, 907);
      const val = clamp255((w1 * 0.35 + w2 * 0.25 + n * 0.4) * 255);
      const idx = (y * 256 + x) * 4;
      wtImg.data[idx] = val;
      wtImg.data[idx + 1] = val;
      wtImg.data[idx + 2] = val;
      wtImg.data[idx + 3] = 255;
    }
  }
  wt.putImageData(wtImg, 0, 0);

  // --- 7. Soft Wispy Cloud Texture ---
  const [clC, cl] = makeCanvas(256, 128);
  const clImg = cl.createImageData(256, 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 256; x++) {
      const dx = (x - 128) / 118;
      const dy = (y - 68) / 52;
      const rad = Math.hypot(dx, dy);
      const n = fbmValue((x / 256) * 5, (y / 128) * 5, 5, 1117);
      const alpha = Math.max(0, Math.min(1, (1 - rad * 1.05 + (n - 0.42) * 0.85) * 1.65));
      const shade = clamp255(230 + (1 - y / 128) * 25 + n * 10);
      const idx = (y * 256 + x) * 4;
      clImg.data[idx] = shade;
      clImg.data[idx + 1] = clamp255(shade - 2);
      clImg.data[idx + 2] = clamp255(shade - 4);
      clImg.data[idx + 3] = Math.round(alpha * 225);
    }
  }
  cl.putImageData(clImg, 0, 0);

  // --- 8. Furrowed Tree Bark ---
  const [bkC, bk] = makeCanvas(128, 256);
  const [bkBC, bkB] = makeCanvas(128, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 128; x++) {
      const n = fbmValue((x / 128) * 10, (y / 256) * 3, 10, 1201);
      const lum = clamp255(68 + (n - 0.5) * 62);
      bk.fillStyle = `rgb(${clamp255(lum * 1.12)},${clamp255(lum * 0.86)},${clamp255(lum * 0.65)})`;
      bk.fillRect(x, y, 1, 1);
      const bv = clamp255(n * 240);
      bkB.fillStyle = `rgb(${bv},${bv},${bv})`;
      bkB.fillRect(x, y, 1, 1);
    }
  }

  // --- 9. Alpha-Tested Foliage Cluster Texture (for realistic leafy canopies) ---
  const makeFoliageTex = (baseHex, seed) => {
    const [c, ctx] = makeCanvas(256, 256);
    const col = new THREE.Color(baseHex);
    ctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 62; i++) {
      const a = hash2D(i, 1, seed) * Math.PI * 2;
      const d = Math.sqrt(hash2D(i, 2, seed)) * 88;
      const lx = 128 + Math.cos(a) * d;
      const ly = 128 + Math.sin(a) * d;
      const rx = 18 + hash2D(i, 3, seed) * 20;
      const ry = 10 + hash2D(i, 4, seed) * 14;
      const rot = hash2D(i, 5, seed) * Math.PI;
      const bright = 0.72 + hash2D(i, 6, seed) * 0.55;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.fillStyle = `rgb(${clamp255(col.r * 255 * bright)},${clamp255(col.g * 255 * bright)},${clamp255(col.b * 255 * bright)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  // --- 10. Cobblestone Square ---
  const [cbC, cb] = makeCanvas(256, 256);
  const [cbBC, cbB] = makeCanvas(256, 256);
  cb.fillStyle = '#5c584f';
  cb.fillRect(0, 0, 256, 256);
  cbB.fillStyle = '#202020';
  cbB.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) {
    const off = (r % 2) * 16;
    for (let c = -1; c <= 8; c++) {
      const x = c * 32 + off + 2;
      const y = r * 32 + 2;
      const h = hash2D(c + 4, r, 1511);
      const lum = Math.round(156 + (h - 0.5) * 44);
      cb.fillStyle = `rgb(${lum + 6},${lum + 1},${lum - 8})`;
      cb.beginPath();
      cb.roundRect(x, y, 28, 28, 7);
      cb.fill();
      cbB.fillStyle = `rgb(${Math.round(190 + (h - 0.5) * 50)},${Math.round(190 + (h - 0.5) * 50)},${Math.round(190 + (h - 0.5) * 50)})`;
      cbB.beginPath();
      cbB.roundRect(x + 1, y + 1, 26, 26, 7);
      cbB.fill();
    }
  }

  // --- 11. Dragon Scales (Crimson + Molten Veins) ---
  const [scC, sc] = makeCanvas(256, 256);
  const [scBC, scB] = makeCanvas(256, 256);
  sc.fillStyle = '#3b100b';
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
      g.addColorStop(0, `rgb(${clamp255(178 + (h - 0.5) * 32)},${clamp255(52 + (h - 0.5) * 16)},34)`);
      g.addColorStop(1, '#5a160f');
      sc.fillStyle = g;
      sc.beginPath();
      sc.arc(x, y, 16, 0, Math.PI * 2);
      sc.fill();
      sc.strokeStyle = 'rgba(255,110,40,0.22)';
      sc.lineWidth = 1.5;
      sc.stroke();

      scB.fillStyle = `rgb(${Math.round(185 + (h - 0.5) * 45)},${Math.round(185 + (h - 0.5) * 45)},${Math.round(185 + (h - 0.5) * 45)})`;
      scB.beginPath();
      scB.arc(x, y, 14, 0, Math.PI * 2);
      scB.fill();
    }
  }

  // --- 12. Brushed Steel Armor Grain ---
  const [mtC, mt] = makeCanvas(128, 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const s = fbmValue((x / 128) * 2, (y / 128) * 14, 14, 2003);
      const v = clamp255(175 + (s - 0.5) * 70);
      mt.fillStyle = `rgb(${v},${v},${v})`;
      mt.fillRect(x, y, 1, 1);
    }
  }

  const roofTerra = makeRoofTex(166, 76, 52, 601);
  const roofSlate = makeRoofTex(52, 74, 112, 607);
  const roofDark = makeRoofTex(72, 68, 66, 613);

  cached = {
    stone: { map: configureTex(stC, 2, 2, true), bumpMap: configureTex(stBC, 2, 2, false) },
    stoneWall: { map: configureTex(stC, 1, 1, true), bumpMap: configureTex(stBC, 1, 1, false) },
    cobble: { map: configureTex(cbC, 12, 12, true), bumpMap: configureTex(cbBC, 12, 12, false) },
    groundDetail: { map: configureTex(grC, 26, 26, true), bumpMap: configureTex(grBC, 26, 26, false) },
    wood: { map: configureTex(wdC, 2, 2, true), bumpMap: configureTex(wdBC, 2, 2, false) },
    plaster: { map: configureTex(plC, 2, 1, true), bumpMap: configureTex(plBC, 2, 1, false) },
    bark: { map: configureTex(bkC, 2, 3, true), bumpMap: configureTex(bkBC, 2, 3, false) },
    waterBump: configureTex(wtC, 8, 28, false),
    fountainBump: configureTex(wtC, 2, 2, false),
    cloud: configureTex(clC, 1, 1, true),
    roofTerra,
    roofSlate,
    roofDark,
    dragonScale: { map: configureTex(scC, 2, 2, true), bumpMap: configureTex(scBC, 2, 2, false) },
    metalBump: configureTex(mtC, 2, 2, false),
    foliagePine: makeFoliageTex('#2d5c37', 3101),
    foliageOak: makeFoliageTex('#4e7d36', 3203),
    foliageBirch: makeFoliageTex('#b99a3b', 3307),
  };

  return cached;
}

function clamp255(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

// Create a procedural sky/ground environment cubemap via PMREMGenerator for crisp PBR reflections.
export function buildProceduralEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(50, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `
        varying vec3 vDir;
        void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        varying vec3 vDir;
        void main() {
          float y = vDir.y;
          vec3 sky = mix(vec3(0.88, 0.90, 0.86), vec3(0.24, 0.50, 0.86), smoothstep(0.0, 0.65, y));
          vec3 ground = mix(vec3(0.38, 0.42, 0.30), vec3(0.22, 0.25, 0.16), smoothstep(0.0, -0.55, y));
          vec3 col = y >= 0.0 ? sky : ground;
          float sun = max(dot(vDir, normalize(vec3(0.48, 0.55, 0.38))), 0.0);
          col += vec3(1.0, 0.92, 0.72) * pow(sun, 42.0) * 2.2;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  envScene.add(dome);
  const envRT = pmrem.fromScene(envScene, 0.03);
  pmrem.dispose();
  return envRT.texture;
}
