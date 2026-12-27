// Notes are [step, beats]. Step 0 is middle C and each step is one white key up.
// Every tune is in the public domain.
export const TUNES = [
  { title: '자크 형제', beat: 0.5, notes: [[0, 1], [1, 1], [2, 1], [0, 1]] },
  { title: '성자의 행진', beat: 0.45, notes: [[0, 1], [2, 1], [3, 1], [4, 4]] },
  { title: '징글벨', beat: 0.42, notes: [[2, 1], [4, 1], [0, 1.5], [1, 0.5], [2, 4]] },
  { title: '리 리 리 자로 끝나는 말은', beat: 0.6, notes: [[0, 1], [0, 1], [0, 1], [1, 0.5], [2, 1]] },
  { title: '나비야', beat: 0.5, notes: [[4, 1], [2, 1], [2, 2], [3, 1], [1, 1], [1, 2]] },
  { title: '드보르자크 〈신세계로부터〉', beat: 0.65, notes: [[2, 1.5], [4, 0.5], [4, 2], [2, 1.5], [1, 0.5], [0, 2]] },
  { title: '비행기', beat: 0.45, notes: [[2, 1.5], [1, 0.5], [0, 1], [1, 1], [2, 1], [2, 1], [2, 2]] },
  { title: '작은 별', beat: 0.45, notes: [[0, 1], [0, 1], [4, 1], [4, 1], [5, 1], [5, 1], [4, 2]] },
  { title: '런던 다리', beat: 0.45, notes: [[4, 1.5], [5, 0.5], [4, 1], [3, 1], [2, 1], [3, 1], [4, 2]] },
  { title: '베토벤 〈환희의 송가〉', beat: 0.45, notes: [[2, 1], [2, 1], [3, 1], [4, 1], [4, 1], [3, 1], [2, 1], [1, 1]] },
  { title: '기쁘다 구주 오셨네', beat: 0.42, notes: [[7, 2], [6, 1.5], [5, 0.5], [4, 3], [3, 1], [2, 2], [1, 2], [0, 4]] },
];

export const MAX_STEP = 10; // top staff line (F)
const NAMES = ['도', '레', '미', '파', '솔', '라', '시'];
const SEMITONES = [0, 2, 4, 5, 7, 9, 11];

export const noteName = (step) => (step > 6 ? '높은 ' : '') + NAMES[step % 7];
export const frequency = (step) => 440 * 2 ** ((SEMITONES[step % 7] + 12 * Math.floor(step / 7) - 9) / 12);

// Fast pens leave gaps between pointer events, so fill them in.
function densify(stroke) {
  const points = [stroke[0]];
  for (let i = 1; i < stroke.length; i++) {
    const a = stroke[i - 1];
    const b = stroke[i];
    const count = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
    for (let k = 1; k <= count; k++) points.push({ x: a.x + ((b.x - a.x) * k) / count, y: a.y + ((b.y - a.y) * k) / count });
  }
  return points;
}

// Center of the note head in freehand strokes, or null when only a stem was drawn.
// The head is the wide part of the ink: rows at least half as wide as the widest row.
// shortcut: reads pitch only, a hand-drawn eighth flag can pull the center; add shape matching if rhythm is ever scored.
export function readHead(strokes, spacing) {
  const row = spacing / 8;
  const rows = new Map();
  for (const { x, y } of strokes.flatMap(densify)) {
    const key = Math.floor(y / row);
    const span = rows.get(key) ?? { left: x, right: x, top: y, bottom: y };
    rows.set(key, { left: Math.min(span.left, x), right: Math.max(span.right, x), top: Math.min(span.top, y), bottom: Math.max(span.bottom, y) });
  }
  const spans = [...rows.values()];
  const width = Math.max(...spans.map((s) => s.right - s.left));
  const height = Math.max(...spans.map((s) => s.bottom)) - Math.min(...spans.map((s) => s.top));
  if (width < spacing * 0.35 && height > spacing * 1.2) return null;
  const head = spans.filter((s) => s.right - s.left >= width / 2);
  const middle = (low, high) => (Math.min(...head.map((s) => s[low])) + Math.max(...head.map((s) => s[high]))) / 2;
  return { x: middle('left', 'right'), y: middle('top', 'bottom') };
}
