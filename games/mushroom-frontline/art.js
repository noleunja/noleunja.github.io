import { BASE_X, FIELD_WIDTH } from './engine.js?v=impact';

const INK = '#281929';
const PALETTES = [
  ['#e46a76', '#963b61', '#ff9a88', '#ffe0a6'],
  ['#779b83', '#435a63', '#b9cb92', '#e3dbac'],
  ['#add776', '#5c8359', '#d5ef9e', '#fff2a5'],
  ['#e7a358', '#a45658', '#ffcc79', '#ffedb1'],
  ['#bd9ee9', '#775fa8', '#e4bdff', '#fff0c9']
];

function box(context, color, x, y, w, h) {
  context.fillStyle = color;
  context.fillRect(x, y, w, h);
}

function polygon(context, color, points) {
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(...points[0]);
  for (const point of points.slice(1)) context.lineTo(...point);
  context.closePath();
  context.fill();
}

function sprite(width, height, design) {
  const surface = document.createElement('canvas');
  surface.width = width;
  surface.height = height;
  design(surface.getContext('2d'));
  return surface;
}

function mushroom(kind) {
  const [cap, shade, light, accent] = PALETTES[kind];
  return sprite(37, 36, c => {
    box(c, INK, 11, 26, 16, 7);
    box(c, INK, 10, 32, 7, 3);
    box(c, INK, 21, 32, 8, 3);
    box(c, '#b77669', 12, 31, 4, 2);
    box(c, '#b77669', 23, 31, 4, 2);
    box(c, '#945d6b', 10, 20, 17, 9);
    box(c, '#f0b384', 12, 18, 15, 12);
    box(c, '#ffdba6', 12, 19, 13, 8);
    box(c, '#ffedbb', 14, 19, 7, 3);
    box(c, INK, 17, 23, 2, 3);
    box(c, INK, 23, 23, 2, 3);
    box(c, '#f28e78', 14, 26, 3, 1);
    box(c, '#b96d64', 21, 27, 3, 1);
    polygon(c, INK, [[3,19],[3,14],[6,14],[6,10],[9,10],[9,7],[13,7],[13,5],[24,5],[24,7],[28,7],[28,10],[31,10],[31,14],[34,14],[34,20],[31,20],[31,22],[8,22],[8,20],[3,20]]);
    polygon(c, cap, [[5,18],[5,15],[8,15],[8,11],[11,11],[11,8],[15,8],[15,7],[23,7],[23,9],[27,9],[27,12],[30,12],[30,16],[32,16],[32,19],[29,19],[29,20],[9,20],[9,18]]);
    box(c, shade, 8, 17, 23, 3);
    box(c, light, 11, 11, 4, 3);
    box(c, light, 16, 8, 6, 2);
    box(c, accent, 16, 10, 5, 4);
    box(c, accent, 23, 13, 4, 4);
    box(c, accent, 8, 15, 3, 2);

    if (kind === 0) {
      polygon(c, INK, [[26,29],[29,26],[29,20],[33,16],[35,15],[35,24],[31,28],[31,32],[27,32]]);
      polygon(c, '#d4e7ee', [[30,25],[31,20],[34,17],[34,23],[32,25]]);
      box(c, '#f6c76c', 28, 27, 5, 2);
      box(c, '#b24765', 11, 29, 13, 2);
    }
    if (kind === 1) {
      polygon(c, INK, [[22,21],[29,19],[36,22],[35,29],[31,34],[27,34],[23,30]]);
      polygon(c, '#b58861', [[24,23],[29,21],[34,23],[33,29],[30,32],[28,32],[25,29]]);
      polygon(c, '#516b73', [[26,24],[29,23],[32,24],[31,29],[29,31],[27,29]]);
      box(c, '#e9c885', 28, 25, 3, 3);
      box(c, '#c7bd91', 5, 17, 12, 2);
    }
    if (kind === 2) {
      polygon(c, INK, [[26,19],[30,20],[34,23],[34,29],[31,33],[27,34],[27,31],[30,29],[31,24],[26,22]]);
      polygon(c, '#f0b973', [[27,20],[31,22],[33,25],[32,30],[29,32],[28,32],[30,29],[31,24],[27,22]]);
      box(c, '#ffe3a3', 28, 26, 9, 1);
      box(c, '#e6f59c', 34, 25, 2, 3);
      box(c, '#618e66', 10, 29, 12, 2);
    }
    if (kind === 3) {
      box(c, INK, 23, 22, 14, 10);
      box(c, '#6e5567', 24, 23, 12, 7);
      box(c, '#ad7f78', 24, 23, 10, 2);
      box(c, '#deac6d', 32, 23, 2, 7);
      box(c, '#38223a', 35, 25, 2, 3);
      box(c, '#713f53', 11, 29, 12, 2);
    }
    if (kind === 4) {
      box(c, INK, 29, 18, 4, 16);
      box(c, '#a87a75', 30, 20, 2, 13);
      box(c, '#f1cef9', 29, 17, 4, 4);
      box(c, '#fff0be', 30, 15, 2, 8);
      box(c, '#fff0be', 27, 18, 8, 2);
      box(c, '#f8e9dd', 18, 28, 6, 3);
    }
  });
}

