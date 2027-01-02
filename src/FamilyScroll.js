import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Icon } from "./ui";
import { star, weave } from "./geometry";
import { AUNTS, GROUPS, ORDER, PEOPLE, TRUNK, WALK, WIVES } from "./familyData";
import { Bless, Card, Step, calm, dated, leave, pathOf } from "./Family";

// The same family as an illuminated scroll, after the old hand-painted genealogies:
// the Prophet ﷺ in the middle, his forefathers above, his household below. Names only, never figures.

const MEETS = {}; // whose family joins the line at each forefather
Object.values(PEOPLE).forEach((p) => { if (p.meets && p.meets !== "abdulmuttalib") (MEETS[p.meets] ||= []).push(p.en); });
const joins = (id) => { const l = MEETS[id]; return l ? `${l.length > 1 ? `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]} join` : `${l[0]} joins`} here` : ""; };

/* ---------- The roundel: a scalloped gold circle holding one name ---------- */
const SCALLOPS = Array.from({ length: 18 }, (_, i) => [(46 * Math.cos((i * Math.PI) / 9)).toFixed(1), (46 * Math.sin((i * Math.PI) / 9)).toFixed(1)]);
function Roundel({ id, d = 66 }) {
  const p = PEOPLE[id], two = p.ar.length > 1, long = Math.max(...p.ar.map((w) => w.length)), f = two ? (long > 5 ? 20 : 24) : long > 7 ? 21 : long > 5 ? 24 : 29;
  return (
    <svg className="roundel" viewBox="-56 -56 112 112" width={d} height={d} aria-hidden="true">
      <g className="roundel-petals">{SCALLOPS.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="8.500" />)}</g>
      <circle r="44" fill={GROUPS[p.group].color} className="roundel-ring" /><circle r="38.500" className="roundel-line" />
      <g className="kin-ar" fontSize={f} lang="ar">{two ? <><text y="-2">{p.ar[0]}</text><text y={f * 0.86}>{p.ar[1]}</text></> : <text y={f * 0.34}>{p.ar[0]}</text>}</g>
    </svg>
  );
}

/* ---------- The painted heading above each part ---------- */
const CREST = "M4 118V70C4 62 10 58 20 57C58 54 74 46 98 42C122 38 128 26 142 22C156 18 164 10 175 2C186 10 194 18 208 22C222 26 228 38 252 42C276 46 292 54 330 57C340 58 346 62 346 70V118Z";
const Crest = ({ title, sub, tone = "#173A8F", id }) => (
  <header className="fs-crest" id={`scroll-${id}`}>
    <svg viewBox="0 0 350 120" preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id={`crest-${id}`}><path d={CREST} /></clipPath></defs>
      <path d={CREST} fill={tone} />
      <g clipPath={`url(#crest-${id})`} fill="none" stroke="#F0BE5A" strokeWidth=".9" opacity=".3">{Array.from({ length: 24 }, (_, i) => <path key={i} d={star(15 + (i % 8) * 46 - (Math.floor(i / 8) % 2) * 23, 22 + Math.floor(i / 8) * 40, 19)} />)}</g>
      <path d={CREST} fill="none" stroke="#F0BE5A" strokeWidth="2.500" vectorEffect="non-scaling-stroke" />
    </svg>
    <div><h2><Bless>{title}</Bless></h2>{sub && <p><Bless>{sub}</Bless></p>}</div>
  </header>
);

