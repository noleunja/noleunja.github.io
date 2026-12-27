import {
  ALLY_HP, FARM_COSTS, INCOME, MERCENARIES, STAGES, createBattle,
  summon, improveFarm, blast, step
} from './engine.js?v=campaign-13';
import { mercenaryArt, renderBattle } from './art.js?v=campaign-13';

const byId = id => document.getElementById(id);
const ui = Object.fromEntries([
  'logo', 'chapter', 'stage-title', 'stage-nav', 'battle', 'field', 'ally-hp',
  'enemy-hp', 'ally-health', 'enemy-health', 'clock', 'wave', 'scene-message',
  'scene-title', 'scene-description', 'start', 'notice', 'strip-state', 'stage-detail',
  'pause', 'pause-label', 'restart', 'energy', 'income', 'roster', 'upgrade',
  'upgrade-cost', 'farm-level', 'blast', 'blast-status', 'help', 'help-dialog', 'sound'
].map(id => [id, byId(id)]));

function readPreference(key, fallback) {
  try { return localStorage.getItem(key) ?? fallback; }
  catch { return fallback; }
}

function remember(key, value) {
  try { localStorage.setItem(key, value); }
  catch { /* Progress remains available during this visit. */ }
}

const progressKey = 'mushroom-frontline.unlocked';
const soundKey = 'mushroom-frontline.sound';
const savedProgress = Number(readPreference(progressKey, 0));
let unlocked = Number.isInteger(savedProgress) ? Math.max(0, Math.min(savedProgress, STAGES.length - 1)) : 0;
let soundOn = readPreference(soundKey, 'off') === 'on';
let audioContext;
let battle = createBattle();
let noticeTimeout;
let pauseFromHelp = false;

