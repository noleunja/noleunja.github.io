// Cartoon fruit drawn in unit space: the physics circle has radius 1.
const OUTLINE = '#4a2a1a';
const LEAF = '#5dbb4a';

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function ellipse(ctx, x, y, rx, ry, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
}

function paint(ctx, color) {
  ctx.fillStyle = color;
  ctx.fill();
  ctx.stroke();
}

function shine(ctx, x = -0.42, y = -0.4, size = 1) {
  ctx.fillStyle = '#ffffffc0';
  ellipse(ctx, x, y, 0.2 * size, 0.11 * size, -0.75);
  ctx.fill();
  circle(ctx, x + 0.2 * size, y - 0.2 * size, 0.05 * size);
  ctx.fill();
}

function face(ctx, y = 0.12, size = 1, x = 0) {
  ctx.save();
  ctx.translate(x, 0);
  ctx.fillStyle = '#ff7a8a66';
  ellipse(ctx, -0.46 * size, y + 0.17 * size, 0.13 * size, 0.08 * size);
  ctx.fill();
  ellipse(ctx, 0.46 * size, y + 0.17 * size, 0.13 * size, 0.08 * size);
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.fillStyle = OUTLINE;
    circle(ctx, side * 0.27 * size, y, 0.085 * size);
    ctx.fill();
    ctx.fillStyle = '#fff';
    circle(ctx, side * 0.27 * size + 0.03 * size, y - 0.035 * size, 0.028 * size);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, y + 0.07 * size, 0.13 * size, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function leaf(ctx, x, y, angle, size, color = LEAF) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * 0.5, -size * 0.45, size, 0);
  ctx.quadraticCurveTo(size * 0.5, size * 0.45, 0, 0);
  paint(ctx, color);
  ctx.beginPath();
  ctx.moveTo(size * 0.12, 0);
  ctx.lineTo(size * 0.7, 0);
  ctx.stroke();
  ctx.restore();
}

function stem(ctx, x1, y1, x2, y2, bend = 0.12) {
  ctx.save();
  ctx.lineWidth *= 2.2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2 + bend, (y1 + y2) / 2, x2, y2);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a34';
  ctx.lineWidth /= 2.6;
  ctx.stroke();
  ctx.restore();
}

// Fills a shape with a pattern kept inside it, then outlines the shape itself.
function clipped(ctx, shape, draw) {
  shape();
  ctx.save();
  ctx.clip();
  draw();
  ctx.restore();
  shape();
  ctx.stroke();
}

