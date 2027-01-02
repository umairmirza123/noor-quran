import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { go } from "./hooks";
import { Icon } from "./ui";
import { star, weave } from "./geometry";
import { ALSO, AUNTS, BLOOD, CHILDREN, GROUPS, MARRIED, MOTHERLINE, ORDER, PEOPLE, TRUNK, WALK, WIVES } from "./familyData";

// A living family tree of the Prophet ﷺ: names in medallions, never figures.

/* ---------- Where everyone stands. The tree grows upwards from Ibrahim. ---------- */
const AT = { muhammad: [0, 0], abdullah: [-95, 300], abdulmuttalib: [-95, 500], fatimaamr: [-95, 690], hashim: [-95, 880], abdmanaf: [-95, 1060], qusayy: [-95, 1240], kilab: [0, 1430], aminah: [95, 300], wahb: [95, 590], manafz: [95, 850], zuhrah: [95, 1110] };
const bough = (list, y0, side, first, step = 180) => list.forEach((id, i) => {
  const x = first + Math.floor(i / 2) * step, y = y0 - (x - first) * 0.07;
  AT[id] = [side * x, y + (i % 2 ? 92 : -92)];
});
bough(WIVES.filter((_, i) => i % 2 === 0), 0, -1, 255);
bough(WIVES.filter((_, i) => i % 2), 0, 1, 255);
bough(ORDER, 480, -1, 320);
bough(AUNTS, 480, 1, 300);
AT.fatimaamr = [-290, 800];
CHILDREN.forEach((id, i) => { const x = [-530, -352, -175, 5, 185, 362, 535][i]; AT[id] = [x, -480 + (x / 530) ** 2 * 80]; });
Object.assign(AT, {
  abualas: [-540, -660], uthman: [-40, -710], ali: [370, -690],
  aliz: [-520, -900], umamah: [-340, -925], abdullahu: [-160, -940], hasan: [20, -950], husayn: [200, -975], muhsin: [380, -950], zaynabali: [100, -1185], ummkulthumali: [295, -1185],
});
const LOW = TRUNK.slice(0, TRUNK.indexOf("kilab")).reverse();
LOW.forEach((id, i) => { AT[id] = [i % 2 ? -86 : 86, 1595 + i * 138]; });
const END = 1595 + (LOW.length - 1) * 138;
Object.assign(AT, { ismail: [0, END + 560], hajar: [-215, END + 690], ibrahim: [20, END + 830] });
const GROUND = END + 960, TOP = -1260;
const SIZE = { muhammad: 104, ibrahim: 66, ismail: 58, kilab: 54, abdullah: 54, aminah: 54, abdulmuttalib: 54, khadijah: 52, fatimah: 52 };
const size = (id) => SIZE[id] || 47;
const above = new Set([...WIVES, ...ORDER, ...AUNTS].filter((id) => AT[id][1] < (WIVES.includes(id) ? 0 : 480) - 20 - Math.abs(AT[id][0]) * 0.07 + 30));

/* ---------- Branches ---------- */
const key = (a, b) => `${a}-${b}`;
const curve = (a, b) => {
  const [x1, y1] = AT[a], [x2, y2] = AT[b], s = Math.sign(x2 - x1);
  if (WIVES.includes(b) || ORDER.includes(b) || AUNTS.includes(b)) { const y = (WIVES.includes(b) ? 0 : 500) - (Math.abs(x2) - 250) * 0.07; return [x1, y1, x1 + (x2 - x1) * 0.55, y1, x2 - s * 52, y + (y1 === 500 ? -20 : 0), x2, y2]; }
  if (MARRIED.some(([p, q]) => p === a && q === b)) return [x1, y1, x1, (y1 + y2) / 2, x2, (y1 + y2) / 2, x2, y2];
  const m = (y1 + y2) / 2;
  return [x1, y1, x1, m, x2, m, x2, y2];
};
const draw = (c) => `M${c[0]} ${c[1]}C${c.slice(2).map((n) => Math.round(n)).join(" ")}`;
const WIDTH = (a, b) => (b === "muhammad" ? 15 : LOW.includes(a) || a === "ibrahim" ? 20 : TRUNK.includes(a) && TRUNK.includes(b) ? 16 : MOTHERLINE.includes(a) && MOTHERLINE.includes(b) ? 13 : a === "muhammad" ? 11 : 8);
const EDGES = [
  ...BLOOD.map(([a, b, gap]) => ({ a, b, kind: gap || "blood", d: draw(curve(a, b)), w: WIDTH(a, b), c: curve(a, b) })),
  ...MARRIED.map(([a, b]) => ({ a, b, kind: "married", d: draw(curve(a, b)) })),
];
// A leaf here and there along each branch, always in the same places.
const LEAVES = EDGES.filter((e) => e.kind === "blood").flatMap((e, n) => [0.34, 0.5, 0.66].map((t, i) => {
  const [x1, y1, x2, y2, x3, y3, x4, y4] = e.c, u = 1 - t;
  const x = u ** 3 * x1 + 3 * u * u * t * x2 + 3 * u * t * t * x3 + t ** 3 * x4, y = u ** 3 * y1 + 3 * u * u * t * y2 + 3 * u * t * t * y3 + t ** 3 * y4;
  const dx = 3 * u * u * (x2 - x1) + 6 * u * t * (x3 - x2) + 3 * t * t * (x4 - x3), dy = 3 * u * u * (y2 - y1) + 6 * u * t * (y3 - y2) + 3 * t * t * (y4 - y3);
  const side = (n + i) % 2 ? 1 : -1;
  return { x, y, turn: (Math.atan2(dy, dx) * 180) / Math.PI + side * 52, s: 0.8 + ((n * 7 + i * 3) % 5) * 0.1, tone: (n + i) % 3 };
}));

