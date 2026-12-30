import { useEffect, useState } from "react";
import { API, SU, MOODS, quranApi } from "./data";
import { go } from "./hooks";
import { Icon, Problem, Waiting } from "./ui";

// Ayat for a feeling, one at a time, beside a light that slowly grows and fades.
function Verses({ mood, recitation }) {
  const { verses, label, reciter } = MOODS[mood];
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [at, setAt] = useState(0);
  useEffect(() => {
    let on = true;
    setData(null); setError(false); setAt(0);
    Promise.all([quranApi(`ayahs=${verses.join(",")}`), ...verses.map((k) => fetch(`${API}/ayah/${k}/en.sahih`).then((r) => r.json()).catch(() => null))])
      .then(([ar, ...tr]) => { if (on) setData(ar.verses.map((v, i) => ({ key: v.key, ar: v.text, tr: tr[i]?.code === 200 ? tr[i].data.text : "" }))); })
      .catch(() => { if (on) setError(true); });
    return () => { on = false; };
  }, [verses, attempt]);

  const v = data && data[at];
  const [s, a] = v ? v.key.split(":").map(Number) : [];
  const listening = v && recitation.key === v.key;
  return (
    <div className="heal">
      <div className="breath" aria-hidden="true" />
      <div className="column page">
        <button className="back-link" onClick={() => go("heal")}><Icon name="back" />All feelings</button>
        <h1>{label}</h1>
        {error && <Problem retry={() => setAttempt((n) => n + 1)}>These ayat couldn't be loaded. Check your connection and try again.</Problem>}
        {!data && !error && <Waiting>Loading ayat</Waiting>}
        {v && <>
          <article key={v.key} className="heal-verse" aria-live="polite">
            <div lang="ar" className="quran">{v.ar}</div>
            <p className="translation">{v.tr}</p>
            <button className="link" onClick={() => go(`surah/${s}/${a}`)}>{SU[s - 1].e} {a}</button>
          </article>
          <div className="heal-nav">
            <button className="round" disabled={at === 0} onClick={() => setAt(at - 1)} aria-label="Previous ayah"><Icon name="back" /></button>
            <button className="button strong" onClick={() => (listening ? recitation.toggle() : recitation.play([v.key], 0, reciter))}>
              <Icon name={listening && recitation.status !== "paused" ? "pause" : "play"} size={20} />{listening && recitation.status !== "paused" ? "Pause" : "Listen"}
            </button>
            <button className="round" disabled={at === data.length - 1} onClick={() => setAt(at + 1)} aria-label="Next ayah"><Icon name="forward" /></button>
          </div>
          <p className="count">{at + 1} of {data.length}</p>
        </>}
      </div>
    </div>
  );
}

export default function Heal({ mood, recitation }) {
  if (MOODS[mood]) return <Verses key={mood} mood={mood} recitation={recitation} />;
  return (
    <div className="column page">
      <h1>How are you feeling?</h1>
      <p className="lead">Choose what is closest. You'll see a few ayat to read slowly or listen to.</p>
      <div className="feeling-list">{Object.entries(MOODS).map(([k, m]) => <button key={k} onClick={() => go(`heal/${k}`)}>{m.label}<Icon name="forward" /></button>)}</div>
    </div>
  );
}
