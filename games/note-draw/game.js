import { TUNES, MAX_STEP, frequency, noteName, readHead } from './music.js';

const $ = (id) => document.getElementById(id);
const canvas = $('staff');
const context = canvas.getContext('2d');

const HEIGHT = 340;
const SPACING = 34; // between staff lines, wide enough for a fingertip
const BOTTOM = 240; // y of the lowest staff line (E, step 2)
const LEFT = 58; // room for the clef
const LIVES = 3;
const PEN_PAUSE = 700; // ms to add a stem before the drawing is read
const COLORS = { given: '#613da5', drawn: '#231b2a', right: '#16794a', wrong: '#c62f3d' };

let rounds = [];
let round = 0;
let notes = []; // { step, state } or undefined for each slot
let slot = 1;
let phase = 'idle'; // idle, draw, solved
let score = 0;
let lives = LIVES;
let best = 0;
try { best = Number(localStorage.getItem('note-draw-best')) || 0; } catch {}
$('best').textContent = best;

let width = 0;
let ink = []; // strokes not read yet
let pointer = null;
let penTimer = 0;

let audio;
let melody;

const tune = () => rounds[round];
const slotWidth = () => (width - LEFT) / tune().notes.length;
const slotX = (index) => LEFT + slotWidth() * (index + 0.5);
const stepY = (step) => BOTTOM - ((step - 2) * SPACING) / 2;

function playNote(step, at, seconds, output) {
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(0.35, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, at + seconds + 0.15);
  gain.connect(output);
  const oscillator = audio.createOscillator();
  oscillator.type = 'triangle';
  oscillator.frequency.value = frequency(step);
  oscillator.connect(gain);
  oscillator.start(at);
  oscillator.stop(at + seconds + 0.2);
}

function stopMelody() {
  melody?.disconnect();
  melody = undefined;
}

function playMelody() {
  stopMelody();
  audio.resume();
  melody = audio.createGain();
  melody.connect(audio.destination);
  let at = audio.currentTime + 0.15;
  for (const [step, beats] of tune().notes) {
    playNote(step, at, beats * tune().beat, melody);
    at += beats * tune().beat;
  }
}

function drawNote(x, step, beats, color) {
  const y = stepY(step);
  context.strokeStyle = context.fillStyle = color;
  context.lineWidth = 2.5;
  if (step === 0) {
    context.beginPath();
    context.moveTo(x - 22, y);
    context.lineTo(x + 22, y);
    context.stroke();
  }
  context.beginPath();
  context.ellipse(x, y, 16, 12, -0.35, 0, Math.PI * 2);
  if (beats < 2) context.fill();
  context.stroke();
  if (beats < 4) {
    const up = step < 6;
    const stemX = x + (up ? 15 : -15);
    const end = y + (up ? -80 : 80);
    context.beginPath();
    context.moveTo(stemX, y);
    context.lineTo(stemX, end);
    if (beats === 0.5) context.quadraticCurveTo(stemX + 4, end + (up ? 18 : -18), stemX + 13, end + (up ? 34 : -34));
    context.stroke();
  }
  if (beats === 1.5 || beats === 3) {
    context.beginPath();
    context.arc(x + 22, y - (step % 2 ? 0 : SPACING / 4), 3, 0, Math.PI * 2);
    context.fill();
  }
}

function drawClef() {
  context.strokeStyle = COLORS.drawn;
  context.lineWidth = 3.5;
  context.save();
  context.translate(0, BOTTOM - SPACING); // the curl wraps the G line
  context.scale(1, SPACING / 26);
  const g = 0;
  context.beginPath();
  context.moveTo(29, g + 10);
  context.bezierCurveTo(14, g + 8, 18, g - 17, 33, g - 15);
  context.bezierCurveTo(54, g - 12, 50, g + 26, 28, g + 26);
  context.bezierCurveTo(0, g + 26, 2, g - 18, 22, g - 42);
  context.bezierCurveTo(42, g - 64, 42, g - 84, 35, g - 100);
  context.bezierCurveTo(20, g - 90, 22, g - 66, 26, g - 44);
  context.lineTo(38, g + 44);
  context.bezierCurveTo(38, g + 60, 20, g + 58, 20, g + 46);
  context.restore();
  context.stroke();
}

