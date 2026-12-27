import { createWorld, drop, step, clampX, FRUITS, WIDTH, HEIGHT, DROP_Y, LINE_Y, DROPPABLE } from './engine.js';

const canvas = document.querySelector('#field');
const context = canvas.getContext('2d');
const overlay = document.querySelector('#overlay');
const result = document.querySelector('#result');
const startButton = document.querySelector('#start');
const startLabel = document.querySelector('#start-label');
const scoreText = document.querySelector('#score');
const bestText = document.querySelector('#best');
const nextText = document.querySelector('#next');

const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
const COOLDOWN = 0.55;

let world = createWorld();
let current = 0;
let next = 0;
let aimX = WIDTH / 2;
let wait = 0;
let playing = false;
let best = 0;
try { best = Number(localStorage.getItem('fruit-merge-best')) || 0; } catch {}
bestText.textContent = best;

const pick = () => Math.floor(Math.random() * DROPPABLE);

function resize() {
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = WIDTH * scale;
  canvas.height = HEIGHT * scale;
  context.setTransform(scale, 0, 0, scale, 0, 0);
}

function start() {
  world = createWorld();
  current = pick();
  next = pick();
  wait = 0;
  playing = true;
  overlay.hidden = true;
  nextText.textContent = FRUITS[next].emoji;
  scoreText.textContent = 0;
  canvas.focus();
}

function release() {
  if (!playing || wait > 0) return;
  drop(world, current, aimX);
  current = next;
  next = pick();
  nextText.textContent = FRUITS[next].emoji;
  wait = COOLDOWN;
}

function finish() {
  playing = false;
  if (world.score > best) {
    best = world.score;
    bestText.textContent = best;
    try { localStorage.setItem('fruit-merge-best', String(best)); } catch {}
  }
  result.textContent = `${result.dataset.over} ${world.score}`;
  startLabel.textContent = startLabel.dataset.again;
  overlay.hidden = false;
  startButton.focus();
  // ranking.js offers to post the score.
  document.dispatchEvent(new CustomEvent('game:end', { detail: { score: world.score } }));
}

function drawFruit(kind, x, y, alpha = 1) {
  const { r, color, emoji } = FRUITS[kind];
  context.globalAlpha = alpha;
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, r, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#ffffff55';
  context.beginPath();
  context.arc(x - r * 0.35, y - r * 0.38, r * 0.28, 0, Math.PI * 2);
  context.fill();
  context.font = `${Math.round(r * 1.2)}px ${EMOJI_FONT}`;
  context.fillText(emoji, x, y + r * 0.06);
  context.globalAlpha = 1;
}

function draw() {
  context.clearRect(0, 0, WIDTH, HEIGHT);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.strokeStyle = world.danger > 0 ? '#ff4d5e' : '#e0a06a99';
  context.lineWidth = 2;
  context.setLineDash([10, 8]);
  context.beginPath();
  context.moveTo(0, LINE_Y);
  context.lineTo(WIDTH, LINE_Y);
  context.stroke();
  context.setLineDash([]);
  if (playing) {
    const x = clampX(current, aimX);
    context.strokeStyle = '#8a5a3a33';
    context.beginPath();
    context.moveTo(x, DROP_Y);
    context.lineTo(x, HEIGHT);
    context.stroke();
    drawFruit(current, x, DROP_Y, wait > 0 ? 0.35 : 1);
  }
  for (const b of world.bodies) drawFruit(b.kind, b.x, b.y);
}

let last = 0;
let carry = 0;
function frame(time) {
  carry = Math.min(carry + (time - last) / 1000, 0.1);
  last = time;
  while (carry >= 1 / 60) {
    if (playing) {
      step(world, 1 / 60);
      wait = Math.max(0, wait - 1 / 60);
      if (world.over) finish();
    }
    carry -= 1 / 60;
  }
  scoreText.textContent = world.score;
  draw();
  requestAnimationFrame(frame);
}

function aimFromPointer(event) {
  const box = canvas.getBoundingClientRect();
  aimX = ((event.clientX - box.left) / box.width) * WIDTH;
}

canvas.addEventListener('pointerdown', (event) => { canvas.setPointerCapture(event.pointerId); aimFromPointer(event); });
canvas.addEventListener('pointermove', aimFromPointer);
canvas.addEventListener('pointerup', (event) => { aimFromPointer(event); release(); });
canvas.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') aimX = clampX(current, aimX) - 14;
  else if (event.key === 'ArrowRight') aimX = clampX(current, aimX) + 14;
  else if (event.key === ' ' || event.key === 'Enter' || event.key === 'ArrowDown') release();
  else return;
  event.preventDefault();
});
startButton.addEventListener('click', start);

resize();
requestAnimationFrame((time) => { last = time; frame(time); });
