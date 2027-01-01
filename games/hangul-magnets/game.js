import { LETTERS, PAIRS, bottomOf, kindOf, merge, nameOf, plan, roman, spoken } from './hangul.js?v=sentences';
import { CHAPTERS, GLOSS, PARTICLES, WORDS } from './words.js?v=sentences';

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CELLS = 30;
const WIDE = 15; // cells in a sentence chapter, where the magnets are longer

// ---------- Progress: made[word] is 1 once built and 2 once built from memory. ----------
const SAVE = 'noleunja-play:hangul-magnets';
const state = { chapter: 0, made: {}, muted: false };
try {
  const saved = JSON.parse(localStorage.getItem(SAVE)) ?? {};
  if (CHAPTERS[saved.chapter]) state.chapter = saved.chapter;
  for (const [word, stars] of Object.entries(saved.made ?? {})) if (WORDS.has(word)) state.made[word] = stars === 2 ? 2 : 1;
  state.muted = saved.muted === true;
} catch {}
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch {} };

// ---------- Sound ----------
let audio;
function tone(from, to, time, { delay = 0, type = 'sine', gain = 0.12 } = {}) {
  if (state.muted) return;
  audio ??= new AudioContext();
  audio.resume(); // phones pause it while the page is in the background
  const at = audio.currentTime + delay, volume = audio.createGain(), source = audio.createOscillator();
  source.type = type;
  source.frequency.setValueAtTime(from, at);
  source.frequency.exponentialRampToValueAtTime(to, at + time);
  volume.gain.setValueAtTime(gain, at);
  volume.gain.exponentialRampToValueAtTime(0.0001, at + time);
  source.connect(volume).connect(audio.destination);
  source.start(at);
  source.stop(at + time);
}
const click = () => tone(1300, 260, 0.06, { type: 'triangle', gain: 0.3 });
const chime = () => [659, 784, 1047].forEach((note, i) => tone(note, note, 0.3, { delay: i * 0.08, type: 'triangle' }));
const buzz = () => tone(170, 120, 0.18, { type: 'triangle' });

const speech = window.speechSynthesis;
// undefined while the list is still loading, null when the device has no Korean voice.
function koreanVoice() {
  const voices = speech?.getVoices() ?? [], korean = voices.filter(({ lang }) => /^ko/i.test(lang));
  return korean.find(({ name }) => /yuna|유나|google|sora|sunhi|heami/i.test(name)) ?? korean[0] ?? (voices.length ? null : undefined);
}
speech?.getVoices(); // starts loading the list
// The newest text waits for the current line to end. Nothing is cut off: on a Mac with its sound output stuck, cancel() froze Chrome for 12 seconds each time.
let waiting, began = 0;
function speak(text) {
  clearTimeout(waiting);
  const voice = koreanVoice();
  if (state.muted || !speech || voice === null) return;
  if ((speech.speaking || speech.pending) && Date.now() - began < 4000) { // after 4 s the line counts as lost
    waiting = setTimeout(speak, 100, text);
    return;
  }
  const line = new SpeechSynthesisUtterance(spoken(text));
  line.lang = 'ko-KR';
  line.rate = 0.8;
  if (voice) line.voice = voice;
  began = Date.now();
  speech.speak(line);
}

// ---------- Board ----------
const board = Array(CELLS).fill(null);
let goals = []; // the cards, three words or two sentences: { word, parts, recall, peek, done, plan }
let recent = [];
let finished = false; // the chapter's last word is made and the next lesson is on its way
let picked = -1, dragging = -1, hinted = [];
let arrived = new Set();

const cells = board.map((_, i) => {
  const cell = document.createElement('button');
  cell.type = 'button';
  cell.className = 'cell';
  cell.style.setProperty('--tilt', `${((i * 37) % 9) - 4}deg`);
  cell.addEventListener('animationend', () => cell.classList.remove('new', 'pop', 'shake'));
  $('grid').append(cell);
  return cell;
});
const cards = [...$('cards').children];

