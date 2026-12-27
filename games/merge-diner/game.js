import { SIZE, CHAINS, REWARD, move, spawn, newOrder, serve } from './engine.js';

const $ = (selector) => document.querySelector(selector);
const grid = $('#grid');
const overlay = $('#overlay');
const start = $('#start');
const spawnButton = $('#spawn');
const trash = $('#trash');
const status = $('#status');

const duration = 120;
const bestKey = 'noleunja-play:merge-diner:best';
const guests = ['🐻', '🐰', '🐱', '🐶', '🦊', '🐼'];
const won = (amount) => `${amount.toLocaleString('ko-KR')}원`;
const info = (item) => CHAINS[item.c][item.l];

let board = Array(SIZE * SIZE).fill(null);
let orders = [];
let score = 0;
let served = 0;
let timeLeft = duration;
let selected = -1;
let timer = 0;
let best = 0;
// Storage can be blocked (private mode); the game still works without a saved best.
try { best = Math.max(0, Number(localStorage.getItem(bestKey)) || 0); } catch {}

const cells = board.map((_, index) => {
  const cell = document.createElement('button');
  cell.type = 'button';
  cell.className = 'cell';
  cell.dataset.i = index;
  grid.append(cell);
  return cell;
});

const tickets = [0, 1, 2].map((index) => {
  const item = document.createElement('li');
  const ticket = document.createElement('button');
  ticket.type = 'button';
  ticket.className = 'ticket';
  for (const part of ['guest', 'dish', 'name', 'pay']) {
    const span = document.createElement('span');
    span.className = `ticket-${part}`;
    span.setAttribute('aria-hidden', 'true');
    ticket.append(span);
  }
  ticket.addEventListener('click', () => deliver(index));
  item.append(ticket);
  $('#orders').append(item);
  return ticket;
});

function say(message) {
  status.textContent = message;
}

function pop(index) {
  cells[index].classList.remove('pop');
  void cells[index].offsetWidth; // restart the animation
  cells[index].classList.add('pop');
}

function render() {
  cells.forEach((cell, index) => {
    const item = board[index];
    const place = `${Math.floor(index / SIZE) + 1}행 ${(index % SIZE) + 1}열`;
    cell.textContent = item ? info(item)[0] : '';
    cell.dataset.chain = item ? item.c : '';
    cell.dataset.level = item ? item.l + 1 : '';
    cell.classList.toggle('selected', index === selected);
    cell.setAttribute('aria-pressed', String(index === selected));
    cell.setAttribute('aria-label', item ? `${place}, ${info(item)[1]} ${item.l + 1}단계` : `${place}, 빈 칸`);
  });
  tickets.forEach((ticket, index) => {
    const order = orders[index];
    if (!order) return;
    const [dish, name] = info(order);
    const ready = board.some((item) => item && item.c === order.c && item.l === order.l);
    const [guestEl, dishEl, nameEl, payEl] = ticket.children;
    guestEl.textContent = order.guest;
    dishEl.textContent = dish;
    nameEl.textContent = name;
    payEl.textContent = `${ready ? '✓ ' : ''}+${won(REWARD[order.l])}`;
    ticket.classList.toggle('ready', ready);
    ticket.setAttribute('aria-label', `주문: ${name}, ${won(REWARD[order.l])}${ready ? ', 내보낼 수 있어요' : ''}`);
  });
  $('#time').textContent = timeLeft;
  $('#score').textContent = score.toLocaleString('ko-KR');
  $('#best').textContent = best.toLocaleString('ko-KR');
  spawnButton.disabled = !timer || !board.includes(null);
  trash.disabled = !timer || selected < 0;
}

function order() {
  return { ...newOrder(served), guest: guests[Math.floor(Math.random() * guests.length)] };
}

function act(from, to) {
  const kind = move(board, from, to);
  selected = -1;
  if (kind === 'merge') {
    pop(to);
    say(`${info(board[to])[1]} 완성!`);
  }
}

function tap(index) {
  if (!timer) return;
  if (selected < 0) {
    if (board[index]) selected = index;
  } else if (selected === index) {
    selected = -1;
  } else {
    act(selected, index);
  }
  render();
}

