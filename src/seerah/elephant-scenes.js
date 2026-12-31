import { TAU, banner, clamp, ease, elephant, farBird, glow, ground, haze, houses, kaaba, makePuff, mix, mountains, nearBird, puffs, random, sky, span, stars, troop } from "./draw";

// Each scene is given { W, scale } and returns its still layers and a function that draws one moment of it.
// layers: [draw(c), how far it drifts with the camera]. W is the width of the picture when it is 100 high.
const VILLAGE = [[-31, 74, 8, 5], [-39, 71, 7, 4.4], [-23, 70.5, 6, 4], [-47, 75.5, 9, 5.4], [-58, 72, 8, 5], [24, 70.5, 6, 4.2], [33, 74, 8, 5.2], [42, 71, 7, 4.4], [50, 76, 9, 5.6], [62, 72, 8, 5], [-16, 69, 5, 3.4], [16.5, 69, 5, 3.4], [-70, 76, 9, 5], [74, 76, 9, 5]];
const valley = (W, p) => [
  [(c) => { sky(c, W, p.sky, 66); if (p.stars) stars(c, W, 4, 130, 48); if (p.sun) glow(c, p.sun[0], p.sun[1], p.sun[2], p.sun[3], 1); if (p.moon) { glow(c, p.moon[0], p.moon[1], 20, "190,215,255", 0.55); c.fillStyle = "#F4F8FF"; c.beginPath(); c.arc(p.moon[0], p.moon[1], 3.3, 0, TAU); c.fill(); } }, 0.1],
  [(c) => { mountains(c, W, { seed: 21, base: 66, high: 30, top: p.far[0], foot: p.far[1], light: p.lit?.[0], side: p.side || 1, shape: (x) => 0.65 + 0.5 * Math.min(1, Math.abs(x) / 42) }); haze(c, W, 64, 9, p.haze, 0.55); }, 0.3],
  [(c) => { mountains(c, W, { seed: 34, base: 70, high: 26, top: p.near[0], foot: p.near[1], light: p.lit?.[1], side: p.side || 1, shape: (x) => 0.12 + 1.1 * ease((Math.abs(x) - 14) / 40) }); haze(c, W, 70, 7, p.haze, 0.4); }, 0.55],
  [(c) => { ground(c, W, 69, p.ground, 3, p.dots); houses(c, VILLAGE, p.houses); kaaba(c, 0, 80, 1.3, p.kaaba); }, 1],
];
const DAWN = { sky: ["#2B3A78", "#8C6C9C", "#F0A884", "#FFD9A0"], sun: [22, 52, 50, "255,226,160"], far: ["#7D6388", "#D9A08E"], near: ["#4E3F5E", "#A5747A"], lit: ["rgba(255,205,150,.55)", "rgba(255,190,130,.5)"], side: -1, haze: "255,205,160", ground: ["#C99872", "#9A6E58", "#6B4A47"], houses: { wall: "#C79C76", side: "#8E6A5A", dark: "#4A3236", lit: 0.8 } };
const NIGHT = { sky: ["#060A22", "#12204F", "#2B467F"], stars: true, moon: [-20, 20], far: ["#1D2C5C", "#31487F"], near: ["#101A3E", "#22345F"], lit: ["rgba(150,185,240,.3)", "rgba(140,175,235,.28)"], haze: "110,150,215", ground: ["#3A4C7C", "#212E58", "#111A3A"], dots: "rgba(5,10,35,.35)", houses: { wall: "#54658F", side: "#303E69", dark: "#0C1230" }, kaaba: { stone: "#7F8DB0", shade: "#48557F", cloth: "#4B3355", clothShade: "#2E2342", line: "rgba(10,15,45,.4)" } };
const DAY = { sky: ["#2F7FC4", "#8CC4E8", "#FFE7BE"], sun: [30, 40, 62, "255,240,190"], far: ["#8C8494", "#D8C2AE"], near: ["#6C5A5E", "#B59480"], lit: ["rgba(255,236,200,.6)", "rgba(255,225,180,.55)"], side: -1, haze: "255,235,205", ground: ["#E0BE92", "#C0966C", "#94694E"], houses: { wall: "#DDB88C", side: "#A98262", dark: "#4A3330" } };
const smoke = (c, puff, t, a = 0.3) => [[-31, 68], [42, 66], [-47, 69]].forEach(([x, y], i) => puffs(c, puff, t, { seed: i + 3, n: 5, x: x + 3, y: y - 6, w: 1, h: 7, size: 6, speed: 0.07, a }));

// 1. The valley at first light, with the House in the middle.
const house = ({ W }) => { const puff = makePuff("225,215,215"); return { zoom: (t) => 1 + 0.1 * span(t, 0, 16), at: [0, 74], pan: () => 0, layers: valley(W, DAWN), draw(c, t) { smoke(c, puff, t, 0.32); c.globalCompositeOperation = "screen"; glow(c, 22, 54, 46 + Math.sin(t * 0.5) * 3, "255,190,120", 0.28 * span(t, 0, 7)); c.globalCompositeOperation = "source-over"; } }; };

