import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { API, SU, MOODS, quranApi } from "./data";
import { go, goFrom } from "./hooks";
import { Icon, Sheet } from "./ui";
import Clock from "./Clock";
import GlassWindow, { LargeWindow } from "./GlassWindow";
import { PANES, WIN } from "./geometry";
import Scene, { AIR } from "./Scene";
import { Feelings } from "./Heal";
import { Invitation } from "./Install";
import { Shamsa } from "./Shamsa";
import { ComingToNoor } from "./Coming";

const GREETING = {
  dawn: "May your day begin with barakah",
  morning: "Alhamdulillah for a new day",
  midday: "Take a moment to remember Allah",
  afternoon: "The afternoon belongs to the mindful",
  sunset: "SubhanAllah, what a beautiful sunset",
  evening: "May Allah accept your prayers tonight",
  night: "The night is for those who seek Allah",
};
const DAILY = [...new Set(Object.values(MOODS).flatMap((m) => m.verses))];

function useDailyVerse() {
  const [verse, setVerse] = useState(null);
  useEffect(() => {
    let on = true;
    const now = new Date();
    const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    const key = DAILY[day % DAILY.length];
    const [s, a] = key.split(":").map(Number);
    Promise.all([quranApi(`ayahs=${key}`), fetch(`${API}/ayah/${key}/en.sahih`).then((r) => r.json())])
      .then(([ar, tr]) => { if (on && tr.code === 200) setVerse({ s, a, ar: ar.verses[0].text, tr: tr.data.text }); })
      .catch((e) => console.log("Daily verse:", e.message));
    return () => { on = false; };
  }, []);
  return verse;
}

const KNOWN = [1, 18, 36, 55, 67, 112]; // named one after another until someone touches the glass

// Points at one star and says which surah it is. A chosen star keeps its name and can be opened.
function StarName({ win, chosen, pointed, first, opened }) {
  const [turn, setTurn] = useState(0);
  const name = useRef(null);
  const held = chosen || pointed;
  const round = useMemo(() => [...new Set([first, ...KNOWN])], [first]);
  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const t = setInterval(() => setTurn((x) => x + 1), 3600);
    return () => clearInterval(t);
  }, [held]);
  const n = held || round[turn % round.length], p = PANES[n - 1], s = SU[n - 1];
  const glow = !opened.includes(n) ? "" : s.t === "M" ? " gold" : " green";
  const left = win[0] + (p.x / WIN.w) * win[2];
  useLayoutEffect(() => { // keep the whole name on the screen
    const half = name.current.offsetWidth / 2 + 10, room = name.current.closest(".room").clientWidth;
    name.current.style.setProperty("--shift", `${Math.max(0, half - left) - Math.max(0, left + half - room)}px`);
  }, [n, chosen, left]);
  return (
    <div key={n} className={`star-name${glow}${chosen ? " held" : ""}`} style={{ left, top: win[1] + (p.y / WIN.h) * win[3], "--size": `${(34 / WIN.w) * win[2]}px` }}>
      <i />
      {chosen
        ? <button ref={name} onClick={() => go(`surah/${n}`)}>{n}. {s.e}<b>Open</b></button>
        : <span ref={name} aria-hidden="true">{n}. {s.e}</span>}
    </div>
  );
}

const Key = () => (
  <ul className="star-key">
    <li><i className="gold" />Makkah</li><li><i className="green" />Madinah</li><li><i />Not opened yet</li>
  </ul>
);

function AllStars({ opened, first, onClose }) {
  const [n, setN] = useState(first);
  const s = SU[n - 1];
  return (
    <Sheet title="Every star is a surah" onClose={onClose} className="stars-sheet">
      <p className="stars-lead">{opened.length ? `You have lit ${opened.length} of 114.` : "All 114 are waiting for you."} Tap a number to choose a surah.</p>
      <LargeWindow opened={opened} chosen={n} onChoose={(x) => { if (x === n) { onClose(); go(`surah/${n}`); } else setN(x); }} />
      <Key />
      <button className="pane-name" onClick={() => { onClose(); go(`surah/${n}`); }}><span aria-live="polite"><strong>{s.n}. {s.e}</strong><small>{s.m}, {s.v} ayat</small></span><b>Open</b></button>
    </Sheet>
  );
}