const english = (word) => WORDS.get(word).english;
const isWord = (text) => WORDS.has(text);
const isSentence = (text) => text.includes(' ');
const inSentences = () => isSentence(CHAPTERS[state.chapter].words[0]);
// Any piece of a word will do. A sentence grows by whole words with their particles on.
const isWanted = (text) => goals.some(({ word, done }) => !done && (isSentence(word) ? ` ${word} `.includes(` ${text} `) : word.includes(text)));
const isPart = (text) => goals.some(({ parts }) => parts?.some(([part]) => part === text));
// Letters taught earlier arrive whole; the ones this chapter teaches have to be snapped together. Compounds arrive as words.
const ready = ({ parts }) => (text) => Boolean(parts?.some(([part]) => part === text)) || (text in LETTERS && !CHAPTERS[state.chapter].fresh?.includes(text));

// The other cards show new words. One brings an earlier one back with its spelling hidden.
function pick() {
  const clash = (word) => goals.some((goal) => goal.word.includes(word) || word.includes(goal.word));
  const here = CHAPTERS[state.chapter].words;
  const fresh = here.find((word) => !state.made[word] && !clash(word));
  const older = Object.keys(state.made).filter((word) => WORDS.get(word).chapter <= state.chapter && isSentence(word) === inSentences() && !clash(word) && !recent.includes(word));
  const again = older.find((word) => state.made[word] === 1);
  const recall = !fresh || (Boolean(again) && !goals.some((goal) => goal.recall && !goal.done));
  const word = recall ? again ?? older[Math.floor(Math.random() * older.length)] : fresh;
  return { word, recall, parts: WORDS.get(word).parts };
}

// Works out how each card can be finished with the magnets on the door. Returns what is missing.
function scan() {
  let stock = board;
  return goals.filter(({ done }) => !done).flatMap((goal) => {
    goal.plan = plan(goal.word, stock, ready(goal));
    stock = goal.plan.stock;
    return goal.plan.missing;
  });
}

const room = () => (inSentences() ? WIDE : CELLS);
// Puts every missing magnet on a random free spot, so the cards can always be finished.
function deal() {
  const missing = scan();
  const free = board.flatMap((text, i) => (text || i >= room() ? [] : [i]));
  for (const text of missing.slice(0, free.length)) {
    const [spot] = free.splice(Math.floor(Math.random() * free.length), 1);
    board[spot] = text;
    arrived.add(spot);
  }
  if (scan().length) $('note').textContent = 'The door is full. Drop magnets you don’t need in the bin.';
}

function start(chapter) {
  Object.assign(state, { chapter });
  save();
  finished = false;
  picked = -1;
  hinted = [];
  board.fill(null);
  document.body.classList.toggle('sentences', inSentences());
  goals = [];
  for (let i = 0; i < (inSentences() ? 2 : 3); i++) goals.push(pick());
  const { fresh } = CHAPTERS[chapter];
  tell('Drag magnets together, or tap two.', inSentences() ? 'First the green particle, then the verb.' : fresh ? `New here: ${[...fresh].join(' ')}. Snap them together yourself.` : '');
  deal();
  if (!Object.keys(state.made).some((word) => isSentence(word) === inSentences())) hint(); // the first time
  draw();
}

// ---------- Memo ----------
// How a magnet looks. In a sentence 이 is a particle and no longer a tooth.
const lookOf = (text) => {
  if (!inSentences()) return isPart(text) ? 'word' : kindOf(text);
  return text in PARTICLES ? 'particle' : text in GLOSS || (isWord(text) && !isSentence(text)) ? 'word' : 'phrase';
};
// Particles stay green after they are snapped on.
const tint = (text) => text.split(' ').map((word) => (word.at(-1) in PARTICLES && isWord(word.slice(0, -1)) ? `${word.slice(0, -1)}<em>${word.at(-1)}</em>` : word)).join(' ');
const mark = (text, look = lookOf(text)) => `<b lang="ko" class="${look}">${look === 'phrase' ? tint(text) : text}</b>`;
const item = (text, label = roman(text), look) => `<span>${mark(text, look)} ${label}</span>`;
const tell = (sum, note = '') => { $('sum').innerHTML = sum; $('note').textContent = note; };