// 2. Dusk in San'a: tower houses, the tall building, and an army gathering by torchlight.
const sana = ({ W, scale }) => {
  const r = random(12), men = troop(scale, 13, "rgba(28,12,46,.55)", ["stand"]), far = troop(scale, 6.5, "rgba(50,24,70,.7)", ["stand"]), smokeP = makePuff("120,70,90");
  const tower = (c, x, y, w, h, col, seed) => { const q = random(seed); c.fillStyle = col; c.fillRect(x - w / 2, y - h, w, h + 6); for (let i = 0; i < 4; i++) c.fillRect(x - w / 2 + i * w * 0.27, y - h - 0.9, w * 0.17, 1.1); const rows = Math.floor(h / 4.6); for (let j = 0; j < rows; j++) { const yy = y - h + 2.4 + j * 4.6; c.fillStyle = "rgba(255,225,190,.16)"; c.fillRect(x - w / 2, yy - 1.3, w, 0.35); for (let i = 0; i < 3; i++) { const on = q() > 0.42; const xx = x - w / 2 + w * (0.17 + i * 0.27); if (on) glow(c, xx + w * 0.06, yy + 0.8, 2.6, "255,170,70", 0.35); c.fillStyle = on ? "#FFC25E" : "rgba(10,5,25,.6)"; c.beginPath(); c.moveTo(xx, yy + 1.9); c.lineTo(xx, yy + 0.6); c.quadraticCurveTo(xx + w * 0.065, yy - 0.7, xx + w * 0.13, yy + 0.6); c.lineTo(xx + w * 0.13, yy + 1.9); c.fill(); } } };
  const back = Array.from({ length: 80 }, (_, i) => [(r() - 0.5) * W * 1.15, 74 + (i / 80) * 6, i]), row = Array.from({ length: 15 }, (_, i) => [(i - 7) * 12.5 + (r() - 0.5) * 4, 95 + r() * 7, i]).sort((a, b) => a[1] - b[1]), torches = [[-34, 80], [-12, 79], [13, 80], [33, 79], [56, 80], [-57, 79]];
  return { zoom: (t) => 1.1 - 0.1 * span(t, 0, 14), at: [0, 60], pan: (t) => mix(-2.5, 2.5, span(t, 0, 18)), layers: [
    [(c) => { sky(c, W, ["#1C1546", "#5B2D6D", "#C4546A", "#FFB070"], 74); stars(c, W, 9, 60, 26); glow(c, -26, 70, 48, "255,170,100", 0.7); }, 0.1],
    [(c) => { mountains(c, W, { seed: 45, base: 72, high: 26, top: "#5A2F66", foot: "#B65A72", light: "rgba(255,150,120,.3)" }); haze(c, W, 70, 8, "255,150,110", 0.4); }, 0.3],
    [(c) => { [[-58, 72, 8, 20], [-47, 72, 7, 27], [-37, 72, 8, 21], [-28, 72, 6, 15], [27, 72, 7, 17], [36, 72, 8, 25], [46, 72, 7, 20], [56, 72, 9, 29], [68, 72, 8, 21], [-70, 72, 9, 25]].forEach(([x, y, w, h], i) => tower(c, x, y, w, h, i % 2 ? "#47234F" : "#57304F", i + 2)); }, 0.55],
    [(c) => { // the tall building: tiers narrowing to a dome, richly banded
      const col = "#2E173F"; glow(c, 0, 50, 34, "255,175,95", 0.42); [[24, 74, 24], [18, 51, 12], [12.5, 40, 10]].forEach(([w, y, h], j) => { c.fillStyle = col; c.fillRect(-w / 2, y - h, w, h + 1); c.fillStyle = "#E3A24E"; c.globalAlpha = 0.8; c.fillRect(-w / 2 - 0.6, y - h, w + 1.2, 0.6); c.fillRect(-w / 2, y - h + 2, w, 0.25); c.globalAlpha = 1; const n = 5 - j; for (let i = 0; i < n; i++) { const x = -w / 2 + (w / n) * (i + 0.5); c.fillStyle = "#FFC765"; c.beginPath(); c.moveTo(x - 0.95, y - h * 0.24); c.lineTo(x - 0.95, y - h * 0.56); c.quadraticCurveTo(x, y - h * 0.78, x + 0.95, y - h * 0.56); c.lineTo(x + 0.95, y - h * 0.24); c.fill(); } });
      c.fillStyle = col; c.beginPath(); c.moveTo(-5, 30.3); c.bezierCurveTo(-5, 21.5, 5, 21.5, 5, 30.3); c.fill(); c.strokeStyle = "rgba(255,190,110,.7)"; c.lineWidth = 0.35; c.beginPath(); c.moveTo(-5, 30.3); c.bezierCurveTo(-5, 21.5, 5, 21.5, 5, 30.3); c.stroke(); c.fillStyle = "#120A22"; c.beginPath(); c.moveTo(-2.4, 74); c.lineTo(-2.4, 65); c.quadraticCurveTo(0, 60, 2.4, 65); c.lineTo(2.4, 74); c.fill(); }, 0.7],
    [(c) => { ground(c, W, 73, ["#7C3E57", "#4C2546", "#211133"], 6, "rgba(20,5,30,.4)"); }, 1]],
    draw(c, t) {
      back.forEach(([x, y, i]) => far(c, x, y, { pose: "stand", kind: i }));
      torches.forEach(([x, y], i) => { const f = 0.8 + 0.2 * Math.sin(t * 9 + i * 2) * Math.sin(t * 5.3 + i); glow(c, x, y - 11, 13 * f, "255,160,60", 0.6); c.strokeStyle = "#1A0D26"; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x, y + 1); c.lineTo(x, y - 10); c.stroke(); c.fillStyle = "#FFE39A"; c.beginPath(); c.moveTo(x - 0.8, y - 10); c.quadraticCurveTo(x - 1.1, y - 12, x + Math.sin(t * 8 + i) * 0.5, y - 13.6 * (0.96 + f * 0.05)); c.quadraticCurveTo(x + 1.1, y - 12, x + 0.8, y - 10); c.fill(); });
      puffs(c, smokeP, t, { seed: 8, n: 12, x: 0, y: 78, w: W, h: 5, size: 20, speed: 0.05, a: 0.25 });
      c.save(); c.translate(mix(-24, -20, span(t, 0, 12)), 92); c.scale(0.27, 0.27); elephant(c, { t, walk: t < 12 ? t * 1.4 : null, skin: { top: "#6E5470", mid: "#46304F", low: "#231734", far: "#1C1230", ear: "#5B4362", earLow: "#33213F", rim: "rgba(255,170,90,.8)" } }); c.restore();
      row.forEach(([x, y, i]) => men(c, x, y + Math.sin(t * 1.1 + i) * 0.08, { pose: "stand", kind: i }));
      banner(c, 24, 97, 32, t, "#A3303A"); banner(c, 44, 95, 26, t + 2, "#8A2836");
    } };
};