function shadow(kind) {
  const armor = ['#705081', '#5b547a', '#836b9d', '#724269'][kind];
  const highlight = ['#a787aa', '#877fa6', '#ad91bc', '#bb7195'][kind];
  return sprite(37, 36, c => {
    polygon(c, '#211727', [[4,29],[4,23],[8,19],[8,14],[12,10],[25,10],[30,14],[30,19],[34,24],[34,31],[30,33],[9,33]]);
    polygon(c, armor, [[7,28],[7,24],[11,20],[11,15],[15,12],[24,12],[28,16],[28,20],[31,24],[31,29],[28,31],[10,31]]);
    box(c, '#453250', 7, 27, 24, 4);
    box(c, highlight, 12, 14, 11, 4);
    box(c, highlight, 10, 19, 5, 3);
    box(c, '#2c2035', 13, 20, 15, 6);
    box(c, '#ff9da5', 16, 21, 4, 2);
    box(c, '#ffbdad', 23, 21, 3, 2);
    box(c, '#35233f', 10, 30, 5, 5);
    box(c, '#35233f', 24, 30, 6, 5);
    if (kind !== 1) {
      polygon(c, '#382541', [[10,16],[8,7],[11,6],[16,12],[24,12],[29,6],[31,7],[30,17]]);
      box(c, highlight, 10, 8, 2, 4);
      box(c, highlight, 28, 8, 2, 4);
    }
    if (kind === 1 || kind === 3) {
      box(c, '#c282a4', 10, 17, 3, 10);
      box(c, '#c282a4', 27, 17, 3, 10);
      polygon(c, '#3a2746', [[27,25],[33,20],[36,22],[36,28],[31,32],[28,31]]);
      box(c, highlight, 31, 23, 4, 4);
    }
    if (kind === 2) {
      box(c, '#dd9bba', 30, 17, 3, 14);
      box(c, '#ffafd7', 28, 15, 7, 5);
      box(c, '#ffe1b9', 30, 15, 2, 2);
    }
    if (kind === 3) {
      polygon(c, '#f5ac9a', [[11,8],[15,11],[18,6],[22,11],[27,8],[26,15],[12,15]]);
      box(c, '#ffdc9e', 17, 11, 3, 3);
    }
  });
}

function fort(friend) {
  const dark = friend ? '#385253' : '#382744';
  const face = friend ? '#58716b' : '#62425f';
  const edge = friend ? '#92a986' : '#a2728a';
  const jewel = friend ? '#ffd785' : '#ff889f';
  return sprite(73, 72, c => {
    box(c, '#221826', 3, 67, 67, 4);
    box(c, dark, 8, 62, 56, 7);
    box(c, face, 12, 56, 47, 9);
    box(c, edge, 12, 56, 47, 2);
    box(c, '#23192a', 22, 25, 29, 34);
    box(c, dark, 24, 23, 25, 37);
    box(c, face, 26, 25, 19, 33);
    box(c, edge, 26, 26, 4, 31);
    box(c, dark, 16, 42, 13, 16);
    box(c, dark, 45, 42, 13, 16);
    box(c, face, 18, 44, 8, 14);
    box(c, face, 47, 44, 9, 14);
    for (const [x, y, w] of [[33,33,6],[36,54,8],[28,48,7],[19,49,5],[49,51,5],[16,60,8],[47,60,7]]) box(c, edge, x, y, w, 2);
    box(c, '#271b2a', 31, 47, 12, 15);
    box(c, jewel, 35, 42, 5, 12);
    box(c, friend ? '#fff5b6' : '#ffcae8', 36, 44, 3, 6);
    if (friend) {
      polygon(c, '#432339', [[9,24],[9,19],[15,19],[15,15],[21,15],[21,12],[26,12],[26,8],[32,8],[32,6],[42,6],[42,9],[48,9],[48,12],[54,12],[54,16],[60,16],[60,20],[64,20],[64,26],[9,26]]);
      polygon(c, '#c56d65', [[12,23],[12,21],[17,21],[17,17],[23,17],[23,14],[28,14],[28,10],[34,10],[34,8],[41,8],[41,11],[47,11],[47,14],[52,14],[52,18],[57,18],[57,22],[62,22],[62,24],[12,24]]);
      for (const [x, y, w, h] of [[17,19,8,3],[26,15,6,4],[34,11,8,4],[46,18,8,4],[38,19,4,3]]) box(c, '#ffca88', x, y, w, h);
      box(c, '#8c485d', 15, 24, 45, 3);
      box(c, '#e0b28c', 35, 29, 6, 8);
      box(c, '#fdf0ab', 37, 29, 2, 5);
      box(c, '#d3df9f', 10, 63, 5, 3);
      box(c, '#a6c58a', 58, 64, 5, 3);
    } else {
      polygon(c, '#261a32', [[12,33],[12,12],[18,6],[23,14],[26,9],[33,18],[38,8],[44,16],[50,10],[54,17],[59,11],[63,17],[63,31],[55,38],[19,38]]);
      polygon(c, '#764b70', [[14,31],[14,15],[18,10],[22,17],[27,14],[33,22],[38,13],[44,20],[50,15],[54,21],[59,16],[61,19],[61,30],[54,35],[20,35]]);
      box(c, '#a46687', 16, 19, 4, 8);
      box(c, '#a76f91', 36, 21, 5, 9);
      box(c, '#a46687', 55, 21, 4, 8);
      box(c, '#f993a3', 23, 27, 5, 3);
      box(c, '#f993a3', 44, 27, 5, 3);
      box(c, '#e37593', 13, 47, 4, 4);
      box(c, '#e37593', 58, 47, 4, 4);
    }
  });
}