// Reading order: block before letter, consonant before vowel, and blocks as they stand in the word.
function inOrder(a, b, made) {
  const [ka, kb] = [kindOf(a), kindOf(b)];
  if (ka === 'block' && kb === 'block') return made.startsWith(a) ? [a, b] : [b, a];
  return kb === 'block' || (ka === 'vowel' && kb === 'consonant') ? [b, a] : [a, b];
}

// A word keeps the meaning it has in the book, except in a sentence: there 눈 is only snow.
const meaning = (text) => (inSentences() ? GLOSS[text] : undefined) ?? WORDS.get(text)?.english;
// A consonant is read out by its name, so the name is shown as well: siot (시옷). Small phones may break ssang-giyeok at the soft hyphen.
const called = (letter) => (nameOf(letter) ? [`${roman(nameOf(letter)).replace('ssang', 'ssang\u00AD')} (${nameOf(letter)})`] : []);
const show = (text) => tell(item(text, [roman(text), ...called(text)].join(' · ')), LETTERS[text]?.[1] ?? meaning(text));

function lesson(first, second, made) {
  if (second in PARTICLES && inSentences()) {
    const { letter, shared } = bottomOf(first.at(-1));
    const slides = !letter || letter === 'ㅇ' ? '' : shared ? ' Now both bottom letters are heard.' : ` ${letter} slides over.`;
    return (second === '에' ? '에 never changes.' : `After a ${letter ? 'bottom letter' : 'vowel'}, ${second}.`) + slides;
  }
  if (kindOf(second) !== 'block' && kindOf(made) === 'block') {
    if (first === 'ㅇ') return 'ㅇ is silent before a vowel.';
    const { letter, sound, shared } = bottomOf(made);
    if (shared) return `Two letters at the bottom, but only ${sound} is heard.`;
    if (letter && sound !== LETTERS[letter][0]) return `At the bottom, ${letter} sounds like ${sound}.`;
  }
  return made in LETTERS ? [...called(made), LETTERS[made][1]].join(', ') : '';
}

const TWINS = { 이: '가', 가: '이', 을: '를', 를: '을' };
const isNoun = (text) => lookOf(text) === 'word' && isWord(text);
// In a sentence the ring shows what may be tried, not what is right, so choosing between 이 and 가 is up to the player.
const mayJoin = (a, b) => (a in PARTICLES ? isNoun(b) : b in PARTICLES ? isNoun(a) : !isNoun(a) && !isNoun(b));
function whyNotSentence(a, b) {
  const [glue, word] = a in PARTICLES ? [a, b] : [b, a];
  if (!(glue in PARTICLES)) return isNoun(a) || isNoun(b) ? `Give ${isNoun(a) ? a : b} its particle first.` : 'These two are not in the same sentence on your cards.';
  if (!isNoun(word)) return 'A particle goes right after a noun.';
  const bottom = Boolean(bottomOf(word.at(-1)).letter);
  if (glue in TWINS && bottom !== '이을'.includes(glue)) return `${word} ends in a ${bottom ? 'bottom letter' : 'vowel'}, so it takes ${TWINS[glue]}, not ${glue}.`;
  return `${glue} marks the ${glue === '에' ? 'place or the time' : GLOSS[glue]}. That is not what ${word} does on your cards.`;
}
function whyNot(a, b) {
  if (inSentences()) return whyNotSentence(a, b);
  const [block, letter] = kindOf(a) === 'block' ? [a, b] : [b, a];
  if (kindOf(block) !== 'block') return kindOf(a) === 'vowel' ? 'These two vowels don’t blend. Start with a consonant.' : 'These two consonants don’t snap together. Start with a consonant and a vowel.';
  if (kindOf(letter) === 'block') return 'These two don’t make a word on your cards.';
  if (block.length > 1) return 'Finish each block before you join blocks.';
  if (kindOf(letter) === 'vowel') return 'This block already has its vowel.';
  return bottomOf(block).letter ? 'There’s no more room at the bottom of this block.' : `${letter} never goes at the bottom.`;
}