// 3. The army crosses the desert, the great elephant at its head.
const march = ({ W, scale }) => {
  const r = random(31), near = troop(scale, 17, "rgba(70,24,16,.42)"), mid = troop(scale, 9.5, "rgba(140,60,34,.5)"), far = troop(scale, 5, "rgba(205,115,70,.62)"), dust = makePuff("255,205,150"), fore = makePuff("120,60,40");
  const rank = (n, y0, y1) => Array.from({ length: n }, (_, i) => [r(), y0 + r() * (y1 - y0), Math.floor(r() * 5), r() * TAU]).sort((a, b) => a[1] - b[1]);
  const A = rank(90, 65.5, 68), B = rank(46, 73, 77), C = rank(9, 98, 104), w = W * 1.5, loop = (u, v) => (((u + v) % 1) + 1) % 1 * w - w / 2;
  return { zoom: (t) => 1 + 0.06 * Math.sin(t * 0.12), at: [6, 70], pan: (t) => t * 0.8, layers: [
    [(c) => { sky(c, W, ["#7A3B52", "#D9704E", "#FFB765", "#FFE2A6"], 64); glow(c, 26, 46, 56, "255,240,190", 1); c.fillStyle = "#FFF7DC"; c.beginPath(); c.arc(26, 46, 7.5, 0, TAU); c.fill(); }, 0],
    [(c) => { mountains(c, W, { seed: 61, base: 65, high: 15, top: "#C4684F", foot: "#F2A369", light: "rgba(255,220,160,.35)", side: -1 }); haze(c, W, 63, 7, "255,215,150", 0.7); }, 0.05]],
    draw(c, t) {
      const g = (y, stops, seed) => ground(c, W, y, stops, seed + t * 0.02, "rgba(0,0,0,0)", 1);
      g(64.5, ["#E79A5E", "#D58550", "#C97A4B"], 2);
      A.forEach(([u, y, k, p]) => far(c, loop(u, t * 0.008), y, { kind: k, phase: t * 5 + p }));
      for (let i = 0; i < 3; i++) { c.save(); c.translate(loop(0.2 + i * 0.27, t * 0.008), 68.6); c.scale(0.105, 0.105); elephant(c, { t: t + i * 3, walk: t * 2.3 + i, skin: { top: "#C98A68", mid: "#AC6B52", low: "#8F523F", far: "#8A4E3C", ear: "#B97A5C", earLow: "#9C5E47", rim: "rgba(255,230,170,.7)", cloth: "#B3452F", clothLow: "#93372B" } }); c.restore(); }
      puffs(c, dust, t, { seed: 2, n: 16, x: 0, y: 69, w: w, h: 3, size: 15, speed: 0.09, a: 0.5 });
      g(71.5, ["#DB8A50", "#BC6B40", "#A2563A"], 5);
      B.forEach(([u, y, k, p]) => mid(c, loop(u, t * 0.012), y, { kind: k, phase: t * 5 + p }));
      [[0.12, 78, 24], [0.5, 77, 22], [0.83, 78, 25]].forEach(([u, y, h], i) => banner(c, loop(u, t * 0.012), y, h, t + i, i % 2 ? "#8E2A2A" : "#B23A2C"));
      puffs(c, dust, t, { seed: 5, n: 18, x: 0, y: 79, w: w, h: 4, size: 19, speed: 0.11, a: 0.5 });
      g(79, ["#C27143", "#9A5237", "#6E3529"], 9);
      const big = Math.min(0.46, W * 0.0043); c.save(); c.translate(mix(-W * 0.16, 1, span(t, 0, 20)), 89); c.fillStyle = "rgba(50,15,15,.35)"; c.beginPath(); c.ellipse(-2, 0, 58 * big, 2, 0, 0, TAU); c.fill(); c.scale(big, big); elephant(c, { t, walk: t * 2.2, skin: { top: "#9E7F74", mid: "#6B4C49", low: "#3A2529", far: "#352227", ear: "#8A685F", earLow: "#543A3A", rim: "rgba(255,215,140,.95)" } }); c.restore();
      puffs(c, dust, t, { seed: 7, n: 12, x: -4, y: 93, w: 60, h: 2, size: 15, speed: 0.16, a: 0.5 });
      C.forEach(([u, y, k, p]) => near(c, loop(u, t * 0.02), y, { kind: k, phase: t * 5 + p }));
      puffs(c, fore, t, { seed: 9, n: 9, x: 0, y: 103, w: w, h: 3, size: 24, speed: 0.12, a: 0.35 });
    } };
};