/* ---------- How each person reaches the Prophet ﷺ ---------- */
const NEAR = {};
EDGES.forEach((e) => { (NEAR[e.a] ||= []).push([e.b, e]); (NEAR[e.b] ||= []).push([e.a, e]); });
const ROUTE = { muhammad: [] };
const FATHERS = [...TRUNK].reverse(); // the line is always told through his father
FATHERS.slice(1).forEach((id, i) => { ROUTE[id] = [FATHERS[i], ...ROUTE[FATHERS[i]]]; });
for (let q = [...FATHERS]; q.length;) { const id = q.shift(); NEAR[id].forEach(([to, e]) => { if (!ROUTE[to]) { ROUTE[to] = [id, ...ROUTE[id]]; q.push(to); } }); }
const pathOf = (id) => {
  const people = [id, ...ROUTE[id]], lines = new Set();
  people.slice(1).forEach((p, i) => { lines.add(key(p, people[i])); lines.add(key(people[i], p)); });
  return { people: new Set(people), lines };
};
const relatives = (id) => {
  const list = [], put = (label, who) => { if (who !== id && !list.some(([, w]) => w === who)) list.push([label, who]); };
  (ALSO[id] || []).forEach(([l, w]) => put(l, w));
  if (id !== "muhammad") BLOOD.forEach(([a, b, gap]) => { if (!gap) { if (b === id) put(a === "muhammad" || PEOPLE[a].group !== "child" ? "Father" : "Mother", a); } });
  MARRIED.forEach(([a, b]) => { if (a === id && id !== "muhammad") put(PEOPLE[b].r === "him" || b === "abdullah" ? "Husband" : "Wife", b); if (b === id) put(PEOPLE[b].group === "inlaw" ? "Wife" : b === "mariyah" ? "Father of her son" : "Husband", a); });
  if (id !== "muhammad") BLOOD.forEach(([a, b, gap]) => { if (!gap && a === id) put(PEOPLE[b].group === "kin" ? "Child" : ["fore", "parent"].includes(PEOPLE[b].group) || b === "muhammad" ? "Son" : "Child", b); });
  return list;
};

/* ---------- Small pieces ---------- */
const PRAYER = { her: "رضي الله عنها", him: "رضي الله عنه", peace: "عليه السلام", prophet: "ﷺ" };
const ceYears = (h) => { const a = Math.floor(h * 0.970224 + 621.5774), b = Math.floor((h + 1) * 0.970224 + 621.5774); return a === b ? a : `${a}–${b}`; };
const dated = (t) => t.replace(/\{(\d+):?(\d+)?\}/g, (_, h, ce) => `${h} AH (${ce || ceYears(Number(h))} CE)`);
const BOOK = { B: ["Sahih al-Bukhari", "bukhari"], M: ["Sahih Muslim", "muslim"], D: ["Sunan Abi Dawud", "abudawud"], T: ["Jami' at-Tirmidhi", "tirmidhi"] };
const Sources = ({ list }) => (
  <p className="kin-sources"><b>Sources</b>{" "}
    {list.map((s, i) => {
      const [k, n] = s.split(" "), end = i < list.length - 1 ? "; " : ".";
      if (k === "Q") return <span key={s}><a href={`#/surah/${n.replace(":", "/")}`}>Quran {n}</a>{end}</span>;
      if (BOOK[k]) return <span key={s}><a href={`https://sunnah.com/${BOOK[k][1]}:${n}`} target="_blank" rel="noreferrer">{BOOK[k][0]} {n.replace(/[a-z]$/, "")}</a>{end}</span>;
      return <span key={s}>{s}{end}</span>;
    })}
  </p>
);
const Bless = ({ children }) => String(children).split("ﷺ").flatMap((t, i) => (i ? [<span key={i} className="blessing">ﷺ</span>, t] : [t]));
const Medal = ({ id, r = 30 }) => { const p = PEOPLE[id]; return <svg className="medal-dot" viewBox="-50 -50 100 100" width={r * 2} height={r * 2} aria-hidden="true"><Face p={p} r={47} /></svg>; };

