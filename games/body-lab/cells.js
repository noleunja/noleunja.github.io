import * as THREE from 'three';

// Glassy shell, clear in the middle and tinted at the rim. Also used for the body's skin.
export function glass(color, { strength = 0.75, base = 0.05, amp = 0 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { color: { value: new THREE.Color(color) }, strength: { value: strength }, base: { value: base }, amp: { value: amp }, time: { value: 0 } },
    vertexShader: `uniform float amp, time; varying vec3 vN, vV;
      void main() {
        float w = sin(position.x * 9.0 + time) * sin(position.y * 11.0 + time * 0.7) * sin(position.z * 10.0 - time * 0.8);
        vec4 mv = modelViewMatrix * vec4(position + normal * w * amp, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 color; uniform float strength, base; varying vec3 vN, vV;
      void main() { float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(color, base + strength * rim); 
        #include <colorspace_fragment>
      }`,
  });
}

export const solid = (color, roughness = 0.45) => new THREE.MeshStandardMaterial({ color, roughness });
export const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
export const ball = (r, mat, x, y, z) => mesh(new THREE.SphereGeometry(r, 40, 28), mat, x, y, z);
export const tube = (pts, r, mat) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 48, r, 10), mat);
const lerp = THREE.MathUtils.lerp, rnd = THREE.MathUtils.randFloatSpread;
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();

// A cloud of small particles; `place` returns a random spot, `step` may move each one.
function motes(geo, mat, max, place, step) {
  const m = new THREE.InstancedMesh(geo, mat, max), spots = Array.from({ length: max }, () => new THREE.Vector3(...place()));
  const turn = spots.map(() => new THREE.Quaternion().random()), phase = spots.map(() => Math.random() * 7);
  m.frustumCulled = false;
  m.tick = (share, t, speed = 1, drift = 0.05) => {
    m.count = Math.round(max * Math.min(1, Math.max(0, share)));
    for (let i = 0; i < m.count; i++) {
      P.copy(spots[i]);
      if (step) step(P, t * speed + phase[i], i); else P.addScaledVector(S.set(Math.sin(t * speed + phase[i]), Math.cos(t * speed * 0.8 + phase[i] * 2), Math.sin(t * speed * 0.6 + phase[i] * 3)), drift);
      m.setMatrixAt(i, M.compose(P, turn[i], S.setScalar(1)));
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}
const inBall = (r, hole = 0) => () => { const v = new THREE.Vector3().randomDirection().multiplyScalar(lerp(hole, r, Math.cbrt(Math.random()))); return v.toArray(); };

// Nucleus, mitochondria, ATP (yellow) and lactate (violet): shared by most cells. Mitochondria grey out as oxygen runs short.
function innards(group, r, place = inBall(r * 0.78, r * 0.45), nucleus = true) {
  const mitoMat = solid('#e2703a');
  const mito = motes(new THREE.CapsuleGeometry(0.055, 0.13, 6, 12), mitoMat, 16, place);
  const atp = motes(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: '#f0b400' }), 60, place);
  const lactate = motes(new THREE.TetrahedronGeometry(0.034), solid('#7a4fb0'), 60, place);
  const clumps = motes(new THREE.TorusKnotGeometry(0.035, 0.013, 24, 6), solid('#b0482c'), 26, place);
  const core = new THREE.Group();
  if (nucleus) core.add(ball(r * 0.34, new THREE.MeshPhysicalMaterial({ color: '#7d6bb5', roughness: 0.4, transparent: true, opacity: 0.8 })), ball(r * 0.13, solid('#43327d'), 0.05, 0.04, 0.05));
  group.add(mito, atp, lactate, clumps, core);
  const live = new THREE.Color('#e2703a'), dead = new THREE.Color('#8d8790');
  return (t, s) => {
    mitoMat.color.lerpColors(dead, live, s.energy);
    mito.tick(1, t, s.pace * 0.5, 0.04);
    atp.tick(s.energy, t, s.pace * 1.6, 0.09);
    lactate.tick(s.acid, t, s.pace, 0.05);
    clumps.tick(s.heat > 0.45 ? (s.heat - 0.3) * 1.4 : 0, t, 0.3, 0.02);
  };
}
// Volume follows water: cells shrink when the blood is salty and swell when the pumps fail.
const volume = (s) => 1 - 0.24 * s.water + 0.14 * Math.max(0, s.oxygen - 0.5) * 2;