// 4. Night. Makkah is empty, and a line of lamps climbs the mountain.
const empty = ({ W }) => {
  const r = random(7), path = (q) => [mix(20, 60, q) + Math.sin(q * 9) * 6 * (1 - q * 0.5), mix(69, 43, q)], lamps = Array.from({ length: 34 }, (_, i) => [i / 34, r()]);
  return { zoom: (t) => 1.02 + 0.08 * span(t, 0, 16), at: [10, 66], pan: (t) => mix(-2, 3, span(t, 0, 16)), layers: valley(W, NIGHT), draw(c, t) {
    glow(c, -W * 0.36, 63, 24 + Math.sin(t * 3) * 0.8, "255,130,60", 0.34); // the army's fires beyond the pass
    lamps.forEach(([q, k]) => { const s = (q + t * 0.006) % 1, [x, y] = path(s), f = 0.75 + 0.25 * Math.sin(t * 6 + k * 40), z = mix(1, 0.55, s); glow(c, x, y - 1, 3 * z, "255,185,90", 0.75 * f); c.fillStyle = "#FFE7AE"; c.beginPath(); c.arc(x, y - 1, 0.34 * z, 0, TAU); c.fill(); });
    c.globalAlpha = 0.5; stars(c, W, 90, 22, 34, t); c.globalAlpha = 1;
  } };
};

// 5. Turned towards Makkah, the elephant kneels. Turned away, he gets up and hurries off. Turned back, he kneels again.
const kneels = ({ W, scale }) => {
  const men = troop(scale, 17, "rgba(60,30,40,.3)", ["walk", "pull", "stand", "look"]), back = troop(scale, 7, "rgba(170,120,110,.6)", ["stand", "look"]), dust = makePuff("235,205,175"), r = random(18), crowd = Array.from({ length: 60 }, (_, i) => [-W * 0.62 + r() * W * 0.78, 70 + (i / 60) * 5, i]), L = 24;
  return { still: 9, zoom: (t) => 1.02 + 0.05 * Math.sin(t * 0.2), at: [0, 78], pan: () => 0, layers: [
    [(c) => { sky(c, W, ["#4A6FA8", "#C9A9B0", "#FFD9A8"], 64); glow(c, 40, 54, 48, "255,232,180", 0.9); }, 0.1],
    [(c) => { mountains(c, W, { seed: 34, base: 67, high: 26, top: "#7B6880", foot: "#C9A093", light: "rgba(255,215,165,.5)", side: -1, shape: (x) => 0.3 + 0.9 * ease(Math.abs(x - 30) / 34) }); haze(c, W, 66, 7, "255,220,185", 0.6); }, 0.3],
    [(c) => { ground(c, W, 67, ["#DDB48C", "#B98964", "#7A5145"], 8, "rgba(70,35,20,.28)"); houses(c, [[21, 69, 3, 1.9], [38, 69, 3, 1.9], [43, 69.5, 3.4, 2.1], [17, 69.4, 3, 1.7]], { wall: "#D2AC86", side: "#A17E66", dark: "#5C4440" }); kaaba(c, 30, 70.2, 0.52); }, 1]],
    draw(c, time) {
      const u = Math.min(1, W / 104), t = time % L, away = span(t, 11.6, 13) - span(t, 18.2, 19.6), k = span(t, 2.4, 4.6) - span(t, 10.2, 11.6) + span(t, 20.4, 22.4) - span(t, 23.6, 24) * 0, face = 1 - 2 * away, going = clamp(t - 13, 0, 5.2), x = -10 * u + mix(0, 3, span(t, 0, 2.4)) - going * 3 * u + span(t, 18.2, 19.6) * 15.6 * u, walk = t < 2.4 ? t * 2.2 : t > 12.8 && t < 18.4 ? t * 4.2 : null, urging = t > 4.4 && t < 10.4;
      const kk = clamp(k + (time > L && t < 2.4 ? 1 - span(t, 0, 1.6) : 0));
      crowd.forEach(([cx, cy, i]) => back(c, cx, cy, { pose: i % 4 ? "stand" : "look", kind: i }));
      banner(c, -34, 78, 24, t, "#A53A30"); banner(c, -52, 80, 28, t + 1.4, "#8E2A2A");
      const heave = urging ? Math.sin(t * 2.4) * 0.9 : 0;
      c.save(); c.translate(x, 90); c.fillStyle = "rgba(60,30,25,.3)"; c.beginPath(); c.ellipse(0, 0, 25 * u, 2, 0, 0, TAU); c.fill(); c.scale(0.44 * u * (Math.abs(face) < 0.12 ? 0.12 * (Math.sign(face) || 1) : face), 0.44 * u); elephant(c, { t, walk, kneel: kk, head: urging ? 0.06 + Math.sin(t * 1.2) * 0.05 : 0, trunk: going > 0 && going < 5 ? 0.35 : 0 }); c.restore();
      // three men pulling on ropes, always in front of the elephant's head
      const crew = [[36, 90.5, 0], [41, 93.5, 2], [46, 91.5, 4]].map(([mx, my, kind]) => [(t < 11.6 || t > 20 ? x : -10 * u) + mx * u + 8 * u + heave, my, kind]);
      if (t > 4 && t < 10.6) { const hx = x + 34 * u, hy = 90 - (54 - kk * 33) * 0.44 * u; c.strokeStyle = "#5B3A22"; c.lineWidth = 0.4; crew.forEach(([mx, my]) => { c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo((hx + mx) / 2, (hy + my - 10 * u) / 2 + 1.5 - heave, mx - 4 * u, my - 10.4 * u); c.stroke(); }); }
      crew.forEach(([mx, my, kind]) => men(c, mx, my, { pose: urging ? "pull" : "stand", kind, flip: true, z: u }));
      [[-34, 96, 1], [-42, 93.5, 3]].forEach(([mx, my, kind]) => men(c, mx, my, { pose: urging ? "look" : "stand", kind, z: u }));
      puffs(c, dust, t, { seed: 4, n: 14, x: x + 4, y: 91, w: 44, h: 2, size: 14, speed: 0.16, a: 0.45 * Math.max(span(t, 3.4, 4.6) - span(t, 5.6, 8), span(t, 12.6, 13.6) - span(t, 18, 20), span(t, 21.4, 22.4)) });
    } };
};

