import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glass, solid, mesh, ball, tube } from './cells.js';
import { ANATOMY } from './anatomy.js';

const PI = Math.PI, { lerp, clamp, smoothstep } = THREE.MathUtils;
const vec = (p) => new THREE.Vector3(...p);
const curve = (pts, closed = false) => new THREE.CatmullRomCurve3(pts.map(vec), closed);
const RED = '#c8303a', BLUE = '#4a5fa8', BONE = '#e9dcbf', FLESH = '#c9605a', NERVE = '#e3bb3c', FAT = '#f0d489';
const both = (m) => { m.material.side = THREE.DoubleSide; return m; };
const clear = (color, opacity) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.2, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
const shell = (m) => { m.userData.shell = true; m.renderOrder = 4; return m; };
const oval = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos(i / n * 2 * PI), y + ry * Math.sin(i / n * 2 * PI)]);
const outline = (pts) => new THREE.Shape(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true).getPoints(pts.length * 6).map((p) => new THREE.Vector2(p.x, p.y)));
// A layer of a cut section: a smooth outline with its front face at z. Later layers sit a little further forward.
function slab(pts, color, z = 0, depth = 0.3, rough = 0.5) {
  const geo = new THREE.ExtrudeGeometry(outline(pts), { depth, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 1 });
  return mesh(geo.translate(0, 0, z - depth - 0.025), solid(color, rough));
}
// Scales a slab about its own middle, for walls that squeeze.
function centred(m) { m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(new THREE.Vector3()); m.geometry.translate(-c.x, -c.y, 0); m.position.set(c.x, c.y, 0); return m; }
const box = (w, h, d, color, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), solid(color), x, y, z);
const ring = (r, t, color, x, y, z = 0) => mesh(new THREE.TorusGeometry(r, t, 14, 40), solid(color), x, y, z);
const blob = (rx, ry, rz, mat, x, y, z = 0) => { const m = ball(1, mat, x, y, z); m.scale.set(rx, ry, rz); return m; };
// Half a pipe, open to the front, lying along x.
const gutter = (r, len, color, x, y) => { const m = both(mesh(new THREE.CylinderGeometry(r, r, len, 40, 1, true, 0, PI), solid(color))); m.rotation.set(0, 0, PI / 2); m.geometry.rotateY(PI / 2); m.position.set(x, y, 0); return m; };
function taper(path, r0, r1, mat, n = 160) {
  const geo = new THREE.TubeGeometry(path, n, 1, 14), p = geo.attributes.position, c = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { path.getPointAt(i / n, c); for (let j = 0; j <= 14; j++) { const k = i * 15 + j; q.fromBufferAttribute(p, k).sub(c).multiplyScalar(lerp(r0, r1, i / n)).add(c); p.setXYZ(k, q.x, q.y, q.z); } }
  return mesh(geo, mat);
}
const coil = (x, y, z, r, turns, height, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * turns * 2 * PI; return [x + r * Math.cos(a), y + height * i / n, z + r * Math.sin(a)]; });
const cochleaPath = (x, y, z) => curve(Array.from({ length: 50 }, (_, i) => { const u = i / 49, a = PI * 0.9 - u * 2.6 * 2 * PI, r = 0.5 * (1 - u) + 0.07; return [x + r * Math.cos(a), y + r * Math.sin(a), z + u * 0.42]; }));