// ---------- Moves ----------
function snap(from, to) {
  const a = board[from], b = board[to];
  const made = merge(a, b, isWanted) ?? merge(a, b, isWord);
  if (!made) return false;
  const [first, second] = inOrder(a, b, made);
  const owner = goals.find(({ word, done }) => !done && word.includes(made)), goal = owner?.word === made ? owner : undefined;
  // In a compound each word shows its meaning there: 눈 is an eye in 눈물 and snow in 눈사람.
  const parts = WORDS.get(owner?.word ?? made)?.parts, sense = (text) => parts?.find(([part]) => part === text)?.[1];
  const sum = isSentence(made) ? item(made) : `${item(first, sense(first))} + ${item(second, sense(second))} = ${item(made, parts && isWord(made) ? english(made) : undefined)}`;
  let note = lesson(first, second, made);
  board[from] = null;
  board[to] = made;
  picked = -1;
  hinted = [];
  cells[to].classList.add('pop');
  click();
  if (goal) {
    draw();
    finish(goal, to);
    note = [english(made), note].filter(Boolean).join('. ');
  } else {
    scan();
    if (!goals.some(({ done, plan: { used } }) => !done && used.includes(to))) {
      if (isWord(made)) {
        note = state.made[made] ? `${english(made)}. Already in your book.` : `${english(made)}. A bonus for your book!`;
        draw();
        fly(to, $('open-book'));
        board[to] = null;
        learn(made);
      } else note = `No card needs ${made}. Drop it in the bin when you want the space.`;
    }
  }
  tell(sum, note);
  speak(made);
  deal();
  draw();
  return true;
}

const linger = (time) => time + (inSentences() ? 1300 : 0); // a sentence takes longer to read and hear
function finish(goal, at) {
  goal.done = true;
  goal.star = goal.recall && !goal.peek;
  fly(at, cards[goals.indexOf(goal)]);
  board[at] = null;
  recent = [...recent, goal.word].slice(-3);
  chime();
  learn(goal.word, goal.star);
  setTimeout(() => {
    const i = goals.indexOf(goal);
    if (i < 0 || finished) return;
    goals[i] = pick();
    if (goals[i].recall && !Object.values(state.made).includes(2)) tell('A card with a ☆ hides its spelling.', 'Make it from memory to win the star, or tap the card to peek.');
    deal();
    draw();
  }, linger(1700));
}

function learn(word, star) {
  const first = !state.made[word], stars = star || state.made[word] === 2 ? 2 : 1;
  delete state.made[word]; // back of the queue
  state.made[word] = stars;
  save();
  if (!first || CHAPTERS[state.chapter].words.some((each) => !state.made[each])) return;
  finished = true;
  setTimeout(advance, linger(1900));
}

function discard(i) {
  if (!board[i]) return;
  tell(`${item(board[i])} is off the door.`);
  board[i] = null;
  picked = -1;
  hinted = [];
  tone(420, 140, 0.12);
  deal();
  draw();
}

function hint() {
  const open = goals.filter((goal) => !goal.done && goal.plan.next);
  const goal = open.find(({ recall }) => !recall) ?? open[0];
  if (!goal) return;
  if (goal.recall) goal.peek = true;
  picked = -1;
  hinted = goal.plan.next;
  const [a, b] = hinted.map((i) => item(board[i], inSentences() ? meaning(board[i]) : undefined));
  tell(`${a} + ${b} = ?`, 'Drag one onto the other, or tap both.');
}

function tap(i) {
  const text = board[i], held = board[picked];
  hinted = [];
  if (!text) {
    if (held) [board[i], board[picked]] = [held, null];
    picked = -1;
    scan();
  } else if (picked === i) picked = -1;
  else if (held && snap(picked, i)) return;
  else {
    picked = i;
    speak(text);
    if (held) tell(`${mark(held)} + ${mark(text)}`, whyNot(held, text));
    else show(text);
  }
  draw();
}