// The medallion: an eight-pointed star in the colour of the person's place in the family.
function Face({ p, r }) {
  const two = p.ar.length > 1, long = Math.max(...p.ar.map((w) => w.length)), f = (two ? (long > 5 ? 0.45 : 0.54) : long > 7 ? 0.46 : long > 5 ? 0.53 : 0.64) * r;
  return (
    <>
      <path d={star(0, 0, r, 8, 0.86)} fill={GROUPS[p.group].color} className="kin-star" strokeWidth={r * 0.055} />
      <path d={star(0, 0, r * 0.88, 8, 0.86)} className="kin-rim" strokeWidth={r * 0.02} />
      <g className="kin-ar" fontSize={f} lang="ar">{two ? <><text y={-f * 0.06}>{p.ar[0]}</text><text y={f * 0.86}>{p.ar[1]}</text></> : <text y={f * 0.34}>{p.ar[0]}</text>}</g>
    </>
  );
}

const Heart = () => (
  <g className="kin-heart">
    <circle r="176" fill="url(#kin-glow)" />
    <g className="kin-turn"><path d={weave(140, 16, 5)} className="kin-weave" /></g>
    <path d={star(0, 0, 122, 16, 0.9)} fill="#0B1A52" stroke="#F0BE5A" strokeWidth="4" />
    <path d={star(0, 0, 110, 16, 0.9)} fill="none" stroke="#F0BE5A" strokeWidth="1.4" />
    <g className="kin-ar" lang="ar"><text y="16" fontSize="70">محمد</text><text y="72" fontSize="44" fill="#F6C25B">ﷺ</text></g>
  </g>
);

const wide = (t, f) => t.length * f * (f > 25 ? 0.47 : 0.44) + 26;
const Person = memo(function Person({ id, lit, chosen }) {
  const p = PEOPLE[id], [x, y] = AT[id], r = size(id), up = above.has(id), name = p.short || p.en, w = Math.max(wide(name, 29), p.tag ? wide(p.tag, 23) : 0);
  const top = id === "muhammad" ? 128 : up ? -r - 73 : r + 6;
  return (
    <g data-id={id} className={`kin${lit ? " lit" : ""}${chosen ? " sel" : ""}`} transform={`translate(${x} ${Math.round(y)})`} role="button" tabIndex={0} aria-label={`${p.en}. ${p.rel}`}>
      <g className="kin-in">
        {id === "muhammad" ? <Heart /> : <>{chosen && <circle r={r + 30} fill="url(#kin-glow)" />}<Face p={p} r={r} /></>}
        <g className="kin-plate" transform={`translate(0 ${top})`}>
          <rect x={-w / 2} width={w} height={p.tag ? 66 : 40} rx="14" />
          <text y="29" className="kin-name">{name}{id === "muhammad" ? "\u00a0" : ""}{id === "muhammad" && <tspan className="blessing">ﷺ</tspan>}</text>
          {p.tag && <text y="55" className="kin-tag">{p.tag}</text>}
        </g>
      </g>
    </g>
  );
});

