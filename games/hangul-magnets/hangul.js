// Hangul as merge rules: letters snap into letters, letters into blocks, blocks into words.
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
const JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
// How each bottom letter sounds on its own, in the order of JONG.
const BOTTOM = ' k k k n n n t l k m l l l p l m p p t t ng t t k t p t'.split(' ');

// Romanization and a rough English anchor for each letter.
export const LETTERS = {
  ㄱ: ['g', 'g as in go, said softly'],
  ㄴ: ['n', 'n as in nose'],
  ㄷ: ['d', 'd as in door, said softly'],
  ㄹ: ['r', 'a quick tap between r and l'],
  ㅁ: ['m', 'm as in moon'],
  ㅂ: ['b', 'b as in boy, said softly'],
  ㅅ: ['s', 's as in sun'],
  ㅇ: ['silent', 'silent before a vowel, ng as in song at the bottom'],
  ㅈ: ['j', 'j as in jam, said softly'],
  ㅎ: ['h', 'h as in hat'],
  ㅋ: ['k', 'k as in kite, with a puff of air'],
  ㅌ: ['t', 't as in tea, with a puff of air'],
  ㅍ: ['p', 'p as in pie, with a puff of air'],
  ㅊ: ['ch', 'ch as in cheese, with a puff of air'],
  ㄲ: ['kk', 'k as in sky, tight, no air'],
  ㄸ: ['tt', 't as in stop, tight, no air'],
  ㅃ: ['pp', 'p as in spy, tight, no air'],
  ㅆ: ['ss', 'a sharp, tight s'],
  ㅉ: ['jj', 'a tight j, no air'],
  ㅏ: ['a', 'a as in father'],
  ㅓ: ['eo', 'u as in cup'],
  ㅗ: ['o', 'o as in go, lips round'],
  ㅜ: ['u', 'oo as in moon'],
  ㅡ: ['eu', 'oo said through a wide smile'],
  ㅣ: ['i', 'ee as in see'],
  ㅑ: ['ya', 'ya as in yacht'],
  ㅕ: ['yeo', 'you as in young'],
  ㅛ: ['yo', 'yo as in yo-yo'],
  ㅠ: ['yu', 'like the word you'],
  ㅐ: ['ae', 'e as in bed'],
  ㅔ: ['e', 'e as in bed, the same as ㅐ for most people'],
  ㅒ: ['yae', 'ye as in yes'],
  ㅖ: ['ye', 'ye as in yes'],
  ㅘ: ['wa', 'wa as in wand'],
  ㅝ: ['wo', 'wo as in won'],
  ㅚ: ['oe', 'we as in wet'],
  ㅙ: ['wae', 'we as in wet'],
  ㅞ: ['we', 'we as in wet'],
  ㅟ: ['wi', 'like the word we'],
  ㅢ: ['ui', 'ㅡ sliding into ㅣ'],
};