// ---------- Drawing ----------
function draw() {
  const held = board[dragging >= 0 ? dragging : picked];
  cells.forEach((cell, i) => {
    const text = board[i], kind = text ? lookOf(text) : '', label = !text || isSentence(text) ? '' : (inSentences() && meaning(text)) || roman(text);
    if (cell.dataset.key !== kind + text + label) {
      cell.dataset.key = kind + text + label;
      cell.dataset.kind = kind;
      cell.dataset.size = text?.length ?? 0;
      cell.innerHTML = text ? `${kind === 'word' && isWord(text) ? `<i>${WORDS.get(text).picture}</i>` : ''}<b lang="ko">${kind === 'phrase' ? tint(text) : text}</b><small>${label}</small>` : '';
      cell.setAttribute('aria-label', text ? `${text} ${roman(text)}, ${inSentences() && meaning(text) ? label : kind}` : 'Empty');
      cell.tabIndex = text ? 0 : -1;
    }
    if (arrived.has(i)) {
      cell.style.setProperty('--wait', `${[...arrived].indexOf(i) * 45}ms`);
      cell.classList.add('new');
    }
    cell.setAttribute('aria-pressed', i === picked);
    cell.classList.toggle('dragging', i === dragging);
    cell.classList.toggle('hinted', hinted.includes(i));
    cell.classList.toggle('fits', Boolean(held && text && i !== dragging && i !== picked && (inSentences() ? mayJoin(held, text) : merge(held, text, isWanted))));
  });
  arrived = new Set();
  cards.forEach((card, i) => drawCard(card, goals[i]));
  const { title, words } = CHAPTERS[state.chapter], made = words.filter((word) => state.made[word]).length;
  $('chapter').textContent = `${state.chapter + 1}. ${title}`;
  $('progress').max = words.length;
  $('progress').value = made;
  $('progress').title = `${made} of ${words.length} done`;
  $('count').textContent = `${Object.keys(state.made).length}/${WORDS.size}`;
  $('bin').disabled = picked < 0 && dragging < 0;
}

function drawCard(card, goal) {
  if (!goal) return;
  const { word, recall, parts, peek, done, star } = goal, sentence = isSentence(word), hidden = (recall || (parts && !sentence)) && !peek && !done;
  // Blocks already on the door show up on the card, which also uncovers hidden ones. Compound parts stay a riddle, and the words of a sentence wait until they are snapped together.
  let ready = done ? word : goal.plan.used.map((at) => board[at]).filter((text) => !isPart(text)).join(' ');
  const blocks = (sentence ? word.split(' ') : [...word]).map((block) => {
    const at = ready.indexOf(block);
    if (at >= 0) ready = ready.slice(0, at) + ready.slice(at + block.length);
    return `<i class="${at >= 0 ? 'made' : hidden ? 'slot' : ''}">${at < 0 && hidden ? '?'.repeat(block.length) : sentence ? tint(block) : block}</i>`;
  }).join('');
  const { picture } = WORDS.get(word);
  const html = `<span class="picture" aria-hidden="true">${picture}${done ? '<i class="stamp" lang="ko">참 잘<br>했어요</i>' : ''}</span><b lang="ko">${blocks}</b><small>${hidden ? 'tap to peek' : roman(word)}</small><span class="english">${english(word)}</span>${recall ? `<span class="star" aria-hidden="true">${star ? '★' : '☆'}</span>` : ''}`;
  card.setAttribute('aria-label', hidden ? `${english(word)}. The spelling is hidden. Peek` : `${english(word)}, ${word} ${roman(word)}${done ? ', done' : ''}. Listen`);
  card.classList.toggle('done', Boolean(done));
  if (card.goal !== goal) {
    card.goal = goal;
    card.classList.remove('new');
    void card.offsetWidth; // restart the animation
    card.classList.add('new');
  }
  if (card.html !== html) card.innerHTML = card.html = html;
}