function draw() {
  context.clearRect(0, 0, width, HEIGHT);
  context.lineCap = context.lineJoin = 'round';
  if (phase === 'draw') {
    context.fillStyle = '#f1eafb';
    context.fillRect(slotX(slot) - slotWidth() / 2, 0, slotWidth(), HEIGHT);
  }
  context.strokeStyle = '#8d8494';
  context.lineWidth = 1.5;
  context.beginPath();
  for (let line = 0; line < 5; line++) {
    context.moveTo(8, BOTTOM - line * SPACING);
    context.lineTo(width - 8, BOTTOM - line * SPACING);
  }
  context.stroke();
  drawClef();
  if (!rounds.length) return;

  tune().notes.forEach(([, beats], index) => {
    const x = slotX(index);
    const note = notes[index];
    if (note) drawNote(x, note.step, beats, COLORS[note.state]);
    context.fillStyle = note ? COLORS[note.state] : '#625a69';
    context.font = '700 14px system-ui, sans-serif';
    context.textAlign = 'center';
    context.fillText(note?.state === 'wrong' ? '✕' : note?.state === 'right' ? '✓' : index + 1, x, HEIGHT - 10);
  });

  context.strokeStyle = '#412874';
  context.lineWidth = 5;
  for (const stroke of ink) {
    context.beginPath();
    context.moveTo(stroke[0].x, stroke[0].y);
    for (const point of stroke) context.lineTo(point.x, point.y);
    context.stroke();
  }
}

function say(text) { $('status').textContent = text; }

function setNote(index, step) {
  notes[index] = { step, state: 'drawn' };
  slot = index;
  stopMelody();
  audio.resume();
  playNote(step, audio.currentTime, 0.5, audio.destination);
  $('check').disabled = tune().notes.some((_, i) => !notes[i]);
  say(`${index + 1}번째 음 ${noteName(step)}`);
}

function selectSlot(index) {
  slot = index;
  say(`${slot + 1}번째 음 ${notes[slot] ? noteName(notes[slot].step) : '비어 있음'}`);
}

function readInk() {
  clearTimeout(penTimer);
  if (!ink.length) return;
  const head = readHead(ink, SPACING);
  ink = [];
  if (head) {
    const index = Math.max(0, Math.min(tune().notes.length - 1, Math.floor((head.x - LEFT) / slotWidth())));
    const step = Math.max(0, Math.min(MAX_STEP, Math.round(2 + (BOTTOM - head.y) / (SPACING / 2))));
    // Tapping a slot number only selects the slot.
    if (index > 0 && head.y > HEIGHT - 35) selectSlot(index);
    else if (index === 0) say('첫 음은 이미 정해져 있어요. 다음 칸부터 그려 주세요.');
    else setNote(index, step);
  } else if (!notes.some((note) => note?.state === 'drawn')) {
    say('음표 머리를 동그랗게 그려 주세요.');
  }
  draw();
}

function startRound() {
  phase = 'draw';
  $('nudge').disabled = false;
  notes = [{ step: tune().notes[0][0], state: 'given' }];
  slot = 1;
  ink = [];
  $('check').textContent = '정답 확인';
  $('check').disabled = true;
  say(`${round + 1}/${rounds.length}번째 곡 · 음표 ${tune().notes.length}개`);
  draw();
  playMelody();
}

function start() {
  audio ??= new AudioContext();
  // Shuffle, then a stable sort by length: short tunes first, order random within a length.
  rounds = TUNES.map((item) => ({ item, key: Math.random() })).sort((a, b) => a.key - b.key)
    .map(({ item }) => item).sort((a, b) => a.notes.length - b.notes.length);
  round = score = 0;
  lives = LIVES;
  $('score').textContent = score;
  $('lives').textContent = lives;
  $('overlay').hidden = true;
  $('listen').disabled = false;
  startRound();
  // On phones the title would push the buttons off screen.
  document.querySelector('.scoreboard').scrollIntoView({ block: 'start' });
  canvas.focus({ preventScroll: true });
}