// 6. Birds come from the sea, flock after flock.
const flocks = ({ W, scale }) => {
  const r = random(41), n = 620, birds = Array.from({ length: n }, (_, i) => { const g = i % 7; return { g, a: (r() - 0.5) * 1.6, b: (r() - 0.5) * (r() + 0.4), p: r() * TAU, z: 0.7 + r() * 0.9, d: r() }; }), men = troop(scale, 12, "rgba(35,25,45,.55)", ["look", "stand"]), row = Array.from({ length: 22 }, (_, i) => [(i - 11) * 7.4 + (r() - 0.5) * 4, 95 + r() * 5, i]).sort((a, b) => a[1] - b[1]);
  const near = [[0, 36, 9, 0.1], [0.36, 50, 7, 0.085], [0.68, 27, 5.5, 0.075], [0.55, 60, 8, 0.095]];
  return { still: 9, zoom: (t) => 1.12 - 0.12 * span(t, 0, 9), at: [0, 90], pan: () => 0, layers: [
    [(c) => { sky(c, W, ["#3A3F63", "#74708E", "#C79F94", "#F3CFA0"], 80); glow(c, -W * 0.34, 74, 50, "255,215,165", 0.8); }, 0.1],
    [(c) => { c.fillStyle = gradientSea(c); c.fillRect(-W, 76, W * 2, 6); mountains(c, W, { seed: 72, base: 82, high: 17, top: "#5F5470", foot: "#9A7F86", light: "rgba(255,210,170,.3)", side: -1, shape: (x) => ease((x + 20) / 40) }); haze(c, W, 79, 5, "255,215,180", 0.5); }, 0.4],
    [(c) => { ground(c, W, 82, ["#A88470", "#7A5A55", "#43303B"], 4, "rgba(40,20,30,.3)"); }, 1]],
    draw(c, t) {
      const e = span(t, 0.3, 8);
      c.save(); c.translate(24, 92); c.scale(0.17, 0.17); elephant(c, { t, trunk: 0.9 * span(t, 4, 6), head: -0.16 * span(t, 4, 6), skin: { top: "#77697A", mid: "#54465A", low: "#33283B", far: "#2D2335", ear: "#665769", earLow: "#42364A", rim: "rgba(255,215,170,.6)" } }); c.restore();
      row.forEach(([x, y, i]) => men(c, x, y, { pose: t > 2 + (i % 5) * 0.5 ? "look" : "stand", kind: i, flip: true }));
      [0, 1, 2].forEach((lay) => { c.beginPath(); birds.forEach((b, i) => { if (i % 3 !== lay) return; const life = t * 0.045 + b.g / 7 + b.a * 0.075, s = ((life % 1) + 1) % 1, X = mix(-W * 0.62, W * 0.66, s), wave = Math.sin(s * 5 + b.g * 1.7) * 9, Y = mix(70, 15 + (b.g % 4) * 8, ease(s * 1.35)) + wave + b.b * mix(5, 19, s) + Math.sin(t * 1.6 + b.p) * 1.1; const z = b.z * mix(0.45, 1.75, s); if (t < 8 && s > e * 1.15) return; farBird(c, X, Y, z, t * (11 - b.z * 2) + b.p, -0.18 * (1 - s)); }); c.fillStyle = ["#1C1828", "#2B2438", "#3A3148"][lay]; c.fill(); });
      near.forEach(([o, y, z, v], i) => { const s = ((t * v + o) % 1.25) - 0.1; if (t < 3.5 && s < 0.9 && o > 0.01) return; nearBird(c, mix(-W * 0.62, W * 0.7, s), y - s * 9 + Math.sin(t + i) * 1.4, z, t * 7.5 + i * 2); });
    } };
};
function gradientSea(c) { const g = c.createLinearGradient(0, 76, 0, 82); g.addColorStop(0, "#E9C6A2"); g.addColorStop(1, "#8D8398"); return g; }