// A copy of a magnet that floats above the page.
function lift(i) {
  const { left, top, width, height } = cells[i].getBoundingClientRect(), ghost = cells[i].cloneNode(true);
  ghost.className = 'cell ghost';
  ghost.setAttribute('aria-hidden', 'true');
  ghost.tabIndex = -1;
  ghost.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px;font-size:${getComputedStyle(cells[i]).fontSize}`;
  document.body.append(ghost);
  return ghost;
}

function fly(i, target) {
  if (calm) return;
  const from = cells[i].getBoundingClientRect(), to = target.getBoundingClientRect(), ghost = lift(i);
  const x = to.left + to.width / 2 - from.left - from.width / 2, y = to.top + to.height / 2 - from.top - from.height / 2;
  ghost.animate([{ scale: 1 }, { scale: 1.35, translate: '0 -6px', offset: 0.35 }, { translate: `${x}px ${y}px`, scale: 0.5, opacity: 0.4 }], { duration: 620, easing: 'ease-in-out' }).finished.then(() => ghost.remove());
}

// ---------- Dragging ----------
let press = null, ghost = null;
const inside = (el, x, y) => { const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
// The nearest cell, so a drop between two magnets still counts. Outside the door there is none.
function cellAt(x, y) {
  if (!inside($('grid'), x, y)) return undefined;
  const far = (cell) => { const r = cell.getBoundingClientRect(); return Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2); };
  return cells.slice(0, room()).reduce((a, b) => (far(b) < far(a) ? b : a));
}
// The lifted magnet decides where it lands; when that spot does not fit but the one under the finger does, the finger wins.
function targetOf(event) {
  const r = ghost.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  if (inside($('bin'), x, y) || inside($('bin'), event.clientX, event.clientY)) return $('bin');
  const seen = cellAt(x, y), touched = cellAt(event.clientX, event.clientY);
  return !seen?.classList.contains('fits') && touched?.classList.contains('fits') ? touched : seen;
}
const markOver = (target) => [...cells, $('bin')].forEach((el) => el.classList.toggle('over', el === target));
function endDrag() {
  ghost?.remove();
  press = ghost = null;
  dragging = -1;
  markOver();
  draw();
}

$('grid').addEventListener('pointerdown', (event) => {
  const i = cells.indexOf(cellAt(event.clientX, event.clientY));
  if (event.isPrimary && !event.button && i >= 0) press = { i, x: event.clientX, y: event.clientY };
});
addEventListener('pointermove', (event) => {
  if (!press || !event.isPrimary) return;
  const x = event.clientX - press.x, y = event.clientY - press.y;
  if (!ghost && board[press.i] && Math.hypot(x, y) > 8) {
    ghost = lift(press.i);
    dragging = press.i;
    picked = -1;
    hinted = [];
    speak(board[dragging]);
    show(board[dragging]);
    draw();
  }
  if (!ghost) return;
  ghost.style.translate = `${x}px ${y - (event.pointerType === 'mouse' ? 0 : 34)}px`; // above the finger
  markOver(targetOf(event));
});
addEventListener('pointerup', (event) => {
  if (!press || !event.isPrimary) return;
  const { i } = press, target = ghost && targetOf(event);
  if (!ghost) {
    press = null;
    if (cellAt(event.clientX, event.clientY) === cells[i]) tap(i);
    return;
  }
  endDrag();
  if (target === $('bin')) { discard(i); return; }
  const to = cells.indexOf(target);
  if (to < 0 || to === i) return;
  if (!board[to]) {
    [board[to], board[i]] = [board[i], null];
    scan();
    draw();
  } else if (!snap(i, to)) {
    tell(`${mark(board[i])} + ${mark(board[to])}`, whyNot(board[i], board[to]));
    cells[to].classList.add('shake');
    buzz();
  }
});
addEventListener('pointercancel', () => { if (press) endDrag(); });

// A keyboard press arrives as a click without pointer events (detail 0).
$('grid').addEventListener('click', (event) => {
  const i = cells.indexOf(event.target.closest('.cell'));
  if (i >= 0 && !event.detail) tap(i);
});
$('grid').addEventListener('keydown', (event) => {
  if (event.key === 'Delete' || event.key === 'Backspace') discard(cells.indexOf(event.target));
});

// ---------- Buttons ----------
$('hint').addEventListener('click', () => { hint(); draw(); });
$('bin').addEventListener('click', () => discard(picked));
$('cards').addEventListener('click', (event) => {
  const goal = goals[cards.indexOf(event.target.closest('.card'))];
  if (!goal) return;
  goal.peek = true;
  speak(goal.word);
  tell(item(goal.word), english(goal.word));
  draw();
});
const drawMute = () => $('mute').setAttribute('aria-pressed', state.muted);
$('mute').addEventListener('click', () => {
  state.muted = !state.muted;
  save();
  drawMute();
});

// ---------- Lessons and the book ----------
let next, example;
// The next chapter with words left to make, looking forward first. -1 once every word is made.
function ahead() {
  const left = CHAPTERS.map(({ words }) => words.some((word) => !state.made[word])), later = left.indexOf(true, state.chapter);
  return later < 0 ? left.indexOf(true) : later;
}
function openLesson(chapter, lead = `Chapter ${chapter + 1} of ${CHAPTERS.length}`) {
  const all = chapter < 0;
  next = all ? CHAPTERS.length - 1 : chapter;
  const { title, rule, words, example: pair } = CHAPTERS[next], made = pair ? merge(...pair, isWord) : words[0];
  // The door may still hold the other kind of chapter, so the looks are spelled out. A sentence chapter shows how its first sentence comes together.
  const plain = (text) => item(text, undefined, kindOf(text));
  const sum = pair ? pair.map(plain) : WORDS.get(made).parts.map(([text, sense]) => item(text, sense, text in PARTICLES ? 'particle' : 'word'));
  example = all ? '참 잘했어요' : made;
  $('lesson-lead').textContent = all ? 'You made every word and every sentence!' : lead;
  $('lesson-title').textContent = all ? 'Now from memory' : title;
  $('lesson-rule').textContent = all ? 'Every card hides its Korean from here on. Win a star for each one you make without peeking.' : rule;
  $('lesson-sum').innerHTML = all ? '' : `${sum.join(' + ')} = ${pair ? plain(made) : item(made, english(made), 'phrase')}`;
  $('lesson-sum').classList.toggle('long', !pair);
  $('lesson-go').textContent = all ? 'Keep going' : 'Start';
  $('lesson').showModal();
}
function advance() {
  if (!finished || $('book').open) return;
  const chapter = ahead();
  openLesson(chapter, `Chapter ${state.chapter + 1} done. Next, chapter ${chapter + 1} of ${CHAPTERS.length}`);
}
// Phones only let sound begin in a click, so this one wakes both the tones and the voice.
$('lesson-go').addEventListener('click', () => { click(); speak(example); });
$('lesson').addEventListener('close', () => start(next));

$('open-book').addEventListener('click', () => {
  $('voice-note').textContent = speech && koreanVoice() !== null ? 'Tap a letter, word or sentence to hear it. Consonants say their names.' : 'This device has no Korean voice, so everything stays silent.';
  $('letters').innerHTML = Object.entries(LETTERS).map(([letter, [sound, note]]) => `<button type="button" data-say="${letter}">${mark(letter, kindOf(letter))}<span><strong>${[sound, ...called(letter)].join(' · ')}</strong>${PAIRS[letter] ? ` = ${[...PAIRS[letter][0]].join(' + ')}` : ''}<small>${note}</small></span></button>`).join('');
  $('chapters').innerHTML = CHAPTERS.map(({ title, words }, i) => `<h3>${i + 1}. ${title} <small>${words.filter((word) => state.made[word]).length}/${words.length}</small> <button type="button" data-chapter="${i}">${i === state.chapter ? 'Restart' : 'Play'}</button></h3><div class="words${isSentence(words[0]) ? ' lines' : ''}">${words.map((word) => {
    const stars = state.made[word];
    return `<button type="button" data-say="${word}" ${stars ? '' : 'disabled'}><i aria-hidden="true">${WORDS.get(word).picture}</i><b lang="ko">${stars ? tint(word) : '?'}</b><small>${english(word)}</small>${stars === 2 ? '<em role="img" aria-label="Made from memory">★</em>' : ''}</button>`;
  }).join('')}</div>`).join('');
  $('book').showModal();
});
$('book').addEventListener('click', (event) => {
  const button = event.target.closest('[data-say], [data-chapter]');
  if (!button) return;
  if (button.dataset.say) { speak(button.dataset.say); return; }
  const chapter = Number(button.dataset.chapter);
  finished = false;
  $('book').close();
  openLesson(chapter);
});
$('book').addEventListener('close', advance);

drawMute();
openLesson(ahead());