// k: the kit every builder draws with. k.at overrides where a label points; k.tick runs each frame.
const BUILD = {
  eye(k) {
    // Shells are half spheres cut at z = 0, with the front of the eye towards -x.
    const dome = (r, from, to, mat, x = 0.2) => { const m = both(mesh(new THREE.SphereGeometry(r, 48, 40, PI, PI, from, to - from), mat, x)); m.geometry.rotateZ(PI / 2); return m; };
    const band = (r0, r1, from, color, z) => { const s = new THREE.Shape(); s.absarc(0.2, 0, r1, -PI + from, PI - from); s.absarc(0.2, 0, r0, PI - from, -PI + from, true); return mesh(new THREE.ShapeGeometry(s, 60), new THREE.MeshStandardMaterial({ color, roughness: 0.6, side: THREE.DoubleSide }), 0, 0, z); };
    k.add('wall', dome(1.3, 0.49, PI, solid('#f3efe6')), band(1.23, 1.3, 0.49, '#f3efe6', 0), dome(1.225, 0.62, PI, solid('#6d2b2c')), band(1.17, 1.23, 0.6, '#8d3535', 0.002));
    k.add('retina', dome(1.165, 1.15, PI, solid('#e58a4e')), band(1.09, 1.17, 1.15, '#f0a35f', 0.004));
    k.add('cornea', shell(dome(0.75, 0, 0.95, clear('#8fd0ea', 0.45), -0.51)));
    k.add('macula', blob(0.05, 0.17, 0.17, solid('#c9542c'), 1.3, 0, 0));
    const pupil = k.add('pupil', mesh(new THREE.CircleGeometry(1, 40, PI / 2, PI), new THREE.MeshBasicMaterial({ color: '#120c10', side: THREE.DoubleSide }), -0.915)); pupil.rotation.y = -PI / 2;
    const iris = k.add('iris', both(mesh(new THREE.RingGeometry(0.3, 0.62, 40, 4, PI / 2, PI), solid('#4f7fa6'), -0.93))); iris.rotation.y = -PI / 2;
    const edge = [1, -1].map((s) => k.add('iris', box(0.05, 1, 0.03, '#3d6a90', -0.93)));
    const lens = k.add('lens', ball(1, new THREE.MeshPhysicalMaterial({ color: '#cfe9f2', roughness: 0.05, transparent: true, opacity: 0.72 }), -0.62, 0, 0));
    for (const s of [1, -1]) k.add('ciliary', slab([[-0.98, 0.66 * s], [-0.72, 0.62 * s], [-0.45, 0.85 * s], [-0.3, 1.02 * s], [-0.72, 0.84 * s]], '#a84a44', 0.03, 0.12));
    const threads = [-0.14, 0, 0.14].flatMap((d) => [1, -1].map((s) => [k.add('ciliary', mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), solid('#e8d6c4'))), d, s]));
    k.add('vitreous', shell(ball(1.07, clear('#bfe0ea', 0.1), 0.2, 0, 0))); k.at.vitreous = [0.35, -0.45, 0];
    k.add('nerve', tube([[1.42, -0.35, -0.05], [1.9, -0.5, -0.1], [2.5, -0.62, -0.1]], 0.17, solid(NERVE)), tube([[1.25, -0.3, 0.02], [1.8, -0.47, 0.08], [2.5, -0.6, 0.09]], 0.035, solid(RED)));
    k.at.retina = [0.55, 1.08, 0]; k.at.wall = [0.1, -1.27, 0]; k.at.cornea = [-1.24, 0.1, 0]; k.at.iris = [-0.93, 0.5, 0.02]; k.at.pupil = [-0.93, -0.05, 0]; k.at.ciliary = [-0.62, -0.78, 0.04];
    const rays = [0.36, 0, -0.36].map(() => k.flow('', [[-2.3, 0, 0], [1.28, 0, 0]], '#ffb400', 22, 0.026, 0.3));
    k.flow('nerve', [[1.42, -0.35, 0.16], [1.9, -0.5, 0.12], [2.5, -0.62, 0.12]], '#fff3b0', 6, 0.035, 0.5);
    let last = '';
    return (t, s, c) => {
      const key = `${c.light}/${c.near}`; if (key === last) return; last = key;
      const r = lerp(0.42, 0.1, c.light / 100), near = c.near / 100, thick = lerp(0.19, 0.31, near), tall = lerp(0.52, 0.45, near);
      iris.geometry.dispose(); iris.geometry = new THREE.RingGeometry(r, 0.62, 40, 4, PI / 2, PI);
      pupil.scale.setScalar(r); lens.scale.set(thick, tall, tall);
      edge.forEach((m, i) => { m.scale.y = 0.62 - r; m.position.y = (i ? -1 : 1) * (0.62 + r) / 2; });
      for (const [m, d, sgn] of threads) k.stretch(m, [-0.62 + d, sgn * (tall - Math.abs(d) * 0.35), 0.02], [-0.6 + d, sgn * 0.7, 0.03]);
      rays.forEach((f, i) => { const y = (1 - i) * Math.min(0.36, r * 0.92); f.path = new THREE.CurvePath(); const p = [[-2.3, y * (1 - near), 0], [-1.2, y * 1.05, 0], [-0.62, y * 0.9, 0], [1.28, 0, 0]].map(vec); for (let j = 0; j < 3; j++) f.path.add(new THREE.LineCurve3(p[j], p[j + 1])); f.share = 0.3 + 0.7 * c.light / 100; });
    };
  },
  ear(k) {
    const skin = '#e3b195';
    const lobe = new THREE.Group(); lobe.position.set(-2.35, 0.05, 0); lobe.rotation.y = -0.95;
    lobe.add(slab([[0.3, 0.75], [0.05, 1.05], [-0.4, 0.98], [-0.62, 0.5], [-0.5, -0.05], [-0.28, -0.5], [-0.12, -0.92], [0.16, -0.88], [0.25, -0.5], [0.3, 0]], skin, 0, 0.1),
      tube([[0.22, 0.35, 0.05], [0.3, 0.75, 0.07], [0.05, 1.02, 0.08], [-0.38, 0.95, 0.08], [-0.58, 0.5, 0.08], [-0.46, -0.05, 0.08], [-0.26, -0.45, 0.06]], 0.085, solid(skin)), tube([[0, 0.7, 0.04], [-0.28, 0.6, 0.06], [-0.36, 0.25, 0.06], [-0.2, -0.2, 0.05], [0.05, -0.3, 0.04]], 0.06, solid(skin)), blob(0.17, 0.2, 0.05, solid('#8a5a4a'), 0.02, 0.05, 0.03));
    k.add('auricle', lobe);
    k.add('canal', gutter(0.24, 1.45, '#dda488', -1.45, 0.05));
    const drum = k.add('drum', mesh(new THREE.ConeGeometry(0.3, 0.12, 36, 1, true), solid('#e9b7b0'), -0.7, 0.05)); both(drum); drum.rotation.z = -PI / 2 - 0.25;
    const bones = new THREE.Group(), bone = () => solid(BONE);
    bones.add(ball(0.1, bone(), -0.42, 0.52, 0), tube([[-0.62, 0.02, 0], [-0.5, 0.25, 0.02], [-0.42, 0.5, 0]], 0.04, bone()), blob(0.1, 0.09, 0.08, bone(), -0.27, 0.52, 0), tube([[-0.25, 0.5, 0], [-0.14, 0.3, 0.02], [-0.1, 0.16, 0]], 0.035, bone()), tube([[-0.1, 0.16, 0], [0.02, 0.25, 0], [0.16, 0.22, 0]], 0.022, bone()), tube([[-0.1, 0.16, 0], [0.02, 0.09, 0], [0.16, 0.1, 0]], 0.022, bone()), blob(0.03, 0.11, 0.09, bone(), 0.18, 0.16, 0));
    k.add('ossicles', bones);
    k.add('eustachian', tube([[-0.35, -0.2, 0], [-0.2, -0.65, 0.05], [0.15, -1.15, 0.1], [0.5, -1.55, 0.15]], 0.1, solid('#d98d86')));
    k.add('', shell(blob(0.46, 0.55, 0.4, clear('#d98d86', 0.16), -0.25, 0.2)));
    const inner = '#b9a4d6';
    k.add('vestibule', blob(0.28, 0.24, 0.2, solid(inner), 0.45, 0.18));
    const loop = (rx, ry, rz) => { const m = mesh(new THREE.TorusGeometry(0.42, 0.065, 14, 60, PI * 1.55), solid(inner)); m.rotation.set(rx, ry, rz); return m; };
    const hoops = new THREE.Group(); hoops.position.set(0.5, 0.72, 0);
    const parts = [loop(0, 0.55, -0.9), loop(0, -0.95, -0.9), loop(PI / 2 - 0.25, 0, 0.4)]; parts[2].position.set(-0.05, -0.16, 0.08);
    hoops.add(...parts, ball(0.11, solid('#8f6fc0'), 0.2, -0.38, 0.1), ball(0.11, solid('#8f6fc0'), 0.22, -0.32, -0.12), ball(0.1, solid('#8f6fc0'), 0.3, -0.2, 0.28));
    k.add('canals', hoops);
    const spiral = cochleaPath(1.12, -0.32, 0.05);
    k.add('cochlea', taper(spiral, 0.17, 0.05, solid('#c98fb4')));
    k.add('nerve', tube([[0.6, 0.35, -0.25], [1.2, 0.38, -0.3], [2.4, 0.2, -0.3]], 0.09, solid(NERVE)), tube([[1.12, -0.32, -0.12], [1.6, -0.1, -0.3], [2.4, 0.05, -0.3]], 0.1, solid('#d3a92f')));
    k.at.nerve = [2.1, 0.13, -0.2]; k.at.canals = [0.55, 1.1, 0]; k.at.canal = [-1.4, -0.15, 0]; k.at.vestibule = [0.45, 0.18, 0.2]; k.at.cochlea = [1.2, -0.75, 0.1]; k.at.eustachian = [0, -0.95, 0.1]; k.at.auricle = [-2.5, 0.7, 0.1];
    const waves = Array.from({ length: 6 }, () => { const m = mesh(new THREE.TorusGeometry(0.17, 0.014, 8, 32), new THREE.MeshBasicMaterial({ color: '#2b78b8', transparent: true })); m.rotation.y = PI / 2; k.g.add(m); return m; });
    const hot = ball(0.2, new THREE.MeshBasicMaterial({ color: '#ffb400', transparent: true, opacity: 0.75 }), 0, 0, 0); k.g.add(hot);
    const fluid = k.flow('', Array.from({ length: 14 }, (_, i) => { const a = 0.4 + i / 13 * PI * 1.55; return vec([0.42 * Math.cos(a), 0.42 * Math.sin(a), 0]).applyEuler(new THREE.Euler(PI / 2 - 0.25, 0, 0)).add(vec([0.45, 0.56, 0.08])).toArray(); }), '#2b78b8', 9, 0.075, 0);
    k.flow('', [[1.12, -0.32, 0.02], [1.6, -0.1, -0.18], [2.4, 0.05, -0.18]], '#fff3b0', 5, 0.04, 0.6);
    return (t, s, c) => {
      const f = lerp(5, 16, c.pitch / 100), hum = k.still ? 0 : Math.sin(t * f * 3);
      waves.forEach((m, i) => { const u = (t * 0.45 + i / 6) % 1; m.position.set(lerp(-2.2, -0.75, u), 0.05, 0); m.material.opacity = Math.sin(u * PI); });
      drum.position.x = -0.7 + hum * 0.015; bones.position.x = hum * 0.02;
      spiral.getPointAt(lerp(0.92, 0.05, c.pitch / 100), hot.position); hot.scale.setScalar(lerp(0.55, 1.1, c.pitch / 100) * (1 + hum * 0.12));
      fluid.speed = Math.abs(c.turn) < 8 ? 0 : -c.turn / 100 * 0.6;
      k.g.rotation.y = k.still || Math.abs(c.turn) < 8 ? 0 : Math.sin(t * 1.2) * 0.12 * Math.sign(c.turn);
    };
  },
  mouth(k) {
    const x = -1.25;
    k.add('gum', slab([[x - 1.05, -0.05], [x - 0.6, 0.18], [x, 0.05], [x + 0.6, 0.18], [x + 1.05, -0.05], [x + 1.05, -1.5], [x, -1.6], [x - 1.05, -1.5]], '#d9838a', 0, 0.5), slab([[x - 1, -0.45], [x, -0.4], [x + 1, -0.45], [x + 1, -1.45], [x, -1.52], [x - 1, -1.45]], '#e8d9b8', 0.04, 0.4));
    k.add('dentin', slab([[x - 0.55, 0.75], [x, 0.72], [x + 0.55, 0.75], [x + 0.6, 0.1], [x + 0.45, -0.7], [x + 0.32, -1.25], [x + 0.18, -0.65], [x, -0.32], [x - 0.18, -0.65], [x - 0.32, -1.25], [x - 0.45, -0.7], [x - 0.6, 0.1]], '#efd79b', 0.1, 0.5));
    k.add('enamel', slab([[x - 0.66, 0.15], [x - 0.72, 0.7], [x - 0.42, 1.02], [x, 0.86], [x + 0.42, 1.02], [x + 0.72, 0.7], [x + 0.66, 0.15], [x + 0.5, 0.55], [x + 0.25, 0.68], [x, 0.6], [x - 0.25, 0.68], [x - 0.5, 0.55]], '#fdfcf6', 0.17, 0.5, 0.15));
    k.add('pulp', slab([[x - 0.28, 0.42], [x, 0.32], [x + 0.28, 0.42], [x + 0.3, 0], [x + 0.3, -0.6], [x + 0.31, -1.12], [x + 0.2, -0.6], [x, -0.12], [x - 0.2, -0.6], [x - 0.31, -1.12], [x - 0.3, -0.6], [x - 0.3, 0]], '#d2555a', 0.15, 0.3));
    for (const s of [-1, 1]) k.add('pulp', tube([[x + s * 0.12, 0.25, 0.17], [x + s * 0.25, -0.5, 0.17], [x + s * 0.31, -1.3, 0.12], [x + s * 0.4, -1.55, 0.1]], 0.025, solid(NERVE)));
    k.at.pulp = [x + 0.25, -0.35, 0.18]; k.at.gum = [x - 0.85, -0.9, 0.06]; k.at.enamel = [x - 0.5, 0.85, 0.18]; k.at.dentin = [x - 0.45, 0.2, 0.12];
    k.add('tongue', slab([[0.45, 0.1], [1, 0.45], [1.7, 0.5], [2.4, 0.25], [2.65, -0.4], [2.2, -0.95], [1.2, -0.95], [0.5, -0.5]], '#d2696c', 0, 0.8));
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) k.add('bud', blob(0.075, 0.13, 0.075, solid(j === 1 && i % 3 === 1 ? '#f0a9a4' : '#e18a88'), 0.75 + i * 0.2, 0.36 + 0.2 * Math.sin((i + 0.5) / 9 * PI) - (i > 7 ? 0.08 : 0), -0.15 - j * 0.24));
    k.at.bud = [1.55, 0.66, -0.1]; k.at.tongue = [1.9, -0.3, 0.02];
    for (let i = 0; i < 9; i++) k.add('saliva', ball(0.13, solid('#e9b48c'), 0.75 + (i % 3) * 0.17, -1.35 + Math.floor(i / 3) * 0.13, 0.05 + (i % 2) * 0.08));
    k.add('saliva', tube([[0.75, -1.1, 0.1], [0.35, -0.7, 0.12], [0.3, 0.1, 0.12]], 0.035, solid('#e9b48c')));
    k.at.saliva = [1.1, -1.3, 0.15];
    k.flow('saliva', [[0.75, -1.1, 0.15], [0.35, -0.7, 0.17], [0.3, 0.1, 0.17], [0.5, 0.45, 0.15], [1.2, 0.85, 0.1], [2, 0.8, 0]], '#7cc4e8', 14, 0.035, 0.12);
    k.flow('', [[0.6, 1.3, 0], [1.1, 0.85, 0], [1.8, 0.8, 0], [2.5, 0.5, 0]], '#e0912a', 7, 0.06, 0.12);
  },
  brain(k) {
    k.view = [1, 0.08, 0.02];
    k.real('', 'cerebrum', (n) => n.startsWith('Right')); k.real('cerebellum', 'cerebellum'); k.real('stem', 'brainstem'); k.real('deep', 'deepbrain'); k.real('hypo', 'pituitary', (n) => n.startsWith('Hypo'));
    const patch = (id, y, z, r, color) => { const m = k.add(id, blob(0.05, r, r * 1.25, clear(color, 0.4), -0.03, y, z)); m.renderOrder = 3; k.at[id] = [0.02, y, z]; };
    patch('frontal', 15.85, 1.27, 0.23, '#4f7fc0'); patch('parietal', 16, 0.45, 0.24, '#d9a030'); patch('occipital', 15.6, 0.14, 0.16, '#8a5fb0');
    k.add('temporal', shell(blob(0.12, 0.12, 0.32, clear('#4f9b57', 0.5), -0.4, 15.2, 1.05))); k.at.temporal = [-0.3, 15.17, 1.2];
    k.at.stem = [0.1, 14.9, 0.66]; k.at.cerebellum = [0.2, 15.1, 0.3]; k.at.deep = [0.2, 15.58, 0.75]; k.at.hypo = [0.05, 15.26, 1.03];
    k.flow('', [[0.15, 14.55, 0.65], [0.2, 15.1, 0.72], [0.35, 15.5, 0.75], [0.12, 15.9, 0.6], [0.1, 16.05, 0.45]], '#ffe14d', 9, 0.02, 0.25);
    k.flow('', [[0.12, 16.05, 0.85], [0.35, 15.6, 0.95], [0.22, 15.1, 0.85], [0.15, 14.55, 0.75]], '#ff7b4d', 9, 0.02, 0.25);
  },
  nerve(k) {
    k.add('white', slab(oval(0, 0.2, 1.25, 0.95), '#f5ecd0', 0, 1.1));
    k.add('gray', slab([[0, 0.38], [0.3, 0.55], [0.5, 0.95], [0.68, 0.9], [0.5, 0.4], [0.62, -0.15], [0.45, -0.42], [0.2, -0.2], [0, 0.05], [-0.2, -0.2], [-0.45, -0.42], [-0.62, -0.15], [-0.5, 0.4], [-0.68, 0.9], [-0.5, 0.95], [-0.3, 0.55]], '#c9a8a4', 0.05, 1.1));
    const inP = [[-2.75, -0.95, 0.1], [-2.3, 0.2, 0.1], [-1.75, 1.05, 0.1], [-1.1, 1.05, 0.12], [-0.62, 0.78, 0.12]], mid = [[-0.62, 0.78, 0.13], [-0.45, 0.4, 0.14], [-0.5, -0.1, 0.13]], out = [[-0.5, -0.1, 0.12], [-0.75, -0.7, 0.12], [-1.2, -1.15, 0.1], [-1.55, -1.45, 0.1]];
    k.add('sensory', tube(inP, 0.05, solid('#3d86c6')), blob(0.24, 0.17, 0.16, solid('#7db4dd'), -1.72, 1.08, 0.08));
    k.add('inter', tube(mid, 0.035, solid('#8a5fb0')), ball(0.08, solid('#8a5fb0'), -0.45, 0.4, 0.14));
    k.add('motor', tube(out, 0.05, solid('#d1491c')), ball(0.12, solid('#d1491c'), -0.5, -0.1, 0.12));
    k.add('receptor', slab([[-3.2, -0.95], [-2.4, -0.95], [-2.35, -1.2], [-3.2, -1.2]], '#e3b195', 0.2, 0.7), mesh(new THREE.ConeGeometry(0.05, 0.5, 12), solid('#6c7a80'), -2.95, -0.7, 0));
    k.g.children.at(-1).rotation.z = PI;
    const belly = k.add('muscle', blob(0.62, 0.2, 0.2, solid(FLESH), -1.65, -1.65)); k.at.muscle = [-1.65, -1.65, 0.2];
    k.add('muscle', tube([[-2.6, -1.68, 0], [-1.65, -1.65, 0], [-0.7, -1.62, 0]], 0.045, solid('#efe3cf')));
    k.at.sensory = [-1.72, 1.12, 0.2]; k.at.motor = [-0.95, -0.92, 0.15]; k.at.white = [0.95, 0.5, 0.05]; k.at.gray = [0.52, 0.1, 0.08]; k.at.inter = [-0.45, 0.4, 0.2]; k.at.receptor = [-2.75, -1, 0.2];
    k.flow('', inP, '#ffd21f', 5, 0.07, 0.42); k.flow('', mid, '#ffd21f', 2, 0.06, 0.8); k.flow('', out, '#ffd21f', 4, 0.07, 0.6);
    k.flow('white', [[-0.62, 0.78, 0.13], [0, 1.02, 0.1], [0.05, 1.35, -0.4], [0.05, 1.9, -0.8]], '#8fc9f0', 6, 0.05, 0.25);
    return (t) => { const b = k.still ? 0.3 : Math.max(0, Math.sin(t * 2.5)); belly.scale.set(0.62 - 0.1 * b, 0.2 + 0.07 * b, 0.2 + 0.07 * b); };
  },
  endocrine(k) {
    k.skin(); k.view = [0.55, 0.06, 1];
    const big = (id, g, filter, s = 1) => k.real(id, g, filter, { grow: s });
    big('pituitary', 'pituitary', (n) => n.startsWith('Hypo'), 1.6); big('pineal', 'pituitary', (n) => n.startsWith('Pineal'), 2.4); big('thyroid', 'thyroid', null, 1.3); big('adrenal', 'adrenal', null, 1.3); big('pancreas', 'pancreas');
    k.real('', 'kidney', null, { opacity: 0.35 }); k.real('blood', 'heart'); k.real('blood', 'v-artery', (n) => /Head|Trunk/.test(n), { opacity: 0.35 });
    k.frame = [[-1.6, 9.4, 0], [1.6, 16.5, 1.6]]; k.at.blood = [0.1, 12.6, 1.4]; k.at.adrenal = [0.5, 10.9, 0.9]; k.at.thyroid = [0.18, 14, 1.15]; k.at.pancreas = [0.35, 10.6, 1.35]; k.at.pineal = [0, 15.44, 0.65];
    k.flow('', [[0, 15.3, 1.05], [0.25, 14.5, 0.9], [0.15, 13.9, 1.2], [0.1, 12.8, 1.3], [0.05, 11.6, 0.9], [0.5, 10.9, 0.85]], '#2fae8f', 16, 0.05, 0.14);
    k.flow('', [[0.5, 10.9, 0.85], [-0.2, 11.8, 1], [-0.3, 12.8, 1.2], [-0.28, 14.2, 0.95], [0, 15.3, 1.05]], '#e0912a', 12, 0.05, 0.12);
  },
  heart(k) {
    const wall = k.add('', slab([[-0.2, 1.2], [-0.85, 1.25], [-1.35, 0.85], [-1.3, 0.1], [-0.95, -0.65], [-0.2, -1.35], [0.55, -1.85], [1.1, -1.45], [1.5, -0.6], [1.45, 0.3], [1.2, 0.95], [0.6, 1.2]], '#b0474a', 0, 0.9));
    const room = (id, pts, color) => k.add(id, centred(slab(pts, color, 0.05, 0.3)));
    const ra = room('ra', [[-0.4, 0.95], [-0.85, 1.02], [-1.15, 0.7], [-1.1, 0.25], [-0.75, 0.15], [-0.35, 0.3]], '#5a6db5'), rv = room('rv', [[-1.02, -0.02], [-0.7, -0.05], [-0.38, 0.05], [-0.1, 0.45], [0, 0.3], [-0.08, -0.4], [0.15, -1.2], [-0.25, -1.05], [-0.8, -0.5]], '#4a5fa8');
    const la = room('la', [[0.5, 0.95], [0.95, 0.9], [1.2, 0.6], [1.1, 0.3], [0.7, 0.25], [0.4, 0.45]], '#d4545a'), lv = room('lv', [[0.32, 0.2], [0.6, 0.08], [0.98, 0.1], [1.08, -0.4], [0.88, -1.05], [0.62, -1.4], [0.42, -0.9], [0.3, -0.3]], RED);
    k.add('cava', tube([[-0.85, 2.05, -0.25], [-0.88, 1.5, -0.2], [-0.85, 0.95, -0.1]], 0.21, solid(BLUE)), tube([[-1, -1.7, -0.6], [-1.02, -0.7, -0.75], [-0.98, 0.2, -0.6]], 0.2, solid(BLUE)));
    k.add('aorta', tube([[0.3, 0.2, -0.05], [0.1, 0.95, 0.12], [0.02, 1.55, 0.1], [0.4, 2.05, -0.15], [0.95, 1.8, -0.6], [1.05, 1, -1.05], [0.95, -1.7, -1.1]], 0.23, solid(RED)), ...[[0.12, 1.85], [0.4, 2], [0.68, 1.95]].map(([x, y]) => tube([[x, y, -0.05], [x + 0.03, y + 0.45, -0.1]], 0.075, solid(RED))));
    k.add('pulmonary', tube([[-0.05, 0.3, 0.15], [0.12, 0.8, 0.42], [0.42, 1.35, 0.35], [0.95, 1.5, 0.05], [1.75, 1.45, -0.1]], 0.19, solid('#5a6db5')));
    k.add('la', tube([[1.15, 0.62, -0.1], [1.5, 0.7, -0.15], [1.85, 0.85, -0.2]], 0.1, solid('#d4545a')), tube([[1.12, 0.4, -0.1], [1.5, 0.35, -0.15], [1.85, 0.3, -0.2]], 0.1, solid('#d4545a')));
    const flap = (x, y, dir, len = 0.26) => { const p = new THREE.Group(); p.position.set(x, y, 0.1); const m = blob(len / 2, 0.028, 0.14, solid('#f6ead2'), dir * len / 2, 0); p.add(m); k.add('valves', p); p.dir = dir; return p; };
    const av = [flap(-1.03, 0.1, 1, 0.33), flap(-0.38, 0.14, -1, 0.33), flap(0.42, 0.2, 1, 0.33), flap(1.06, 0.17, -1, 0.33)], out = [flap(-0.13, 0.42, 1, 0.13), flap(0.13, 0.42, -1, 0.13), flap(0.2, 0.5, 1, 0.13), flap(0.44, 0.5, -1, 0.13)];
    k.add('node', ball(0.075, solid('#ffd21f'), -1.02, 0.95, 0.1), ball(0.06, solid('#ffd21f'), -0.18, 0.32, 0.1), tube([[-1.02, 0.95, 0.1], [-0.6, 0.72, 0.11], [-0.18, 0.32, 0.1], [0.12, -0.2, 0.08], [0.25, -1.2, 0.08], [0.5, -1.6, 0.08]], 0.02, solid('#ffd21f')));
    Object.assign(k.at, { valves: [0.6, 0.18, 0.15], node: [-1.02, 0.95, 0.15], ra: [-0.7, 0.55, 0.1], rv: [-0.55, -0.45, 0.1], la: [0.85, 0.65, 0.1], lv: [0.75, -0.6, 0.1], cava: [-0.86, 1.6, 0], aorta: [0.05, 1.5, 0.3], pulmonary: [0.85, 1.48, 0.2] });
    const flows = [k.flow('', [[-0.85, 2, 0], [-0.86, 1.2, 0.13], [-0.75, 0.6, 0.14], [-0.68, 0.1, 0.14], [-0.6, -0.4, 0.14], [-0.2, -0.3, 0.14], [0, 0.45, 0.4], [0.35, 1.3, 0.58], [1, 1.52, 0.3], [1.75, 1.45, 0.12]], '#9fb2ff', 26, 0.045, 0.1), k.flow('', [[1.85, 0.85, -0.06], [1.2, 0.68, 0.12], [0.85, 0.55, 0.14], [0.78, 0.1, 0.14], [0.75, -0.7, 0.14], [0.45, -0.3, 0.14], [0.3, 0.4, 0.2], [0.05, 1.1, 0.4], [0.03, 1.55, 0.38], [0.4, 2.05, 0.12], [0.95, 1.8, -0.35]], '#ffb0a8', 26, 0.045, 0.1)];
    const spark = ball(0.06, new THREE.MeshBasicMaterial({ color: '#fffbe0' }), 0, 0, 0), wire = curve([[-1.02, 0.95, 0.16], [-0.6, 0.72, 0.16], [-0.18, 0.32, 0.16], [0.12, -0.2, 0.14], [0.25, -1.2, 0.14], [0.5, -1.6, 0.14]]); k.g.add(spark);
    return (t, s) => {
      const b = s.beat, a = s.atrial;
      for (const r of [rv, lv]) r.scale.set(1 - 0.24 * b, 1 - 0.13 * b, 1);
      for (const r of [ra, la]) r.scale.setScalar(1 - 0.12 * a);
      wall.scale.setScalar(1 - 0.02 * b);
      av.forEach((p) => { p.rotation.z = p.dir * -lerp(1.15, 0.12, smoothstep(b, 0.05, 0.4)); }); out.forEach((p) => { p.rotation.z = p.dir * lerp(0.1, 1.3, smoothstep(b, 0.2, 0.6)); });
      for (const f of flows) f.speed = s.vitals.heart / 60 * (0.03 + 0.16 * b);
      const u = clamp((s.beatPhase - 0.05) / 0.25, 0, 1); spark.visible = u > 0 && u < 1; wire.getPointAt(u, spark.position);
    };
  },
  vessel(k) {
    const y = 0.85, layers = [['adventitia', 0.56, 3, '#e8c7a8'], ['media', 0.48, 2.6, '#c9504f'], ['intima', 0.36, 2.2, '#f2a79c']];
    const art = layers.map(([id, r, len, color], i) => { const m = k.add(id, gutter(r, len, color, -2.6 + len / 2 + i * 0.45, y)); k.at[id] = [-2.35 + i * 0.45, y - r * 0.8, 0.1]; return m; });
    k.add('vein', gutter(0.56, 3.1, '#8f9cd0', -1.05, -0.85), gutter(0.5, 2.8, '#5f70b8', -1.05, -0.85)); k.at.vein = [-1.9, -1.3, 0.1];
    const flaps = [1, -1].map((s) => { const p = new THREE.Group(); p.position.set(-0.7, -0.85 + s * 0.46, 0); p.add(blob(0.3, 0.03, 0.3, solid('#dfe4f7'), -0.28, 0)); k.add('valve', p); return p; }); k.at.valve = [-0.9, -0.6, 0.1];
    const caps = [-0.55, -0.2, 0.15, 0.5].map((d, i) => { const pts = [[0.4, y, 0], [1.1, y + d * 0.5, d * 0.5], [1.7 + (i % 2) * 0.3, 0.35 + d * 0.5, d], [1.75 - (i % 2) * 0.25, -0.35 + d * 0.4, d], [1.1, -0.85 + d * 0.5, d * 0.5], [0.4, -0.85, 0]]; k.add('capillary', shell(mesh(new THREE.TubeGeometry(curve(pts), 60, 0.1, 12), clear(i % 2 ? '#c8605f' : '#9a6a9e', 0.4)))); return pts; });
    k.at.capillary = [1.75, 0.3, 0.2]; k.at.cells = [-0.1, y, 0.15];
    const disc = new THREE.CylinderGeometry(0.1, 0.1, 0.035, 18), flows = caps.map((pts, i) => k.flow('cells', [[-2.5, y + (i - 1.5) * 0.14, -0.05], [-1, y + (1.5 - i) * 0.12, -0.05], ...pts, [-1, -0.85 + (i - 1.5) * 0.12, -0.05], [-2.5, -0.85 + (1.5 - i) * 0.14, -0.05]], '#d02c36', 22, 1, 0.06, disc));
    const o2 = k.flow('', [[1.75, 0.45, 0.2], [2.2, 0.7, 0.3], [2.7, 0.9, 0.3]], '#ff6b5e', 6, 0.05, 0.25), co2 = k.flow('', [[2.7, -0.8, 0.3], [2.2, -0.6, 0.3], [1.75, -0.4, 0.2]], '#6d7fd0', 6, 0.05, 0.25);
    return (t, s) => {
      const x = s.vitals.stress, w = 1 + 0.28 * x.heat + 0.12 * x.exercise - 0.4 * x.cold - 0.15 * x.water + 0.04 * s.beat;
      art[2].scale.set(w, 1, w); art[1].scale.set(0.35 + 0.65 * w, 1, 0.35 + 0.65 * w);
      for (const f of flows) f.speed = s.vitals.heart / 60 * (0.025 + 0.06 * s.beat);
      flaps.forEach((p, i) => { p.rotation.z = (i ? -1 : 1) * lerp(0.75, 0.2, s.beat); });
      o2.share = co2.share = clamp(s.vitals.spo2 / 97, 0.15, 1);
    };
  },
  lung(k) {
    k.real('lung', 'lung', null, { shell: true, opacity: 0.32 }); k.real('trachea', 'airway'); k.real('', 'v-lung', null, { opacity: 0.8 }); const dia = k.real('diaphragm', 'diaphragm');
    Object.assign(k.at, { trachea: [0.02, 13.5, 1.1], bronchi: [-0.45, 12.55, 1.1], lung: [-0.95, 12.4, 1.2], diaphragm: [-0.6, 11.2, 1.8] });
    k.add('bronchi', tube([[0, 12.95, 0.85], [-0.3, 12.7, 0.85], [-0.5, 12.5, 0.85]], 0.075, solid('#e6d3c0')), tube([[0, 12.95, 0.85], [0.35, 12.65, 0.85], [0.55, 12.5, 0.85]], 0.07, solid('#e6d3c0')));
    const sacs = new THREE.Group(), cx = 2.9, cy = 12; sacs.position.set(cx, cy, 1); k.g.add(sacs);
    const seat = [[0, 0, 0.1], [0.42, 0.12, 0], [-0.42, 0.08, 0], [0.24, -0.38, 0.1], [-0.24, -0.4, 0.05], [0.2, 0.42, -0.15], [-0.2, 0.42, -0.1], [0, -0.05, -0.4], [0, -0.75, 0]];
    for (const p of seat) sacs.add(k.tag('alveolus', shell(ball(0.3, new THREE.MeshPhysicalMaterial({ color: '#f0a9a4', transparent: true, opacity: 0.5, roughness: 0.25, depthWrite: false }), ...p))));
    sacs.add(k.tag('alveolus', tube([[0, 0.3, 0], [0, 0.9, 0], [-0.1, 1.35, 0]], 0.12, solid('#e6b8a8'))));
    const cap = [[-1, 0.9, 0.3], [-0.72, 0.35, 0.35], [-0.35, 0.05, 0.42], [-0.05, -0.28, 0.44], [0.35, -0.1, 0.45], [0.65, 0.25, 0.35], [0.95, 0.9, 0.3]], cap2 = [[-1, 0.9, 0.3], [-0.75, 0, 0.25], [-0.4, -0.55, 0.35], [0.1, -0.62, 0.42], [0.55, -0.3, 0.35], [0.75, 0.2, 0.25], [0.95, 0.9, 0.3]];
    for (const c of [cap, cap2]) sacs.add(k.tag('capillary', shell(mesh(new THREE.TubeGeometry(curve(c), 60, 0.06, 10), clear('#b04a62', 0.45)))));
    k.at.alveolus = [cx + 0.45, cy - 0.45, 1.3]; k.at.capillary = [cx + 0.7, cy + 0.35, 1.4];
    k.g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([vec([0.95, 12, 1.1]), vec([cx - 0.85, cy, 1])]), new THREE.LineDashedMaterial({ color: '#56666e', dashSize: 0.08, gapSize: 0.06 })).computeLineDistances());
    const shift = (c) => c.map(([x, y, z]) => [x + cx, y + cy, z + 1.03]);
    const blood = [k.flow('', shift(cap), '#4a5fa8', 12, 0.05, 0.12), k.flow('', shift(cap2), '#4a5fa8', 12, 0.05, 0.12)]; for (const b of blood) b.fade = ['#4a4f98', '#e0303a'];
    const air = [k.flow('', [[0.02, 14, 1.1], [0, 13, 0.98], [-0.45, 12.5, 1], [-0.7, 12, 1.1]], '#45a8e0', 10, 0.045, 0), k.flow('', [[0.02, 14, 1.1], [0, 13, 0.98], [0.5, 12.5, 1], [0.75, 12, 1.1]], '#45a8e0', 10, 0.045, 0), k.flow('', [[cx - 0.1, cy + 1.35, 1.15], [cx, cy + 0.7, 1.15], [cx, cy + 0.1, 1.3]], '#45a8e0', 6, 0.045, 0)];
    const o2 = k.flow('', [[cx, cy, 1.15], [cx + 0.1, cy - 0.15, 1.35], [cx + 0.15, cy - 0.25, 1.52]], '#45a8e0', 4, 0.04, 0.35);
    return (t, s) => {
      const d = 1 + 0.6 * s.vitals.stress.exercise + 0.4 * s.vitals.stress.oxygen, w = s.breath * d, flow = Math.sin(s.breathPhase * 2 * PI) * 0.55 * d * s.vitals.breath / 14;
      for (const m of k.meshes.lung) m.scale.copy(m.userData.scale).multiplyScalar(1 + 0.03 * w); for (const m of dia) m.position.y = m.userData.y - 0.13 * w;
      sacs.scale.setScalar(0.94 + 0.1 * w); for (const f of air) f.speed = flow; for (const b of blood) { b.speed = 0.12 * s.vitals.heart / 70; b.hue = clamp((s.vitals.spo2 - 45) / 50, 0, 1); }
      o2.share = clamp(s.vitals.paO2 / 95, 0.1, 1);
    };
  },
  larynx(k) {
    k.view = [0.02, 0.05, 1];
    // Seen from above: the front of the neck is at the bottom of the picture.
    k.add('thyroid', slab([[0, -1.6], [0.35, -1.45], [1.35, 0.35], [1.3, 0.75], [1.1, 0.7], [0.2, -1.2], [0, -1.32], [-0.2, -1.2], [-1.1, 0.7], [-1.3, 0.75], [-1.35, 0.35], [-0.35, -1.45]], '#d7dccb', -0.1, 0.7));
    k.add('', mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.8, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#d98d86', side: THREE.DoubleSide }), 0, -0.1, -0.75)); k.g.children.at(-1).rotation.x = PI / 2;
    const side = [1, -1].map((s) => { const p = new THREE.Group(), m = slab([[0, 0], [0.09 * s, 0.05], [0.42 * s, 0.7], [0.55 * s, 1.45], [0.08 * s, 1.62], [0.0, 1.55]], '#f3ddd4', 0, 0.2), a = slab([[-0.02 * s, 1.5], [0.32 * s, 1.42], [0.42 * s, 1.72], [0.12 * s, 1.95], [-0.02 * s, 1.75]], '#b9c7a8', 0.08, 0.3); p.position.set(0, -1.15, 0); p.add(k.tag('cords', m), k.tag('arytenoid', a)); k.g.add(p); return p; });
    k.add('epiglottis', slab([[-0.55, -1.55], [-0.62, -1.95], [0, -2.2], [0.62, -1.95], [0.55, -1.55], [0, -1.4]], '#e6a79c', 0.45, 0.08)); k.g.children.at(-1).rotation.x = 0.12;
    k.add('glottis', mesh(new THREE.CircleGeometry(0.75, 40), new THREE.MeshBasicMaterial({ color: '#3a1c22' }), 0, -0.1, -0.9));
    Object.assign(k.at, { glottis: [0, 0, -0.1], cords: [0.32, -0.3, 0.05], arytenoid: [-0.45, 0.6, 0.1], thyroid: [-1.05, -0.05, 0], epiglottis: [0.35, -1.9, 0.5] });
    const air = [-0.12, 0, 0.12].map((x) => k.flow('', [[x * 0.4, 0, -1.1], [x * 0.5, 0, 0], [x * 3, 0.1, 1.1]], '#45a8e0', 9, 0.045, 0.3));
    return (t, s, c) => {
      const talk = smoothstep(c.voice, 2, 10), hum = talk && !k.still ? Math.sin(t * lerp(25, 60, c.voice / 100)) * 0.022 : 0;
      side.forEach((p, i) => { const q = i ? 1 : -1; p.rotation.z = q * (lerp(0.27, 0.015, talk) + Math.abs(hum)); p.scale.set(lerp(1, 0.72, talk * c.voice / 100), 1 + 0.08 * talk * c.voice / 100, 1); });
      for (const f of air) { f.share = lerp(1, 0.4, talk); f.speed = talk ? 0.3 : Math.sin(s.breathPhase * 2 * PI) * 0.45; }
    };
  },
  stomach(k) {
    const big = [[-0.35, 0.85], [0.05, 1.25], [0.7, 1.35], [1.2, 0.9], [1.3, 0.1], [1, -0.75], [0.3, -1.3], [-0.55, -1.3], [-1.15, -0.95], [-1.2, -0.6], [-0.7, -0.7], [-0.1, -0.5], [0.08, 0.1]], c = [0.15, -0.05], inset = (f) => big.map(([x, y], i) => { const a = big.at(i - 1), b = big[(i + 1) % big.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [x + dy / l * f, y - dx / l * f]; });
    k.add('fundus', shell(blob(0.55, 0.3, 0.12, clear('#ffd9a0', 0.35), 0.55, 0.95, 0.16)));
    k.add('esophagus', tube([[-0.3, 2.3, -0.1], [-0.32, 1.7, -0.1], [-0.2, 1.05, -0.1]], 0.2, solid('#c98274')));
    const wall = k.add('wall', slab(big, '#b9574f', 0, 0.9)), hole = k.add('rugae', slab(inset(0.13), '#eaa996', 0.05, 0.4));
    for (let i = 0; i < 6; i++) k.add('rugae', tube([[-0.02 + i * 0.17, 0.95 - i * 0.04 + (i % 2) * 0.05, 0.07], [0.22 + i * 0.13, 0.3, 0.08], [0.15 + i * 0.13, -0.35, 0.08], [-0.25 + i * 0.03, -0.72 - i * 0.07, 0.08], [-0.85, -0.76 - i * 0.045, 0.07]], 0.032, solid('#dd8f7e')));
    k.add('cardia', ring(0.2, 0.07, '#8f3d3a', -0.2, 1.05)); k.g.children.at(-1).rotation.x = PI / 2;
    const gate = k.add('pylorus', ring(0.2, 0.09, '#8f3d3a', -1.2, -0.77)); gate.rotation.y = PI / 2;
    k.add('duodenum', tube([[-1.2, -0.77, -0.1], [-1.65, -0.7, -0.1], [-1.95, -1.05, -0.1], [-1.95, -1.65, -0.1], [-1.5, -2, -0.1]], 0.22, solid('#dd9f86')));
    Object.assign(k.at, { esophagus: [-0.3, 1.8, 0.1], cardia: [-0.05, 1.05, 0.15], fundus: [0.7, 1.05, 0.2], wall: [1.24, -0.1, 0.03], rugae: [0.6, -0.3, 0.1], pylorus: [-1.2, -0.6, 0.15], duodenum: [-1.92, -1.3, 0.1] });
    k.flow('', [[-0.3, 2.3, 0.14], [-0.32, 1.7, 0.14], [-0.15, 1.05, 0.2], [0.35, 0.6, 0.2], [0.75, 0, 0.2], [0.5, -0.75, 0.2], [-0.2, -0.95, 0.2], [-1.2, -0.77, 0.16], [-1.65, -0.7, 0.16], [-1.95, -1.1, 0.16], [-1.9, -1.7, 0.16]], '#c98a2b', 34, 0.065, 0.04);
    k.flow('', [[1, 0.4, 0.15], [0.75, 0.2, 0.2], [0.45, 0.1, 0.2]], '#8fd05a', 6, 0.035, 0.2); k.flow('', [[0.6, -0.95, 0.15], [0.4, -0.7, 0.2], [0.1, -0.6, 0.2]], '#8fd05a', 6, 0.035, 0.2);
    const waves = [0, 0.5].map((o) => { const a = shell(blob(0.1, 0.22, 0.3, solid('#b9574f'), 0, 0)), b = shell(blob(0.1, 0.22, 0.3, solid('#b9574f'), 0, 0)); k.add('wall', a, b); return [o, a, b]; });
    const upper = curve([[1.1, 0.45, 0], [1.08, 0, 0], [0.88, -0.58, 0], [0.35, -1.07, 0], [-0.4, -1.13, 0], [-0.88, -0.98, 0]]), lower = curve([[0.13, 0.35, 0], [0.2, 0.1, 0], [0.13, -0.36, 0], [-0.1, -0.65, 0], [-0.5, -0.78, 0], [-0.85, -0.8, 0]]);
    return (t) => { for (const [o, a, b] of waves) { const u = k.still ? o : (t * 0.09 + o) % 1, q = Math.sin(u * PI); [[a, upper], [b, lower]].forEach(([m, p]) => { p.getPointAt(u, m.position); const d = p.getTangentAt(u); m.rotation.z = Math.atan2(d.y, d.x); m.scale.set(0.26, 0.02 + 0.13 * q, 0.14); }); } gate.scale.setScalar(k.still ? 1 : 0.9 + 0.12 * Math.sin(t * 0.8)); };
  },
  liver(k) {
    k.real('liver', 'liver', null, { opacity: 0.62, shell: true }); k.real('gallbladder', 'gallbladder'); k.real('pancreas', 'pancreas'); k.real('duodenum', 'smallbowel', (n) => n === 'Duodenum');
    Object.assign(k.at, { liver: [-0.75, 11.35, 1.5], gallbladder: [-0.4, 10.6, 1.6], pancreas: [0.45, 10.6, 1.4], duodenum: [-0.5, 10.1, 1.4] });
    const cx = 2.5, cy = 10.9, R = 0.95, hex = (r) => Array.from({ length: 6 }, (_, i) => [r * Math.cos(i * PI / 3), r * Math.sin(i * PI / 3)]);
    const s = new THREE.Shape(hex(R).map(([x, y]) => new THREE.Vector2(x, y))); k.add('lobule', mesh(new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelSize: 0.02, bevelThickness: 0.02 }), solid('#a4503f'), cx, cy, 0.8));
    for (let i = 0; i < 24; i++) for (let j = 0; j < 4; j++) { const a = (i + 0.5) / 24 * 2 * PI, r = 0.27 + j * 0.16; k.add('lobule', blob(0.075, 0.03 + j * 0.013, 0.05, solid(j % 2 ? '#c06a52' : '#b5604b'), cx + r * Math.cos(a), cy + r * Math.sin(a), 1.23)); k.g.children.at(-1).rotation.z = a; }
    k.add('central', mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.5, 28), solid(BLUE), cx, cy, 1.03)); k.g.children.at(-1).rotation.x = PI / 2;
    for (const [x, y] of hex(R)) for (const [dx, dy, r, color] of [[0, 0.06, 0.08, '#6d63b0'], [-0.08, -0.06, 0.05, RED], [0.08, -0.06, 0.045, '#5f9b3f']]) { k.add('triad', mesh(new THREE.CylinderGeometry(r, r, 0.6, 18), solid(color), cx + x + dx, cy + y + dy, 1.02)); k.g.children.at(-1).rotation.x = PI / 2; }
    Object.assign(k.at, { lobule: [cx + 0.35, cy - 0.5, 1.28], central: [cx, cy + 0.05, 1.3], triad: [cx + R / 2, cy + R * 0.87, 1.32] });
    hex(R).forEach(([x, y]) => { const a = Math.atan2(y, x) + 0.13, b = a - 0.26; k.flow('', [[cx + x * 0.92, cy + y * 0.92, 1.3], [cx + 0.5 * Math.cos(a), cy + 0.5 * Math.sin(a), 1.3], [cx + 0.1 * Math.cos(a), cy + 0.1 * Math.sin(a), 1.3]], '#ff6a6a', 5, 0.028, 0.2); k.flow('', [[cx + 0.25 * Math.cos(b), cy + 0.25 * Math.sin(b), 1.3], [cx + x * 0.92, cy + y * 0.92, 1.3]], '#8fd05a', 4, 0.022, 0.12); });
  },
  villus(k) {
    k.add('submucosa', box(4, 0.35, 1.6, '#f0d2a8', 0, -0.85)); k.add('muscle', box(4, 0.28, 1.6, '#b9574f', 0, -1.18), box(4, 0.24, 1.6, '#9c443f', 0, -1.46));
    for (let i = 0; i < 26; i++) k.add('muscle', ball(0.05, solid('#d98078'), -1.9 + i * 0.152, -1.18, 0.8));
    k.add('crypt', box(4, 0.35, 1.6, '#dd8f86', 0, -0.5)); for (const x of [-1.05, -0.05, 0.95]) k.add('crypt', blob(0.09, 0.22, 0.06, solid('#8f3f4a'), x + 0.03, -0.48, 0.8));
    k.at.crypt = [-0.02, -0.45, 0.85]; k.at.submucosa = [1.7, -0.85, 0.82]; k.at.muscle = [-1.6, -1.3, 0.82];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
      const x = -1.5 + i + r * 0.25, z = 0.45 - r * 0.85, m = k.add('villi', shell(mesh(new THREE.CapsuleGeometry(0.33, 1.15, 12, 28), r ? solid('#e59c90') : new THREE.MeshPhysicalMaterial({ color: '#f0a498', transparent: true, opacity: 0.42, roughness: 0.4, depthWrite: false }), x, 0.32, z)));
      if (r) { m.userData.shell = false; continue; }
      const c = [[x - 0.12, -0.9, z], [x - 0.2, -0.2, z + 0.05], [x - 0.2, 0.75, z + 0.05], [x, 1.05, z + 0.05], [x + 0.2, 0.75, z + 0.05], [x + 0.2, -0.2, z + 0.05], [x + 0.12, -0.9, z]];
      k.add('capillary', tube(c, 0.045, solid(RED))); k.add('lacteal', mesh(new THREE.CapsuleGeometry(0.065, 1.3, 8, 16), solid('#6fae5c'), x, 0.05, z));
      k.flow('', c.slice(3).map(([a, b, d]) => [a, b, d + 0.06]), '#ffd21f', 5, 0.035, 0.18); k.flow('', [[x, 0.7, z + 0.09], [x, -0.7, z + 0.09]], '#c6f08a', 4, 0.035, 0.18);
      k.flow('food', [[x - 0.55, 1.75, z + 0.3], [x - 0.4, 1, z + 0.35], [x - 0.24, 0.6, z + 0.12]], '#f0b400', 5, 0.045, 0.16); k.flow('food', [[x + 0.55, 1.8, z + 0.3], [x + 0.4, 0.9, z + 0.3], [x + 0.05, 0.55, z + 0.1]], '#7fc24a', 4, 0.05, 0.14);
    }
    k.at.villi = [1.62, 0.95, 0.75]; k.at.capillary = [0.3, 0.5, 0.55]; k.at.lacteal = [-0.5, 0.35, 0.55]; k.at.food = [-1.95, 1.45, 0.7];
  },
  colon(k) {
    k.real('', 'largebowel', (n) => n === 'Colon', { opacity: 0.5 }); k.real('rectum', 'largebowel', (n) => n === 'Rectum'); k.real('', 'smallbowel', (n) => n === 'Ileum', { opacity: 0.12, shell: true });
    k.at = { cecum: [-0.95, 8.95, 1.3], ascending: [-1.05, 9.65, 1.1], transverse: [0, 10.3, 1.7], descending: [1, 9.5, 0.9], rectum: [0.05, 8, 0.5] };
    for (const [id, x, y, z, rx, ry] of [['cecum', -0.95, 8.95, 1.25, 0.22, 0.2], ['ascending', -1.05, 9.65, 1, 0.22, 0.5], ['transverse', 0, 10.3, 1.5, 0.75, 0.22], ['descending', 1, 9.5, 0.85, 0.2, 0.6]]) k.add(id, shell(blob(rx, ry, 0.25, clear('#ffd9a0', 0.12), x, y, z)));
    k.flow('', [[-0.95, 8.9, 1.3], [-1.05, 9.4, 1.15], [-1, 10.2, 1.1], [-0.5, 10.32, 1.4], [0, 10.28, 1.5], [0.5, 10.35, 1.4], [0.95, 10.45, 1], [1.02, 9.6, 0.9], [0.95, 8.9, 1], [0.5, 8.5, 1.1], [0.15, 8.65, 0.7], [0.05, 8.1, 0.4], [0.05, 7.65, 0.55]], '#8a5a2b', 26, 0.075, 0.035);
    for (const [x, y, d] of [[-1.05, 9.3, -1], [-1.02, 9.8, -1], [1, 9.6, 1]]) k.flow('', [[x, y, 1.2], [x + d * 0.3, y + 0.05, 1.2], [x + d * 0.6, y, 1.2]], '#45a8e0', 5, 0.04, 0.2);
  },
  kidney(k) {
    const x = -1.35, bean = (f) => [[0.35, 1.45], [-0.35, 1.5], [-0.9, 0.95], [-1.05, 0], [-0.9, -0.95], [-0.35, -1.5], [0.35, -1.45], [0.55, -0.9], [0.2, -0.35], [0.2, 0.35], [0.55, 0.9]].map(([a, b]) => [x + (a + 0.2) * f - 0.2, b * f]);
    k.add('cortex', slab(bean(1), '#9c4438', 0, 0.8), slab(bean(0.95), '#c97a5e', 0.04, 0.5));
    k.add('pelvis', slab([[x + 0.6, 0.35], [x + 0.1, 0.45], [x - 0.12, 0.95], [x - 0.28, 0.35], [x - 0.45, 0], [x - 0.28, -0.35], [x - 0.12, -0.95], [x + 0.1, -0.45], [x + 0.6, -0.35]], '#ecc85a', 0.08, 0.4), tube([[x + 0.5, -0.05, -0.05], [x + 0.95, -0.45, -0.05], [x + 0.95, -1.9, -0.05]], 0.13, solid('#ecc85a')));
    for (const [a, r] of [[1.9, 0.98], [2.55, 0.78], [PI, 0.72], [-2.55, 0.78], [-1.9, 0.98]]) { const c = Math.cos(a), n = Math.sin(a), px = x + c * r * 0.88, py = n * r * 1.12, w = 0.26; k.add('medulla', slab([[px - c * 0.27, py - n * 0.27], [px + c * 0.2 - n * w, py + n * 0.2 + c * w], [px + c * 0.28, py + n * 0.28], [px + c * 0.2 + n * w, py + n * 0.2 - c * w]], '#8d3a30', 0.12, 0.4)); }
    k.add('vessels', tube([[x + 0.15, 0.2, 0.1], [x + 0.6, 0.35, 0.15], [x + 1.15, 0.4, 0.1]], 0.085, solid(RED)), tube([[x + 0.15, 0, 0.12], [x + 0.6, 0.08, 0.18], [x + 1.15, 0.12, 0.12]], 0.1, solid(BLUE)));
    Object.assign(k.at, { cortex: [x - 0.95, 0.35, 0.08], medulla: [x - 0.6, -0.75, 0.15], pelvis: [x + 0.92, -1.2, 0.1], vessels: [x + 0.85, 0.38, 0.2] });
    const n = 1.05, path = [[n + 0.18, 1.35, 0], [n + 0.5, 1.5, 0.05], [n + 0.62, 1.2, 0.12], [n + 0.35, 1.05, 0.1], [n + 0.6, 0.85, 0], [n + 0.35, 0.55, 0], [n + 0.28, -0.4, 0], [n + 0.36, -1.45, 0], [n + 0.55, -1.45, 0], [n + 0.6, -0.4, 0], [n + 0.7, 0.5, 0], [n + 0.95, 0.9, 0.1], [n + 1.1, 0.6, 0.1], [n + 1.05, 0.95, 0.05], [n + 1.35, 1, 0], [n + 1.4, 0.4, 0], [n + 1.4, -1.8, 0]], full = curve(path);
    const seg = (id, a, b, r, color) => k.add(id, shell(mesh(new THREE.TubeGeometry(curve(Array.from({ length: 40 }, (_, i) => full.getPointAt(lerp(a, b, i / 39)).toArray())), 90, r, 12), clear(color, 0.6))));
    seg('proximal', 0, 0.2, 0.105, '#e0a04a'); seg('loop', 0.2, 0.62, 0.07, '#d9785a'); seg('', 0.62, 0.8, 0.09, '#b98ac0'); seg('duct', 0.8, 1, 0.12, '#6f9fc8');
    k.add('glomerulus', shell(ball(0.33, clear('#f0c9a0', 0.4), n - 0.08, 1.35, 0)), mesh(new THREE.TorusKnotGeometry(0.15, 0.045, 120, 10, 3, 5), solid(RED), n - 0.08, 1.35, 0), tube([[n - 0.6, 1.75, 0], [n - 0.35, 1.6, 0], [n - 0.15, 1.42, 0]], 0.06, solid(RED)), tube([[n - 0.15, 1.3, 0], [n - 0.35, 1.12, 0], [n - 0.6, 1, 0]], 0.045, solid(RED)));
    Object.assign(k.at, { glomerulus: [n - 0.1, 1.45, 0.3], proximal: [n + 0.6, 1.3, 0.2], loop: [n + 0.32, -0.9, 0.08], duct: [n + 1.42, -0.7, 0.12] });
    const water = k.flow('', path, '#f0b400', 60, 0.035, 0.05), back = [[n + 0.62, 1.2], [n + 0.4, 0.75], [n + 0.3, -0.3]].map(([a, b]) => k.flow('', [[a, b, 0.1], [a - 0.3, b - 0.1, 0.3], [a - 0.6, b, 0.4]], '#45a8e0', 5, 0.035, 0.25)), adh = [0.1, -0.4, -0.9, -1.4].map((y) => k.flow('', [[n + 1.4, y, 0.1], [n + 1.7, y + 0.05, 0.2], [n + 2, y + 0.1, 0.2]], '#45a8e0', 6, 0.035, 0.25));
    const urine = k.flow('', [[x - 0.3, 0.35, 0.16], [x + 0.2, 0, 0.18], [x + 0.6, -0.1, 0.16], [x + 0.95, -0.5, 0.12], [x + 0.95, -1.9, 0.12]], '#fff0a0', 14, 0.045, 0.1);
    return (t, s) => { const v = s.vitals; water.speed = 0.05; urine.share = clamp(v.urine / 1.5, 0.08, 1); for (const f of adh) f.share = clamp(v.adh, 0.1, 1); };
  },
  bladder(k) {
    k.add('ureter', tube([[-1.7, 1.9, -0.2], [-1.45, 1, -0.2], [-0.85, 0.1, -0.15]], 0.09, solid('#d9a24c')), tube([[1.7, 1.9, -0.2], [1.45, 1, -0.2], [0.85, 0.1, -0.15]], 0.09, solid('#d9a24c')));
    const bag = new THREE.Group(); bag.position.y = -0.75; k.g.add(bag);
    const pear = (f, top = 1.6) => [[0, 0], [0.35, 0.12], [0.85, 0.45], [1.05, 0.95], [0.75, 1.4], [0, 1.55], [-0.75, 1.4], [-1.05, 0.95], [-0.85, 0.45], [-0.35, 0.12]].map(([x, y]) => [x * f, 0.78 + (y - 0.78) * f]);
    const wall = k.tag('detrusor', slab(pear(1.12), '#c05f58', 0, 0.9)), lining = k.tag('lining', slab(pear(0.93), '#f0b7a6', 0.04, 0.5)), urine = k.tag('urine', slab(pear(0.84), '#f2cf4e', 0.08, 0.4, 0.15)); bag.add(wall, lining, urine);
    k.add('urethra', gutter(0.13, 1.1, '#e08f84', 0, -1.35)); k.g.children.at(-1).rotation.z = 0; k.g.children.at(-1).rotation.y = 0;
    const inner = k.add('inner', ring(0.2, 0.075, '#a4433f', 0, -0.85)), outer = k.add('outer', ring(0.24, 0.1, '#7d2f35', 0, -1.32)); inner.rotation.x = outer.rotation.x = PI / 2;
    Object.assign(k.at, { inner: [0.22, -0.85, 0.1], outer: [-0.27, -1.32, 0.1], urethra: [0.06, -1.75, 0.1], ureter: [1.5, 1.2, -0.1] });
    k.flow('', [[-1.7, 1.9, -0.08], [-1.45, 1, -0.08], [-0.85, 0.1, 0]], '#fff0a0', 4, 0.06, 0.15); k.flow('', [[1.7, 1.9, -0.08], [1.45, 1, -0.08], [0.85, 0.1, 0]], '#fff0a0', 4, 0.06, 0.15);
    return (t, s, c) => { const f = Math.cbrt(c.fill / 400) * 0.98; bag.scale.set(f, f, 1); wall.scale.set(1 + 0.12 * (1 - f), 1 + 0.1 * (1 - f), 1); k.at.detrusor = [-1.12 * f, -0.75 + 0.95 * f, 0.05]; k.at.lining = [0.92 * f, -0.75 + 1.05 * f, 0.08]; k.at.urine = [0.1, -0.75 + 0.8 * f, 0.12]; };
  },
  skin(k) {
    const block = (id, y0, y1, color) => k.add(id, box(3.6, y1 - y0, 1.6, color, 0, (y0 + y1) / 2, -0.8));
    block('fat', -1.6, -0.75, FAT); block('dermis', -0.75, 0.75, '#e8a79a'); block('epidermis', 0.75, 1.02, '#c98263'); block('epidermis', 1.02, 1.14, '#f0d3bb');
    for (let i = 0; i < 42; i++) k.add('fat', ball(0.15, solid('#f7e2a6', 0.35), -1.7 + (i % 14) * 0.262, -1.48 + Math.floor(i / 14) * 0.27, -0.02));
    const hair = new THREE.Group(); hair.position.set(0.15, -0.55, 0.04); hair.add(tube([[0, 0, 0], [0.18, 1, 0], [0.33, 1.7, 0.02], [0.5, 2.4, 0.05]], 0.035, solid('#4a2f22'))); k.add('hair', hair);
    k.add('hair', tube([[0.15, -0.55, 0], [0.26, 0, 0], [0.37, 0.75, 0]], 0.1, clear('#a5604c', 0.45)), ball(0.14, solid('#8d4a3c'), 0.14, -0.58, 0.02), blob(0.15, 0.11, 0.1, solid('#f2d06a'), 0.48, 0.35, 0.02), blob(0.1, 0.09, 0.09, solid('#f2d06a'), 0.55, 0.22, 0.04));
    const arr = k.add('erector', mesh(new THREE.CylinderGeometry(0.045, 0.07, 1, 12), solid('#9c3f3f')));
    const duct = [...coil(-1.1, -0.62, 0.05, 0.17, 4, 0.3, 40), [-1.05, 0, 0.05], [-1.08, 0.4, 0.05], ...coil(-1.1, 0.75, 0.04, 0.05, 2, 0.36, 14)]; k.add('sweat', tube(duct, 0.045, solid('#5f9fc4')));
    k.g.children.at(-1).geometry = new THREE.TubeGeometry(curve(duct), 320, 0.045, 10);
    const net = [[RED, 0.05], [BLUE, -0.09]].flatMap(([color, d]) => { const v = [k.add('vessels', tube([[-1.8, -0.7 + d, 0.03], [-0.3, -0.66 + d, 0.05], [1.8, -0.7 + d, 0.03]], 0.05, solid(color)))]; for (const x of [-0.55, 0.85, 1.4]) v.push(k.add('vessels', tube([[x + d, -0.68, 0.04], [x + d * 1.3, 0, 0.05], [x + d * 0.8, 0.5, 0.05], [x, 0.64, 0.05]], 0.032, solid(color)))); return v; });
    k.add('touch', blob(0.09, 0.15, 0.08, solid(NERVE), -1.5, 0.52, 0.03), tube([[-1.5, 0.4, 0.03], [-1.55, -0.2, 0.04], [-1.72, -0.62, 0.04]], 0.022, solid(NERVE)), blob(0.17, 0.12, 0.1, solid('#e8d08a'), 1.6, -0.95, 0.04), tube([[1.13, -0.6, 0.06], [1.12, 0.2, 0.06], [1.05, 0.7, 0.06], [1.1, 0.88, 0.06]], 0.016, solid(NERVE)));
    Object.assign(k.at, { epidermis: [1.6, 0.9, 0.02], dermis: [1.68, 0.2, 0.02], fat: [0.6, -1.3, 0.1], sweat: [-1.1, -0.35, 0.2], hair: [0.52, 1.45, 0.08], erector: [-0.1, 0.05, 0.08], vessels: [0.85, 0, 0.08], touch: [-1.5, 0.52, 0.12] });
    const sweat = k.flow('', [[-1.05, 0, 0.12], [-1.08, 0.5, 0.12], [-1.1, 1.14, 0.12], [-1.1, 1.3, 0.1], [-1.05, 1.75, 0.1]], '#45a8e0', 12, 0.045, 0.2), heat = [-0.55, 0.85, 1.4].map((x) => k.flow('', [[x, 0.65, 0.1], [x, 1.2, 0.1], [x, 2, 0.1]], '#ff7b3d', 7, 0.035, 0.18));
    return (t, s) => {
      const x = s.vitals.stress, wide = 1 + 1.1 * x.heat + 0.5 * x.exercise - 0.6 * x.cold;
      for (const m of net) k.fatten(m, clamp(wide, 0.4, 2.2)); sweat.share = clamp(0.1 + s.vitals.sweat, 0, 1); for (const h of heat) h.share = clamp(0.3 * wide, 0.05, 1);
      const up = clamp(x.cold * 1.6, 0, 1); hair.rotation.z = 0.2 * up; k.stretch(arr, [0.2, -0.25, 0.04], [-0.42 + 0.06 * up, 0.68, 0.04]); arr.scale.x = arr.scale.z = 1 + 0.5 * up;
    };
  },
  joint(k) {
    const long = (s) => (p) => p.map(([a, b]) => [a, b * s]);
    const femur = long(1), top = new THREE.Group(), low = new THREE.Group(), pivot = [0, 0.32]; low.position.set(0, 0.32, 0); k.g.add(low);
    const put = (g, id, ...ms) => { for (const m of ms) g.add(k.tag(id, m)); }; k.g.add(top);
    put(top, 'compact', slab(femur([[-0.33, 2.3], [-0.32, 1.4], [-0.5, 0.85], [-0.62, 0.4], [-0.4, 0.08], [0, 0], [0.42, 0.08], [0.66, 0.42], [0.5, 0.85], [0.32, 1.4], [0.33, 2.3]]), BONE, 0, 0.7));
    put(top, 'spongy', slab([[-0.2, 1.2], [-0.42, 0.75], [-0.5, 0.42], [-0.3, 0.2], [0, 0.14], [0.32, 0.2], [0.54, 0.44], [0.4, 0.8], [0.2, 1.2]], '#dba98a', 0.05, 0.3));
    for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.075 * Math.sqrt(i); put(top, 'spongy', ball(0.032, solid('#a85f4a'), r * Math.cos(a) * 0.85, 0.52 + r * Math.sin(a) * 0.62, 0.075)); }
    put(top, 'marrow', slab([[-0.17, 2.25], [-0.17, 1.4], [0, 1.15], [0.17, 1.4], [0.17, 2.25]], '#eac24e', 0.06, 0.3));
    const cap = (y, s) => tube([[-0.64, y + s * 0.42, 0.02], [-0.42, y + s * 0.06, 0.05], [0, y - s * 0.02, 0.06], [0.44, y + s * 0.06, 0.05], [0.68, y + s * 0.44, 0.02]], 0.055, solid('#a9d3e6', 0.15));
    put(top, 'cartilage', cap(0, 1));
    put(low, 'compact', slab([[-0.66, -0.52], [0, -0.46], [0.66, -0.52], [0.6, -0.85], [0.34, -1.35], [0.28, -2.5], [-0.28, -2.5], [-0.3, -1.35], [-0.58, -0.85]], BONE, 0, 0.7));
    put(low, 'spongy', slab([[-0.52, -0.62], [0, -0.58], [0.52, -0.62], [0.45, -0.88], [0.18, -1.2], [-0.18, -1.2], [-0.44, -0.88]], '#dba98a', 0.05, 0.3)); put(low, 'marrow', slab([[-0.14, -1.25], [0.14, -1.25], [0.13, -2.45], [-0.13, -2.45]], '#eac24e', 0.06, 0.3));
    put(low, 'cartilage', tube([[-0.64, -0.46, 0.03], [0, -0.42, 0.06], [0.64, -0.46, 0.03]], 0.05, solid('#a9d3e6', 0.15)));
    k.add('fluid', shell(blob(0.85, 0.3, 0.42, clear('#8fd0ea', 0.32), 0, 0, -0.05)));
    const cross = k.add('ligament', mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 12), solid('#efe9d8'))), rear = k.add('ligament', mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 12), solid('#efe9d8')));
    const cap2 = k.add('patella', blob(0.14, 0.27, 0.22, solid(BONE), -0.9, 0.35, -0.2)), t1 = k.add('patella', mesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 12), solid('#d9cdb4'))), t2 = k.add('patella', mesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 12), solid('#d9cdb4'))), quad = k.add('patella', blob(0.2, 0.55, 0.22, solid(FLESH), -0.72, 1.75, -0.2));
    return (t, s, c) => {
      const a = c.bend * PI / 180; low.rotation.z = a; low.updateMatrix(); // the shin swings backwards (+x)
      const at = (x, y, z = 0) => { const p = vec([x, y, z]).applyMatrix4(low.matrix); return p.toArray(); }, h = a * 0.5, kx = -0.92 * Math.cos(h) + 0.05, ky = 0.35 - 0.8 * Math.sin(h);
      cap2.position.set(kx, ky, -0.2); cap2.rotation.z = h; const e = [Math.sin(h) * 0.24, Math.cos(h) * 0.24];
      k.stretch(t1, [-0.72, 1.35, -0.2], [kx - e[0], ky + e[1], -0.2]); k.stretch(t2, [kx + e[0], ky - e[1], -0.2], at(-0.5, -1.02, -0.1)); k.stretch(cross, [0.3, 0.12, 0.08], at(-0.3, -0.45, 0.08)); k.stretch(rear, [0.66, 0.6, -0.35], at(0.55, -1, -0.35));
      Object.assign(k.at, { compact: [0.33, 1.75, 0.03], spongy: [0.25, 0.6, 0.1], marrow: [0, 1.8, 0.1], cartilage: [0.52, 0.18, 0.08], fluid: [-0.7, -0.05, 0.2], ligament: [0.66, 0.35, -0.3], patella: [kx, ky, 0] });
    };
  },
  muscle(k) {
    const sx = -1.7, el = [sx, -0.75], arm = new THREE.Group(); arm.position.set(...el, 0); k.g.add(arm);
    k.add('bone', tube([[sx, 1.75, 0], [sx, 1.2, 0], [sx, 0.3, 0], [sx, -0.7, 0]], 0.11, solid(BONE)), ball(0.23, solid(BONE), sx + 0.03, 1.75, 0), ball(0.17, solid(BONE), sx, -0.72, 0));
    arm.add(k.tag('bone', tube([[0.02, -0.1, 0.08], [0.03, -0.9, 0.1], [0, -1.75, 0.08]], 0.07, solid(BONE))), k.tag('bone', tube([[-0.14, 0.12, -0.06], [-0.05, -0.8, -0.08], [-0.03, -1.75, -0.06]], 0.075, solid(BONE))));
    const belly = (id) => k.add(id, ball(1, solid(FLESH, 0.4), 0, 0, 0)), bi = belly('biceps'), tri = belly('triceps'), cord = () => k.add('tendon', mesh(new THREE.CylinderGeometry(0.04, 0.05, 1, 12), solid('#f1e8d6'))), cords = [cord(), cord(), cord(), cord()];
    const load = (m, a, b, ta, tb, base) => { const A = vec(a), B = vec(b), len = A.distanceTo(B), dir = B.clone().sub(A).normalize(), half = len * 0.38, mid = A.clone().add(B).multiplyScalar(0.5), fat = base * Math.sqrt(1.7 / len); m.position.copy(mid); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); m.scale.set(fat, half, fat); k.stretch(ta, a, mid.clone().addScaledVector(dir, -half * 0.93).toArray()); k.stretch(tb, mid.clone().addScaledVector(dir, half * 0.93).toArray(), b); };
    // One sarcomere: thin filaments slide over thick ones without changing length.
    const cx = 1.5, thin = [new THREE.Group(), new THREE.Group()]; k.g.add(...thin);
    for (let r = 0; r < 4; r++) { const y = -0.75 + r * 0.5; k.add('myosin', mesh(new THREE.CapsuleGeometry(0.07, 1.25, 8, 16), solid('#a4384a'), cx, y, 0)); k.g.children.at(-1).rotation.z = PI / 2; for (let i = 0; i < 12; i++) if (i < 5 || i > 6) for (const s of [1, -1]) k.add('myosin', ball(0.045, solid('#d2607a'), cx - 0.62 + i * 0.113, y + s * 0.11, 0.03)); }
    thin.forEach((g, i) => { const s = i ? 1 : -1; for (let r = 0; r < 5; r++) { const m = tube([[0, -1 + r * 0.5, 0], [-s * 0.4, -1 + r * 0.5, 0], [-s * 0.88, -1 + r * 0.5, 0]], 0.035, solid('#3d86c6')); g.add(k.tag('actin', m)); } g.add(k.tag('zline', box(0.06, 2.35, 0.3, '#5a666c', 0, 0, 0))); });
    return (t, s, c) => {
      const shiver = k.still ? 0 : s.vitals.shiver / 100 * Math.sin(t * 60) * 4, a = (c.flex + shiver) * PI / 180, q = c.flex / 130; arm.rotation.z = a; arm.updateMatrix();
      const at = (x, y) => vec([x, y, 0.08]).applyMatrix4(arm.matrix).toArray();
      load(bi, [sx + 0.2, 1.7, 0.08], at(0.1, -0.42), cords[0], cords[1], 0.23); load(tri, [sx - 0.2, 1.55, 0], at(-0.2, 0.18), cords[2], cords[3], 0.23);
      const z = lerp(1.32, 0.95, q); thin[0].position.x = cx - z; thin[1].position.x = cx + z;
      Object.assign(k.at, { biceps: bi.position.toArray(), triceps: tri.position.toArray(), tendon: at(0.1, -0.42), bone: el.concat(0.15), actin: [cx + z - 0.25, -0.5, 0.05], myosin: [cx, 0.25, 0.08], zline: [cx + z, 0.95, 0.1] });
    };
  },
  skull(k) {
    k.view = [1, 0.1, 0.42];
    const names = { frontal: 'Frontal', parietal: 'parietal', temporal: 'temporal', occipital: 'Occipital', zygomatic: 'zygomatic', maxilla: 'maxilla', mandible: 'Mandible' }, tint = { frontal: '#e9d3a4', parietal: '#d9dfc0', temporal: '#e8bfa0', occipital: '#c9c4dc', zygomatic: '#dcb0a8', maxilla: '#c4dbe0', mandible: '#e2d9cc' };
    for (const [id, n] of Object.entries(names)) k.real(id, 'skull', (x) => x.includes(n), { color: tint[id] });
    k.real('', 'skull', (x) => !Object.values(names).some((n) => x.includes(n)) && !x.startsWith('Hyoid')); const jaw = k.meshes.mandible;
    Object.assign(k.at, { frontal: [0.25, 16, 1.6], parietal: [0.6, 16, 0.6], temporal: [0.7, 15.3, 0.75], occipital: [0.35, 15.35, -0.05], zygomatic: [0.55, 15.1, 1.45], maxilla: [0.2, 14.9, 1.75], mandible: [0.35, 14.5, 1.45] });
    const teeth = k.g.children.filter((m) => m.userData.n === 'Lower teeth');
    return (t) => { const a = k.still ? 0 : 0.09 * Math.max(0, Math.sin(t * 1.6)); for (const m of [...jaw, ...teeth]) k.swing(m, [0, 14.95, 0.95], a); };
  },
  spine(k) {
    k.view = [1, 0.03, 0.12];
    k.real('cervical', 'spine', (n) => /cervical|Atlas|Axis/.test(n), { color: '#d9c7e0' }); k.real('thoracic', 'spine', (n) => /thoracic/.test(n), { color: '#ecdcb6' }); k.real('lumbar', 'spine', (n) => /lumbar/.test(n), { color: '#c9dcc0' }); k.real('sacrum', 'spine', (n) => /Sacrum|occyx/.test(n), { color: '#e2bfa6' }); k.real('cord', 'cord', null, { color: NERVE });
    // The source has no separate discs, so pads are set between neighbouring lumbar bodies.
    for (const [y, z] of [[10.17, 0.93], [9.87, 0.95], [9.57, 0.9], [9.28, 0.8]]) k.add('disc', blob(0.25, 0.055, 0.2, solid('#6fb0d0'), 0, y, z));
    Object.assign(k.at, { cervical: [0.25, 14.2, 0.7], thoracic: [0.3, 12.3, 0.45], lumbar: [0.35, 9.98, 0.9], disc: [0.2, 9.57, 1.05], sacrum: [0.4, 8.6, 0.3], cord: [0.05, 13.02, 0.38] });
  },
  ribs(k) {
    k.view = [0.35, 0.05, 1];
    const no = (a) => (n) => /rib/.test(n) && a.some((w) => n.includes(w)) && !/artilage/.test(n);
    k.real('truerib', 'ribs', no(['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh']), { color: '#ecdcb6' }); k.real('falserib', 'ribs', no(['eighth', 'ninth', 'tenth']), { color: '#d9c0a0' }); k.real('floating', 'ribs', no(['eleventh', 'twelfth']), { color: '#c9a58c' });
    k.real('cartilage', 'ribs', (n) => /artilage/.test(n), { color: '#a9cfdc' }); k.real('sternum', 'ribs', (n) => /sternum|Manubrium|Xiphoid/.test(n), { color: '#e6c9a0' }); k.real('', 'spine', (n) => /thoracic/.test(n), { opacity: 0.6 });
    Object.assign(k.at, { sternum: [0, 12.6, 2], truerib: [-1.1, 12.3, 1.3], falserib: [1.15, 11.1, 1.2], floating: [1, 10.4, 0.7], cartilage: [-0.6, 11.83, 2] });
    const moving = ['truerib', 'falserib', 'cartilage', 'sternum'].flatMap((id) => k.meshes[id]);
    return (t, s) => { const a = -0.05 * s.breath * (1 + s.vitals.stress.exercise); for (const m of moving) k.swing(m, [0, m.userData.mid.y + 0.5, 0.3], a); };
  },
  hand(k) {
    const r = (id, f, color) => k.real(id, 'b-hand', (n) => n.startsWith('Right') && f(n), { color });
    r('wrist', (n) => /wrist/.test(n), '#c9dcc0'); r('thumb', (n) => /first/.test(n), '#e8bfa0'); r('palm', (n) => /metacarpal/.test(n) && !/first/.test(n), '#ecdcb6'); r('fingers', (n) => /finger/.test(n), '#c4dbe0');
    Object.assign(k.at, { wrist: [-2.55, 7.95, 1.3], thumb: [-2.9, 7.78, 1.45], palm: [-2.62, 7.5, 1.35], fingers: [-2.67, 7, 1.6] });
  },
  foot(k) {
    k.view = [1, 0.25, 0.15];
    const r = (id, f, color) => k.real(id, 'b-foot', (n) => n.startsWith('Right') && f(n), { color });
    r('heel', (n) => /calcaneus/.test(n), '#e8bfa0'); r('talus', (n) => /talus/.test(n), '#c9dcc0'); r('mid', (n) => /cuneiform|navicular|cuboid/.test(n), '#d9c7e0'); r('meta', (n) => /metatarsal/.test(n), '#ecdcb6'); r('toes', (n) => /toe/.test(n), '#c4dbe0');
    Object.assign(k.at, { heel: [-0.6, -0.45, 0.45], talus: [-0.55, -0.1, 0.75], mid: [-0.65, -0.25, 1.15], meta: [-0.75, -0.35, 1.55], toes: [-0.9, -0.6, 2.1] });
    k.flow('', [[-0.5, 0.35, 0.75], [-0.55, 0, 0.75], [-0.6, -0.3, 0.6], [-0.65, -0.65, 0.4]], '#d1491c', 7, 0.025, 0.25); k.flow('', [[-0.5, 0.35, 0.75], [-0.55, 0, 0.8], [-0.65, -0.2, 1.2], [-0.8, -0.45, 1.75], [-0.85, -0.65, 2]], '#d1491c', 10, 0.025, 0.2);
  },
  pelvis(k) {
    k.view = [0.25, 0.2, 1]; k.real('ilium', 'pelvis'); k.real('sacrum', 'spine', (n) => /Sacrum|occyx/.test(n), { color: '#c9dcc0' }); k.real('', 'b-leg', (n) => /femur/.test(n), { opacity: 0.25, shell: true });
    k.add('pubis', blob(0.05, 0.14, 0.1, solid('#a9cfdc'), 0, 7.95, 1.22)); for (const s of [1, -1]) { k.add('socket', shell(ball(0.26, clear('#3d86c6', 0.35), s * 0.88, 8.12, 0.8))); k.add('ischium', shell(blob(0.17, 0.2, 0.2, clear('#d1791c', 0.35), s * 0.55, 7.68, 0.45))); }
    k.frame = [[-1.5, 7.3, 0], [1.5, 9.7, 1.4]]; Object.assign(k.at, { ilium: [1.15, 9.25, 0.7], sacrum: [0, 8.9, 0.6], pubis: [0, 7.95, 1.3], socket: [-0.9, 8.15, 1.05], ischium: [0.55, 7.6, 0.6] });
    k.flow('', [[0, 9.6, 0.7], [0, 9, 0.5], [0.45, 8.8, 0.45], [0.85, 8.3, 0.75], [1.15, 7.9, 0.75], [1.05, 7.3, 0.8]], '#d1491c', 10, 0.04, 0.2); k.flow('', [[0, 9.6, 0.7], [0, 9, 0.5], [-0.45, 8.8, 0.45], [-0.85, 8.3, 0.75], [-1.15, 7.9, 0.75], [-1.05, 7.3, 0.8]], '#d1491c', 10, 0.04, 0.2);
  },
  node(k) {
    const bean = (f) => [[0, 1.25], [-0.85, 1.1], [-1.45, 0.45], [-1.5, -0.35], [-1, -1.05], [-0.1, -1.25], [0.8, -1], [1.15, -0.5], [0.85, 0], [1.15, 0.5], [0.8, 1]].map(([x, y]) => [x * f, y * f]);
    k.add('capsule', slab(bean(1), '#e9d6b0', 0, 0.8)); k.add('paracortex', slab(bean(0.92), '#b7cf9f', 0.04, 0.5)); k.add('medulla', slab(bean(0.92).map(([x, y]) => [x * 0.48 + 0.3, y * 0.5]), '#d88f86', 0.09, 0.4));
    for (const [x, y] of [[0.3, 0.9], [-0.35, 0.92], [-0.95, 0.62], [-1.15, 0.02], [-0.95, -0.55], [-0.4, -0.92], [0.3, -0.92]]) k.add('follicle', blob(0.2, 0.2, 0.1, solid('#7d9fd0'), x, y, 0.09), blob(0.1, 0.1, 0.06, solid('#d5e2f5'), x, y, 0.17));
    const into = [[[-1.2, 1.9], [-0.8, 1.45], [-0.6, 1.15], [-0.65, 0.65]], [[-2.35, 0.6], [-1.85, 0.4], [-1.4, 0.3], [-0.75, 0.25]], [[-2.2, -0.95], [-1.7, -0.75], [-1.25, -0.55], [-0.6, -0.35]]].map((p) => p.map(([x, y], i) => [x, y, i > 2 ? 0.15 : -0.1]));
    for (const p of into) k.add('afferent', shell(mesh(new THREE.TubeGeometry(curve(p.slice(0, 3)), 30, 0.13, 14), clear('#7fb56f', 0.55))));
    k.add('efferent', shell(mesh(new THREE.TubeGeometry(curve([[0.8, 0, -0.05], [1.5, -0.05, -0.1], [2.4, -0.3, -0.1]]), 30, 0.17, 14), clear('#5f9b57', 0.6))));
    for (let i = 0; i < 5; i++) k.add('medulla', blob(0.12, 0.1, 0.08, solid('#f2e2f0'), 0.1 + 0.28 * Math.cos(i * 1.26), 0.42 * Math.sin(i * 1.26), 0.14));
    const germ = new THREE.CapsuleGeometry(0.035, 0.09, 6, 10); for (const p of into) { k.flow('germs', p, '#2f9e44', 5, 1, 0.12, germ); k.flow('', p.map(([x, y, z]) => [x, y + 0.05, z + 0.03]), '#f5f0d0', 8, 0.04, 0.12); }
    k.flow('', [[0.35, 0.1, 0.2], [0.8, 0, 0.2], [1.5, -0.05, 0.1], [2.4, -0.3, 0.1]], '#f5f0d0', 14, 0.045, 0.14);
    Object.assign(k.at, { capsule: [0.85, 0.98, 0.03], paracortex: [-0.62, 0.32, 0.1], follicle: [-0.35, 0.92, 0.2], medulla: [0.3, -0.3, 0.18], afferent: [-1.95, 0.45, 0], efferent: [1.8, -0.1, 0.05], germs: [-1.75, -0.78, 0.05] });
  },
  immune(k) {
    k.skin(); k.real('', 'ribs', null, { opacity: 0.16, shell: true }); k.real('thymus', 'thymus'); k.real('spleen', 'spleen'); k.real('duct', 'lymph', (n) => /duct/.test(n), { color: '#3f8f4a' }); k.real('', 'lymph', (n) => /nodes/.test(n)); k.real('', 'heart', null, { opacity: 0.5 });
    k.add('cortex', blob(0.13, 0.2, 0.05, solid('#b88fc0'), 0.02, 12.95, 1.6)); k.add('red', shell(blob(0.18, 0.25, 0.12, clear('#d02c36', 0.5), 0.9, 10.85, 1.3)));
    for (const [x, y] of [[0.84, 10.95], [0.95, 10.8], [0.85, 10.72]]) k.add('white', ball(0.045, solid('#f4ecf7'), x, y, 1.42));
    k.frame = [[-1.7, 9.9, 0], [1.7, 14, 1.8]]; Object.assign(k.at, { thymus: [-0.12, 13.15, 1.5], cortex: [0.05, 12.9, 1.65], spleen: [1.05, 11.05, 1], red: [0.98, 10.65, 1.4], white: [0.84, 10.95, 1.45], duct: [0.05, 11.6, 0.6] });
    k.flow('', [[0.02, 12.9, 1.68], [0.4, 12.4, 1.7], [0.6, 11.6, 1.6], [0.88, 10.95, 1.45]], '#4f6fc8', 10, 0.04, 0.15);
  },
  female(k) {
    k.real('uterus', 'female', (n) => n === 'Uterus', { opacity: 0.5, shell: true }); k.real('tube', 'female', (n) => /tube/.test(n)); k.real('ovary', 'female', (n) => /ovary/.test(n), { color: '#eac5b0' });
    k.add('lining', blob(0.1, 0.17, 0.08, solid('#c23b4e'), 0, 8.52, 0.98)); k.add('cervix', shell(blob(0.075, 0.1, 0.075, clear('#8a5fb0', 0.45), 0, 8.11, 0.76)));
    Object.assign(k.at, { ovary: [0.46, 8.52, 0.8], tube: [-0.35, 8.76, 0.9], uterus: [-0.15, 8.6, 1.1], lining: [0.02, 8.52, 1.08], cervix: [0, 8.12, 0.92] });
    k.flow('', [[0.5, 8.58, 0.8], [0.555, 8.68, 0.85], [0.47, 8.765, 0.9], [0.32, 8.775, 0.95], [0.16, 8.71, 1.02], [0.04, 8.58, 1.1]], '#ffd21f', 2, 0.022, 0.08);
  },
  male(k) {
    k.add('capsule', slab(oval(0, -0.4, 1.05, 1.3), '#ece4da', 0, 0.8), slab(oval(0, -0.4, 0.96, 1.2), '#d9a08e', 0.04, 0.5));
    for (let i = 0; i < 7; i++) {
      const hub = [0.6, -0.35];
      const e = [-0.02 - 0.76 * Math.cos((i - 3) * 0.5), -0.4 + 1.03 * Math.sin((i - 3) * 0.5)], pts = Array.from({ length: 34 }, (_, j) => { const u = j / 33, w = 0.12 * Math.sin(u * PI) * (j % 2 ? 1 : -1), dx = e[0] - hub[0], dy = e[1] - hub[1], l = Math.hypot(dx, dy); return [hub[0] + dx * u - dy / l * w, hub[1] + dy * u + dx / l * w, 0.1 + 0.03 * (j % 3)]; });
      const m = k.add('tubules', tube(pts, 0.03, solid(i % 2 ? '#f0cfa0' : '#e6b989'))); m.geometry = new THREE.TubeGeometry(curve(pts), 220, 0.032, 8);
      if (i < 6) k.add('leydig', ball(0.055, solid('#d1791c'), lerp(hub[0], e[0], 0.82), lerp(hub[1], e[1], 0.82) + 0.18, 0.12));
    }
    const epi = [[0.3, 0.85, 0.1], [0.75, 0.7, 0.1], [1.1, 0.2, 0.05], [1.25, -0.5, 0], [1.05, -1.25, 0], [0.75, -1.55, 0]]; k.add('epididymis', taper(curve(epi), 0.24, 0.11, solid('#c98f6f')));
    const vas = [[0.75, -1.55, 0], [1.2, -1.6, -0.1], [1.5, -0.9, -0.15], [1.45, 0.5, -0.15], [1, 1.5, -0.1], [0.8, 2.2, -0.1]]; k.add('vas', tube(vas, 0.075, solid('#e8dcc8')));
    k.add('vessels', tube([[0.25, 2.2, 0], [0.2, 1.5, 0], [0.25, 0.85, 0]], 0.07, solid(RED))); const vein = coil(0.23, 0.85, 0, 0.17, 6, 1.35, 70), wrap = k.add('vessels', tube(vein, 0.045, solid(BLUE))); wrap.geometry = new THREE.TubeGeometry(curve(vein), 260, 0.045, 8);
    Object.assign(k.at, { capsule: [-1, -0.75, 0.03], tubules: [-0.4, -0.3, 0.15], epididymis: [1.2, -0.3, 0.15], vas: [1.38, 0.8, 0], vessels: [0.1, 1.6, 0.2] });
    k.flow('', [[-0.4, -0.38, 0.2], [0.6, -0.35, 0.2], [0.55, 0.5, 0.25], [0.75, 0.7, 0.32], [1.1, 0.2, 0.28], [1.25, -0.5, 0.2], [1.05, -1.25, 0.14], ...vas.map(([x, y, z]) => [x, y, z + 0.1])], '#4fb0e0', 24, 0.032, 0.05);
  },
};