// 7. The stones fall, and the army breaks.
const stones = ({ W, scale }) => {
  const r = random(55), men = troop(scale, 15, "rgba(50,30,30,.35)", ["run", "fallen", "look"]), far = troop(scale, 7.5, "rgba(150,110,95,.55)", ["run", "fallen"]), dust = makePuff("220,185,150"), dark = makePuff("90,62,60"), G = "255,235,205";
  const drops = Array.from({ length: 210 }, () => [r(), r(), 0.7 + r() * 0.6, r()]), birds = Array.from({ length: 330 }, (_, i) => [r(), 5 + Math.floor(r() * 6) * 5.4 + r() * 2.6, r() * TAU, 0.8 + r() * 0.8]);
  const front = Array.from({ length: 13 }, (_, i) => ({ x: r(), y: 88 + (i / 13) * 14, k: i, p: r() * TAU, fall: i % 3 === 1 ? 0.3 + r() * 0.4 : 9 })), rear = Array.from({ length: 34 }, (_, i) => ({ x: r(), y: 73 + (i / 34) * 6, k: i, p: r() * TAU, fall: i % 3 === 0 ? 0.2 + r() * 0.6 : 9 })), w = W * 1.4;
  const runner = (put, m, t, v, size) => { const L = w / v, life = ((t / L + m.x) % 1), at = m.fall < 1 ? Math.min(life, m.fall) : life, x = w / 2 - at * w; if (m.fall < 1 && life > m.fall) { const q = (life - m.fall) * L; put(c0, x, m.y, { pose: q < 0.32 ? "run" : "fallen", kind: m.k, flip: true, phase: 1, turn: q < 0.32 ? -q * 2.4 : 0 }); if (q < 1.6) { c0.globalAlpha = 0.6 * (1 - q / 1.6); c0.drawImage(dust, x - size * (0.5 + q * 0.4), m.y - size * (0.7 + q * 0.3), size * (1 + q * 0.8), size * (0.8 + q * 0.6)); c0.globalAlpha = 1; } } else put(c0, x, m.y, { pose: "run", kind: m.k, flip: true, phase: t * 9 + m.p }); };
  let c0;
  return { still: 6, zoom: () => 1.05, at: [0, 80], pan: (t) => Math.sin(t * 13) * 0.22 + Math.sin(t * 7.3) * 0.22, layers: [
    [(c) => { sky(c, W, ["#3B2F47", "#7D5F6B", "#CFA184", "#F0CB9B"], 72); glow(c, 28, 62, 46, "255,225,170", 0.8); }, 0.1],
    [(c) => { mountains(c, W, { seed: 34, base: 71, high: 22, top: "#6E5662", foot: "#B78F80", light: "rgba(255,215,165,.35)", side: -1 }); haze(c, W, 69, 9, "240,200,165", 0.65); }, 0.3],
    [(c) => { ground(c, W, 70, ["#C79C7B", "#97694F", "#55383A"], 8, "rgba(60,30,25,.3)"); }, 1]],
    draw(c, t) {
      c0 = c;
      c.fillStyle = "#1E1826"; c.beginPath(); birds.forEach(([u, y, p, z]) => farBird(c, ((u + t * 0.02) % 1) * W * 1.3 - W * 0.65, y + Math.sin(t * 1.4 + p) * 0.8, z * 1.35, t * 9 + p)); c.fill();
      rear.forEach((m) => runner(far, m, t, 11, 7));
      [[0.15, 80, 0.16], [0.62, 79, 0.13]].forEach(([o, y, z], i) => { const x = w / 2 - ((t * 0.045 + o) % 1) * w; c.save(); c.translate(x, y); c.scale(-z, z); elephant(c, { t: t + i, walk: t * 4.4 + i, trunk: 0.7, skin: { top: "#8E7C7C", mid: "#6D5B5F", low: "#4B3C44", far: "#443640", ear: "#7F6D6E", earLow: "#5A4A50" } }); c.restore(); });
      puffs(c, dust, t, { seed: 3, n: 18, x: 0, y: 80, w, h: 6, size: 20, speed: 0.13, a: 0.5 });
      front.forEach((m) => runner(men, m, t, 19, 14));
      // the stones: small, dark red, each with a thin trail, and a burst of dust where it lands
      drops.forEach(([u, v, s, k]) => { const life = (t * 1.05 * s + v) % 1, land = 74 + k * 27, x0 = (u - 0.5) * W * 1.35, y = mix(6, land, Math.min(1, life / 0.72)), x = x0 - (y - 6) * 0.16; if (life < 0.72) { const g = c.createLinearGradient(x + 1.5, y - 9, x, y); g.addColorStop(0, `rgba(${G},0)`); g.addColorStop(1, `rgba(${G},.6)`); c.strokeStyle = g; c.lineWidth = 0.14 + k * 0.16; c.beginPath(); c.moveTo(x + 1.5, y - 9); c.lineTo(x, y); c.stroke(); c.fillStyle = "#8F3F28"; c.beginPath(); c.arc(x, y, 0.2 + k * 0.17, 0, TAU); c.fill(); } else { const q = (life - 0.72) / 0.28, z = (3 + k * 5) * (0.4 + q); c.globalAlpha = 0.75 * (1 - q); c.drawImage(dust, x - z / 2, land - z * 0.72, z, z); c.globalAlpha = 1; } });
      puffs(c, dark, t, { seed: 6, n: 10, x: 0, y: 101, w, h: 4, size: 30, speed: 0.1, a: 0.4 });
    } };
};