export const mercenaryArt = PALETTES.map((_, index) => mushroom(index));
const shadowArt = Array.from({ length: 4 }, (_, index) => shadow(index));
const forts = [fort(true), fort(false)];
const previewUnits = [
  { x: 157, side: 0, type: 1, size: 1.2, id: 1 },
  { x: 228, side: 0, type: 0, size: 1.03, id: 2 },
  { x: 303, side: 0, type: 2, size: .91, id: 3 },
  { x: 701, side: 1, type: 0, size: .91, id: 4 },
  { x: 765, side: 1, type: 2, size: .99, id: 5 },
  { x: 844, side: 1, type: 1, size: 1.14, id: 6 }
];

function drawUnit(c, unit, x, y, scale, time) {
  const width = 44 * unit.size * scale;
  const height = 43 * unit.size * scale;
  const flicker = unit.flash > 0 && Math.floor(unit.flash * 60) % 2 === 0;
  const animationRate = unit.moving ? 10 : 3;
  const rise = Math.floor(Math.sin(time * animationRate + unit.id * 2) * (unit.moving ? 2.7 : 1.1) * scale);
  c.fillStyle = '#160d20a0';
  c.beginPath();
  c.ellipse(x, y, width * .39, 3.3 * scale, 0, 0, Math.PI * 2);
  c.fill();
  c.save();
  c.translate(Math.round(x), Math.round(y + rise));
  if (unit.side) c.scale(-1, 1);
  if (unit.swing > 0) c.translate(Math.round(unit.swing * 17 * scale), 0);
  if (unit.flash > 0) c.translate(-Math.round(unit.flash * 34 * scale), 0);
  if (flicker) c.globalAlpha = .59;
  c.drawImage((unit.side ? shadowArt : mercenaryArt)[unit.type], -Math.round(width / 2), -Math.round(height), Math.round(width), Math.round(height));
  c.restore();
  if (unit.hp < unit.maxHP) {
    const line = Math.round(width * .67);
    const bx = Math.round(x - line / 2);
    const by = Math.round(y - height - 3 * scale);
    box(c, '#23172b', bx - 1, by - 1, line + 2, 5);
    box(c, '#4e334b', bx, by, line, 3);
    box(c, unit.side ? '#f18b9c' : '#b2df9e', bx, by, Math.round(line * unit.hp / unit.maxHP), 3);
  }
}

