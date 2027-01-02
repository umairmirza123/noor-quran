import { useState, useEffect, useMemo } from "react";
import { Waiting, Problem } from "./ui";

// Tafsir Ibn Kathir (Abridged) for one ayah. Quran quotations arrive already replaced
// with the verified King Fahd text; see lib/tafsir.js.
const PREVIEW = 900; // characters of English shown before "Read more"

const name = (key, surahs) => {
  const [s, a] = key.split(":").map(Number);
  return { s, a, e: surahs[s - 1].e };
};

function rangeName(first, last, surahs) {
  const f = name(first, surahs), l = name(last, surahs);
  if (first === last) return `${f.e} ${f.a}`;
  return f.s === l.s ? `${f.e} ${f.a}–${l.a}` : `${f.e} ${f.a} to ${l.e} ${l.a}`;
}

const quoteLabel = (b, surahs) => {
  if (!b.refs) return "Quran";
  // One name per run of neighbouring ayat, e.g. "Al-An'am 162–163, Al-Hajj 34".
  const runs = [];
  for (const key of b.refs) {
    const [s, a] = key.split(":").map(Number);
    const run = runs[runs.length - 1];
    if (run && run.s === s && run.a + 1 === a) Object.assign(run, { a, last: key });
    else runs.push({ s, a, first: key, last: key });
  }
  const name = runs.map((r) => rangeName(r.first, r.last, surahs)).join(", ");
  return b.part ? `${name}, part` : name;
};

function previewLength(blocks) {
  let chars = 0;
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].type === "p") chars += blocks[i].text.length;
    if (chars >= PREVIEW) return i + 1;
  }
  return blocks.length;
}

export default function Tafsir({ ayah, load, translation, surahs }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let on = true;
    setData(null); setError(false); setOpen(false);
    load(`tafsir=${ayah}`).then((d) => on && setData(d)).catch(() => on && setError(true));
    return () => { on = false; };
  }, [ayah, load, attempt]);

  const short = useMemo(() => (data ? previewLength(data.blocks) : 0), [data]);

  if (error) return <Problem retry={() => setAttempt((n) => n + 1)}>The tafsir couldn't be loaded. Check your connection and try again.</Problem>;
  if (!data) return <Waiting>Loading tafsir</Waiting>;

  const blocks = open ? data.blocks : data.blocks.slice(0, short);
  const more = short < data.blocks.length;

  return (
    <section className="tafsir" aria-label="Tafsir Ibn Kathir">
      <p className="tafsir-range">{data.first === data.last ? "Explains " : "One explanation for "}{rangeName(data.first, data.last, surahs)}</p>
      <div className="tafsir-ayat">
        {data.ayat.map((v) => {
          const tr = translation(v.key);
          const current = v.key === ayah && data.ayat.length > 1;
          return (
            <div key={v.key} aria-current={current || undefined} className="tafsir-ayah">
              <div lang="ar" className="quran">{v.text}</div>
              <p><b>{v.key}</b>{tr && ` ${tr}`}</p>
            </div>
          );
        })}
      </div>
      {blocks.map((b, i) => {
        if (b.type === "h") return <h3 key={i}>{b.text}</h3>;
        if (b.type === "quran") return (
          <div key={i} className={b.here ? "quote here" : "quote"}>
            <span className="quote-from">{quoteLabel(b, surahs)}</span>
            <div lang="ar" className="quran">{b.lines.map((line, j) => <div key={j}>{line}</div>)}</div>
            {b.corrected && <p className="fine">Corrected: the source names and translates this surah, but printed the Arabic and number of Al-Baqarah 1–2.</p>}
          </div>
        );
        if (b.type === "hadith") return <div key={i} lang="ar" className="hadith">{b.text}</div>;
        if (b.type === "omitted") return <p key={i} className="fine">[Arabic not shown]</p>;
        return <p key={i}>{b.text}</p>;
      })}
      {!data.blocks.some((b) => b.type === "p") && (data.readAt
        ? <p>This explanation is not in the app yet. You can <a href={data.readAt} target="_blank" rel="noreferrer">read it on Quran.com</a>.</p>
        : <p>The English edition we use has no explanation for this passage.</p>)}
      {more && <button className="button" onClick={() => setOpen(!open)}>{open ? "Show less" : "Read more"}</button>}
      <p className="fine tafsir-credit">
        By Hafiz Ibn Kathir (d. 774 AH). Abridged English edition, from{" "}
        <a href={`https://quran.com/${ayah.replace(":", "/")}/tafsirs/en-tafisr-ibn-kathir`} target="_blank" rel="noreferrer">Quran.com</a>.
        Quran quotations are shown in the King Fahd Complex text. “[Arabic not shown]” marks Arabic we couldn't confirm; its English follows. Where the source lost the ﷺ after the Prophet's name and left a gap, we put it back.
      </p>
    </section>
  );
}