/* ---------- The Prophet ﷺ: a great illuminated sun, as on the first page of old manuscripts ---------- */
const FLAMES = Array.from({ length: 24 }, (_, i) => `rotate(${i * 15})`);
const Sun = () => (
  <svg className="fs-sun" viewBox="-200 -200 400 400" aria-hidden="true">
    <defs><radialGradient id="sun-glow"><stop offset=".35" stopColor="#FFD98A" stopOpacity=".55" /><stop offset="1" stopColor="#FFC25B" stopOpacity="0" /></radialGradient><radialGradient id="sun-deep"><stop offset="0" stopColor="#1B3C9A" /><stop offset="1" stopColor="#0A1747" /></radialGradient></defs>
    <circle r="198" fill="url(#sun-glow)" />
    <g className="sun-far">{FLAMES.map((t, i) => <g key={t} transform={t}><path d={i % 2 ? "M0 -184V-150" : "M0 -194V-150"} stroke="#F0BE5A" strokeWidth="1.600" /><path d={star(0, i % 2 ? -186 : -195, i % 2 ? 3.5 : 5)} fill="#F0BE5A" /></g>)}</g>
    <g className="sun-petals">{FLAMES.map((t, i) => <path key={t} d="M0 -160C8 -150 20 -143 18.500 -126H-18.500C-20 -143 -8 -150 0 -160Z" transform={t} fill={i % 2 ? "#0F6B73" : "#8A2A4A"} stroke="#F0BE5A" strokeWidth="2" />)}</g>
    <circle r="131" fill="#F0BE5A" /><circle r="127" fill="#14307F" />
    <g className="sun-weave" fill="none" stroke="#F0BE5A" strokeWidth="1.500"><path d={weave(125, 24, 7)} opacity=".85" /></g>
    <path d={star(0, 0, 103, 12, 0.93)} fill="url(#sun-deep)" stroke="#F0BE5A" strokeWidth="3.500" /><path d={star(0, 0, 94, 12, 0.93)} fill="none" stroke="#F0BE5A" strokeWidth="1" />
    <g className="kin-ar" lang="ar"><text y="16" fontSize="68">محمد</text><text y="66" fontSize="38" fill="#F6C25B">ﷺ</text></g>
  </svg>
);

const PARTS = [["ibrahim", "Ibrahim"], ["fore", "Forefathers"], ["sides", "Grandparents"], ["kin", "Uncles and aunts"], ["parents", "Parents"], ["heart", "The Prophet ﷺ"], ["wives", "Wives"], ["children", "Children"], ["daughters", "Grandchildren"]];
const FORE = TRUNK.slice(0, TRUNK.indexOf("kilab"));
const SNAKE = [0, 1, 2, 3, 4].flatMap((r) => { const row = FORE.slice(r * 3, r * 3 + 3); return r % 2 ? [...row].reverse() : row; });
const HOMES = [["zaynab", "abualas", ["aliz", "umamah"], "Two children"], ["ruqayyah", "uthman", ["abdullahu"], "One son"], ["ummkulthum", "uthman", [], "They had no children"], ["fatimah", "ali", ["hasan", "husayn", "muhsin", "zaynabali", "ummkulthumali"], "Five children. His ﷺ line continues through al-Hasan and al-Husayn"]];