export function renderBattle(canvas, battle, ambientTime, reducedMotion) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const c = canvas.getContext('2d');
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  c.clearRect(0, 0, width, height);
  c.imageSmoothingEnabled = false;
  // Battle time stands still outside a running battle, which would freeze these mid-impact.
  const running = battle.phase === 'running';
  if (running && !reducedMotion) {
    let shake = 0;
    for (const effect of battle.effects) {
      const force = effect.kind === 'blast' ? 9 : effect.heavy ? 3.5 : 0;
      shake = Math.max(shake, force * (1 - (battle.time - effect.time) / .3));
    }
    c.translate(Math.sin(ambientTime * 97) * shake, Math.cos(ambientTime * 83) * shake * .6);
  }
  const position = x => x * width / FIELD_WIDTH;
  const scale = Math.min(1.43, Math.max(.66, width / 835));
  const ground = Math.round(height * .869);
  const ambience = reducedMotion ? 0 : ambientTime;
  const time = reducedMotion ? 0 : (battle.phase === 'ready' ? ambience : battle.time);

  for (let index = 0; index < 25; index++) {
    const x = (index * 137.41 + Math.sin(ambience * .33 + index) * 13 + width) % width;
    const y = 30 + (index * 57.27 + Math.cos(ambience * .45 + index) * 13) % (height - 55);
    const opacity = .17 + (1 + Math.sin(ambience * 1.3 + index)) * .18;
    c.globalAlpha = opacity;
    box(c, index % 4 === 0 ? '#ed9fb8' : '#ffd482', Math.round(x), Math.round(y), index % 3 === 0 ? 3 : 2, 2);
  }
  c.globalAlpha = 1;

  for (const [side, base] of forts.entries()) {
    const x = position(BASE_X[side]);
    const size = Math.round(84 * scale);
    const light = c.createRadialGradient(x, ground - size * .54, 1, x, ground - size * .54, size * .63);
    light.addColorStop(0, side ? '#ff587360' : '#ffa74567');
    light.addColorStop(1, '#e29a5600');
    c.fillStyle = light;
    c.fillRect(x - size, ground - size * 1.35, size * 2, size * 1.8);
    c.globalAlpha = battle.hp[side] === 0 ? .46 : 1;
    c.drawImage(base, Math.round(x - size / 2), ground - size + 2, size, size);
    c.globalAlpha = 1;
  }

  const units = battle.phase === 'ready' ? previewUnits : battle.units;
  for (const unit of [...units].sort((a, b) => a.side - b.side || a.x - b.x)) {
    drawUnit(c, unit, position(unit.x), ground + ((unit.id % 3) - 1) * 3 * scale, scale, time);
  }
  for (const effect of battle.effects) {
    const age = battle.time - effect.time;
    const impact = effect.kind === 'shot' ? age - .26 : age;
    const x = position(effect.x);
    if (effect.kind === 'blast') {
      const front = width * Math.min(1, age * 2.7);
      c.globalAlpha = Math.max(0, .7 - age);
      box(c, '#ad82f1', 0, ground - 26 * scale, front, 19 * scale);
      box(c, '#fff0c4', 0, ground - 20 * scale, front, 4 * scale);
    } else if (effect.kind === 'shot' && age < .26) {
      const travel = Math.min(1, age / .22);
      const start = position(effect.from);
      const spark = start + (x - start) * travel;
      box(c, effect.side ? '#ffa3c1' : '#ffd777', Math.round(spark), Math.round(ground - (18 + Math.sin(travel * Math.PI) * 15) * scale), 6 * scale, 2 * scale);
    } else if (effect.kind === 'heal') {
      c.globalAlpha = Math.max(0, 1 - age / .7);
      c.fillStyle = '#cbffa7';
      c.font = 'bold 12px system-ui';
      c.textAlign = 'center';
      c.fillText('+' + effect.value, x, ground - 36 * scale - age * 28);
    } else if (impact < .35) {
      // Shots reach this branch once they land, so they burst like melee hits.
      c.globalAlpha = 1 - impact / .35;
      const color = effect.kind === 'spawn' ? '#ffdf9a' : '#ff97b3';
      const y = ground - (effect.kind === 'spawn' ? 3 : 20) * scale;
      const power = effect.heavy ? 2.4 : effect.kind === 'spawn' ? 1 : 1.5;
      if (running && effect.kind !== 'spawn' && impact < .07) {
        const long = Math.round(9 * power * scale);
        const thin = Math.round(2 * power * scale);
        box(c, '#ffd777', x - thin, y - thin, thin * 2, thin * 2);
        box(c, '#fff6d8', x - long, y - thin / 2, long * 2, thin);
        box(c, '#fff6d8', x - thin / 2, y - long, thin, long * 2);
      }
      for (let spark = 0; spark < 5 * power; spark++) {
        const angle = spark * Math.PI * .39;
        const distance = 4 + impact * 38 * power;
        box(c, color, Math.round(x + Math.cos(angle) * distance), Math.round(y - Math.sin(angle) * distance), 2.5 * scale, 2.5 * scale);
      }
    }
    c.globalAlpha = 1;
  }
}