function cue(kind) {
  if (!soundOn) return;
  const Sound = window.AudioContext || window.webkitAudioContext;
  if (!Sound) return;
  try { audioContext ??= new Sound(); }
  catch { return; }
  if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;
  const [first, last, duration] = {
    start: [230, 370, .13], summon: [250, 410, .08], farm: [340, 580, .12],
    blast: [142, 52, .34], won: [430, 680, .27], lost: [230, 88, .25]
  }[kind];
  oscillator.type = kind === 'blast' ? 'triangle' : 'sine';
  oscillator.frequency.setValueAtTime(first, now);
  oscillator.frequency.exponentialRampToValueAtTime(last, now + duration);
  gain.gain.setValueAtTime(.001, now);
  gain.gain.linearRampToValueAtTime(.105, now + .012);
  gain.gain.exponentialRampToValueAtTime(.001, now + duration);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

function soundButton() {
  ui.sound.setAttribute('aria-pressed', soundOn);
  ui.sound.setAttribute('aria-label', soundOn ? '효과음 끄기' : '효과음 켜기');
}

function notify(message) {
  clearTimeout(noticeTimeout);
  ui.notice.textContent = message;
  if (message) noticeTimeout = setTimeout(() => { ui.notice.textContent = ''; }, 2200);
}

const cards = MERCENARIES.map((unit, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'unit';
  button.style.setProperty('--glow', unit.glow);
  button.setAttribute('aria-keyshortcuts', String(index + 1));
  button.setAttribute('aria-label', unit.name + ', ' + unit.role + ', 포자 ' + unit.cost);
  button.innerHTML = '<span class="key" aria-hidden="true"></span><canvas width="48" height="48" aria-hidden="true"></canvas><strong></strong><small></small><span class="unit-cost"><i class="spore" aria-hidden="true"></i></span><span class="recharge" aria-hidden="true"></span>';
  button.querySelector('.key').textContent = index + 1;
  button.querySelector('strong').textContent = unit.name;
  button.querySelector('small').textContent = unit.role;
  button.querySelector('.unit-cost').append(String(unit.cost));
  const art = button.querySelector('canvas').getContext('2d');
  art.imageSmoothingEnabled = false;
  art.drawImage(mercenaryArt[index], 2, 2, 44, 44);
  button.addEventListener('click', () => deploy(index));
  ui.roster.append(button);
  return { button, timer: button.querySelector('.recharge') };
});

const logo = ui.logo.getContext('2d');
logo.imageSmoothingEnabled = false;
logo.drawImage(mercenaryArt[0], 1, 1, 41, 41);

function stageNumber(index) {
  return String(index + 1).padStart(2, '0');
}

function stageMenu() {
  const options = STAGES.map((stage, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.disabled = index > unlocked;
    option.textContent = stageNumber(index) + ' · ' + stage.name + (option.disabled ? ' (잠김)' : '');
    return option;
  });
  ui['stage-nav'].replaceChildren(...options);
  ui['stage-nav'].value = String(battle.stageIndex);
}

function showScene(title, description, action) {
  ui['scene-message'].hidden = false;
  ui['scene-title'].textContent = title;
  ui['scene-description'].textContent = description;
  const triangle = document.createElement('span');
  triangle.setAttribute('aria-hidden', 'true');
  triangle.textContent = '▶';
  ui.start.replaceChildren(action + ' ', triangle);
}

function updateScene() {
  const phase = battle.phase;
  ui['strip-state'].textContent = { ready: '출전 대기', running: '교전 중', paused: '일시정지', won: '전장 확보', lost: '요새 함락' }[phase];
  ui.pause.disabled = phase !== 'running' && phase !== 'paused';
  ui['pause-label'].textContent = phase === 'paused' ? '계속' : '일시정지';
  if (phase === 'ready') showScene(battle.stage.intro ?? battle.stage.detail, battle.stage.tip, '전투 시작');
  else if (phase === 'paused') showScene('일시정지', '준비되면 전투를 이어가자.', '계속하기');
  else if (phase === 'running') ui['scene-message'].hidden = true;
  else if (phase === 'won') {
    const next = STAGES[battle.stageIndex + 1];
    showScene(next ? '전장 확보!' : '숲을 지켜냈어!', next ? next.name + ' 전장이 열렸어.' : '그림자 성채 ' + STAGES.length + '곳을 모두 무너뜨렸어.', next ? '다음 전장' : '다시 플레이');
  } else showScene('등불이 꺼졌어', '방패버섯으로 버티면서 화력을 쌓아 봐.', '다시 도전');
}

function reset(stageIndex = battle.stageIndex) {
  battle = createBattle(stageIndex);
  const [hue, saturation] = battle.stage.palette ?? [0, 1];
  ui.battle.dataset.terrain = battle.stage.terrain ?? 'woods';
  ui.battle.style.setProperty('--stage-hue', hue + 'deg');
  ui.battle.style.setProperty('--stage-saturation', saturation);
  ui.chapter.textContent = 'STAGE ' + stageNumber(stageIndex) + ' / ' + STAGES.length;
  ui['stage-title'].textContent = battle.stage.name;
  ui['stage-detail'].textContent = battle.stage.detail;
  notify('');
  stageMenu();
  updateScene();
  updateHud();
}

function launch() {
  battle.phase = 'running';
  notify('포자를 모아 용병을 소환해!');
  cue('start');
  updateScene();
  updateHud();
}

function togglePause() {
  if (battle.phase === 'running') battle.phase = 'paused';
  else if (battle.phase === 'paused') battle.phase = 'running';
  else return;
  updateScene();
  updateHud();
}

function deploy(type) {
  if (summon(battle, type)) {
    cue('summon');
    updateHud();
  }
}

function fire() {
  if (blast(battle)) {
    cue('blast');
    notify('등불 충격파!');
    updateHud();
  }
}

function setText(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

function drawHealth(side, key, max) {
  const hp = battle.hp[side];
  const meter = ui[key + '-health'];
  if (meter.dataset.hp === String(hp) && meter.dataset.max === String(max)) return;
  meter.dataset.hp = hp;
  meter.dataset.max = max;
  meter.style.setProperty('--health', hp / max * 100 + '%');
  meter.setAttribute('aria-valuenow', hp);
  meter.setAttribute('aria-valuemin', '0');
  meter.setAttribute('aria-valuemax', max);
  ui[key + '-hp'].textContent = hp.toLocaleString('ko-KR') + ' / ' + max.toLocaleString('ko-KR');
}

function updateHud() {
  const running = battle.phase === 'running';
  const started = battle.phase !== 'ready';
  drawHealth(0, 'ally', ALLY_HP);
  drawHealth(1, 'enemy', battle.stage.hp);
  const elapsed = Math.floor(battle.time);
  const minutes = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const seconds = String(elapsed % 60).padStart(2, '0');
  setText(ui.clock, minutes + ':' + seconds);
  setText(ui.wave, battle.wave ? '웨이브 ' + battle.wave + ' / ' + battle.stage.waves.length : (started ? '접근 중' : '대기 중'));
  setText(ui.energy, String(Math.floor(battle.energy)));
  setText(ui.income, '+' + INCOME[battle.farm] + '/초');
  for (const [index, { button, timer }] of cards.entries()) {
    const unit = MERCENARIES[index];
    const wait = battle.cooldowns[index];
    button.disabled = !running || wait > 0 || battle.energy < unit.cost;
    timer.style.setProperty('--wait', wait ? Math.max(24, wait / unit.wait * 100) + '%' : '0%');
    setText(timer, wait ? Math.ceil(wait) + '초' : '');
  }
  const farmCost = FARM_COSTS[battle.farm];
  ui.upgrade.disabled = !running || farmCost === undefined || battle.energy < farmCost;
  setText(ui['farm-level'], 'Lv. ' + (battle.farm + 1) + ' · 생성량 증가');
  setText(ui['upgrade-cost'], farmCost === undefined ? '최대' : farmCost + ' 포자');
  const charge = Math.max(0, battle.blastAt - battle.time);
  ui.blast.disabled = !running || charge > 0 || !battle.units.some(unit => unit.side === 1);
  setText(ui['blast-status'], charge > 0 ? Math.ceil(charge) + '초' : '준비');
}

ui.start.addEventListener('click', () => {
  if (battle.phase === 'ready') launch();
  else if (battle.phase === 'paused') togglePause();
  else if (battle.phase === 'won' || battle.phase === 'lost') {
    const next = battle.phase === 'won' && battle.stageIndex < STAGES.length - 1 ? battle.stageIndex + 1 : battle.stageIndex;
    reset(next);
    launch();
  }
});
ui['stage-nav'].addEventListener('change', () => {
  const index = Number(ui['stage-nav'].value);
  if (index <= unlocked && STAGES[index] && index !== battle.stageIndex) reset(index);
});
ui.pause.addEventListener('click', togglePause);
ui.restart.addEventListener('click', () => reset());
ui.upgrade.addEventListener('click', () => {
  if (improveFarm(battle)) {
    cue('farm');
    notify('포자 농장 레벨 ' + (battle.farm + 1) + ' 달성!');
    updateHud();
  }
});
ui.blast.addEventListener('click', fire);
ui.sound.addEventListener('click', () => {
  soundOn = !soundOn;
  remember(soundKey, soundOn ? 'on' : 'off');
  soundButton();
  if (soundOn) cue('summon');
});
ui.help.addEventListener('click', () => {
  pauseFromHelp = battle.phase === 'running';
  if (pauseFromHelp) togglePause();
  ui['help-dialog'].showModal();
});
ui['help-dialog'].addEventListener('close', () => {
  if (pauseFromHelp && battle.phase === 'paused') togglePause();
  pauseFromHelp = false;
});
document.addEventListener('keydown', event => {
  if (event.repeat || event.altKey || event.metaKey || event.ctrlKey || ui['help-dialog'].open || event.target === ui['stage-nav']) return;
  if (event.key === 'p' || event.key === 'P' || event.code === 'KeyP') {
    event.preventDefault();
    togglePause();
  }
  if (/^[1-5]$/.test(event.key)) {
    event.preventDefault();
    deploy(Number(event.key) - 1);
  }
  if (event.code === 'Space' && battle.phase === 'running' && !event.target.matches('button:focus-visible')) {
    event.preventDefault();
    fire();
  }
});

let lastTime = performance.now();
let hudTime = 0;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function frame(now) {
  const delta = Math.min(.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  const previous = battle.phase;
  const wave = battle.wave;
  step(battle, delta);
  if (battle.wave !== wave) {
    const message = battle.wave === battle.stage.waves.length ? '마지막 웨이브!' : '웨이브 ' + battle.wave + ' 시작';
    notify(message);
  }
  if (previous !== battle.phase) {
    if (battle.phase === 'won') {
      unlocked = Math.max(unlocked, Math.min(STAGES.length - 1, battle.stageIndex + 1));
      remember(progressKey, String(unlocked));
      stageMenu();
    }
    cue(battle.phase);
    notify('');
    updateScene();
    updateHud();
  }
  if (now - hudTime >= 75) {
    hudTime = now;
    updateHud();
  }
  renderBattle(ui.field, battle, now / 1000, reducedMotion.matches);
  requestAnimationFrame(frame);
}

reset(unlocked);
soundButton();
requestAnimationFrame(frame);
