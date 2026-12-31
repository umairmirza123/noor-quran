// Shapes shared by the window, the medallions and the listening dial.
const pt = (cx, cy, r, a) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;

export const INNER = Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8); // where two crossed squares meet

export function star(cx, cy, r, k = 8, inner = INNER) {
  let d = "";
  for (let i = 0; i < k * 2; i++) d += `${i ? "L" : "M"}${pt(cx, cy, i % 2 ? r * inner : r, -Math.PI / 2 + (Math.PI * i) / k)}`;
  return `${d}Z`;
}

// A star polygon drawn as lines: every point joined to the one `step` further round.
export function weave(r, k, step) {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), loops = gcd(k, step);
  let d = "";
  for (let l = 0; l < loops; l++) {
    for (let i = 0; i < k / loops; i++) d += `${i ? "L" : "M"}${pt(0, 0, r, -Math.PI / 2 + (2 * Math.PI * (l + i * step)) / k)}`;
    d += "Z";
  }
  return d;
}

export function rays(count, from, to, long) {
  let d = "";
  if (count <= 12) { // a few ayat: small stars instead of thin rays
    for (let i = 0; i < count; i++) { const a = -Math.PI / 2 + (2 * Math.PI * i) / count, m = (from + to) / 2; d += star(m * Math.cos(a), m * Math.sin(a), (to - from) * 0.62); }
    return d;
  }
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / count;
    d += `M${pt(0, 0, from, a)}L${pt(0, 0, long && i % 10 === 0 ? long : to, a)}`;
  }
  return d;
}

// The window: star-and-cross tiling in a pointed arch with exactly 114 stars, one for each surah.
const HALF = [14, 13, 12, 10, 8, 7]; // panes in the middle column, then outwards on each side
export const U = 30, COLS = 11, PAD = 21, TOP = 62;
export const WIN = { w: COLS * U + PAD * 2, h: 14 * U + TOP + PAD + 9 };
const BASE = WIN.h - PAD - 9;
const has = (c, r) => c >= 0 && c < COLS && r >= 0 && r < HALF[Math.abs(c - 5)];
const at = (c, r) => ({ x: PAD + (c + 0.5) * U, y: BASE - (r + 0.5) * U });
export const PANES = [];
for (let r = 13; r >= 0; r--) for (let c = COLS - 1; c >= 0; c--) if (has(c, r)) PANES.push(at(c, r)); // from the top, right to left
export const STARS = PANES.map((p) => star(p.x, p.y, U / 2));

// Carved outlines finish the tiling up to the edge of the arch.
export const CARVED = [];
for (let r = 0; r < 17; r++) for (let c = 0; c < COLS; c++) if (!has(c, r)) { const p = at(c, r); CARVED.push(star(p.x, p.y, U / 2)); }
// Small round panes sit between the stars, as in the old windows of Cairo and Istanbul.
export const JEWELS = [];
for (let r = -1; r < 14; r++) for (let c = -1; c < COLS; c++) {
  const near = [has(c, r), has(c + 1, r), has(c, r + 1), has(c + 1, r + 1)].filter(Boolean).length;
  if (near === 4) { const p = at(c, r); JEWELS.push({ x: p.x + U / 2, y: p.y - U / 2, odd: (r + c) % 2 }); }
}
export function arch(g) { // g = distance outside the glass
  const m = WIN.w / 2, l = PAD - g, r = WIN.w - l, b = BASE + g, y = (n) => BASE - n * U - g * 0.8, dx = 3.2 * U + g * 0.4;
  return `M${l} ${b}V${y(6.6)}C${l} ${y(8.7)} ${m - dx} ${y(11.8)} ${m} ${y(15.1) - g * 0.6}C${m + dx} ${y(11.8)} ${r} ${y(8.7)} ${r} ${y(6.6)}V${b}Z`;
}
export const nearestPane = (x, y) => {
  let best = 0, far = Infinity;
  PANES.forEach((p, i) => { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < far) { far = d; best = i; } });
  return far < 30 * 30 ? best + 1 : null;
};