export default function FamilyScroll() {
  const [open, setOpen] = useState(null);
  const [step, setStep] = useState(null);
  const [part, setPart] = useState("heart");
  const [lines, setLines] = useState({ w: 0, h: 0, list: [] });
  const page = useRef(null), sheet = useRef(null), card = useRef(null), bar = useRef(null), clip = useRef(null), chips = useRef(null);

  const touched = useRef(false); // once the reader moves, the page no longer settles by itself

  // Where someone stands on the scroll.
  const spot = useCallback((id) => {
    const el = sheet.current && sheet.current.querySelector(`[data-id="${id}"] .roundel, [data-id="${id}"] .fs-sun`); if (!el) return null;
    const a = el.getBoundingClientRect(), b = sheet.current.getBoundingClientRect();
    return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, r: a.width / 2 };
  }, []);

  // The gold thread is measured from the real places of the names, so it fits every screen.
  useLayoutEffect(() => {
    const measure = () => {
      const s = sheet.current; if (!s) return;
      const list = [], at = {}, W = s.clientWidth, line = (a, b, d, kind = "") => list.push({ key: `${a}-${b}`, d, kind });
      [...TRUNK, "ibrahim", "ismail", "hajar", "aminah", "wahb", "manafz", "zuhrah", "fatimaamr"].forEach((i) => { at[i] = spot(i); });
      const down = (a, b, kind) => { const p = at[a], q = at[b], m = (p.y + q.y) / 2; line(a, b, `M${p.x} ${p.y}C${p.x} ${m} ${q.x} ${m} ${q.x} ${q.y}`, kind); };
      down("ibrahim", "ismail"); down("ismail", "adnan", "gap");
      line("ibrahim", "hajar", `M${at.ibrahim.x} ${at.ibrahim.y}L${at.hajar.x} ${at.hajar.y}`, "married");
      FORE.concat("kilab").slice(1).forEach((b, i) => {
        const a = FORE[i], p = at[a], q = at[b];
        if (Math.abs(p.y - q.y) < 20) line(a, b, `M${p.x} ${p.y}L${q.x} ${q.y}`);
        else if (b === "kilab") line(a, b, `M${p.x} ${p.y}C${p.x + 92} ${p.y + 30} ${q.x + 110} ${q.y} ${q.x} ${q.y}`);
        else { const room = Math.min(82, (Math.min(p.x, W - p.x) - 7) / 0.76), o = p.x > W / 2 ? room : -room; line(a, b, `M${p.x} ${p.y}C${p.x + o} ${p.y + 4} ${q.x + o} ${q.y - 4} ${q.x} ${q.y}`); }
      });
      down("kilab", "qusayy"); down("kilab", "zuhrah");
      ["qusayy", "abdmanaf", "hashim"].forEach((a, i) => down(a, ["abdmanaf", "hashim", "abdulmuttalib"][i]));
      down("zuhrah", "manafz"); down("manafz", "wahb");
      line("abdulmuttalib", "fatimaamr", `M${at.abdulmuttalib.x} ${at.abdulmuttalib.y}L${at.fatimaamr.x} ${at.fatimaamr.y}`, "married");
      const edge = (a, b, x) => { const p = at[a], q = at[b]; line(a, b, `M${p.x} ${p.y}C${x} ${p.y + 20} ${x} ${p.y + 50} ${x} ${p.y + 110}V${q.y - 110}C${x} ${q.y - 40} ${x} ${q.y - 20} ${q.x} ${q.y}`); };
      const side = Math.max(9, (W - 560) / 2 + 9); edge("abdulmuttalib", "abdullah", side); edge("wahb", "aminah", W - side);
      line("abdullah", "aminah", `M${at.abdullah.x} ${at.abdullah.y}L${at.aminah.x} ${at.aminah.y}`, "married");
      down("abdullah", "muhammad"); down("aminah", "muhammad");
      const end = s.querySelector(".scroll-end"), e = end.offsetTop + 20, h = at.muhammad;
      line("heart", "end", `M${h.x} ${h.y}V${e}`);
      setLines({ w: W, h: s.scrollHeight, list, heart: h.y });
    };
    measure();
    const watch = new ResizeObserver(measure); watch.observe(sheet.current);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    return () => watch.disconnect();
  }, [spot]);

  const glide = useCallback((y, smooth = true) => page.current.scrollTo({ top: y, behavior: smooth && !calm() ? "smooth" : "auto" }), []);
  const showHeart = useCallback((smooth) => { const h = spot("muhammad"); if (h) glide(h.y - Math.min(page.current.clientHeight * 0.46, 330), smooth); }, [spot, glide]);
  useEffect(() => { // the scroll opens in the middle, on his name; again once the fonts have settled
    showHeart(false); const t = setTimeout(() => { if (!touched.current) showHeart(false); }, 250);
    return () => clearTimeout(t);
  }, [showHeart]);
  const toPart = (id) => { setOpen(null); setStep(null); if (id === "heart") { showHeart(true); return; } const el = document.getElementById(`scroll-${id}`); if (el) glide(el.getBoundingClientRect().top - sheet.current.getBoundingClientRect().top - bar.current.offsetHeight + 4); };

  // Light runs along the thread from his name to wherever you have scrolled, in both directions.
  const follow = useRef(0);
  const onScroll = () => {
    cancelAnimationFrame(follow.current);
    follow.current = requestAnimationFrame(() => {
      const p = page.current; if (!p || !lines.heart) return;
      const top = p.scrollTop, a = Math.min(lines.heart, top + p.clientHeight * 0.34), b = Math.max(lines.heart, top + p.clientHeight * 0.7);
      if (clip.current) { clip.current.setAttribute("y", a); clip.current.setAttribute("height", b - a); }
      let now = PARTS[0][0];
      PARTS.forEach(([id]) => { const el = document.getElementById(`scroll-${id}`); if (el && el.getBoundingClientRect().top - p.getBoundingClientRect().top < p.clientHeight * 0.45) now = id; });
      setPart(now);
    });
  };
  useEffect(() => { onScroll(); }, [lines]);
  useEffect(() => () => cancelAnimationFrame(follow.current), []);
  useEffect(() => { const c = chips.current, on = c && c.querySelector(".on"); if (on) c.scrollTo({ left: on.offsetLeft - c.clientWidth / 2 + on.offsetWidth / 2, behavior: calm() ? "auto" : "smooth" }); }, [part]);

  // Opening someone brings them above the card.
  useLayoutEffect(() => {
    const id = open || (step !== null && (WALK[step].at.find((w) => w !== "muhammad") || "muhammad")); if (!id || !card.current) return;
    const s = spot(id), wide = page.current.clientWidth >= 860, top = bar.current.offsetHeight, room = page.current.clientHeight - top - (wide ? 0 : card.current.offsetHeight);
    if (s) glide(s.y - top - room / 2 + 12);
  }, [open, step, spot, glide]);
  useEffect(() => { const esc = (e) => { if (e.key === "Escape") { setOpen(null); setStep(null); } }; window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc); }, []);

  const lit = useMemo(() => (open ? pathOf(open) : step !== null ? { people: new Set(WALK[step].at), lines: new Set() } : null), [open, step]);
  const pick = (id) => { setStep(null); setOpen(id); };
  const on = (id) => (open === id || (step !== null && WALK[step].at.includes(id)) ? " fs-sel" : lit && lit.people.has(id) ? " lit" : "");

  const name = ({ id, d, note, className = "" }) => { // a roundel with its name and a short detail under it
    const p = PEOPLE[id], small = note === undefined ? p.tag : note;
    return <button key={id} data-id={id} className={`fs-name ${className}${on(id)}`} onClick={() => pick(id)}><Roundel id={id} d={d} /><strong>{p.short || p.en}</strong>{small && <small><Bless>{small}</Bless></small>}</button>;
  };
  const tile = ({ id, line, n, wide }) => { // a wider place with more of the story beside the name
    const p = PEOPLE[id];
    return (
      <button key={id} data-id={id} className={`fs-tile${wide ? " wide" : ""}${on(id)}`} onClick={() => pick(id)}>
        <Roundel id={id} d={wide ? 84 : 72} />
        <span><strong>{p.en}</strong>{n && <small className="fs-order">{n}</small>}<small><Bless>{line}</Bless></small>{wide && <span className="tile-fact"><Bless>{p.facts[0]}</Bless></span>}</span>
      </button>
    );
  };
  const died = (id) => { const t = PEOPLE[id].died || PEOPLE[id].tag; return t && t.startsWith("d.") ? `Died ${t.slice(3)}` : ""; };

  return (
    <div className={`family scrollbook${lit ? " picked2" : ""}`} onPointerDown={() => { touched.current = true; }} onWheel={() => { touched.current = true; }} onClickCapture={() => { touched.current = true; }}>
      <div className="family-bar" ref={bar}>
        <div className="family-top">
          <button className="round" onClick={leave} aria-label="Back"><Icon name="back" /></button>
          <h1>The Prophet's family <span className="blessing">ﷺ</span></h1>
        </div>
        <div className="family-places" ref={chips} role="group" aria-label="Parts of the family">
          {PARTS.map(([id, label]) => <button key={id} className={part === id ? "on" : ""} onClick={() => toPart(id)}><Bless>{label}</Bless></button>)}
        </div>
      </div>
      <div className="scroll-page" ref={page} onScroll={onScroll}>
        <div className={`scroll-sheet${shownPad(open, step)}`} ref={sheet}>
          <svg className="threads" width={lines.w} height={lines.h} aria-hidden="true">
            <defs><clipPath id="thread-light"><rect ref={clip} x="0" width={lines.w} y={lines.heart || 0} height="0" /></clipPath></defs>
            <g className="thread-base">{lines.list.map((l) => <path key={l.key} d={l.d} className={l.kind} />)}</g>
            <g className="thread-gold" clipPath="url(#thread-light)">{lines.list.map((l) => <path key={l.key} d={l.d} className={l.kind} />)}</g>
            {lit && <g className="thread-lit">{lines.list.filter((l) => lit.lines.has(l.key)).map((l) => <path key={l.key} d={l.d} />)}</g>}
          </svg>

          <section className="dusk-part" id="scroll-ibrahim">
            <svg className="dusk-hills" viewBox="0 0 400 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
              <defs><linearGradient id="scroll-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E1A4D" /><stop offset=".62" stopColor="#4A4A9C" /><stop offset="1" stopColor="#E89B5C" /></linearGradient></defs>
              <rect width="400" height="560" fill="url(#scroll-sky)" />
              {[[40, 60], [92, 128], [150, 44], [212, 96], [268, 40], [330, 84], [372, 150], [60, 210], [340, 232], [24, 300]].map(([x, y], i) => <path key={i} d={star(x, y, 2.4 + (i % 3))} fill="#FFE6A8" opacity=".85" />)}
              <path d="M0 430L70 380l44 24 66-58 60 50 44-22 60 40 56-28V560H0z" fill="#4C3F86" /><path d="M0 476q110-44 216-14t184-20V560H0z" fill="#8A4A55" /><path d="M0 520q120-34 230-8t170-14V560H0z" fill="#5A2F48" />
            </svg>
            <h2>Where the line begins</h2>
            <div className="fs-pair">{name({ id: "hajar", d: 74, note: "Mother of Isma'il" })}{name({ id: "ibrahim", d: 104, note: "Friend of Allah" })}<span className="fs-name" /></div>
            {name({ id: "ismail", d: 88, note: "Raised the Kaaba with his father" })}
            <p className="gap-note"><b>Many generations</b>Scholars do not agree on the names between Isma'il and Adnan, so they are not listed.</p>
          </section>

          <section className="fs-part">
            <Crest id="fore" title="His forefathers" sub="From Adnan down to Kilab" />
            <div className="fs-snake">{SNAKE.map((id) => name({ id: id, note: joins(id) || PEOPLE[id].tag }))}</div>
            {name({ id: "kilab", d: 84, note: "His father's and mother's families meet" })}
          </section>

          <section className="fs-part" id="scroll-sides">
            <div className="fs-sides">
              <h3>His father's side</h3><i /><h3>His mother's side</h3>
              {name({ id: "qusayy", note: "Khadijah joins here" })}<i />{name({ id: "zuhrah", note: "Son of Kilab" })}
              {name({ id: "abdmanaf", note: "Great-great-grandfather" })}<i />{name({ id: "manafz", note: "Great-grandfather" })}
              {name({ id: "hashim", note: "Great-grandfather" })}<i /><i />
              {name({ id: "abdulmuttalib", d: 82, note: "Grandfather. Cared for him until he was eight" })}{name({ id: "fatimaamr", note: "Grandmother" })}{name({ id: "wahb", d: 82, note: "Mother's father" })}
            </div>
          </section>

          <section className="fs-part inset">
            <Crest id="kin" title="His uncles and aunts" sub="The children of Abdul-Muttalib" tone="#1F5B38" />
            <div className="fs-panel kin-grid">{[...ORDER, ...AUNTS].map((id) => name({ id: id, d: 62, note: PEOPLE[id].tag === "Before Islam" ? "Died before Islam" : id === "hamzah" ? "Uhud, 3 AH" : undefined }))}</div>
          </section>

          <section className="fs-part" id="scroll-parents">
            <h3 className="fs-centre">His parents</h3>
            <div className="fs-parents">{name({ id: "abdullah", d: 96, note: "Died before his son was born" })}{name({ id: "aminah", d: 96, note: "Died when he was about six" })}</div>
          </section>

          <section className="heart-part" id="scroll-heart">
            <button data-id="muhammad" className={`heart-name${on("muhammad")}`} onClick={() => pick("muhammad")} aria-label="Muhammad, the Messenger of Allah"><Sun /></button>
            <h2>Muhammad <span className="blessing">ﷺ</span></h2>
            <p>The Messenger of Allah<br />Makkah, about 570 CE to Madinah, 632 CE</p>
            <button className="button heart-walk" onClick={() => { setOpen(null); setStep(0); }}><Icon name="play" size={20} />Walk through his life</button>
            <p className="fs-ways"><button onClick={() => toPart("parents")}>His forefathers above</button><button onClick={() => toPart("wives")}>His household below</button></p>
          </section>

          <section className="fs-part">
            <Crest id="wives" title="His wives" sub="The mothers of the believers" tone="#7A2442" />
            <div className="fs-panel fs-tiles">
              {tile({ id: "khadijah", wide: true, line: "His first wife, and his only wife while she lived" })}
              {WIVES.filter((w) => !["khadijah", "mariyah"].includes(w)).map((w) => tile({ id: w, line: [{ aisha: "Daughter of Abu Bakr", hafsah: "Daughter of Umar", ummhabibah: "Daughter of Abu Sufyan", zaynabj: "His cousin", zaynabkh: "Mother of the poor", safiyyah: "From the family of Harun", maymunah: "The last he married", juwayriyah: "Brought freedom to her tribe", ummsalamah: "Known for her wisdom", sawdah: "Married after Khadijah died" }[w]].join(""), n: died(w) }))}
              {tile({ id: "mariyah", wide: true, line: "Mother of his son Ibrahim" })}
            </div>
          </section>

          <section className="fs-part">
            <Crest id="children" title="His children" sub="Three sons and four daughters" tone="#8F4A08" />
            <div className="fs-panel">
              <div className="fs-sons">{name({ id: "qasim", d: 74, note: "Died at about two" })}{name({ id: "abdullahson", d: 74, note: "Died young" })}{name({ id: "ibrahimson", d: 74, note: "Died 10 AH" })}</div>
              <p className="panel-note">All were children of Khadijah, except Ibrahim, the son of Mariyah.</p>
            </div>
          </section>

          <section className="fs-part" id="scroll-daughters">
            {HOMES.map(([her, him, kids, line]) => (
              <div key={her} className="fs-home">
                <div className="fs-couple">{name({ id: her, d: 82, note: `His daughter. ${died(her)}` })}<i aria-hidden="true" />{name({ id: him, d: 70, note: { abualas: "Her husband", uthman: "Third caliph", ali: "His cousin, fourth caliph" }[him] })}</div>
                <p className="kids-line"><Bless>{line}</Bless></p>
                {kids.length > 0 && <div className={`fs-kids k${kids.length}`}>{kids.map((k) => name({ id: k, d: 62 }))}</div>}
              </div>
            ))}
          </section>

          <section className="scroll-end">
            <svg viewBox="-60 -60 120 120" width="76" height="76" aria-hidden="true"><path d={weave(50, 16, 5)} fill="none" stroke="#D69A2E" strokeWidth="2" /></svg>
            <p lang="ar" className="salawat">اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ</p>
            <p>O Allah, send blessings upon Muhammad and upon the family of Muhammad.</p>
            <small><a href="https://sunnah.com/bukhari:3370" target="_blank" rel="noreferrer">Sahih al-Bukhari 3370</a></small>
            <small>AH counts the years from the Hijrah, his <span className="blessing">ﷺ</span> move to Madinah in 622 CE. {dated("For example, {10:632}.")}</small>
          </section>
        </div>
      </div>
      {(open || step !== null) && <section className="family-card" ref={card} aria-live="polite" aria-label={open ? PEOPLE[open].en : "Walk through his life"}>{open ? <Card key={open} id={open} pick={pick} close={() => setOpen(null)} /> : <Step n={step} move={setStep} close={() => setStep(null)} pick={pick} />}</section>}
    </div>
  );
}
const shownPad = (open, step) => (open || step !== null ? " with-card" : "");