// The still parts of the picture: night stars above, the hills of Makkah below.
const SKY = Array.from({ length: 70 }, (_, i) => [((i * 733) % 2400) - 1200, TOP - 300 + ((i * 419) % 2300), 2 + (i % 3)]);
const Scenery = memo(() => (
  <g aria-hidden="true">
    <g className="kin-sky">{SKY.map(([x, y, r], i) => <path key={i} d={star(x, y, r * 2.4)} />)}</g>
    <path className="hill-a" d={`M-6000 ${GROUND + 40}H-1600Q-1150 ${GROUND - 260} -820 ${GROUND - 60}T-330 ${GROUND - 40}T260 ${GROUND - 70}T780 ${GROUND - 150}T1600 ${GROUND + 20}H6000V${GROUND + 4000}H-6000Z`} />
    <path className="hill-b" d={`M-6000 ${GROUND + 90}H-1600Q-700 ${GROUND - 50} 0 ${GROUND + 30}T1600 ${GROUND + 70}H6000V${GROUND + 4000}H-6000Z`} />
    <path className="kin-root" d={`M20 ${GROUND - 130}C16 ${GROUND - 40} -60 ${GROUND + 10} -170 ${GROUND + 56}M20 ${GROUND - 130}C26 ${GROUND - 30} 96 ${GROUND + 20} 200 ${GROUND + 50}M20 ${GROUND - 130}C18 ${GROUND} 20 ${GROUND + 30} 6 ${GROUND + 96}`} />
  </g>
));
const LEAF = "M0 0C7 -13 24 -15 38 0C24 15 7 13 0 0Z";
const Branches = memo(({ lines }) => (
  <g aria-hidden="true">
    {EDGES.map((e) => <path key={key(e.a, e.b)} d={e.d} className={`branch ${e.kind}${lines && lines.has(key(e.a, e.b)) ? " lit" : ""}`} strokeWidth={e.w} />)}
    <g className="leaves">{LEAVES.map((l, i) => <path key={i} d={LEAF} className={`twig t${l.tone}`} transform={`translate(${Math.round(l.x)} ${Math.round(l.y)}) rotate(${Math.round(l.turn)}) scale(${l.s})`} />)}</g>
    {lines && EDGES.filter((e) => lines.has(key(e.a, e.b))).map((e) => <path key={`f${key(e.a, e.b)}`} d={e.d} className="flow" />)}
  </g>
));

/* ---------- Places to fly to ---------- */
const box = (list, pad = 130) => { const xs = list.map((i) => AT[i][0]), ys = list.map((i) => AT[i][1]); return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad]; };
const PLACES = [
  ["heart", "The Prophet ﷺ", ["muhammad"], [-335, -330, 335, 450]],
  ["parent", "Parents", ["muhammad", "abdullah", "aminah", "abdulmuttalib", "fatimaamr", "wahb"], [-420, 180, 260, 830]],
  ["wife", "Wives", WIVES, box(WIVES, 90)],
  ["child", "Children", CHILDREN, box(CHILDREN, 110)],
  ["grand", "Grandchildren", ["aliz", "umamah", "abdullahu", "hasan", "husayn", "muhsin", "zaynabali", "ummkulthumali", "abualas", "uthman", "ali"], box(["aliz", "muhsin", "zaynabali", "ali", "abualas"], 110)],
  ["kin", "Uncles and aunts", [...ORDER, ...AUNTS, "abdulmuttalib"], box([...ORDER, ...AUNTS], 100)],
  ["fore", "Forefathers", [...TRUNK, ...MOTHERLINE, "ismail", "ibrahim", "hajar"].filter((i) => i !== "muhammad"), [-330, 1000, 330, 1700]],
  ["ibrahim", "Ibrahim and Isma'il", ["ibrahim", "ismail", "hajar"], [-370, END + 420, 300, GROUND + 60]],
];
const TITLES = [["His grandchildren", 520, -1020], ["His children", 660, -420], ["His wives", 740, 40], ["His uncles", -1120, 520], ["His aunts", 760, 520], ["His mother's family", 230, 900], ["His forefathers", 230, 2300], ["Ibrahim and Isma'il", 200, END + 740]];
const EVERYTHING = [-1000, TOP - 120, 1000, GROUND + 140];

