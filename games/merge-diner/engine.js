// Board rules for 달그락 식당.
export const SIZE = 5;
export const MAX_LEVEL = 4;
// Each chain goes from a raw ingredient (level 0) to a signature dish (level 4).
export const CHAINS = [
  [['🌾', '쌀'], ['🍚', '밥'], ['🍙', '주먹밥'], ['🍛', '카레라이스'], ['🍱', '도시락']],
  [['🥚', '달걀'], ['🍳', '달걀프라이'], ['🥞', '팬케이크'], ['🧇', '와플'], ['🍰', '케이크']],
  [['🥬', '채소'], ['🥗', '샐러드'], ['🥪', '샌드위치'], ['🍔', '버거'], ['🍕', '피자']],
];
export const REWARD = [0, 1000, 2500, 6000, 15000];

const same = (a, b) => a && b && a.c === b.c && a.l === b.l;

// Drops the item at `from` onto `to`. Returns what happened, or null when nothing can.
export function move(board, from, to) {
  const item = board[from];
  if (!item || from === to || !(to in board)) return null;
  const target = board[to];
  if (same(item, target) && item.l < MAX_LEVEL) {
    board[to] = { c: item.c, l: item.l + 1 };
    board[from] = null;
    return 'merge';
  }
  board[to] = item;
  board[from] = target;
  return target ? 'swap' : 'move';
}

// Puts a fresh ingredient on a random empty cell. Returns the cell, or -1 when the board is full.
export function spawn(board, random = Math.random) {
  const empty = board.flatMap((item, index) => (item ? [] : [index]));
  if (!empty.length) return -1;
  const at = empty[Math.floor(random() * empty.length)];
  board[at] = { c: Math.floor(random() * CHAINS.length), l: random() < 0.2 ? 1 : 0 };
  return at;
}

// Orders start with simple dishes and reach the signature dishes after eight guests.
export function newOrder(served, random = Math.random) {
  const top = Math.min(MAX_LEVEL, 2 + Math.floor(served / 4));
  return { c: Math.floor(random() * CHAINS.length), l: 1 + Math.floor(random() * top) };
}

// Takes the ordered dish off the board. Returns its cell, or -1 when it is not there yet.
export function serve(board, order) {
  const at = board.findIndex((item) => same(item, order));
  if (at >= 0) board[at] = null;
  return at;
}