const painters = [
  function cherry(ctx) {
    stem(ctx, 0.42, -0.2, 0.15, -1.05, 0.05);
    stem(ctx, -0.36, -0.1, 0.15, -1.05, -0.2);
    leaf(ctx, 0.15, -1.0, -0.15, 0.55);
    circle(ctx, 0.42, 0.28, 0.58);
    paint(ctx, '#d42a40');
    shine(ctx, 0.22, 0.05, 0.5);
    circle(ctx, -0.36, 0.38, 0.6);
    paint(ctx, '#e8344a');
    shine(ctx, -0.6, 0.12, 0.55);
    face(ctx, 0.42, 0.55, -0.36);
  },
  function strawberry(ctx) {
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.bezierCurveTo(-0.7, 0.78, -1.02, 0.02, -0.86, -0.44);
    ctx.quadraticCurveTo(-0.6, -0.86, 0, -0.74);
    ctx.quadraticCurveTo(0.6, -0.86, 0.86, -0.44);
    ctx.bezierCurveTo(1.02, 0.02, 0.7, 0.78, 0, 1);
    ctx.closePath();
    paint(ctx, '#ff4d5a');
    ctx.fillStyle = '#ffe27a';
    for (const [x, y] of [[-0.55, -0.3], [0.55, -0.3], [-0.68, 0.2], [0.68, 0.2], [-0.32, 0.62], [0.32, 0.62], [0, 0.82], [0, -0.48]]) {
      ellipse(ctx, x, y, 0.05, 0.08);
      ctx.fill();
    }
    for (const angle of [-2.7, -2.05, -1.57, -1.1, -0.45]) leaf(ctx, 0, -0.72, angle, 0.42);
    shine(ctx, -0.45, -0.25, 0.8);
    face(ctx, 0.05, 0.8);
  },
  function grape(ctx) {
    stem(ctx, 0, -0.78, 0.12, -1.12);
    leaf(ctx, 0.1, -1.0, -0.4, 0.5);
    const berries = [[-0.55, -0.5], [0, -0.58], [0.55, -0.5], [-0.68, 0], [0.68, 0], [-0.45, 0.48], [0.45, 0.48], [0, 0.72], [0, -0.04]];
    for (const [x, y] of berries) {
      circle(ctx, x, y, 0.33);
      paint(ctx, '#8e5bd6');
      ctx.fillStyle = '#ffffff70';
      circle(ctx, x - 0.12, y - 0.12, 0.08);
      ctx.fill();
    }
    face(ctx, -0.02, 0.62);
  },
  function tangerine(ctx) {
    circle(ctx, 0, 0.04, 0.96);
    paint(ctx, '#ff9a2e');
    ctx.fillStyle = '#e57e14';
    for (const [x, y] of [[-0.6, -0.35], [0.62, -0.3], [-0.7, 0.4], [0.68, 0.45], [-0.2, 0.75], [0.3, 0.72], [0.2, -0.62]]) {
      circle(ctx, x, y, 0.035);
      ctx.fill();
    }
    circle(ctx, 0.02, -0.88, 0.12);
    paint(ctx, '#3f8f3a');
    leaf(ctx, 0.08, -0.9, -0.35, 0.5);
    shine(ctx);
    face(ctx);
  },
  function lemon(ctx) {
    for (const side of [-1, 1]) {
      ellipse(ctx, side * 0.93, 0.06, 0.13, 0.1);
      paint(ctx, '#ffd93d');
    }
    ellipse(ctx, 0, 0.06, 0.92, 0.8);
    paint(ctx, '#ffe14d');
    leaf(ctx, 0.05, -0.7, -0.6, 0.45);
    shine(ctx, -0.42, -0.3);
    face(ctx, 0.12);
  },
  function apple(ctx) {
    ctx.beginPath();
    ctx.moveTo(0, -0.6);
    ctx.bezierCurveTo(0.5, -1.0, 1.06, -0.6, 0.98, 0.06);
    ctx.bezierCurveTo(0.92, 0.7, 0.45, 1.02, 0, 0.9);
    ctx.bezierCurveTo(-0.45, 1.02, -0.92, 0.7, -0.98, 0.06);
    ctx.bezierCurveTo(-1.06, -0.6, -0.5, -1.0, 0, -0.6);
    ctx.closePath();
    paint(ctx, '#ff4a3d');
    stem(ctx, 0, -0.58, 0.08, -1.02, 0.08);
    leaf(ctx, 0.08, -0.86, -0.45, 0.48);
    shine(ctx, -0.5, -0.35);
    face(ctx, 0.15);
  },
  function pear(ctx) {
    ctx.beginPath();
    ctx.moveTo(0, -0.92);
    ctx.bezierCurveTo(0.36, -0.92, 0.44, -0.56, 0.5, -0.3);
    ctx.bezierCurveTo(0.98, 0, 1.0, 0.96, 0, 0.98);
    ctx.bezierCurveTo(-1.0, 0.96, -0.98, 0, -0.5, -0.3);
    ctx.bezierCurveTo(-0.44, -0.56, -0.36, -0.92, 0, -0.92);
    ctx.closePath();
    paint(ctx, '#cbe36a');
    stem(ctx, 0, -0.9, 0.1, -1.14, 0.06);
    leaf(ctx, 0.08, -1.0, -0.3, 0.42);
    shine(ctx, -0.38, -0.05, 0.9);
    face(ctx, 0.32, 0.95);
  },
  function peach(ctx) {
    clipped(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(0, -0.74);
      ctx.bezierCurveTo(0.6, -1.02, 1.04, -0.5, 0.98, 0.1);
      ctx.bezierCurveTo(0.94, 0.7, 0.5, 0.98, 0, 0.98);
      ctx.bezierCurveTo(-0.5, 0.98, -0.94, 0.7, -0.98, 0.1);
      ctx.bezierCurveTo(-1.04, -0.5, -0.6, -1.02, 0, -0.74);
      ctx.closePath();
    }, () => {
      ctx.fillStyle = '#ffc39a';
      ctx.fill();
      ctx.fillStyle = '#ff8f8a88';
      circle(ctx, 0.55, 0.3, 0.7);
      ctx.fill();
    });
    ctx.beginPath();
    ctx.moveTo(0, -0.72);
    ctx.quadraticCurveTo(0.26, -0.3, 0.12, 0.05);
    ctx.stroke();
    leaf(ctx, 0, -0.76, -2.6, 0.45);
    leaf(ctx, 0, -0.76, -0.55, 0.5);
    shine(ctx, -0.48, -0.3);
    face(ctx, 0.25);
  },
  function pineapple(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.42, -0.6);
    ctx.lineTo(-0.5, -0.98);
    ctx.lineTo(-0.2, -0.72);
    ctx.lineTo(0, -1.1);
    ctx.lineTo(0.2, -0.72);
    ctx.lineTo(0.5, -0.98);
    ctx.lineTo(0.42, -0.6);
    ctx.closePath();
    paint(ctx, '#4fae4a');
    clipped(ctx, () => ellipse(ctx, 0, 0.16, 0.82, 0.84), () => {
      ctx.fillStyle = '#ffc234';
      ctx.fill();
      ctx.strokeStyle = '#d98a1c';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 0.42 - 1, -0.8);
        ctx.lineTo(i * 0.42 + 1, 1.2);
        ctx.moveTo(i * 0.42 + 1, -0.8);
        ctx.lineTo(i * 0.42 - 1, 1.2);
        ctx.stroke();
      }
    });
    shine(ctx, -0.42, -0.18, 0.9);
    face(ctx, 0.2);
  },
  function melon(ctx) {
    clipped(ctx, () => circle(ctx, 0, 0.02, 0.98), () => {
      ctx.fillStyle = '#a8d878';
      ctx.fill();
      ctx.strokeStyle = '#effad6';
      ctx.lineWidth *= 0.8;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 0.32, -1);
        ctx.bezierCurveTo(i * 0.32 + 0.25, -0.4, i * 0.32 - 0.25, 0.4, i * 0.32, 1);
        ctx.moveTo(-1, i * 0.32);
        ctx.bezierCurveTo(-0.4, i * 0.32 - 0.2, 0.4, i * 0.32 + 0.2, 1, i * 0.32);
        ctx.stroke();
      }
    });
    stem(ctx, 0, -0.94, 0.02, -1.12, 0);
    shine(ctx);
    face(ctx);
  },
  function watermelon(ctx) {
    clipped(ctx, () => circle(ctx, 0, 0, 1), () => {
      ctx.fillStyle = '#5cc25c';
      ctx.fill();
      ctx.strokeStyle = '#2f7d36';
      ctx.lineWidth = 0.13;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 0.32, -1);
        for (let y = -0.8; y <= 1; y += 0.2) ctx.lineTo(i * 0.32 + (Math.round(y * 5) % 2 ? 0.06 : -0.06), y);
        ctx.stroke();
      }
    });
    stem(ctx, 0, -0.96, 0.12, -1.14, 0.1);
    shine(ctx);
    face(ctx);
  },
];

export function drawFruit(ctx, kind, x, y, r, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(r, r);
  ctx.lineWidth = Math.max(1.5, r * 0.07) / r;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUTLINE;
  painters[kind](ctx);
  ctx.restore();
}