/* ---------- The card for one person ---------- */
function Card({ id, pick, close }) {
  const p = PEOPLE[id], rel = relatives(id), steps = [...ROUTE[id]].reverse();
  return (
    <>
      <header>
        <Medal id={id} r={33} />
        <div><h2><Bless>{p.full || p.en}</Bless> {p.r && <span lang="ar" className="kin-prayer">{PRAYER[p.r]}</span>}</h2><p className="kin-rel"><Bless>{p.rel}</Bless></p></div>
        <button className="round" onClick={close} aria-label="Close"><Icon name="close" /></button>
      </header>
      <div className="kin-scroll">
        {p.dates && <p className="kin-dates">{dated(p.dates)}</p>}
        {p.facts.length > 0 ? <ul>{p.facts.map((f) => <li key={f}><Bless>{f}</Bless></li>)}</ul> : <p className="kin-little">Little is recorded about him beyond his place in the line.</p>}
        {steps.length > 1 && <p className="kin-path"><b>The line</b>{[...steps, id].map((s, i) => <span key={s}>{i > 0 && <i aria-hidden="true" />}<button onClick={() => pick(s)} className={s === id ? "on" : ""}>{PEOPLE[s].en}{s === "muhammad" && <span className="blessing">{"\u00a0"}ﷺ</span>}</button></span>)}</p>}
        {p.meets && <button className="kin-meets" onClick={() => pick(p.meets)}><Medal id={p.meets} r={21} /><span>{p.r === "her" ? "Her" : "His"} family line meets the Prophet's <span className="blessing">ﷺ</span> at <b>{PEOPLE[p.meets].en}</b></span><Icon name="forward" /></button>}
        {rel.length > 0 && <div className="kin-near">{rel.map(([l, w]) => <button key={w} onClick={() => pick(w)}><Medal id={w} r={19} /><span><small>{l}</small>{PEOPLE[w].en}{w === "muhammad" && <span className="blessing">{"\u00a0"}ﷺ</span>}</span></button>)}</div>}
        <Sources list={p.src} />
      </div>
    </>
  );
}

function Step({ n, move, close, pick }) {
  const s = WALK[n];
  return (
    <>
      <header>
        <div><p className="kin-rel">{s.when ? dated(s.when) : "The beginning"}</p><h2>{s.t}</h2></div>
        <button className="round" onClick={close} aria-label="End the walk"><Icon name="close" /></button>
      </header>
      <div className="kin-scroll" key={n}>
        <p className="kin-story"><Bless>{s.x}</Bless></p>
        <div className="kin-near">{s.at.filter((w) => w !== "muhammad").map((w) => <button key={w} onClick={() => pick(w)}><Medal id={w} r={19} /><span>{PEOPLE[w].en}</span></button>)}</div>
        <Sources list={s.src} />
      </div>
      <footer>
        <button className="round" disabled={!n} onClick={() => move(n - 1)} aria-label="Previous"><Icon name="back" /></button>
        <span className="kin-beads" role="img" aria-label={`Step ${n + 1} of ${WALK.length}`}>{WALK.map((_, i) => <i key={i} className={i <= n ? "on" : ""} />)}</span>
        <button className="button" onClick={() => (n + 1 < WALK.length ? move(n + 1) : close())}>{n + 1 < WALK.length ? "Next" : "Finish"}</button>
      </footer>
    </>
  );
}

/* ---------- The same family as a plain list ---------- */
const FamilyList = ({ pick }) => (
  <div className="column kin-list">
    {[["The Prophet and his parents", ["muhammad", "abdullah", "aminah", "abdulmuttalib", "fatimaamr", "wahb"]], ["Wives", WIVES], ["Children", CHILDREN], ["Sons-in-law", ["abualas", "uthman", "ali"]], ["Grandchildren", ["aliz", "umamah", "abdullahu", "hasan", "husayn", "muhsin", "zaynabali", "ummkulthumali"]], ["Uncles and aunts", [...ORDER, ...AUNTS]],
      ["Forefathers", ["hashim", "abdmanaf", "qusayy", "kilab", ...LOW]], ["His mother's side", ["manafz", "zuhrah"]], ["Ibrahim and Isma'il", ["ismail", "hajar", "ibrahim"]]].map(([t, l]) => (
      <section key={t}><h2>{t}</h2>{l.map((id) => <button key={id} onClick={() => pick(id)}><Medal id={id} r={25} /><span><strong>{PEOPLE[id].en}{id === "muhammad" && <span className="blessing">{"\u00a0"}ﷺ</span>}</strong><small><Bless>{PEOPLE[id].rel}</Bless></small></span><small>{PEOPLE[id].tag && PEOPLE[id].tag.startsWith("d.") ? PEOPLE[id].tag : ""}</small></button>)}</section>
    ))}
    <p className="coming-note">AH counts the years from the Hijrah, the Prophet's <span className="blessing">ﷺ</span> move to Madinah in 622 CE.</p>
  </div>
);

// Back to the page, and the place on it, that the tree was opened from.
let cameFrom = "seerah";
const leave = () => { go(cameFrom); [60, 700].forEach((t) => setTimeout(() => document.querySelector(".family-entry")?.scrollIntoView({ block: "center" }), t)); };
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export default function Family({ who }) {
  const start = PEOPLE[who] ? who : null;
  const [open, setOpen] = useState(start); // the person whose card is open
  const [step, setStep] = useState(null); // or the step of the walk
  const [list, setList] = useState(false);
  const [place, setPlace] = useState("heart");
  const [intro, setIntro] = useState(false);
  const svg = useRef(null), world = useRef(null), card = useRef(null), bar = useRef(null);
  const cam = useRef({ x: 0, y: 60, k: 0.55 }), flight = useRef(0);

  const show = useCallback(() => {
    const s = svg.current; if (!s) return;
    const { x, y, k } = cam.current, w = s.clientWidth, h = s.clientHeight;
    world.current.setAttribute("transform", `translate(${(w / 2 - x * k).toFixed(2)} ${(h / 2 - y * k).toFixed(2)}) scale(${k.toFixed(4)})`);
    const far = k < 0.24; if (s.classList.contains("far") !== far) s.classList.toggle("far", far);
  }, []);
  const halt = useCallback(() => { cancelAnimationFrame(flight.current); setIntro(false); }, []);
  const fly = useCallback((to, ms = 900) => {
    cancelAnimationFrame(flight.current);
    const from = { ...cam.current };
    if (calm() || !ms) { cam.current = to; show(); return; }
    const far = Math.hypot(to.x - from.x, to.y - from.y) * from.k / 900, dip = Math.min(0.45, far * 0.16), long = Math.min(1900, ms + far * 260);
    let t0 = 0;
    const tick = (t) => {
      t0 ||= t;
      const p = Math.min(1, (t - t0) / long), e = ease(p);
      cam.current = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, k: (from.k + (to.k - from.k) * e) * (1 - dip * Math.sin(Math.PI * p)) };
      show();
      if (p < 1) flight.current = requestAnimationFrame(tick);
    };
    flight.current = requestAnimationFrame(tick);
  }, [show]);
  // Fits a part of the tree into the space between the bar at the top and the card at the bottom.
  const frame = useCallback(([x0, y0, x1, y1], ms, max = 0.95, min = 0) => {
    const s = svg.current; if (!s) return;
    const w = s.clientWidth, h = s.clientHeight, top = bar.current ? bar.current.offsetHeight : 0, wideCard = w >= 900 && card.current;
    const low = card.current ? (wideCard ? 0 : card.current.offsetHeight + 8) : 70, right = wideCard ? card.current.offsetWidth + 30 : 0;
    const k = Math.max(min, Math.min(max, (w - right) / (x1 - x0), (h - top - low) / (y1 - y0)));
    fly({ x: (x0 + x1) / 2 + right / 2 / k, y: (y0 + y1) / 2 - (top - low) / 2 / k, k }, ms);
  }, [fly]);

  const pick = useCallback((id) => { halt(); setList(false); setStep(null); setOpen(id); }, [halt]);
  const close = useCallback(() => { setOpen(null); setStep(null); }, []);
  const visit = (p) => { halt(); close(); setPlace(p[0]); requestAnimationFrame(() => frame(p[3], 900, 0.85, 0.36)); };

  // When a card opens, bring its person into view.
  useLayoutEffect(() => {
    if (open) { const [x, y] = AT[open], r = size(open) + 120; frame([x - r, y - r, x + r, y + r], 900, 0.82, 0.5); setPlace(null); }
  }, [open, frame]);
  useLayoutEffect(() => {
    if (step !== null) { frame(box(WALK[step].at, 150), 1200, 0.8, 0.26); setPlace(null); }
  }, [step, frame]);

  // The first sight of the tree: a climb from Ibrahim up through the forefathers to the Prophet ﷺ.
  useEffect(() => {
    if (start) return undefined;
    const home = PLACES[0][3];
    let seen = false;
    try { seen = sessionStorage.getItem("noor_family") === "1"; sessionStorage.setItem("noor_family", "1"); } catch {}
    if (calm() || seen) { frame(home, 0, 0.85); return undefined; }
    cam.current = { x: 0, y: GROUND - 330, k: 0.62 }; show(); setIntro(true);
    let t0 = 0;
    const from = { ...cam.current }, tick = (t) => {
      t0 ||= t;
      const p = Math.min(1, Math.max(0, (t - t0 - 900) / 6200)), e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      cam.current = { x: 0, y: from.y + (60 - from.y) * e, k: 0.62 - 0.16 * Math.sin(Math.PI * p) };
      show();
      if (p < 1) flight.current = requestAnimationFrame(tick); else { setIntro(false); frame(home, 700, 0.85); }
    };
    flight.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(flight.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { window.addEventListener("resize", show); return () => { window.removeEventListener("resize", show); cancelAnimationFrame(flight.current); }; }, [show]);
  useEffect(() => { if (!list) show(); }, [list, show]);
  useEffect(() => { const esc = (e) => { if (e.key === "Escape") close(); }; window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc); }, [close]);

  // One finger moves, two fingers zoom, a tap opens a name.
  const touch = useRef({ at: new Map(), moved: false, id: null, v: [0, 0], t: 0 });
  const zoomAt = useCallback((px, py, f) => {
    const s = svg.current, c = cam.current, k = Math.min(1.7, Math.max(0.1, c.k * f)), dx = px - s.clientWidth / 2, dy = py - s.clientHeight / 2;
    cam.current = { k, x: c.x + dx / c.k - dx / k, y: c.y + dy / c.k - dy / k }; show();
  }, [show]);
  const inside = () => { const c = cam.current; c.x = Math.min(1100, Math.max(-1100, c.x)); c.y = Math.min(GROUND + 200, Math.max(TOP - 100, c.y)); };
  const down = (e) => {
    halt();
    const g = touch.current, hit = e.target.closest("[data-id]");
    if (!g.at.size) Object.assign(g, { moved: false, id: hit && hit.dataset.id, v: [0, 0] }); else g.moved = true;
    g.at.set(e.pointerId, [e.clientX, e.clientY]);
    try { svg.current.setPointerCapture(e.pointerId); } catch {}
  };
  const move = (e) => {
    const g = touch.current, was = g.at.get(e.pointerId); if (!was) return;
    const now = [e.clientX, e.clientY], dx = now[0] - was[0], dy = now[1] - was[1];
    if (!g.moved && g.at.size === 1 && Math.hypot(dx, dy) < 7) return;
    g.moved = true;
    const edge = svg.current.getBoundingClientRect();
    if (g.at.size === 2) {
      const other = [...g.at].find(([i]) => i !== e.pointerId)[1], a = Math.hypot(was[0] - other[0], was[1] - other[1]), b = Math.hypot(now[0] - other[0], now[1] - other[1]);
      cam.current.x -= dx / 2 / cam.current.k; cam.current.y -= dy / 2 / cam.current.k;
      zoomAt((now[0] + other[0]) / 2 - edge.left, (now[1] + other[1]) / 2 - edge.top, b / Math.max(a, 1));
    } else { cam.current.x -= dx / cam.current.k; cam.current.y -= dy / cam.current.k; const dt = Math.max(1, e.timeStamp - g.t); g.v = [g.v[0] * 0.6 + (dx / dt) * 0.4, g.v[1] * 0.6 + (dy / dt) * 0.4]; }
    g.t = e.timeStamp; inside(); show(); g.at.set(e.pointerId, now);
  };
  const up = (e) => {
    const g = touch.current; if (!g.at.delete(e.pointerId) || g.at.size) return;
    if (!g.moved) { if (e.type === "pointerup") { if (g.id) pick(g.id); else close(); } return; }
    let [vx, vy] = e.timeStamp - g.t < 60 && !calm() ? g.v : [0, 0], last = 0; // the tree drifts on a little, then rests
    const drift = (t) => {
      const dt = last ? Math.min(40, t - last) : 16; last = t;
      cam.current.x -= (vx * dt) / cam.current.k; cam.current.y -= (vy * dt) / cam.current.k; inside(); show();
      vx *= 0.995 ** dt; vy *= 0.995 ** dt;
      if (Math.hypot(vx, vy) > 0.02) flight.current = requestAnimationFrame(drift);
    };
    if (Math.hypot(vx, vy) > 0.05) flight.current = requestAnimationFrame(drift);
  };
  useEffect(() => {
    const s = svg.current; if (!s) return undefined;
    const wheel = (e) => { e.preventDefault(); halt(); const b = s.getBoundingClientRect(); zoomAt(e.clientX - b.left, e.clientY - b.top, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016))); };
    s.addEventListener("wheel", wheel, { passive: false });
    return () => s.removeEventListener("wheel", wheel);
  }, [zoomAt, halt, list]);
  const keys = (e) => {
    const id = e.target.dataset && e.target.dataset.id;
    if (id && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(id); }
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (by) { e.preventDefault(); halt(); cam.current.x += (by[0] * 90) / cam.current.k; cam.current.y += (by[1] * 90) / cam.current.k; inside(); show(); }
    if (e.key === "+" || e.key === "=" || e.key === "-") { halt(); zoomAt(svg.current.clientWidth / 2, svg.current.clientHeight / 2, e.key === "-" ? 0.8 : 1.25); }
  };

  const lit = useMemo(() => {
    if (step !== null) { const people = new Set(["muhammad"]), lines = new Set(); WALK[step].at.forEach((i) => { const q = pathOf(i); people.add(i); if (AT[i][1] < 700) q.lines.forEach((l) => lines.add(l)); }); return { people, lines }; }
    return open ? pathOf(open) : null;
  }, [open, step]);
  const shownCard = open || step !== null;

  return (
    <div className={`family${lit ? " picked" : ""}${intro ? " intro" : ""}${list ? " as-list" : ""}`}>
      <div className="family-bar" ref={bar}>
        <div className="family-top">
          <button className="round" onClick={leave} aria-label="Back"><Icon name="back" /></button>
          <h1>The Prophet's family <span className="blessing">ﷺ</span></h1>
          <button className="family-swap" onClick={() => { halt(); close(); setList(!list); }}>{list ? "Tree" : "List"}</button>
        </div>
        {!list && <div className="family-places" role="group" aria-label="Parts of the family">
          {PLACES.map((p) => <button key={p[0]} className={place === p[0] ? "on" : ""} onClick={() => visit(p)}><svg viewBox="-10 -10 20 20" width="15" height="15" aria-hidden="true"><path d={star(0, 0, 9.5)} fill={p[0] === "heart" ? "#F0BE5A" : GROUPS[p[0] === "ibrahim" ? "fore" : p[0]].color} className="kin-dot" /></svg><Bless>{p[1]}</Bless></button>)}
          <button onClick={() => { halt(); close(); setPlace("all"); requestAnimationFrame(() => frame(EVERYTHING, 1300)); }} className={place === "all" ? "on" : ""}>Whole tree</button>
        </div>}
      </div>
      {list ? <FamilyList pick={pick} /> : (
        <svg ref={svg} className="family-tree" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={keys} role="group" aria-label="Family tree of the Prophet Muhammad">
          <defs><radialGradient id="kin-glow"><stop offset=".3" stopColor="#FFD98A" stopOpacity=".85" /><stop offset="1" stopColor="#FFC25B" stopOpacity="0" /></radialGradient></defs>
          <g ref={world}>
            <Scenery />
            <Branches lines={lit && lit.lines} />
            <g className="kin-gap" transform={`translate(0 ${END + 285})`}><rect x="-235" y="-62" width="470" height="124" rx="20" /><text y="-22">Many generations</text><text y="10" className="small">Scholars do not agree on the names between</text><text y="38" className="small">Adnan and Isma'il, so they are not listed.</text></g>
            {Object.keys(AT).map((id) => <Person key={id} id={id} lit={!!lit && lit.people.has(id)} chosen={open === id || (step !== null && WALK[step].at.includes(id))} />)}
            <g className="kin-titles" aria-hidden="true">{TITLES.map(([t, x, y]) => <text key={t} x={x} y={y} textAnchor={x < 0 ? "end" : "start"}>{t}</text>)}</g>
          </g>
        </svg>
      )}
      {intro && <button className="family-skip" onClick={() => { halt(); frame(PLACES[0][3], 900, 0.85); }}>Skip</button>}
      {!list && !shownCard && !intro && <button className="button strong family-walk" onClick={() => { halt(); setStep(0); }}><Icon name="play" size={20} />Walk through his life</button>}
      {shownCard && <section className="family-card" ref={card} aria-live="polite" aria-label={open ? PEOPLE[open].en : "Walk through his life"}>{open ? <Card key={open} id={open} pick={pick} close={close} /> : <Step n={step} move={setStep} close={close} pick={pick} />}</section>}
    </div>
  );
}

