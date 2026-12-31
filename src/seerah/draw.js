// Drawing tools for the Seerah scenes. Everything is measured in units where the picture is 100 high, with 0,0 at the middle of its top edge.
// House rule: the prophets, the Prophet's ﷺ family and the Companions are never drawn, in any form. Other people are drawn without faces.
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
export const span = (t, a, b) => ease((t - a) / (b - a));
export const mix = (a, b, t) => a + (b - a) * t;
export function random(seed) { let a = seed * 7919 + 13; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function gradient(c, y0, y1, stops) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => (Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (stops.length - 1), s))); return g; }
export function glow(c, x, y, r, rgb, a = 1) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.3, `rgba(${rgb},${a * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
export const sky = (c, W, stops, to = 100) => { c.fillStyle = gradient(c, 0, to, stops); c.fillRect(-W, -20, W * 2, 140); };
export function stars(c, W, seed, n, to = 50, t = 0) { const r = random(seed); for (let i = 0; i < n; i++) { const x = (r() - 0.5) * W * 1.2, y = r() * to, z = 0.1 + r() * 0.22, p = r() * TAU; c.globalAlpha = (0.35 + 0.45 * Math.sin(t * 0.9 + p) ** 2) * (1 - y / to * 0.6); c.fillStyle = "#EAF1FF"; c.beginPath(); c.arc(x, y, z, 0, TAU); c.fill(); } c.globalAlpha = 1; }

// A broken line of rock, by halving and shifting.
function rock(seed, n, rough) { const r = random(seed); let a = [r() * 0.5, r() * 0.5]; let k = 1; while (a.length < n) { const b = []; for (let i = 0; i < a.length - 1; i++) b.push(a[i], (a[i] + a[i + 1]) / 2 + (r() - 0.5) * k); b.push(a[a.length - 1]); a = b; k *= rough; } return a; }
export function mountains(c, W, { seed, base, high, top, foot, rough = 0.56, light, side = 1, shape }) {
  const a = rock(seed, 129, rough), w = W * 1.3, X = (i) => -w / 2 + (i / (a.length - 1)) * w, Y = (i) => base - (clamp(a[i] + 0.35, 0.02, 1.6) * high) * (shape ? shape(X(i)) : 1);
  c.beginPath(); c.moveTo(-w / 2, 130); a.forEach((_, i) => c.lineTo(X(i), Y(i))); c.lineTo(w / 2, 130); c.closePath();
  c.fillStyle = gradient(c, base - high * 1.1, base + 8, [top, foot]); c.fill();
  if (!light) return;
  // Faces of the rock that catch the light, and creases that do not.
  c.save(); c.clip(); const r = random(seed + 50);
  for (let i = 1; i < a.length - 1; i++) { const lit = (Y(i + side) - Y(i)) > 0; const len = 2 + r() * high * 0.5; c.beginPath(); c.moveTo(X(i), Y(i)); c.lineTo(X(i + side), Y(i + side)); c.lineTo(X(i + side) + side * r() * 2, Y(i + side) + len); c.lineTo(X(i) + side * (0.4 + r()), Y(i) + len * 0.7); c.closePath(); c.fillStyle = lit ? light : "rgba(0,0,20,.13)"; c.globalAlpha = 0.25 + r() * 0.5; c.fill(); }
  c.restore(); c.globalAlpha = 1;
}
export function ground(c, W, y, stops, seed, dots = "rgba(60,30,10,.25)", bend = 1.2) {
  c.beginPath(); c.moveTo(-W, 130); for (let x = -W; x <= W; x += 3) c.lineTo(x, y + Math.sin(x * 0.07 + seed) * bend + Math.sin(x * 0.19 + seed * 2) * bend * 0.3); c.lineTo(W, 130); c.closePath(); c.fillStyle = gradient(c, y - 1, 102, stops); c.fill();
  const r = random(seed + 9); c.fillStyle = dots; for (let i = 0; i < 150; i++) { const d = r() ** 0.8, x = (r() - 0.5) * W * 1.3, z = mix(0.12, 0.9, d) * (0.5 + r()); c.beginPath(); c.ellipse(x, y + 2 + d * (98 - y), z * 1.7, z * 0.5, 0, 0, TAU); c.fill(); }
}
export function haze(c, W, y, h, rgb, a) { const g = c.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.5, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(-W, y - h, W * 2, h * 2); }

// Soft moving puffs of dust or smoke.
export function puffs(c, puff, t, { seed, n, x, y, w, h, size, speed, a }) { const r = random(seed); for (let i = 0; i < n; i++) { const p = r(), life = ((t * speed * (0.6 + r() * 0.8) + p) % 1 + 1) % 1, px = x + (r() - 0.5) * w - life * size * 0.8, py = y + (r() - 0.5) * h - life * size * 0.45, z = size * (0.45 + life) * (0.6 + r() * 0.8); c.globalAlpha = a * Math.sin(life * Math.PI); c.drawImage(puff, px - z / 2, py - z / 2, z, z); } c.globalAlpha = 1; }
export function makePuff(rgb) { const k = document.createElement("canvas"); k.width = k.height = 96; const c = k.getContext("2d"), r = random(3); for (let i = 0; i < 9; i++) { const x = 48 + (r() - 0.5) * 34, y = 50 + (r() - 0.5) * 26, z = 16 + r() * 18, g = c.createRadialGradient(x, y, 0, x, y, z); g.addColorStop(0, `rgba(${rgb},.4)`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 96, 96); } return k; }

// The Kaaba of that time as the early reports describe it: low walls of plain stone, no roof, cloth hung over them. x,y is the middle of its foot.
export function kaaba(c, x, y, z, { stone = "#B79A78", shade = "#7E6550", cloth = "#7A3B32", clothShade = "#552722", line = "rgba(50,30,20,.35)" } = {}) {
  c.save(); c.translate(x, y); c.scale(z, z);
  c.fillStyle = "rgba(0,0,0,.22)"; c.beginPath(); c.ellipse(1, 0.3, 9.5, 1.3, 0, 0, TAU); c.fill();
  const face = (pts, f) => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.fillStyle = f; c.fill(); };
  face([[-6.4, -9.1], [-0.6, -10], [6.8, -9.2], [1.8, -8.2]], "#3A2A22"); // open to the sky
  face([[-6.4, -9.1], [1.8, -8.4], [1.8, 0.6], [-6.4, -0.3]], stone); face([[1.8, -8.4], [6.8, -9.2], [6.8, -0.6], [1.8, 0.6]], shade);
  c.strokeStyle = line; c.lineWidth = 0.13; const r = random(5);
  for (let j = 1; j < 8; j++) { const l = -0.3 - j * 1.1, m = 0.6 - j * 1.12; c.beginPath(); c.moveTo(-6.4, l); c.lineTo(1.8, m); c.lineTo(6.8, -0.6 - j * 1.08); c.stroke(); for (let i = 0; i < 6; i++) { const q = (i + (j % 2) * 0.5 + r() * 0.3) / 6; if (q < 1) { const px = mix(-6.4, 1.8, q), py = mix(l, m, q); c.beginPath(); c.moveTo(px, py); c.lineTo(px, py + 1.1); c.stroke(); } } }
  // the hung cloth
  c.fillStyle = cloth; c.beginPath(); c.moveTo(-6.5, -9.2); c.lineTo(1.8, -8.5); c.lineTo(1.8, -3.6); for (let i = 0; i <= 8; i++) c.lineTo(mix(1.8, -6.5, i / 8), mix(-3.6, -4.4, i / 8) + (i % 2 ? 0.45 : 0)); c.closePath(); c.fill();
  c.fillStyle = clothShade; c.beginPath(); c.moveTo(1.8, -8.5); c.lineTo(6.9, -9.3); c.lineTo(6.9, -4.6); for (let i = 0; i <= 5; i++) c.lineTo(mix(6.9, 1.8, i / 5), mix(-4.6, -3.6, i / 5) + (i % 2 ? 0.4 : 0)); c.closePath(); c.fill();
  c.strokeStyle = "rgba(255,225,170,.28)"; c.lineWidth = 0.22; [0.28, 0.5, 0.72].forEach((q) => { c.beginPath(); c.moveTo(-6.5, mix(-9.2, -4.4, q)); c.lineTo(1.8, mix(-8.5, -3.6, q)); c.lineTo(6.9, mix(-9.3, -4.6, q)); c.stroke(); });
  c.fillStyle = "#4A2F20"; c.beginPath(); c.moveTo(-0.9, 0.3); c.lineTo(-0.9, -3.4); c.lineTo(0.9, -3.2); c.lineTo(0.9, 0.5); c.closePath(); c.fill(); c.strokeStyle = "#D9A85A"; c.lineWidth = 0.16; c.beginPath(); c.arc(0.45, -1.5, 0.24, 0, TAU); c.stroke();
  c.restore();
}
// Low houses of stone and mud. lit: how warmly the doorways glow.
export function houses(c, list, { wall, side, dark, lit = 0 }) { list.forEach(([x, y, w, h], i) => { c.fillStyle = "rgba(0,0,0,.16)"; c.fillRect(x - w * 0.5, y - 0.2, w * 1.35, 0.7); c.fillStyle = wall; c.fillRect(x - w / 2, y - h, w * 0.72, h); c.fillStyle = side; c.beginPath(); c.moveTo(x + w * 0.22, y - h); c.lineTo(x + w * 0.62, y - h * 0.94); c.lineTo(x + w * 0.62, y - 0.3); c.lineTo(x + w * 0.22, y); c.fill(); c.fillStyle = wall; for (let k = 0; k < 4; k++) c.fillRect(x - w / 2 + k * w * 0.2, y - h - 0.35, w * 0.1, 0.4); c.fillStyle = dark; c.fillRect(x - w * 0.24, y - h * 0.6, w * 0.17, h * 0.6); c.fillRect(x + w * 0.02, y - h * 0.74, w * 0.09, h * 0.18); if (lit && i % 3 !== 1) { c.globalAlpha = lit; c.fillStyle = "#FFC766"; c.fillRect(x - w * 0.24, y - h * 0.6, w * 0.17, h * 0.6); c.fillRect(x + w * 0.02, y - h * 0.74, w * 0.09, h * 0.18); glow(c, x - w * 0.15, y - h * 0.3, w * 1.1, "255,180,80", 0.4 * lit); c.globalAlpha = 1; } }); }

/* ---- The elephant. 100 high at the shoulder, facing right, standing on 0,0. ---- */
const SKIN = { top: "#A3948C", mid: "#6F625F", low: "#3E3638", far: "#3B3336", ear: "#867873", earLow: "#574B4B", rim: "rgba(255,214,150,.75)", line: "rgba(25,16,20,.32)", cloth: "#A8322D", clothLow: "#6D1C22", gold: "#E9B44C" };
function limb(c, hx, hy, fx, fy, bend, wide, fill, nails) {
  const a = 28, b = 28, dx = fx - hx, dy = fy - hy, d = Math.min(a + b - 0.2, Math.hypot(dx, dy) || 1), k = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), g = Math.atan2(dy, dx) + bend * k, kx = hx + Math.cos(g) * a, ky = Math.min(-wide * 0.7, hy + Math.sin(g) * a);
  c.fillStyle = c.strokeStyle = fill; c.lineCap = c.lineJoin = "round";
  const seg = (x0, y0, w0, x1, y1, w1) => { const m = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, u = Math.cos(m), v = Math.sin(m); c.beginPath(); c.moveTo(x0 + u * w0, y0 + v * w0); c.lineTo(x1 + u * w1, y1 + v * w1); c.lineTo(x1 - u * w1, y1 - v * w1); c.lineTo(x0 - u * w0, y0 - v * w0); c.closePath(); c.fill(); c.beginPath(); c.arc(x0, y0, w0, 0, TAU); c.arc(x1, y1, w1, 0, TAU); c.fill(); };
  seg(hx, hy, wide, kx, ky, wide * 0.72); seg(kx, ky, wide * 0.72, fx, fy - 5, wide * 0.62);
  c.beginPath(); c.moveTo(fx - wide * 0.66, fy - 7); c.lineTo(fx + wide * 0.66, fy - 7); c.lineTo(fx + wide * 0.86, fy - 1); c.quadraticCurveTo(fx + wide * 0.8, fy, fx, fy); c.quadraticCurveTo(fx - wide * 0.8, fy, fx - wide * 0.8, fy - 1); c.closePath(); c.fill();
  if (nails) { c.fillStyle = nails; [0.05, 0.38, 0.68].forEach((q) => { c.beginPath(); c.ellipse(fx + wide * q, fy - 2, 1.5, 1.7, 0, 0, TAU); c.fill(); }); }
}
export function elephant(c, { t = 0, walk = null, kneel = 0, head = 0, trunk = 0, dress = true, skin = SKIN } = {}) {
  const bob = walk === null ? Math.sin(t * 1.3) * 0.5 : Math.sin(walk * 2) * 1.1, drop = kneel * 33 + bob, P = { ...SKIN, ...skin };
  const foot = (ph) => (walk === null ? [0, 0] : [Math.cos(walk + ph) * 9, Math.max(0, Math.sin(walk + ph)) * 5.5]);
  const leg = (front, far) => { const [sx, up] = foot((front ? 1.5 : 0) + (far ? Math.PI : 0)), hx = (front ? 27 : -47) + (far ? 9 : 0), hy = (front ? -53 : -56) + drop; limb(c, hx, hy, hx + sx + (front ? 39 : -40) * kneel, -up - kneel * 1, front ? 1 - 2 * ease(kneel * 1.4) : -1, front ? 11.5 : 13.5, far ? P.far : gradient(c, -70 + drop, 0, [P.mid, P.low]), far ? null : "rgba(235,215,195,.4)"); };
  c.lineCap = "round"; c.lineJoin = "round";
  // tail
  c.strokeStyle = P.far; c.lineWidth = 2.6; const sw = Math.sin(t * 2.1) * 4; c.beginPath(); c.moveTo(-64, -80 + drop); c.quadraticCurveTo(-74 + sw * 0.4, -64 + drop, -71 + sw, -44 + drop * 0.7); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(-71 + sw, -45 + drop * 0.7); c.lineTo(-72 + sw * 1.3, -37 + drop * 0.7); c.stroke();
  leg(true, true); leg(false, true);
  // body
  c.save(); c.translate(0, drop);
  const body = new Path2D("M44 -91C31 -105 12 -102 -3 -98C-20 -94 -36 -103 -51 -95C-67 -86 -71 -68 -66 -51C-61 -38 -42 -37 -21 -35C5 -32 29 -35 43 -45C55 -56 55 -80 44 -91Z");
  c.fillStyle = gradient(c, -104, -34, [P.top, [0.38, P.mid], [1, P.low]].map((s, i) => (i ? s : [0, s]))); c.fill(body);
  c.save(); c.clip(body); c.strokeStyle = P.line; c.lineWidth = 0.7; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-62 + i * 13, -58 + (i % 3) * 5); c.quadraticCurveTo(-56 + i * 13, -48, -60 + i * 13, -36); c.stroke(); }
  c.strokeStyle = P.rim; c.lineWidth = 3; c.stroke(body); c.fillStyle = P.low; c.globalAlpha = 0.5; c.fillRect(-80, -44, 160, 20); c.globalAlpha = 1;
  if (dress) { const cloth = new Path2D("M-40 -112H22V-66Q14 -58 6 -64Q-3 -56 -11 -63Q-20 -55 -28 -63Q-35 -58 -40 -64Z"); c.fillStyle = gradient(c, -100, -58, [P.cloth, P.clothLow]); c.fill(cloth); c.strokeStyle = P.gold; c.lineWidth = 1.8; c.stroke(cloth); c.lineWidth = 0.9; c.beginPath(); c.moveTo(-40, -74); c.lineTo(22, -74); c.stroke(); for (let i = 0; i < 5; i++) { c.fillStyle = P.gold; c.save(); c.translate(-32 + i * 11.5, -84); c.rotate(Math.PI / 4); c.fillRect(-2, -2, 4, 4); c.rotate(Math.PI / 4); c.fillRect(-2, -2, 4, 4); c.restore(); } }
  c.restore();
  if (dress) { c.strokeStyle = P.gold; c.lineWidth = 2; c.beginPath(); c.moveTo(22, -72); c.quadraticCurveTo(40, -60, 48, -66); c.stroke(); }
  c.restore();
  leg(true, false); leg(false, false);
  // head
  c.save(); c.translate(44, -79 + drop + kneel * 1); c.rotate(head + Math.sin(t * 0.9) * 0.02 + (walk === null ? 0 : Math.sin(walk * 2 + 1) * 0.025));
  const pts = []; let x = 25, y = 9, g = 1.42 - trunk * 0.25; const N = 16; for (let i = 0; i <= N; i++) { pts.push([x, y, mix(8.4, 2.5, (i / N) ** 0.8), g]); const q = i / N; g += -0.012 + q * 0.03 + trunk * (q < 0.45 ? -0.07 : -0.2 * q) + Math.sin(t * 1.4 - i * 0.32) * 0.022 - (1 - Math.abs(trunk)) * (q > 0.6 ? 0.1 : -0.015) - kneel * (q > 0.2 ? 0.11 : 0.03); x += Math.cos(g) * 4.6; y += Math.sin(g) * 4.6; if (y > 78 - drop) y = 78 - drop; }
  // far tusk, trunk, near tusk
  const tusk = (dx, dy, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(20 + dx, 17 + dy); c.quadraticCurveTo(32 + dx, 33 + dy, 50 + dx, 27 + dy); c.quadraticCurveTo(34 + dx, 28 + dy, 26 + dx, 13 + dy); c.closePath(); c.fill(); };
  tusk(4, -1, "#A99A85");
  c.beginPath(); pts.forEach(([px, py, w, a], i) => { const X = px - Math.sin(a) * -w, Y = py + Math.cos(a) * -w; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }); [...pts].reverse().forEach(([px, py, w, a]) => c.lineTo(px + Math.sin(a) * -w, py - Math.cos(a) * -w)); c.closePath(); c.fillStyle = gradient(c, 0, 72, [P.mid, P.low]); c.fill();
  c.strokeStyle = P.line; c.lineWidth = 0.7; pts.forEach(([px, py, w, a], i) => { if (i > 1) { c.beginPath(); c.moveTo(px + Math.sin(a) * w * 0.9, py - Math.cos(a) * w * 0.9); c.lineTo(px - Math.sin(a) * w * 0.5, py + Math.cos(a) * w * 0.5); c.stroke(); } });
  const skull = new Path2D("M-12 -13C-3 -27 15 -28 25 -18C32 -10 34 1 33 11C31 20 25 25 16 25C5 25 -8 18 -13 8Z"); c.fillStyle = gradient(c, -26, 26, [P.top, P.mid, P.low]); c.fill(skull); c.save(); c.clip(skull); c.strokeStyle = P.rim; c.lineWidth = 2.6; c.stroke(skull); c.restore(); c.fillStyle = P.mid; c.beginPath(); c.ellipse(26, 9, 7.6, 11, 0.1, 0, TAU); c.fill();
  tusk(0, 0, "#F1E3C8");
  if (dress) { c.fillStyle = P.cloth; c.beginPath(); c.moveTo(2, -24.5); c.quadraticCurveTo(18, -26, 27, -15); c.lineTo(25, -2); c.quadraticCurveTo(16, -10, 6, -12); c.closePath(); c.fill(); c.strokeStyle = P.gold; c.lineWidth = 1.2; c.stroke(); }
  c.fillStyle = "#1B1215"; c.beginPath(); c.ellipse(20, 1.5, 1.7, 1.3, 0.2, 0, TAU); c.fill(); c.strokeStyle = P.line; c.lineWidth = 0.9; c.beginPath(); c.arc(20, 2, 3.3, 3.4, 6); c.stroke();
  const flap = 1 - 0.13 * (0.5 + 0.5 * Math.sin(t * 1.7)) - kneel * 0.05; c.save(); c.translate(3, -3); c.scale(flap, 1); const ear = new Path2D("M3 -13C-9 -25 -30 -21 -35 -4C-38 12 -30 30 -17 38C-9 33 1 17 5 2Z"); c.fillStyle = gradient(c, -22, 38, [P.ear, P.earLow]); c.fill(ear); c.strokeStyle = P.line; c.lineWidth = 0.8; [[-20, 20], [-27, 8], [-12, 26]].forEach(([ex, ey]) => { c.beginPath(); c.moveTo(-3, -6); c.quadraticCurveTo(ex * 0.7, ey * 0.2, ex, ey); c.stroke(); }); c.save(); c.clip(ear); c.strokeStyle = P.rim; c.lineWidth = 1.8; c.stroke(ear); c.restore(); c.restore();
  c.restore();
}

/* ---- A soldier of the army. 100 high, facing right, no face. pose: walk, stand, pull, look, run, fallen ---- */
const CLOTHS = [["#7D3A2C", "#C98B4B"], ["#4C4A5E", "#9A8F86"], ["#8A6A3E", "#D9B778"], ["#5C2F3C", "#B0714F"], ["#3F5358", "#A59C83"]];
export function soldier(c, { phase = 0, pose = "walk", kind = 0, spear = true, shield = true } = {}) {
  const [tunic, wrap] = CLOTHS[kind % CLOTHS.length], run = pose === "run", moving = pose === "walk" || run, stride = moving ? Math.sin(phase) * (run ? 24 : 15) : pose === "pull" ? 14 : 5, lean = run ? 0.22 : pose === "pull" ? -0.34 : moving ? 0.05 : 0;
  c.save(); if (pose === "fallen") { c.translate(-34, -8); c.rotate(Math.PI / 2 - 0.12); c.translate(0, 8); }
  c.lineCap = c.lineJoin = "round";
  const bounce = moving ? Math.abs(Math.cos(phase)) * -2 : 0; c.translate(0, bounce);
  const leg = (s, f) => { const up = moving ? Math.max(0, Math.cos(phase) * Math.sign(s)) * (run ? 13 : 6) : 0; c.strokeStyle = f; c.lineWidth = 8; c.beginPath(); c.moveTo(0, -44); c.quadraticCurveTo(s * 0.7 + 4, -24, s - (run ? up * 0.6 : 0), -4 - up); c.lineTo(s + 5, -3 - up); c.stroke(); };
  leg(-stride, "#3B2A26"); leg(stride, "#4B352D");
  c.translate(0, -44); c.rotate(lean); c.translate(0, 44);
  const cs = moving ? Math.sin(phase * 1) * 3 : 0;
  c.fillStyle = "rgba(30,18,24,.85)"; c.beginPath(); c.moveTo(4, -78); c.quadraticCurveTo(-18, -66, -17 - (run ? 12 : 2) + cs, -26); c.quadraticCurveTo(-8, -30, 3, -34); c.closePath(); c.fill();
  c.fillStyle = tunic; c.beginPath(); c.moveTo(-8, -76); c.quadraticCurveTo(0, -81, 9, -76); c.lineTo(11, -50); c.lineTo(14 + cs, -26); c.lineTo(-12 + cs, -26); c.lineTo(-9, -50); c.closePath(); c.fill(); c.strokeStyle = wrap; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-9, -50); c.lineTo(11, -50); c.stroke();
  // head: cloth wrapped all round, nothing drawn where a face would be
  const up = pose === "look" ? -0.5 : 0; c.save(); c.translate(1, -80); c.rotate(up); c.fillStyle = "#5A3D30"; c.beginPath(); c.ellipse(2, -8, 6.6, 8, 0, 0, TAU); c.fill(); c.fillStyle = wrap; c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(-10, -20, 2, -20); c.quadraticCurveTo(11, -20, 9.5, -11); c.quadraticCurveTo(2, -13, 0.5, 1); c.closePath(); c.fill(); c.restore();
  // arms
  c.strokeStyle = "#5A3D30"; c.lineWidth = 6;
  if (pose === "pull") { c.beginPath(); c.moveTo(3, -72); c.lineTo(24, -62); c.stroke(); }
  else if (pose === "look") { c.beginPath(); c.moveTo(4, -72); c.lineTo(17, -80); c.lineTo(14, -95); c.stroke(); }
  else if (run) { c.beginPath(); c.moveTo(2, -72); c.lineTo(16 + stride * 0.3, -60); c.lineTo(24 + stride * 0.3, -70); c.stroke(); }
  else { c.beginPath(); c.moveTo(3, -72); c.lineTo(9, -58); c.lineTo(16, -62); c.stroke(); if (spear) { c.strokeStyle = "#2C1D18"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(13, -18); c.lineTo(20, -128); c.stroke(); c.fillStyle = "#CDBFA8"; c.beginPath(); c.moveTo(20.6, -142); c.lineTo(24, -127); c.lineTo(16.6, -127); c.closePath(); c.fill(); } }
  if (shield && !run && pose !== "pull") { c.fillStyle = "#6A4326"; c.beginPath(); c.ellipse(-7, -57, 9.5, 13.5, 0.1, 0, TAU); c.fill(); c.strokeStyle = wrap; c.lineWidth = 2; c.stroke(); c.fillStyle = "#D9A85A"; c.beginPath(); c.arc(-7, -57, 2.8, 0, TAU); c.fill(); }
  c.restore();
}
// Ready-made pictures of soldiers, so that hundreds can march smoothly.
export function troop(scale, size, tint, poses = ["walk"]) {
  const k = (size / 100) * scale, W = Math.ceil(120 * k), H = Math.ceil(158 * k), out = {}, frames = 10;
  const make = (o) => { const v = document.createElement("canvas"); v.width = W; v.height = H; const c = v.getContext("2d"); c.setTransform(k, 0, 0, k, 60 * k, 150 * k); soldier(c, o); if (tint) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-atop"; c.fillStyle = tint; c.fillRect(0, 0, W, H); } return v; };
  poses.forEach((pose) => { const still = !["walk", "run"].includes(pose); out[pose] = CLOTHS.map((_, kind) => Array.from({ length: still ? 1 : frames }, (_, i) => make({ pose, kind, phase: (i / frames) * TAU, spear: kind !== 3 }))); });
  return (c, x, y, { pose = "walk", kind = 0, phase = 0, flip = false, z = 1, turn = 0 } = {}) => { const set = out[pose][kind % CLOTHS.length], f = set[Math.floor((((phase / TAU) % 1) + 1) * set.length) % set.length], w = 1.2 * size * z, h = 1.58 * size * z; if (flip || turn) { c.save(); c.translate(x, y); if (turn) c.rotate(turn); if (flip) c.scale(-1, 1); c.drawImage(f, -w / 2, -1.5 * size * z, w, h); c.restore(); } else c.drawImage(f, x - w / 2, y - 1.5 * size * z, w, h); };
}
export function banner(c, x, y, h, t, color, pole = "#2C1D18") { c.strokeStyle = pole; c.lineWidth = h * 0.02; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); c.fillStyle = color; c.beginPath(); const w = h * 0.42, n = 8; c.moveTo(x, y - h); for (let i = 1; i <= n; i++) c.lineTo(x - (i / n) * w, y - h + Math.sin(t * 4 - i * 0.9) * h * 0.022 * (i / n) * 2 + h * 0.03 * (i / n)); for (let i = n; i >= 0; i--) c.lineTo(x - (i / n) * w * (i === n ? 0.82 : 1), y - h * 0.74 + Math.sin(t * 4 - i * 0.9) * h * 0.022 * (i / n) * 2 - h * 0.03 * (i / n)); c.closePath(); c.fill(); }

/* ---- Birds. A far one is two strokes; a near one is drawn in full, with a stone in its beak and one in each foot. ---- */
export function farBird(c, x, y, z, flap, tilt = 0) { const h = Math.sin(flap) * 0.62; const u = Math.cos(tilt), v = Math.sin(tilt), P = (a, b) => [x + (a * u - b * v) * z, y + (a * v + b * u) * z]; const a = P(-1, -h * 0.9), b = P(-0.42, -0.34 - h * 0.2), m = P(0, 0.08), d = P(0.42, -0.34 - h * 0.2), e = P(1, -h * 0.9), lo = P(0, 0.3); c.moveTo(...a); c.quadraticCurveTo(...b, ...m); c.quadraticCurveTo(...d, ...e); c.quadraticCurveTo(...d, ...lo); c.quadraticCurveTo(...b, ...a); }
export function nearBird(c, x, y, z, flap, { body = "#17141D", light = "#4B4560", stone = "#B4623C" } = {}) {
  const f = Math.sin(flap), wing = (s, col) => { const u = (f * 40 + 9) * s, Y = (q, sweep) => -u * q - sweep; c.fillStyle = col; c.beginPath(); c.moveTo(12, -3); c.bezierCurveTo(8, Y(0.35, 5), 0, Y(0.75, 5), -24, Y(1.06, 2)); c.bezierCurveTo(-15, Y(0.8, 0), -15, Y(0.62, -1), -21, Y(0.55, -3)); c.bezierCurveTo(-13, Y(0.42, -3), -14, Y(0.22, -3), -12, 1); c.closePath(); c.fill(); };
  c.save(); c.translate(x, y + f * z * 1.2); c.scale(z / 20, z / 20); c.rotate(0.05);
  c.save(); c.translate(6, -1); wing(0.92, light); c.restore();
  c.fillStyle = body; c.beginPath(); c.moveTo(27, -3); c.bezierCurveTo(20, -10, 6, -8, -10, -3); c.lineTo(-34, -7); c.lineTo(-25, -1); c.lineTo(-35, 4); c.lineTo(-10, 4); c.bezierCurveTo(4, 9, 19, 6, 27, -3); c.fill();
  c.beginPath(); c.arc(23, -4.5, 5.6, 0, TAU); c.fill(); c.fillStyle = "#C9A15B"; c.beginPath(); c.moveTo(27, -7); c.lineTo(35.5, -3.6); c.lineTo(27.4, -1.8); c.fill();
  c.strokeStyle = "#8D6B3C"; c.lineWidth = 1.3; [[-2, 5], [5, 6]].forEach(([a, b]) => { c.beginPath(); c.moveTo(a, b - 1); c.lineTo(a - 3, b + 6); c.stroke(); });
  c.fillStyle = stone; [[36, -2.4], [-5.5, 13], [2, 14]].forEach(([a, b]) => { c.beginPath(); c.ellipse(a, b, 2.5, 2.1, 0.4, 0, TAU); c.fill(); });
  wing(1, body); c.restore();
}
