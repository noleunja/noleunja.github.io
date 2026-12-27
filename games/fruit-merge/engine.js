export const WIDTH = 400;
export const HEIGHT = 600;
export const DROP_Y = 52;
export const LINE_Y = 104;
export const DROPPABLE = 5;

export const FRUITS = [
  { emoji: '🍒', r: 15, color: '#f05a6e' },
  { emoji: '🍓', r: 20, color: '#ff7b7b' },
  { emoji: '🍇', r: 26, color: '#a678e8' },
  { emoji: '🍊', r: 31, color: '#ffab3d' },
  { emoji: '🍋', r: 37, color: '#ffe066' },
  { emoji: '🍎', r: 44, color: '#ff5a4f' },
  { emoji: '🍐', r: 51, color: '#cfe67a' },
  { emoji: '🍑', r: 58, color: '#ffb59b' },
  { emoji: '🍍', r: 66, color: '#ffd04d' },
  { emoji: '🍈', r: 75, color: '#b8e08a' },
  { emoji: '🍉', r: 86, color: '#5cc26a' },
].map((fruit, index) => ({ ...fruit, points: ((index + 1) * (index + 2)) / 2 }));

const GRAVITY = 1500;
const SUBSTEPS = 8;
const MAX_MOVE = 3.5;
const GAME_OVER_SECONDS = 2;

export function createWorld() {
  return { bodies: [], score: 0, danger: 0, over: false, nextId: 1 };
}

export function clampX(kind, x) {
  const { r } = FRUITS[kind];
  return Math.min(WIDTH - r, Math.max(r, x));
}

export function drop(world, kind, x) {
  const body = { id: world.nextId++, kind, r: FRUITS[kind].r, x: clampX(kind, x), y: DROP_Y, age: 0 };
  body.px = body.x;
  body.py = body.y;
  world.bodies.push(body);
  return body;
}

function integrate(bodies, h) {
  for (const b of bodies) {
    let vx = (b.x - b.px) * 0.998;
    let vy = (b.y - b.py) * 0.998;
    // Keeps a merge that lands inside its neighbours from launching them.
    const speed = Math.hypot(vx, vy);
    if (speed > MAX_MOVE) { vx *= MAX_MOVE / speed; vy *= MAX_MOVE / speed; }
    b.px = b.x;
    b.py = b.y;
    b.x += vx;
    b.y += vy + GRAVITY * h * h;
  }
}

function collide(bodies) {
  for (let i = 0; i < bodies.length; i++) {
    const a = bodies[i];
    for (let j = i + 1; j < bodies.length; j++) {
      const b = bodies[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const min = a.r + b.r;
      const distSq = dx * dx + dy * dy;
      if (distSq >= min * min) continue;
      const dist = Math.sqrt(distSq) || 0.01;
      const push = (min - dist) / dist;
      const share = (b.r * b.r) / (a.r * a.r + b.r * b.r);
      a.x -= dx * push * share;
      a.y -= dy * push * share;
      b.x += dx * push * (1 - share);
      b.y += dy * push * (1 - share);
    }
  }
  for (const b of bodies) {
    if (b.x < b.r) b.x = b.r;
    if (b.x > WIDTH - b.r) b.x = WIDTH - b.r;
    if (b.y < b.r) b.y = b.r;
    if (b.y > HEIGHT - b.r) {
      b.y = HEIGHT - b.r;
      b.px += (b.x - b.px) * 0.15;
    }
  }
}

function merge(world) {
  const { bodies } = world;
  for (let i = 0; i < bodies.length; i++) {
    const a = bodies[i];
    for (let j = i + 1; j < bodies.length; j++) {
      const b = bodies[j];
      if (a.kind !== b.kind) continue;
      const reach = a.r + b.r + 0.5;
      if ((b.x - a.x) ** 2 + (b.y - a.y) ** 2 > reach * reach) continue;
      bodies.splice(j, 1);
      bodies.splice(i, 1);
      const kind = a.kind + 1;
      if (kind < FRUITS.length) {
        world.score += FRUITS[kind].points;
        const x = clampX(kind, (a.x + b.x) / 2);
        const y = Math.min(HEIGHT - FRUITS[kind].r, (a.y + b.y) / 2);
        bodies.push({ id: world.nextId++, kind, r: FRUITS[kind].r, x, y, px: x, py: y, age: 1 });
      } else {
        world.score += FRUITS[a.kind].points * 2;
      }
      return true;
    }
  }
  return false;
}

export function step(world, dt) {
  if (world.over) return;
  const h = dt / SUBSTEPS;
  for (let s = 0; s < SUBSTEPS; s++) {
    integrate(world.bodies, h);
    collide(world.bodies);
    while (merge(world));
  }
  let above = false;
  for (const b of world.bodies) {
    b.age += dt;
    // Only settled fruit counts, so a fresh drop passing the line is fine.
    if (b.age > 1 && b.y - b.r < LINE_Y) above = true;
  }
  world.danger = above ? world.danger + dt : 0;
  if (world.danger >= GAME_OVER_SECONDS) world.over = true;
}