const BUILD = {
  neuron(g) {
    const skin = glass('#c99a1e', { base: 0.16 }), body = new THREE.Group(), pulseMat = new THREE.MeshBasicMaterial({ color: '#ffdf4d' });
    body.add(ball(0.62, skin)); const inner = innards(body, 0.62); g.add(body); body.position.x = -0.95;
    for (let i = 0; i < 7; i++) { const a = 1 + i * 0.72, c = Math.cos(a), n = Math.sin(a), z = rnd(0.7); if (c > 0.75) continue; g.add(tube([[-0.95 + c * 0.5, n * 0.5, z * 0.3], [-0.95 + c * 0.95, n * 0.9, z * 0.7], [-0.95 + c * 1.15 + rnd(0.3), n * 1.35, z]], 0.045, skin)); }
    const path = new THREE.CatmullRomCurve3([[-0.4, 0, 0], [0.3, -0.14, 0.1], [1.1, 0.12, 0], [2, -0.08, 0]].map((p) => new THREE.Vector3(...p)));
    g.add(mesh(new THREE.TubeGeometry(path, 60, 0.05, 10), solid('#d8ab35')));
    const myelin = new THREE.MeshPhysicalMaterial({ color: '#f3e3b0', roughness: 0.35, transparent: true, opacity: 0.82 });
    for (let i = 0; i < 5; i++) { const u = 0.16 + i * 0.17, m = mesh(new THREE.CapsuleGeometry(0.115, 0.22, 8, 16), myelin); m.position.copy(path.getPoint(u)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), path.getTangent(u)); g.add(m); }
    const pulses = Array.from({ length: 4 }, () => { const b = ball(0.085, pulseMat); g.add(b); return b; });
    let run = 0;
    return (t, s, dt) => {
      inner(t, s); body.scale.setScalar(volume(s)); skin.uniforms.amp.value = 0.09 * s.water;
      run += dt * 0.55 * s.pace * (0.25 + 0.75 * s.energy);
      pulses.forEach((b, i) => { b.position.copy(path.getPoint((run + i / 4) % 1)); b.visible = i / 4 < s.energy * (s.cold > 0.7 ? 0.4 : 1); });
    };
  },
  fibre(g, color, beat) {
    const skin = glass(color, { base: 0.08 }), shell = mesh(new THREE.CapsuleGeometry(0.78, 2.1, 12, 40).rotateZ(Math.PI / 2), skin); g.add(shell);
    const thin = solid('#e8a79a'), thick = solid(color), discs = [];
    for (const [y, z] of [[0, 0], [0.42, 0.1], [-0.42, 0.1], [0.2, -0.42], [-0.22, -0.42], [0.2, 0.46], [-0.24, 0.48]]) {
      for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.3; const a = mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.13, 18).rotateZ(Math.PI / 2), thick, x, y, z), b = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.17, 18).rotateZ(Math.PI / 2), thin, x + 0.15, y, z); g.add(a, b); discs.push([a, x], [b, x + 0.15]); }
    }
    const inner = innards(g, 0.75, () => [rnd(2.4), rnd(1.1), rnd(1.1)], false), nuclei = solid('#7d6bb5');
    for (const x of [-0.8, 0.5]) { const n = ball(0.14, nuclei, x, 0.72, 0.1); n.scale.set(1.8, 0.6, 1); g.add(n); }
    let phase = 0;
    return (t, s, dt) => {
      inner(t, s);
      phase += dt * (s.shiver > 0.15 ? 9 : 0.6 + 2.2 * s.exercise);
      const squeeze = beat ? 0.2 * s.beat * (0.5 + 0.5 * s.energy) : (0.5 + 0.5 * Math.sin(phase * 2)) * (s.shiver > 0.15 ? 0.1 * s.shiver : 0.04 + 0.22 * s.exercise) * (0.4 + 0.6 * s.energy);
      for (const [d, x] of discs) d.position.x = x * (1 - squeeze);
      shell.scale.set(1 - squeeze, (1 + squeeze * 0.5) * (1 - 0.14 * s.water), (1 + squeeze * 0.5) * (1 - 0.14 * s.water)); skin.uniforms.amp.value = 0.07 * s.water;
    };
  },
  muscle: (g) => BUILD.fibre(g, '#b8463c', false),
  cardio: (g) => BUILD.fibre(g, '#a02636', true),
  blood(g) {
    const vessel = mesh(new THREE.CylinderGeometry(1.15, 1.15, 5, 48, 1, true).rotateZ(Math.PI / 2), glass('#c86a6a', { strength: 0.5, base: 0.05 })); g.add(vessel);
    const outline = [[0, 0.055], [0.12, 0.06], [0.24, 0.12], [0.33, 0.135], [0.4, 0.08], [0.42, 0], [0.4, -0.08], [0.33, -0.135], [0.24, -0.12], [0.12, -0.06], [0, -0.055]];
    const geo = new THREE.LatheGeometry(new THREE.SplineCurve(outline.map((p) => new THREE.Vector2(Math.max(0, p[0]), p[1]))).getPoints(40), 40);
    const rest = geo.attributes.position.array.slice(), mat = solid('#c3202f', 0.4); mat.side = THREE.DoubleSide;
    const cells = Array.from({ length: 11 }, (_, i) => { const m = mesh(geo, mat, -2 + i * 0.4, rnd(1.2), rnd(1.1)); m.rotation.set(rnd(6), rnd(6), rnd(6)); g.add(m); return m; });
    const bright = new THREE.Color('#d3202c'), dark = new THREE.Color('#4d1a3c'); let last = -1;
    const o2 = motes(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#2f8fd6' }), 70, () => [rnd(4), rnd(1.7), rnd(1.7)]); g.add(o2);
    return (t, s, dt) => {
      mat.color.lerpColors(dark, bright, s.saturated);
      if (Math.abs(last - s.water) > 0.01) { // crenation: spikes grow as water leaves
        last = s.water; const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) { const [x, y, z] = [rest[3 * i], rest[3 * i + 1], rest[3 * i + 2]], k = 1 - 0.16 * last + 0.2 * last * Math.max(0, Math.sin(x * 34) * Math.sin(z * 34 + 1)); p.setXYZ(i, x * k, y * (1 + last * 0.5 * Math.sin(x * 30 + z * 27)), z * k); }
        p.needsUpdate = true; geo.computeVertexNormals();
      }
      const flow = 0.75 * s.pace * (1 - 0.5 * s.water) * (1 + s.exercise);
      cells.forEach((c, i) => { c.position.x += dt * flow * (0.8 + (i % 3) * 0.15); if (c.position.x > 2.3) c.position.x = -2.3; c.rotation.x += dt * 0.3; c.rotation.z += dt * 0.2; });
      o2.tick(s.saturated, t, s.pace, 0.1);
    };
  },
  alveolus(g) {
    const wall = glass('#d98a8a', { base: 0.12 }), sacs = new THREE.Group(), flat = solid('#c9767c');
    [[0, 0, 0, 0.72], [0.85, 0.35, 0, 0.6], [-0.85, 0.3, 0.1, 0.62], [0.45, -0.75, 0.15, 0.6], [-0.5, -0.72, 0, 0.62], [0.05, 0.85, -0.1, 0.55]].forEach(([x, y, z, r]) => { sacs.add(ball(r, wall, x, y, z)); const n = ball(0.09, flat, x + r * 0.6, y + r * 0.55, z + r * 0.56); n.scale.z = 0.5; sacs.add(n); });
    const blood = solid('#c3202f'); for (let i = 0; i < 6; i++) sacs.add(tube([[-1.4, -0.9 + i * 0.36, 0.45], [-0.5, -0.8 + i * 0.32, 0.86], [0.5, -0.7 + i * 0.3, 0.86], [1.4, -0.9 + i * 0.36, 0.45]], 0.032, blood));
    const air = motes(new THREE.SphereGeometry(0.036, 8, 6), new THREE.MeshBasicMaterial({ color: '#2f8fd6' }), 90, inBall(1.25)); sacs.add(air); g.add(sacs);
    const fluid = motes(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#8fc3e0', transparent: true, opacity: 0.75, roughness: 0.1 }), 40, () => [rnd(2.2), -0.9 + rnd(0.7), rnd(0.8)]); sacs.add(fluid);
    const bright = new THREE.Color('#d3202c'), dark = new THREE.Color('#5a2148');
    return (t, s) => { sacs.scale.setScalar(0.92 + 0.13 * s.breath * (1 + s.exercise * 0.5)); air.tick(s.air, t, s.pace * 1.4, 0.14); fluid.tick((s.oxygen - 0.5) * 1.6, t, 0.4, 0.03); blood.color.lerpColors(dark, bright, s.saturated); wall.uniforms.amp.value = 0.05 * s.water; };
  },
  tubule(g) {
    const wall = glass('#b0705c', { base: 0.2 }), cells = [], nucleus = solid('#7d6bb5'), mito = solid('#e2703a'), live = new THREE.Color('#e2703a'), dead = new THREE.Color('#8d8790');
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, c = new THREE.Group(); const m = ball(0.4, wall); m.scale.set(1, 0.95, 1.5); c.add(m, ball(0.14, nucleus, 0.05, 0, 0)); for (let k = 0; k < 4; k++) { const q = mesh(new THREE.CapsuleGeometry(0.035, 0.16, 4, 8).rotateZ(Math.PI / 2), mito, 0.24, -0.18 + k * 0.12, 0.12); c.add(q); } c.position.set(Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0); c.rotation.z = a; g.add(c); cells.push(c); }
    const pores = motes(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 10), solid('#1f78c1'), 60, () => { const a = Math.random() * 6.283, z = rnd(0.9); return [Math.cos(a) * 0.79, Math.sin(a) * 0.79, z]; });
    const water = motes(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#59b3ea', roughness: 0.1 }), 70, inBall(0.62), (p, t) => { p.z = ((t * 0.35 + p.z + 5) % 2) - 1; });
    const back = motes(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshPhysicalMaterial({ color: '#59b3ea', roughness: 0.1 }), 60, () => [Math.random() * 6.283, 0, rnd(0.8)], (p, t) => { const a = p.x, r = 0.75 + (t * 0.3 % 1) * 0.95; p.set(Math.cos(a) * r, Math.sin(a) * r, p.z); });
    g.add(pores, water, back);
    return (t, s) => { mito.color.lerpColors(dead, live, s.energy); pores.tick(s.adh, t, 0.4, 0.015); water.tick(0.12 + 0.75 * s.urine, t, s.pace); back.tick(s.adh * (0.3 + 0.7 * s.energy), t, s.pace); cells.forEach((c) => c.children[0].scale.set(volume(s), 0.95 * volume(s), 1.5)); };
  },
  round(g, color, extra, nucleus = true) {
    const skin = glass(color, { base: 0.1 }), body = new THREE.Group(); body.add(ball(1.15, skin)); g.add(body);
    const inner = innards(body, 1.15, undefined, nucleus), more = extra(body, skin);
    return (t, s, dt) => { inner(t, s); body.scale.setScalar(volume(s)); skin.uniforms.time.value = t * s.pace; skin.uniforms.amp.value = 0.1 * s.water + 0.06 * Math.max(0, s.heat - 0.5); more(t, s, dt); };
  },
  liver: (g) => BUILD.round(g, '#8c4a34', (b) => {
    const sugar = motes(new THREE.DodecahedronGeometry(0.05), solid('#e7c68a'), 90, inBall(0.95, 0.5)), fat = motes(new THREE.SphereGeometry(0.075, 12, 10), new THREE.MeshPhysicalMaterial({ color: '#fff2b8', roughness: 0.15 }), 18, inBall(0.85, 0.5)); b.add(sugar, fat);
    return (t, s) => { sugar.tick(s.glycogen, t, 0.4, 0.02); fat.tick(Math.max(s.fasting * 0.9, (s.oxygen - 0.4) * 1.2), t, 0.3, 0.02); };
  }),
  gland: (g) => BUILD.round(g, '#cf8240', (b) => {
    const sacs = motes(new THREE.SphereGeometry(0.075, 14, 10), solid('#2f9e8f'), 46, () => new THREE.Vector3().randomDirection().toArray(), (p, t) => { p.multiplyScalar(0.5 + (t * 0.22 % 1) * 1.15); }); b.add(sacs);
    return (t, s) => sacs.tick(0.18 + 0.8 * s.load, t, s.pace * (0.4 + s.load) * (0.3 + 0.7 * s.energy));
  }),
  immune: (g) => BUILD.round(g, '#5f9b57', (b, skin) => {
    const lobes = solid('#6a58a8'); for (const [x, y, z] of [[-0.32, 0.12, 0], [0, 0.3, 0.12], [0.32, 0.05, 0]]) b.add(ball(0.27, lobes, x, y, z));
    const grains = motes(new THREE.SphereGeometry(0.03, 8, 6), solid('#3f7d6d'), 80, inBall(0.95, 0.4)); b.add(grains);
    const germs = motes(new THREE.CapsuleGeometry(0.05, 0.14, 6, 10), solid('#3c8a3a'), 7, () => new THREE.Vector3().randomDirection().multiplyScalar(1.65).toArray()); g.add(germs);
    return (t, s) => { skin.uniforms.amp.value = 0.16 * s.pace; grains.tick(1, t, s.pace, 0.05); germs.tick(1, t, 0.5, 0.12); b.position.set(Math.sin(t * 0.5 * s.pace) * 0.15, Math.cos(t * 0.4 * s.pace) * 0.1, 0); };
  }, false),
  gut(g) {
    const wall = glass('#c98a62', { base: 0.16 }), brush = solid('#dba57c'), nucleus = solid('#7d6bb5'), columns = [];
    for (let i = 0; i < 5; i++) { const c = new THREE.Group(); c.position.x = (i - 2) * 0.62; c.add(mesh(new THREE.CapsuleGeometry(0.29, 1.25, 10, 28), wall), ball(0.17, nucleus, 0, -0.45, 0)); for (let k = 0; k < 19; k++) { const a = k * 2.4, r = 0.055 * Math.sqrt(k); c.add(mesh(new THREE.CapsuleGeometry(0.022, 0.24, 4, 8), brush, Math.cos(a) * r, 0.98, Math.sin(a) * r)); } g.add(c); columns.push(c); }
    const inner = innards(g, 0.6, () => [(Math.floor(Math.random() * 5) - 2) * 0.62 + rnd(0.3), rnd(1.1), rnd(0.3)], false);
    const food = motes(new THREE.SphereGeometry(0.04, 8, 6), solid('#3b9ad6'), 60, () => [rnd(3), 0, rnd(0.6)], (p, t) => { p.y = 1.7 - (t * 0.3 % 1) * 2.9; }); g.add(food);
    return (t, s) => { inner(t, s); food.tick(0.2 + 0.7 * s.water * (1 - s.oxygen) + 0.4 * (1 - s.fasting), t, s.pace); columns.forEach((c, i) => { c.position.x = (i - 2) * (0.62 + 0.16 * Math.max(0, Math.max(s.heat, s.oxygen) - 0.4)); c.scale.set(volume(s), 1 - 0.12 * s.fasting, volume(s)); }); };
  },
  bone(g) {
    const ring = solid('#e6d9bd', 0.7), cell = solid('#a8794a');
    for (let i = 0; i < 6; i++) g.add(mesh(new THREE.TorusGeometry(0.42 + i * 0.25, 0.09, 12, 72), ring));
    g.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.9, 20).rotateX(Math.PI / 2), solid('#c3202f')));
    for (let i = 0; i < 20; i++) { const a = i * 2.4, r = 0.55 + (i % 4) * 0.25, b = ball(0.075, cell, Math.cos(a) * r, Math.sin(a) * r, 0.1); b.scale.set(1.5, 0.8, 0.8); b.rotation.z = a + 1.57; g.add(b); for (const d of [-0.13, 0.13]) g.add(tube([[b.position.x, b.position.y, 0.1], [b.position.x * (1 + d / r), b.position.y * (1 + d / r), 0.13], [Math.cos(a + d) * (r + d), Math.sin(a + d) * (r + d), 0.1]], 0.012, cell)); }
    const flow = motes(new THREE.SphereGeometry(0.028, 8, 6), new THREE.MeshBasicMaterial({ color: '#59b3ea' }), 80, () => [Math.random() * 6.283, 0, 0.16], (p, t) => { const a = p.x, r = 0.2 + (t * 0.18 % 1) * 1.5; p.set(Math.cos(a) * r, Math.sin(a) * r, 0.16); }); g.add(flow);
    return (t, s) => flow.tick(0.4 * (1 - s.water) + 0.6 * s.exercise, t, s.pace * (0.5 + s.exercise));
  },
  skin(g) {
    const layers = ['#b87a68', '#cf9580', '#dfae98', '#ecc7b2', '#f3dccb'], warm = new THREE.Color(), rows = layers.map((color, k) => { const mat = solid(color, 0.6), row = new THREE.Group(); for (let i = 0; i < 8 - k; i++) for (let j = 0; j < 3; j++) { const w = 0.2 + k * 0.045, c = ball(w, mat, (i - (7 - k) / 2) * w * 2.05, 0, (j - 1) * w * 1.9); c.scale.y = 1 - k * 0.2; row.add(c); } g.add(row); return { row, mat, color: new THREE.Color(color) }; });
    const blood = solid('#c3202f'), vessel = tube([[-1.8, -1.15, 0.2], [-0.6, -0.98, 0.3], [0.5, -1.15, 0.3], [1.8, -1, 0.2]], 0.13, blood); g.add(vessel);
    const sweat = motes(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshPhysicalMaterial({ color: '#8ecbef', roughness: 0.05 }), 34, () => [rnd(2.6), 0, rnd(1)], (p, t) => { p.y = 0.95 + (t * 0.16 % 1) * 0.6; });
    const ice = motes(new THREE.OctahedronGeometry(0.09), new THREE.MeshPhysicalMaterial({ color: '#d5efff', roughness: 0.05, transparent: true, opacity: 0.85 }), 46, () => [rnd(3), rnd(1.6), 0.55 + rnd(0.3)]); g.add(sweat, ice);
    const cold = new THREE.Color('#a9bfd6'), bright = new THREE.Color('#d3202c'), dark = new THREE.Color('#5a2148');
    return (t, s) => { let y = -0.7; rows.forEach(({ row, mat, color }, k) => { const h = (0.36 - k * 0.035) * (1 - 0.3 * s.water); row.position.y = y; row.scale.y = 1 - 0.35 * s.water; y += h; mat.color.lerpColors(color, cold, s.cold * 0.75).lerp(warm.set('#e0604a'), s.heat * 0.35); }); vessel.scale.setScalar(1); vessel.scale.z = 1 - 0.5 * s.cold + 0.8 * s.heat; blood.color.lerpColors(dark, bright, s.saturated); sweat.tick(s.sweat, t, 1); ice.tick((s.cold - 0.55) * 2, t, 0.2, 0.01); };
  },
};