// The way in, from the home page and the Seerah page.
export const FamilyCard = ({ from }) => (
  <button className="family-entry" onClick={() => { cameFrom = from; go("family"); }}>
    <svg viewBox="0 0 350 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="#C58E3C" strokeLinecap="round"><path d="M262 156C260 128 258 110 262 78" strokeWidth="7" /><path d="M261 112C240 108 226 104 214 88M262 104C284 102 300 96 312 80M262 78C256 56 240 46 224 40M262 78C266 54 282 44 300 36M262 78V26" strokeWidth="3.4" /></g>
      <g fill="#58B79A">{[[238, 107, 200], [286, 101, -20], [240, 52, 210], [285, 48, -40], [255, 46, 250], [269, 46, -70], [226, 98, 120], [300, 92, 40]].map(([x, y, a]) => <path key={`${x}${y}`} d={LEAF} transform={`translate(${x} ${y}) rotate(${a}) scale(.42)`} />)}</g>
      {[[214, 86, "kin"], [312, 78, "kin"], [224, 38, "child"], [300, 34, "child"], [262, 22, "grand"]].map(([x, y, g]) => <path key={`${x}${y}`} d={star(x, y, 13, 8, 0.86)} fill={GROUPS[g].color} stroke="#F0BE5A" strokeWidth="1.4" />)}
      <path d={star(262, 78, 23, 16, 0.9)} fill="#0B1A52" stroke="#F0BE5A" strokeWidth="1.8" /><text x="262" y="83" lang="ar">محمد</text>
    </svg>
    <span><strong>The Prophet's family</strong><span>A tree you can explore, from Ibrahim to his grandchildren</span></span>
  </button>
);