function finish(message) {
  phase = 'idle';
  $('nudge').disabled = true;
  $('check').disabled = true;
  if (score > best) {
    best = score;
    $('best').textContent = best;
    try { localStorage.setItem('note-draw-best', String(best)); } catch {}
  }
  $('result').textContent = `${message} 점수 ${score}`;
  $('start-label').textContent = '다시 하기';
  $('overlay').hidden = false;
  $('start').focus();
  // ranking.js offers to post the score.
  document.dispatchEvent(new CustomEvent('game:end', { detail: { score } }));
}

function check() {
  if (phase === 'solved') {
    round++;
    if (round === rounds.length) finish('모든 곡을 맞혔어요!');
    else startRound();
    return;
  }
  readInk();
  const answer = tune().notes;
  let wrong = 0;
  for (let i = 1; i < answer.length; i++) {
    const right = notes[i].step === answer[i][0];
    notes[i].state = right ? 'right' : 'wrong';
    if (!right) wrong++;
  }
  if (!wrong) {
    phase = 'solved';
    $('nudge').disabled = true;
    score += (answer.length - 1) * 10;
    $('score').textContent = score;
    $('check').textContent = round + 1 === rounds.length ? '결과 보기' : '다음 곡';
    say(`정답! 이 곡은 ${tune().title}`);
    playMelody();
  } else {
    lives--;
    slot = notes.findIndex((note) => note.state === 'wrong');
    $('lives').textContent = lives;
    if (lives) say(`${wrong}개가 달라요. ✕ 표시된 음표를 다시 그려 주세요.`);
    else {
      say(`정답: ${answer.map(([step]) => noteName(step)).join(' ')} (${tune().title})`);
      finish('게임 끝!');
    }
  }
  draw();
}

function pointFrom(event) {
  const box = canvas.getBoundingClientRect();
  return { x: event.clientX - box.left, y: event.clientY - box.top };
}

canvas.addEventListener('pointerdown', (event) => {
  if (phase !== 'draw' || pointer !== null || event.button) return;
  const point = pointFrom(event);
  clearTimeout(penTimer);
  // A stroke far from the unread ink starts another note.
  if (ink.length) {
    const xs = ink.flat().map((p) => p.x);
    const center = (Math.min(...xs) + Math.max(...xs)) / 2;
    if (Math.abs(point.x - center) > slotWidth() * 0.6) readInk();
  }
  pointer = event.pointerId;
  canvas.setPointerCapture(pointer);
  ink.push([point]);
  draw();
});
canvas.addEventListener('pointermove', (event) => {
  if (event.pointerId !== pointer) return;
  ink.at(-1).push(pointFrom(event));
  draw();
});
function liftPen(event) {
  if (event.pointerId !== pointer) return;
  pointer = null;
  penTimer = setTimeout(readInk, PEN_PAUSE);
}
canvas.addEventListener('pointerup', liftPen);
canvas.addEventListener('pointercancel', liftPen);

// Shared by the arrow keys and the on-screen buttons. Returns whether the key was used.
function nudge(key) {
  if (phase !== 'draw') return false;
  readInk();
  if (key === 'ArrowLeft') selectSlot(Math.max(1, slot - 1));
  else if (key === 'ArrowRight') selectSlot(Math.min(tune().notes.length - 1, slot + 1));
  else if (key === 'ArrowUp' || key === 'ArrowDown') {
    const from = notes[slot]?.step ?? notes[0].step;
    const move = !notes[slot] ? 0 : key === 'ArrowUp' ? 1 : -1;
    setNote(slot, Math.max(0, Math.min(MAX_STEP, from + move)));
  } else return false;
  draw();
  return true;
}
canvas.addEventListener('keydown', (event) => { if (nudge(event.key)) event.preventDefault(); });
$('nudge').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button) nudge(button.dataset.key);
});
$('start').addEventListener('click', start);
$('listen').addEventListener('click', playMelody);
$('check').addEventListener('click', check);

new ResizeObserver(() => {
  // Finish reading before the slots move.
  if (rounds.length && pointer === null) readInk();
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  width = canvas.clientWidth;
  canvas.width = width * scale;
  canvas.height = HEIGHT * scale;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  draw();
}).observe(canvas);
