// All sound is synthesized with Web Audio, so there are no files to load.
let context;
let master;
let noiseBuffer;
let enabled = false;
let nextStepAt = 0;
let songStep = 0;
const lastPlayed = {};

export function setSound(on) {
  enabled = on;
  if (master) master.gain.setTargetAtTime(on ? 1 : 0, context.currentTime, .02);
}

// Browsers only start audio from a click or key press, so the first cue must come from one.
function ready() {
  if (!enabled) return false;
  if (!context) {
    const Sound = window.AudioContext || window.webkitAudioContext;
    if (!Sound) return false;
    try { context = new Sound(); }
    catch { return false; }
    master = context.createGain();
    // Keeps a crowded battle from clipping.
    master.connect(context.createDynamicsCompressor()).connect(context.destination);
    noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
  }
  if (context.state !== 'running') context.resume().catch(() => {});
  return true;
}

function play(source, output, volume, at, duration) {
  const gain = context.createGain();
  gain.gain.setValueAtTime(.0001, at);
  gain.gain.linearRampToValueAtTime(volume, at + .004);
  gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
  output.connect(gain).connect(master);
  source.start(at);
  source.stop(at + duration);
}

function tone(type, from, to, volume, duration, at) {
  const oscillator = context.createOscillator();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, at);
  oscillator.frequency.exponentialRampToValueAtTime(to, at + duration);
  play(oscillator, oscillator, volume, at, duration);
}

function noise(filterType, frequency, volume, duration, at) {
  const source = context.createBufferSource();
  source.buffer = noiseBuffer;
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = frequency;
  source.connect(filter);
  play(source, filter, volume, at, duration);
}

const notes = (at, gap, duration, volume, ...frequencies) =>
  frequencies.forEach((frequency, index) => tone('square', frequency, frequency, volume, duration, at + index * gap));

// `p` varies the pitch a little so repeated hits do not sound mechanical.
const cues = {
  start(t) { notes(t, .09, .2, .09, 294, 440, 587); },
  summon(t, p) { tone('triangle', 240 * p, 520 * p, .24, .11, t); noise('highpass', 2500, .06, .06, t); },
  farm(t) { notes(t, .07, .14, .07, 523, 659, 784); },
  wave(t) { tone('sawtooth', 147, 147, .13, .5, t); tone('sawtooth', 220, 220, .13, .7, t + .16); },
  hit(t, p) {
    noise('bandpass', 1900 * p, .5, .055, t);
    tone('triangle', 210 * p, 62, .42, .11, t);
  },
  shot(t, p) {
    tone('square', 1250 * p, 380 * p, .06, .08, t);
    noise('bandpass', 2700 * p, .34, .05, t + .2);
    tone('triangle', 300 * p, 95, .24, .08, t + .2);
  },
  // Same boom for the cannon shell and the boss slam.
  heavy(t, p) {
    noise('lowpass', 1100, .75, .24, t);
    tone('sine', 150 * p, 36, .75, .32, t);
    noise('bandpass', 2300, .3, .04, t);
  },
  base(t, p) { noise('lowpass', 650, .5, .14, t); tone('square', 112 * p, 52, .15, .15, t); },
  vanish(t, p) { tone('square', 460 * p, 78, .11, .17, t); noise('highpass', 1700, .14, .12, t); },
  heal(t) { tone('sine', 660, 660, .09, .15, t); tone('sine', 990, 990, .08, .24, t + .07); },
  blast(t) {
    noise('lowpass', 1500, .9, .6, t);
    tone('sine', 190, 30, .9, .7, t);
    tone('sawtooth', 880, 90, .15, .42, t);
  },
  won(t) { notes(t, .13, .3, .1, 440, 554, 659, 880); notes(t + .56, 0, .8, .07, 554, 659, 880); },
  lost(t) { notes(t, .2, .36, .1, 392, 330, 262, 196); }
};

export function cue(kind) {
  if (!ready()) return;
  const now = context.currentTime;
  // Simultaneous identical hits add only loudness.
  if (now - (lastPlayed[kind] ?? -1) < .05) return;
  lastPlayed[kind] = now;
  cues[kind](now, .9 + Math.random() * .2);
}

// Semitones from A: one chord per bar, eight melody notes per bar.
const CHORDS = [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5], [0, 3, 7], [-4, 0, 3], [5, 8, 12], [-5, -1, 2]];
const _ = null;
const MELODY = [
  7, _, 7, 5, 3, _, 0, _,   3, _, 3, 5, 8, _, 7, _,   7, _, 10, _, 7, 5, 3, _,   5, _, 2, _, -2, _, 2, _,
  7, _, 7, 5, 3, _, 0, 3,   8, _, 7, _, 5, _, 3, _,   5, _, 8, _, 12, _, 8, 5,   7, _, _, _, 2, _, -1, _
];
const SONGS = { woods: { root: 220, tempo: 118 }, ruins: { root: 185, tempo: 108 } };

// Volumes stay well below the cues so hits cut through.
function songNote(step, at, { root, tempo }) {
  const pitch = semitones => root * 2 ** (semitones / 12);
  const sixteenth = 15 / tempo;
  const beat = step % 16;
  const chord = CHORDS[Math.floor(step / 16) % CHORDS.length];
  const hold = (type, frequency, volume, length) => tone(type, frequency, frequency, volume, sixteenth * length, at);

  if ([0, 3, 6, 8, 11, 14].includes(beat)) hold('triangle', pitch(chord[0]) / 2, .09, 2.4);
  if (step % 2 === 0) hold('square', pitch(chord[(step / 2) % 3]), .012, 1.6);
  // The melody rests every other time through so the short loop does not wear thin.
  const note = step % 2 === 0 && step < 128 ? MELODY[step / 2] : null;
  if (note !== null) hold('square', pitch(note) * 2, .024, 3.4);
  if (beat % 8 === 0) tone('sine', 125, 42, .12, .13, at);
  if (beat % 8 === 4) noise('bandpass', 1500, .05, .1, at);
  if (step % 2 === 0) noise('highpass', 7000, .016, .035, at);
}

export function restartMusic() {
  songStep = 0;
  nextStepAt = 0;
}

// Called every frame during battle, so the music stops whenever the game does.
export function playMusic(terrain = 'woods') {
  if (!enabled || context?.state !== 'running') return;
  const song = SONGS[terrain];
  const now = context.currentTime;
  if (nextStepAt < now) nextStepAt = now + .03;
  while (nextStepAt < now + .15) {
    songNote(songStep, nextStepAt, song);
    songStep = (songStep + 1) % 256;
    nextStepAt += 15 / song.tempo;
  }
}