// 8. Stillness. Straw on the wind, spears left standing, and the House untouched.
const straw = ({ W }) => {
  const r = random(63), bits = Array.from({ length: 130 }, () => [r(), r(), 0.6 + r() * 1.2, r() * TAU, r()]), dust = makePuff("245,220,180");
  const spear = (c, x, y, a, h) => { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = "#4A2F22"; c.lineWidth = 0.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h); c.stroke(); c.fillStyle = "#A99A86"; c.beginPath(); c.moveTo(0, -h - 3); c.lineTo(0.8, -h); c.lineTo(-0.8, -h); c.fill(); c.restore(); };
  const shield = (c, x, y, z, a) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(z, z * 0.42); c.fillStyle = "rgba(60,30,20,.3)"; c.beginPath(); c.arc(0.6, 0.7, 3.2, 0, TAU); c.fill(); c.fillStyle = "#6A4326"; c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill(); c.strokeStyle = "#B98A4E"; c.lineWidth = 0.5; c.stroke(); c.fillStyle = "#D9A85A"; c.beginPath(); c.arc(0, 0, 0.7, 0, TAU); c.fill(); c.restore(); };
  return { zoom: (t) => 1 + 0.12 * span(t, 0, 18), at: [14, 70], pan: (t) => mix(-2, 1, span(t, 0, 18)), layers: [
    [(c) => { sky(c, W, ["#6FA0C9", "#C5D2D6", "#FBE3B8"], 66); glow(c, 14, 50, 58, "255,240,200", 1); }, 0.1],
    [(c) => { mountains(c, W, { seed: 34, base: 68, high: 25, top: "#9C8C96", foot: "#DCC2AC", light: "rgba(255,240,210,.55)", side: -1, shape: (x) => 0.25 + ease(Math.abs(x - 14) / 40) }); haze(c, W, 67, 8, "255,238,210", 0.7); }, 0.3],
    [(c) => { ground(c, W, 68, ["#EBCB9B", "#D2A874", "#9C7350"], 5, "rgba(120,75,35,.25)"); houses(c, [[3, 71, 4, 2.5], [-3, 70.4, 3.6, 2.2], [27, 70.6, 4, 2.4], [33, 71.4, 4.4, 2.7]], { wall: "#E3C196", side: "#B48F6D", dark: "#6B5043" }); kaaba(c, 14, 72.6, 0.72);
      spear(c, -33, 86, -0.32, 17); spear(c, -21, 92, 0.2, 21); spear(c, 31, 90, 0.42, 20); spear(c, -9, 84, -0.5, 13); shield(c, -17, 93, 1.5, 0.1); shield(c, 22, 95, 1.8, -0.15); shield(c, 3, 85, 0.9, 0.1); shield(c, -39, 85, 1, 0);
      c.fillStyle = "#97362F"; c.beginPath(); c.moveTo(33, 86); c.quadraticCurveTo(38, 83.6, 44, 85.4); c.quadraticCurveTo(48, 86.8, 53, 85.6); c.lineTo(51, 89.8); c.quadraticCurveTo(43, 91.5, 35, 89.6); c.closePath(); c.fill(); }, 1]],
    draw(c, t) {
      puffs(c, dust, -t, { seed: 5, n: 9, x: 0, y: 84, w: W * 1.2, h: 12, size: 26, speed: 0.05, a: 0.3 });
      bits.forEach(([u, v, z, p, d]) => { const s = ((u + t * (0.035 + d * 0.05)) % 1), x = mix(-W * 0.62, W * 0.62, s), y = 66 + v * 36 + Math.sin(t * 1.5 + p + s * 9) * (1.6 + d * 3), a = t * (1 + d * 2) + p; c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = d > 0.5 ? "#F4DC9C" : "#C59A55"; const q = z * mix(0.45, 1, v); c.lineWidth = 0.26 * q; c.beginPath(); c.moveTo(-1.5 * q, 0); c.quadraticCurveTo(0, -0.25 * q, 1.5 * q, 0.1); c.stroke(); c.restore(); });
    } };
};