export function createCellView(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9a9a0', 2.2));
  const sun = new THREE.DirectionalLight('#ffffff', 2.4); sun.position.set(2, 4, 5); scene.add(sun);
  let kind = '', group, update, t = 0;
  return {
    show(type) {
      if (type === kind) return;
      kind = type;
      if (group) { scene.remove(group); group.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); o.isInstancedMesh && o.dispose(); }); }
      group = new THREE.Group(); update = BUILD[type](group); scene.add(group);
    },
    render(dt, v, live) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!group || !w) return;
      const size = renderer.getSize(new THREE.Vector2());
      if (size.x !== w || size.y !== h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.position.z = Math.max(5.6, 7.6 / camera.aspect); camera.updateProjectionMatrix(); }
      t += dt;
      const s = { ...v.stress, load: live.load, beat: live.beat, breath: live.breath, adh: v.adh, urine: Math.min(1, v.urine / 1.5), sweat: Math.min(1, v.sweat), shiver: v.shiver / 100, glycogen: v.glycogen / 75,
        saturated: Math.min(1, Math.max(0, (v.spo2 - 35) / 60)), air: Math.min(1, v.paO2 / 95), pace: Math.max(0.12, 1 - 1.1 * v.stress.cold + 0.5 * v.stress.heat) };
      s.energy = Math.max(0.08, 1 - 0.95 * s.oxygen - 0.25 * Math.max(0, s.heat - 0.5) - 0.15 * s.fasting);
      s.acid = Math.min(1, s.oxygen + 0.7 * Math.max(0, s.exercise - 0.5));
      update(t, s, dt);
      group.rotation.y = live.still ? 0.3 : Math.sin(t * 0.25) * 0.45; group.rotation.x = 0.18;
      renderer.render(scene, camera);
    },
  };
}