export default function Today({ tod, night, opened, last, onDedication, onListen, onInstall }) {
  const daily = useDailyVerse();
  const [chosen, setChosen] = useState(null);
  const [pointed, setPointed] = useState(null);
  const [all, setAll] = useState(false);
  const now = useRef(null);
  now.current = chosen;
  const onChoose = useCallback((n) => { if (n === now.current) go(`surah/${n}`); else setChosen(n); }, []); // a second tap opens it
  const room = useRef(null);
  const sunAt = useRef(0.5);
  const [box, setBox] = useState(null);
  const onPlace = useCallback((w, h, win) => {
    const wide = w > 795, k = wide ? 1.3 : Math.max(0.9, Math.min(1.15, w / 390)), ground = Math.round(win[1] + win[3] * 0.98);
    const next = { w: Math.round(w), h: Math.round(h), win: win.map(Math.round), ground, k, band: wide ? 142 : 108, peak: Math.max(40, Math.round(win[1]) + (wide ? -14 : 5)) };
    setBox((b) => (b && JSON.stringify(b) === JSON.stringify(next) ? b : next));
  }, []);
  const onSun = useCallback((x) => { sunAt.current = x; sunAt.move?.(x); }, []);
  const place = useMemo(() => {
    if (!last) return null;
    const s = SU[last.s - 1];
    return last.page ? { title: s.e, detail: `Mushaf page ${last.page}`, to: `page/${last.page}` } : { title: s.e, detail: `Ayah ${last.a} of ${s.v}`, to: `surah/${last.s}/${last.a}` };
  }, [last]);

  const next = SU[(last ? last.s : 1) - 1];
  const pane = chosen && SU[chosen - 1];
  return (
    <div className="today">
      <section ref={room} className={`room room-${tod}`} style={{ background: `linear-gradient(${AIR[tod][0]}, ${AIR[tod][1]} ${box ? box.ground * 0.52 : 300}px, ${AIR[tod][2]} ${box ? box.ground - 40 : 560}px)` }}>
        {box && <Scene tod={tod} box={box} onSun={onSun} />}
        <header className="greeting">
          <h1>Assalamu alaikum</h1>
          <p className="wish">{GREETING[tod]}</p>
          <Clock />
        </header>
        <GlassWindow tod={tod} night={night} opened={opened} onChoose={onChoose} onPoint={setPointed} roomRef={room} onPlace={onPlace} sunAt={sunAt} />
        {box && <StarName win={box.win} chosen={chosen} pointed={pointed} first={next.n} opened={opened} />}
        <div className="room-foot">
          <div className="star-card">
            <div className="star-now" key={pane ? pane.n : 0}>
              <p>{pane ? <><strong>{pane.n}. {pane.e}</strong>{pane.m}, {pane.v} ayat</> : <><strong>Every star is a surah</strong>Tap a star, then Open. It lights up once opened.{opened.length > 0 && ` You have lit ${opened.length}.`}</>}</p>
              <button className="star-all" onClick={() => setAll(true)}>See all</button>
              {pane && <button className="star-open" onClick={() => go(`surah/${pane.n}`)}>Open</button>}
            </div>
            <Key />
          </div>
          <button className="continue" onClick={(e) => goFrom(e, place ? place.to : "surah/1")}>
            <span>
              <small>{place ? "Continue reading" : opened.length ? "Start reading" : "Light your first star"}</small>
              <strong>{next.e}</strong>
              <small>{place ? place.detail : "The Opening, 7 ayat"}</small>
            </span>
            <Shamsa s={next}><span lang="ar" className="arabic-name">{next.a}</span></Shamsa>
          </button>
        </div>
      </section>

      {daily && <section className="daily">
        <div className="column">
          <h2>Verse of the day</h2>
          <div lang="ar" className="quran">{daily.ar}</div>
          <p className="translation">{daily.tr}</p>
          <div className="daily-foot">
            <button className="button" onClick={() => go(`surah/${daily.s}/${daily.a}`)}>{SU[daily.s - 1].e} {daily.a}</button>
            <button className="button" onClick={() => onListen([`${daily.s}:${daily.a}`])}><Icon name="play" size={18} />Listen</button>
          </div>
        </div>
      </section>}

      <section className="feelings">
        <h2 className="column">How are you feeling?</h2>
        <div className="niche-row"><Feelings /></div>
      </section>

      <ComingToNoor />

      {all && <AllStars opened={opened} first={chosen || next.n} onClose={() => setAll(false)} />}
      <Invitation onOpen={onInstall} />
      <button className="dedication-line" onClick={onDedication}>
        <span lang="ar" className="arabic-name">رحمه الله</span>
        <span>In loving memory of <b>Sarwat Baig</b></span>
        <small>This app is a sadaqah jariyah, an ongoing charity for his soul</small>
      </button>
    </div>
  );
}
