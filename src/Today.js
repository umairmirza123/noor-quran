import { useEffect, useMemo, useState } from "react";
import { API, SU, MOODS, quranApi } from "./data";
import { go } from "./hooks";
import { Icon } from "./ui";
import Sky from "./Sky";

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

export default function Today({ tod, opened, last, onDedication, onListen }) {
  const daily = useDailyVerse();
  const place = useMemo(() => {
    if (!last) return null;
    const s = SU[last.s - 1];
    return last.page ? { title: s.e, detail: `Mushaf page ${last.page}`, to: `page/${last.page}` } : { title: s.e, detail: `Ayah ${last.a} of ${s.v}`, to: `surah/${last.s}/${last.a}` };
  }, [last]);

  return (
    <div className="today">
      <Sky tod={tod} opened={opened}>
        <h1>Assalamu alaikum</h1>
        <p>{GREETING[tod]}</p>
      </Sky>

      <div className="column">
        <button className="continue" onClick={() => go(place ? place.to : "surah/1")}>
          <span>
            <small>{place ? "Continue reading" : "Begin with the first surah"}</small>
            <strong>{place ? place.title : "Al-Fatihah"}</strong>
            <small>{place ? place.detail : "The Opening, 7 ayat"}</small>
          </span>
          <Icon name="forward" size={26} />
        </button>

        <p className="lights-note">{opened.length === 0 ? "Each light above is a surah. It glows once you open it." : `${opened.length} of 114 surahs opened. Each one glows in the sky above.`}</p>

        {daily && <section className="daily">
          <h2>Verse of the day</h2>
          <div lang="ar" className="quran">{daily.ar}</div>
          <p className="translation">{daily.tr}</p>
          <div className="daily-foot">
            <button className="link" onClick={() => go(`surah/${daily.s}/${daily.a}`)}>{SU[daily.s - 1].e} {daily.a}</button>
            <button className="listen" onClick={() => onListen([`${daily.s}:${daily.a}`])}><Icon name="play" size={18} />Listen</button>
          </div>
        </section>}

        <section>
          <h2>How are you feeling?</h2>
          <div className="feelings">
            {Object.entries(MOODS).map(([k, m]) => <button key={k} onClick={() => go(`heal/${k}`)}>{m.label}</button>)}
          </div>
        </section>

        <button className="dedication-line" onClick={onDedication}>
          <span lang="ar" className="arabic-name">رحمه الله</span>
          <span>In loving memory of <b>Sarwat Baig</b></span>
          <small>This app is a sadaqah jariyah, an ongoing charity for his soul</small>
        </button>
      </div>
    </div>
  );
}