function deliver(index) {
  if (!timer) return;
  const wanted = orders[index];
  const at = serve(board, wanted);
  const name = info(wanted)[1];
  if (at < 0) {
    say(`${name} — 아직 조리대에 없어요.`);
    return;
  }
  if (selected === at) selected = -1;
  score += REWARD[wanted.l];
  served += 1;
  orders[index] = order();
  say(`${name} 나갔어요! +${won(REWARD[wanted.l])}`);
  render();
}

function discard(index) {
  if (!timer || !board[index]) return;
  say(`${info(board[index])[1]} 버렸어요.`);
  board[index] = null;
  selected = -1;
  render();
}

function endGame() {
  clearInterval(timer);
  timer = 0;
  selected = -1;
  stopDrag();
  if (score > best) {
    best = score;
    try { localStorage.setItem(bestKey, String(best)); } catch {}
  }
  $('#result').textContent = `영업 끝! 손님 ${served}명 · 매출 ${won(score)}`;
  $('#start-label').textContent = '다시 영업하기';
  overlay.hidden = false;
  say('');
  render();
  start.focus();
  // ranking.js offers to post the score.
  document.dispatchEvent(new CustomEvent('game:end', { detail: { score } }));
}

function startGame() {
  board.fill(null);
  score = 0;
  served = 0;
  timeLeft = duration;
  selected = -1;
  for (let count = 0; count < 6; count++) spawn(board);
  orders = [0, 1, 2].map(order);
  overlay.hidden = true;
  // On phones the title would push the counter off screen; bring the scoreboard to the top.
  document.querySelector('.scoreboard').scrollIntoView({ block: 'start' });
  timer = setInterval(() => {
    timeLeft -= 1;
    if (timeLeft <= 0) endGame();
    else render();
  }, 1000);
  say('영업 시작! 같은 음식끼리 합쳐 보세요.');
  render();
  spawnButton.focus();
}

// Dragging: a ghost follows the pointer; a press without movement counts as a tap.
let dragFrom = -1;
let dragStart = null;
let ghost = null;

function stopDrag() {
  if (dragFrom >= 0) cells[dragFrom].classList.remove('dragging');
  ghost?.remove();
  ghost = null;
  dragFrom = -1;
}

grid.addEventListener('pointerdown', (event) => {
  const cell = event.target.closest('.cell');
  if (!cell || !timer || !event.isPrimary) return;
  dragFrom = Number(cell.dataset.i);
  dragStart = [event.clientX, event.clientY];
});

addEventListener('pointermove', (event) => {
  if (dragFrom < 0 || !board[dragFrom]) return;
  if (!ghost && Math.hypot(event.clientX - dragStart[0], event.clientY - dragStart[1]) > 8) {
    ghost = document.createElement('span');
    ghost.className = 'drag-ghost';
    ghost.textContent = info(board[dragFrom])[0];
    document.body.append(ghost);
    cells[dragFrom].classList.add('dragging');
  }
  if (ghost) ghost.style.translate = `${event.clientX}px ${event.clientY}px`;
});

addEventListener('pointerup', (event) => {
  if (dragFrom < 0) return;
  const from = dragFrom;
  const dragged = Boolean(ghost);
  stopDrag();
  const under = document.elementFromPoint(event.clientX, event.clientY);
  const cell = under?.closest('.cell');
  if (!dragged) {
    if (cell && Number(cell.dataset.i) === from) tap(from);
  } else if (under?.closest('#trash')) {
    discard(from);
  } else if (cell && timer) {
    act(from, Number(cell.dataset.i));
    render();
  }
});

addEventListener('pointercancel', stopDrag);

// Keyboard activation arrives as a click without pointer events (detail 0).
grid.addEventListener('click', (event) => {
  const cell = event.target.closest('.cell');
  if (cell && event.detail === 0) tap(Number(cell.dataset.i));
});

spawnButton.addEventListener('click', () => {
  if (!timer) return;
  const at = spawn(board);
  if (at < 0) return;
  render();
  pop(at);
});

trash.addEventListener('click', () => discard(selected));
start.addEventListener('click', startGame);

render();