// 9. Morning over the same valley.
const morning = ({ W }) => { const puff = makePuff("255,245,230"); return { zoom: (t) => 1.12 - 0.12 * span(t, 0, 16), at: [0, 74], pan: () => 0, layers: valley(W, DAY), draw(c, t) { smoke(c, puff, t, 0.4); c.fillStyle = "#5C5566"; c.beginPath(); for (let i = 0; i < 7; i++) farBird(c, -30 + i * 4 + t * 0.9, 22 + Math.abs(i - 3) * 1.6 + Math.sin(t + i) * 0.5, 1.2, t * 6 + i); c.fill(); } }; };

export const STORY = [
  { id: "house", scene: house, title: "The House in the valley", alt: "Dawn over a bare valley between mountains. The Kaaba stands in the middle, low and built of stone, with small houses around it.",
    text: ["Makkah, around the year 570. In a valley where nothing grows stands the Kaaba, whose foundations Ibrahim and Isma'il, peace be upon them, raised for the worship of Allah.", "The Arabs travelled to it from every direction."], from: [["Quran 2:127", "surah/2/127"], ["Quran 14:37", "surah/14/37"]] },
  { id: "sana", scene: sana, title: "A rival in Yemen", alt: "Dusk in San'a. A tall building glows above tower houses while an army gathers by torchlight.",
    text: ["In San'a, a governor named Abraha built a towering church. He wanted the Arabs to make their pilgrimage there instead.", "They refused, and one of them defiled it. Abraha swore he would march to Makkah and take the Kaaba apart, stone by stone."], from: [["Ibn Kathir on Al-Fil", "tafsir"]] },
  { id: "march", scene: march, title: "The army of the elephant", alt: "A long army crosses the desert at sunset. A great elephant in red cloth walks at its head.",
    text: ["He set out with a huge army. With it walked an elephant bigger than any the people had seen. Its name was Mahmud.", "Some reports say there were eight more elephants, others say twelve. Allah knows best."], from: [["Ibn Kathir on Al-Fil", "tafsir"]] },
  { id: "empty", scene: empty, title: "The House has its Lord", alt: "Night. Makkah is empty under the moon, and a line of lamps climbs the mountain.",
    text: ["The army camped near Makkah and seized its camels. Two hundred belonged to 'Abdul-Muttalib, the grandfather of the Prophet ﷺ. He went to Abraha and asked only for them.", "Abraha was surprised that he did not mention the Kaaba. 'Abdul-Muttalib said that he was the owner of the camels, and that the House has its own Lord, who would defend it.", "Then the people left for the mountaintops."], from: [["Ibn Kathir on Al-Fil", "tafsir"]] },
  { id: "kneels", scene: kneels, title: "The elephant kneels", alt: "The great elephant kneels on the road to Makkah while soldiers pull at its ropes. The Kaaba is small in the distance.",
    text: ["In the morning they turned Mahmud towards Makkah, and he knelt. They beat him, and he would not get up.", "They turned him towards Yemen, and he rose and hurried off. They turned him back towards Makkah, and he knelt again.", "Years later the Prophet ﷺ told the people that it was Allah who held the elephant back from Makkah."], from: [["Ibn Kathir on Al-Fil", "tafsir"], ["Bukhari 6880", "https://sunnah.com/bukhari:6880"]] },
  { id: "flocks", scene: flocks, title: "Birds in flocks", alt: "Hundreds of dark birds stream in from the sea, each carrying three small stones. The soldiers look up.", ayah: "105:3",
    text: ["Then the sky filled with birds, group after group, from the direction of the sea.", "Early scholars said that each one carried three small stones: one in its beak and one in each foot."], from: [["Quran 105:3", "surah/105/3"], ["Ibn Kathir on Al-Fil", "tafsir"]] },
  { id: "stones", scene: stones, title: "Stones of hard clay", alt: "Small stones rain down through the dust. Soldiers drop their spears and run, and the elephants turn back.", ayah: "105:4",
    text: ["The stones were only the size of chickpeas and lentils. Whoever they struck was destroyed.", "The rest ran in panic, looking for the road home."], from: [["Quran 105:4", "surah/105/4"], ["Ibn Kathir on Al-Fil", "tafsir"]] },
  { id: "straw", scene: straw, title: "Like eaten straw", alt: "Straw blows over an empty plain of dropped spears and shields. The Kaaba stands unharmed in the distance.", ayah: "105:5",
    text: ["Abraha was struck too. His men carried him away, and he died of it.", "The people of Makkah had not fought him. Allah protected His House, and it stood untouched."], from: [["Quran 105:5", "surah/105/5"], ["Ibn Kathir on Al-Fil", "tafsir"]] },
  { id: "morning", scene: morning, title: "The Year of the Elephant", alt: "A bright morning over the quiet valley of Makkah.",
    text: ["The Arabs remembered it as the Year of the Elephant.", "Most scholars of the Seerah say that in this same year, in this same valley, the Prophet Muhammad ﷺ was born."], from: [["Tirmidhi 3619", "https://sunnah.com/tirmidhi:3619"]], end: true },
];