// Every letter that is two others snapped together.
export const PAIRS = {
  ㅑ: ['ㅏㅏ'], ㅕ: ['ㅓㅓ'], ㅛ: ['ㅗㅗ'], ㅠ: ['ㅜㅜ'],
  ㅋ: ['ㄱㅎ'], ㅌ: ['ㄷㅎ'], ㅍ: ['ㅂㅎ'], ㅊ: ['ㅈㅎ'],
  ㄲ: ['ㄱㄱ'], ㄸ: ['ㄷㄷ'], ㅃ: ['ㅂㅂ'], ㅆ: ['ㅅㅅ'], ㅉ: ['ㅈㅈ'],
  ㅐ: ['ㅏㅣ'], ㅔ: ['ㅓㅣ'], ㅒ: ['ㅑㅣ'], ㅖ: ['ㅕㅣ'],
  ㅘ: ['ㅗㅏ'], ㅝ: ['ㅜㅓ'], ㅚ: ['ㅗㅣ'], ㅟ: ['ㅜㅣ'], ㅢ: ['ㅡㅣ'],
  ㅙ: ['ㅗㅐ', 'ㅘㅣ'], ㅞ: ['ㅜㅔ', 'ㅝㅣ'],
};
// Two different consonants that share the bottom of a block, in this order only.
const CLUSTERS = { ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ' };

export const kindOf = (text) => (CHO.includes(text) ? 'consonant' : JUNG.includes(text) ? 'vowel' : 'block');
const pair = (a, b) => Object.keys(PAIRS).find((letter) => PAIRS[letter].some((two) => two === a + b || two === b + a));
const pairsOf = (letter) => (PAIRS[letter] ?? []).flatMap(([a, b]) => (a === b ? [[a, b]] : [[a, b], [b, a]]));

function take(block) {
  const at = block.charCodeAt(0) - 0xac00;
  return { cho: CHO[Math.floor(at / 588)], jung: JUNG[Math.floor(at / 28) % 21], jong: JONG[at % 28] };
}
const put = (cho, jung, jong = '') => String.fromCharCode(0xac00 + (CHO.indexOf(cho) * 21 + JUNG.indexOf(jung)) * 28 + JONG.indexOf(jong));

// The consonant under a block, how it sounds there, and whether it is two letters sharing the space.
export function bottomOf(block) {
  const { jong } = take(block);
  return { letter: jong, sound: BOTTOM[JONG.indexOf(jong)], shared: jong in CLUSTERS };
}

// shortcut: joins syllables without sound changes between them, enough for the words in words.js (tested); add rules before adding words like 국물.
export const roman = (text) => LETTERS[text]?.[0] ?? [...text].map((block) => {
  const { cho, jung } = take(block);
  return (cho === 'ㅇ' ? '' : LETTERS[cho][0]) + LETTERS[jung][0] + bottomOf(block).sound;
}).join('');

// What a voice should say: bare letters need a vowel or a silent ㅇ to be heard.
export const spoken = (text) => (text === 'ㅇ' ? '응' : { consonant: () => put(text, 'ㅡ'), vowel: () => put('ㅇ', text), block: () => text }[kindOf(text)]());

// Snaps `a` onto `b` and returns the new text, or undefined when they do not stick.
// `known` decides which joined blocks are worth keeping.
export function merge(a, b, known) {
  const ka = kindOf(a), kb = kindOf(b);
  if (ka === 'block' && kb === 'block') return [b + a, a + b].find(known);
  if (kb === 'block') return merge(b, a, known);
  if (ka !== 'block') return ka === kb ? pair(a, b) : ka === 'consonant' ? put(a, b) : put(b, a);
  if (a.length > 1) return undefined;
  const { cho, jung, jong } = take(a);
  if (kb === 'vowel') {
    const vowel = !jong && pair(jung, b);
    return vowel ? put(cho, vowel) : undefined;
  }
  const bottom = jong ? Object.keys(CLUSTERS).find((two) => CLUSTERS[two] === jong + b) ?? pair(jong, b) : b;
  return JONG.includes(bottom) ? put(cho, jung, bottom) : undefined;
}

// Every last snap that could have made `text`.
export function splits(text) {
  if (text.length > 1) return Array.from({ length: text.length - 1 }, (_, i) => [text.slice(0, i + 1), text.slice(i + 1)]);
  if (kindOf(text) !== 'block') return pairsOf(text);
  const { cho, jung, jong } = take(text);
  if (!jong) return [[cho, jung], ...pairsOf(jung).map(([a, b]) => [put(cho, a), b])];
  if (CLUSTERS[jong]) return [[put(cho, jung, CLUSTERS[jong][0]), CLUSTERS[jong][1]]];
  return [[put(cho, jung), jong], ...pairsOf(jong).map(([a, b]) => [put(cho, jung, a), b])];
}

// The shortest way to make `text` from the magnets in `stock` (text or null per cell). `ready` tells what may arrive in one piece.
// Returns the pieces still missing, the cells used, the stock left over and the next two cells to snap.
const cost = (way) => way.missing.length * 100 + way.used.length;
export function plan(text, stock, ready) {
  const at = stock.indexOf(text);
  if (at >= 0) return { missing: [], used: [at], stock: stock.map((item, i) => (i === at ? null : item)) };
  let best = ready(text) ? { missing: [text], used: [], stock } : undefined;
  for (const [a, b] of splits(text)) {
    const left = plan(a, stock, ready), right = plan(b, left.stock, ready);
    const way = { missing: [...left.missing, ...right.missing], used: [...left.used, ...right.used], stock: right.stock };
    way.next = left.next ?? right.next ?? (stock[left.used[0]] === a && stock[right.used[0]] === b ? [left.used[0], right.used[0]] : undefined);
    if (!best || cost(way) < cost(best)) best = way;
  }
  return best;
}
