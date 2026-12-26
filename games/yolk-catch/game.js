const canvas = document.querySelector('#field');
const context = canvas.getContext('2d');
const start = document.querySelector('#start');
const startLabel = document.querySelector('#start-label');
const overlay = document.querySelector('#overlay');
const result = document.querySelector('#result');
const timeDisplay = document.querySelector('#time');
const scoreDisplay = document.querySelector('#score');
const bestDisplay = document.querySelector('#best');
const left = document.querySelector('#left');
const right = document.querySelector('#right');

const width = canvas.width;
const height = canvas.height;
const duration = 30;
const basketY = 343;
const basketWidth = 112;
const eggRadius = 13;
const bestKey = 'noleunja-play:yolk-catch:best';
const directions = new Set(['ArrowLeft', 'ArrowRight']);
const pressed = new Set();
const background = context.createLinearGradient(0, 0, width, height);
background.addColorStop(0, '#49316c');
background.addColorStop(1, '#241830');
const sparks = Array.from({ length: 28 }, (_, index) => ({
  x: (index * 197 + 71) % width,
  y: (index * 83 + 35) % basketY,
  radius: index % 4 === 0 ? 2.1 : 1,
}));

let best = 0;
try {
  best = Math.max(0, Number(localStorage.getItem(bestKey)) || 0);
} catch {
  // A private browser can disable local storage.
}
bestDisplay.textContent = best;

let basketX = width / 2;
let eggs = [];
let score = 0;
let elapsed = 0;
let spawnIn = 0;
let previousTime = 0;
let playing = false;

function moveBasket(position) {
  basketX = Math.max(basketWidth / 2, Math.min(width - basketWidth / 2, position));
}

function draw() {
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#fef0cb77';
  for (const spark of sparks) {
    context.beginPath();
    context.arc(spark.x, spark.y, spark.radius, 0, Math.PI * 2);
    context.fill();
  }

  for (const egg of eggs) {
    context.fillStyle = '#ffbd38';
    context.beginPath();
    context.ellipse(egg.x, egg.y, eggRadius, eggRadius * 0.94, 0.25, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#fff3a4';
    context.beginPath();
    context.ellipse(egg.x - 4, egg.y - 5, 4, 2.5, -0.5, 0, Math.PI * 2);
    context.fill();
  }

  context.fillStyle = '#f99e38';
  context.beginPath();
  context.moveTo(basketX - 54, basketY + 5);
  context.lineTo(basketX + 54, basketY + 5);
  context.lineTo(basketX + 41, basketY + 33);
  context.quadraticCurveTo(basketX + 39, basketY + 36, basketX + 34, basketY + 36);
  context.lineTo(basketX - 34, basketY + 36);
  context.quadraticCurveTo(basketX - 39, basketY + 36, basketX - 41, basketY + 33);
  context.closePath();
  context.fill();
  context.beginPath();
  context.fillStyle = '#ffe281';
  context.roundRect(basketX - basketWidth / 2, basketY, basketWidth, 8, 4);
  context.fill();
}

function endGame() {
  playing = false;
  pressed.clear();
  timeDisplay.textContent = '0';

  const record = score > best;
  if (record) {
    best = score;
    bestDisplay.textContent = best;
    try {
      localStorage.setItem(bestKey, String(best));
    } catch {
      // The record is still available for the current visit.
    }
  }

  startLabel.textContent = '다시 하기';
  overlay.hidden = false;
  result.textContent = record ? `${score}점 · 새 최고 기록!` : `${score}점 획득!`;
  start.focus({ preventScroll: true });
  left.disabled = true;
  right.disabled = true;
  // ranking.js offers to post the score.
  document.dispatchEvent(new CustomEvent('yolkcatch:end', { detail: { score } }));
}

function frame(now) {
  const delta = previousTime ? Math.min((now - previousTime) / 1000, 0.1) : 0;
  previousTime = now;
  elapsed += delta;

  const remaining = Math.max(0, Math.ceil(duration - elapsed));
  if (timeDisplay.textContent !== String(remaining)) timeDisplay.textContent = remaining;
  if (elapsed >= duration) {
    endGame();
    return;
  }

  const movement = Number(pressed.has('ArrowRight')) - Number(pressed.has('ArrowLeft'));
  moveBasket(basketX + movement * 400 * delta);

  spawnIn -= delta;
  if (spawnIn <= 0) {
    eggs.push({
      x: 28 + Math.random() * (width - 56),
      y: -eggRadius,
      speed: 145 + elapsed * 4 + Math.random() * 28,
    });
    spawnIn = 0.72 - elapsed * 0.01;
  }

  for (const egg of eggs) {
    const previousY = egg.y;
    egg.y += egg.speed * delta;
    const catches = previousY + eggRadius < basketY && egg.y + eggRadius >= basketY
      && Math.abs(egg.x - basketX) <= basketWidth / 2 + eggRadius / 2;
    if (catches) {
      egg.caught = true;
      score += 1;
      scoreDisplay.textContent = score;
    }
  }

  eggs = eggs.filter((egg) => !egg.caught && egg.y - eggRadius < height);
  draw();
  requestAnimationFrame(frame);
}

start.addEventListener('click', () => {
  basketX = width / 2;
  eggs = [];
  score = 0;
  elapsed = 0;
  spawnIn = 0.25;
  previousTime = 0;
  playing = true;
  scoreDisplay.textContent = '0';
  timeDisplay.textContent = duration;
  result.textContent = '';
  overlay.hidden = true;
  left.disabled = false;
  right.disabled = false;
  left.focus({ preventScroll: true });
  requestAnimationFrame(frame);
});

window.addEventListener('keydown', (event) => {
  if (!playing || !directions.has(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  pressed.add(event.key);
});
window.addEventListener('keyup', (event) => pressed.delete(event.key));
window.addEventListener('blur', () => pressed.clear());
document.addEventListener('visibilitychange', () => { previousTime = 0; });

function moveFromPointer(event) {
  const rectangle = canvas.getBoundingClientRect();
  moveBasket((event.clientX - rectangle.left) * width / rectangle.width);
}

canvas.addEventListener('pointerdown', (event) => {
  if (!playing || !event.isPrimary || event.button !== 0) return;
  canvas.setPointerCapture(event.pointerId);
  moveFromPointer(event);
});
canvas.addEventListener('pointermove', (event) => {
  if (playing && (event.pointerType === 'mouse' || canvas.hasPointerCapture(event.pointerId))) {
    moveFromPointer(event);
  }
});

left.addEventListener('click', () => moveBasket(basketX - 74));
right.addEventListener('click', () => moveBasket(basketX + 74));
draw();