// The parts of the ear that hide inside the head, at body scale, for each side (the source model has none).
export function earPiece(side) {
  const list = [new THREE.TubeGeometry(curve([[0.36, 0, 0], [0.2, 0.01, 0], [0.06, 0, 0]]), 20, 0.035, 10), new THREE.TubeGeometry(cochleaPath(0, 0, 0), 120, 0.1, 8).scale(0.13, 0.13, 0.13).translate(-0.1, -0.04, 0.03)];
  for (const [x, y] of [[0, 0.6], [0, -0.9], [PI / 2, 0]]) list.push(new THREE.TorusGeometry(0.06, 0.012, 8, 30).rotateX(x).rotateY(y).translate(-0.02, 0.08, -0.01));
  const geo = mergeGeometries(list); if (side < 0) geo.rotateY(PI);
  return geo;
}

export function createAnatomyView({ renderer, stage, environment, groups, still, onPick }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100), lamp = new THREE.DirectionalLight('#fff6ea', 2.1), controls = new OrbitControls(camera, renderer.domElement);
  scene.environment = environment; scene.environmentIntensity = 0.6; scene.add(lamp, lamp.target); Object.assign(controls, { enableDamping: true, enabled: false, minDistance: 2, maxDistance: 40 });
  const layer = document.createElement('div'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); layer.id = 'callouts'; layer.setAttribute('aria-hidden', 'true'); layer.hidden = true; layer.append(svg); stage.append(layer);
  const up = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), M = new THREE.Matrix4(), I = new THREE.Quaternion(), ONE = new THREE.Vector3(1, 1, 1), tilt = new THREE.Vector3(1, 0.4, 0.3).normalize(), hue = new THREE.Color(), hue2 = new THREE.Color(), ray = new THREE.Raycaster();
  let k = null, tick, tags = [], lit = [], t = 0, w = 0, h = 0, sorted = false;

  function kit() {
    const g = new THREE.Group(), flows = [];
    return {
      g, flows, at: {}, meshes: {}, still, view: [0.18, 0.1, 1],
      tag(id, o) { o.traverse((m) => { if (m.isMesh) { m.userData.part ??= id; (this.meshes[id] ??= []).push(m); } }); return o; },
      add(id, ...ms) { for (const m of ms) g.add(this.tag(id, m)); return ms.at(-1); },
      stretch(m, a, b) { A.set(...a); B.set(...b); m.position.copy(A).add(B).multiplyScalar(0.5); B.sub(A); m.scale.y = B.length(); m.quaternion.setFromUnitVectors(up, B.normalize()); },
      fatten(m, f) { const p = m.geometry.attributes.position, n = m.geometry.attributes.normal; m.userData.rest ??= p.array.slice(); if (Math.abs((m.userData.f ?? 1) - f) < 0.02) return; m.userData.f = f; const r = m.geometry.parameters.radius * (f - 1); for (let i = 0; i < p.array.length; i++) p.array[i] = m.userData.rest[i] + n.array[i] * r; p.needsUpdate = true; },
      swing(m, pivot, a) { A.set(...pivot); I.setFromAxisAngle(B.set(1, 0, 0), a); m.position.copy(m.userData.home).sub(A).applyQuaternion(I).add(A); m.quaternion.copy(m.userData.turn).premultiply(I); },
      // Beads that travel along a path. `share` thins them out, `speed` is in path lengths per second and may be negative.
      flow(id, pts, color, n, r, speed, geo) { const f = new THREE.InstancedMesh(geo ?? new THREE.SphereGeometry(r, 12, 8), new THREE.MeshStandardMaterial({ color, roughness: 0.4, emissive: color, emissiveIntensity: 0.25 }), n); f.frustumCulled = false; Object.assign(f, { path: curve(pts), share: 1, speed, phase: 0, max: n }); f.userData.part = id; (this.meshes[id] ??= []).push(f); g.add(f); flows.push(f); return f; },
      // Pieces of the body model itself, in body coordinates.
      real(id, group, filter, { color, opacity, shell: hollow, grow = 1 } = {}) {
        return groups[group].pieces.filter((p) => !filter || filter(p.n)).map((p) => {
          const m = new THREE.Mesh(p.mesh.geometry, new THREE.MeshPhysicalMaterial({ color: color ?? groups[group].base, roughness: 0.45, clearcoat: 0.15, ...(opacity ? { transparent: true, opacity, depthWrite: false } : {}) }));
          m.position.copy(p.mesh.position).multiplyScalar(grow).add(p.rest); m.quaternion.copy(p.mesh.quaternion); m.scale.copy(p.mesh.scale).multiplyScalar(grow);
          Object.assign(m.userData, { shared: true, n: p.n, mid: p.rest, home: m.position.clone(), turn: m.quaternion.clone(), scale: m.scale.clone(), y: m.position.y }); if (hollow) shell(m);
          this.add(id, m); return m;
        });
      },
      skin() { const p = groups.skin.pieces[0], m = new THREE.Mesh(p.mesh.geometry, glass('#6fa6bd', { strength: 0.5, base: 0.02 })); m.position.copy(p.mesh.position).add(p.rest); m.quaternion.copy(p.mesh.quaternion); m.scale.copy(p.mesh.scale); m.userData.shared = true; m.renderOrder = 6; g.add(shell(m)); },
    };
  }
  function clearModel() {
    if (!k) return;
    scene.remove(k.g); k.g.traverse((o) => { if (!o.userData.shared) o.geometry?.dispose(); o.material?.dispose(); if (o.isInstancedMesh) o.dispose(); });
    k = null; tags = []; layer.replaceChildren(svg); svg.replaceChildren();
  }
  function frame() {
    const edge = labelWidth(), box = k.box, size = box.getSize(A), tan = Math.tan(camera.fov * PI / 360), room = Math.max(0.3, (w - 2 * edge) / w);
    const dir = B.set(...k.view).normalize(), wide = Math.abs(dir.z) * size.x + Math.abs(dir.x) * size.z, d = Math.max(size.y / 2 / tan / 0.9, wide / 2 / tan / camera.aspect / room) + Math.min(size.z, size.x) * 0.3;
    box.getCenter(controls.target); camera.position.copy(controls.target).addScaledVector(dir, d); controls.minDistance = d * 0.25; controls.maxDistance = d * 2.2; camera.near = d / 50; camera.far = d * 6; camera.updateProjectionMatrix(); controls.update(); sorted = false;
  }
  const labelWidth = () => clamp(w * 0.2, 74, 150);
  function light(ids) {
    lit = ids;
    for (const [id, list] of Object.entries(k.meshes)) for (const m of list) { const on = id !== '' && ids.includes(id), mat = m.material; if (!mat.emissive) continue; m.userData.glow ??= [mat.emissive.clone(), mat.emissiveIntensity, mat.opacity]; const [e, i, o] = m.userData.glow; if (on) { mat.emissive.set('#ff9d1e'); mat.emissiveIntensity = 0.42; if (mat.transparent) mat.opacity = Math.min(0.85, o + 0.2); } else { mat.emissive.copy(e); mat.emissiveIntensity = i; mat.opacity = o; } }
    for (const l of tags) l.el.classList.toggle('on', ids.includes(l.id));
  }
  function resize() { if (w === stage.clientWidth && h === stage.clientHeight) return; w = stage.clientWidth; h = stage.clientHeight; camera.aspect = w / h; svg.setAttribute('viewBox', `0 0 ${w} ${h}`); frame(); }
  // Names stand in two columns, ordered by height so the leader lines do not cross.
  function sortTags() {
    const list = [...tags].sort((a, b) => a.x - b.x), half = Math.ceil(list.length / 2);
    [list.slice(0, half), list.slice(half)].forEach((col, side) => { col.sort((a, b) => a.y - b.y); const gap = Math.min(h / (col.length + 0.4), 92), top = clamp(col.reduce((s, l) => s + l.y, 0) / col.length - gap * (col.length - 1) / 2, 40, Math.max(40, h - 60 - gap * (col.length - 1))); col.forEach((l, i) => { l.side = side; l.ly = top + i * gap; l.el.className = side ? 'right' : 'left'; l.el.classList.toggle('on', lit.includes(l.id)); l.el.style.top = `${l.ly}px`; }); });
    sorted = true;
  }
  controls.addEventListener('end', () => { sorted = false; });
  function drawTags() {
    const edge = labelWidth(); layer.style.setProperty('--w', `${edge}px`);
    for (const l of tags) { A.set(...k.at[l.id]).applyMatrix4(k.g.matrixWorld).project(camera); l.x = (A.x + 1) / 2 * w; l.y = (1 - A.y) / 2 * h; }
    if (!sorted) sortTags();
    for (const l of tags) { const x = l.side ? w - edge : edge; l.line.setAttribute('points', `${x},${l.ly} ${l.side ? x - 10 : x + 10},${l.ly} ${l.x},${l.y}`); l.dot.setAttribute('cx', l.x); l.dot.setAttribute('cy', l.y); const on = l.el.classList.contains('on'); l.line.classList.toggle('on', on); l.dot.classList.toggle('on', on); }
  }
  return {
    get id() { return k?.id; },
    open(id, c, vitals) {
      clearModel(); k = kit(); k.id = id; tick = BUILD[id](k); scene.add(k.g); this.animate(0, { vitals, beat: 0, atrial: 0, breath: 0, beatPhase: 0, breathPhase: 0 }, c);
      k.g.updateMatrixWorld(true);
      k.box = k.frame ? new THREE.Box3(vec(k.frame[0]), vec(k.frame[1])) : new THREE.Box3().setFromObject(k.g);
      for (const [part, [name]] of Object.entries(ANATOMY[id].parts)) {
        k.at[part] ??= new THREE.Box3().setFromObject(k.meshes[part][0]).getCenter(new THREE.Vector3()).toArray();
        const el = document.createElement('button'); el.type = 'button'; el.tabIndex = -1; el.textContent = name; el.onclick = () => onPick(part);
        const line = document.createElementNS(svg.namespaceURI, 'polyline'), dot = document.createElementNS(svg.namespaceURI, 'circle'); dot.setAttribute('r', 3.5); svg.append(line, dot); layer.append(el); tags.push({ id: part, el, line, dot });
      }
      layer.hidden = false; controls.enabled = true; w = 0; resize(); light([]);
    },
    close() { clearModel(); layer.hidden = true; controls.enabled = false; },
    light, reset() { frame(); },
    pick(x, y) {
      ray.setFromCamera(new THREE.Vector2(x, y), camera);
      const hits = ray.intersectObject(k.g, true).filter((q) => q.object.userData.part), hit = hits.find((q) => !q.object.userData.shell) ?? hits[0];
      if (hit) onPick(hit.object.userData.part);
    },
    animate(dt, live, c) {
      t += dt; tick?.(t, live, c);
      for (const f of k.flows) {
        f.phase += f.speed * (still ? 0 : dt); f.count = Math.max(1, Math.round(f.max * clamp(f.share, 0, 1)));
        for (let i = 0; i < f.count; i++) { const u = ((i / f.count + f.phase) % 1 + 1) % 1; f.path.getPointAt(u, A); I.setFromAxisAngle(tilt, i * 1.3); f.setMatrixAt(i, M.compose(A, I, ONE)); if (f.fade) f.setColorAt(i, hue.set(f.fade[0]).lerp(hue2.set(f.fade[1]), u * (f.hue ?? 1))); }
        f.instanceMatrix.needsUpdate = true; if (f.instanceColor) { f.instanceColor.needsUpdate = true; f.material.color.set('#fff'); f.material.emissiveIntensity = 0; }
      }
    },
    render(dt, live, c) {
      resize(); this.animate(dt, live, c); controls.update();
      lamp.position.copy(camera.position).add(A.set(2, 3, 0).applyQuaternion(camera.quaternion)); lamp.target.position.copy(controls.target);
      renderer.render(scene, camera); drawTags();
    },
  };
}
