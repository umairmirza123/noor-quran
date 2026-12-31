import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { API, SU, MOODS, quranApi } from "./data";
import { go, goFrom } from "./hooks";
import { Icon } from "./ui";
import Clock from "./Clock";
import GlassWindow from "./GlassWindow";
import Scene, { AIR } from "./Scene";
import { Feelings } from "./Heal";
import { Shamsa } from "./Shamsa";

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

export default function Today({ tod, night, opened, last, onDedication, onListen }) {
  const daily = useDailyVerse();
  const [chosen, setChosen] = useState(null);
  const room = useRef(null);
  const sunAt = useRef(0.5);
  const [box, setBox] = useState(null);
  const onPlace = useCallback((w, h, win) => {
    const wide = w > 795, k = wide ? 1.3 : Math.max(0.9, Math.min(1.15, w / 390)), ground = Math.round(win[1] + win[3] * 0.98);
    const next = { w: Math.round(w), h: Math.round(h), win: win.map(Math.round), ground, k, band: wide ? 142 : 108, peak: Math.max(40, Math.round(win[1]) - 14) };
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
          <Clock />
        </header>
        <GlassWindow tod={tod} night={night} opened={opened} chosen={chosen} onChoose={setChosen} roomRef={room} onPlace={onPlace} sunAt={sunAt} />
        <div className="room-foot">
          {pane
            ? <button key={pane.n} className="pane-name" onClick={() => go(`surah/${pane.n}`)}><span><strong>{pane.n}. {pane.e}</strong><small>{pane.m}, {pane.v} ayat</small></span><b>Open</b></button>
            : <p className="pane-note"><strong>{GREETING[tod]}</strong>{opened.length ? `${opened.length} of 114 panes lit. Touch the glass to explore.` : "One pane for each surah. Open a surah to light it."}</p>}
          <button className="continue" onClick={(e) => goFrom(e, place ? place.to : "surah/1")}>
            <span>
              <small>{place ? "Continue reading" : "Light the first pane"}</small>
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

      <button className="dedication-line" onClick={onDedication}>
        <span lang="ar" className="arabic-name">رحمه الله</span>
        <span>In loving memory of <b>Sarwat Baig</b></span>
        <small>This app is a sadaqah jariyah, an ongoing charity for his soul</small>
      </button>
    </div>
  );
}
