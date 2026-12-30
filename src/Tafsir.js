import { useState, useEffect, useMemo } from "react";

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

export default function Tafsir({ ayah, load, translation, surahs, T, btn, quranFont }) {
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
  const box = { marginTop: 12, padding: "14px 14px 12px", background: `${T.g}08`, border: `1px solid ${T.g}22`, borderRadius: 10 };

  if (error) return (
    <div style={box} role="alert">
      <div style={{ fontSize: 12.5, color: T.tx2, marginBottom: 8 }}>The tafsir couldn't be loaded. Check your connection and try again.</div>
      <button onClick={() => setAttempt((n) => n + 1)} style={btn(true)}>Try again</button>
    </div>
  );
  if (!data) return <div style={{ ...box, fontSize: 12.5, color: T.tx3 }} aria-live="polite">Loading tafsir…</div>;

  const blocks = open ? data.blocks : data.blocks.slice(0, short);
  const more = short < data.blocks.length;
  const arabic = { direction: "rtl", textAlign: "right", overflowWrap: "anywhere" };

  return (
    <section style={box} aria-label="Tafsir Ibn Kathir">
      <div style={{ fontSize: 13, fontWeight: 700, color: T.g }}>Tafsir Ibn Kathir (abridged)</div>
      <div style={{ fontSize: 11.5, color: T.tx2, marginBottom: 12 }}>
        {data.first === data.last ? "Explains " : "One explanation for "}{rangeName(data.first, data.last, surahs)}
      </div>
      <div style={{ padding: "10px 12px", background: `${T.g}10`, borderRadius: 8, marginBottom: 14 }}>
        {data.ayat.map((v) => {
          const tr = translation(v.key);
          const current = v.key === ayah && data.ayat.length > 1;
          return (
            <div key={v.key} aria-current={current || undefined} style={{ padding: "4px 8px", margin: "0 -8px", borderRadius: 6, background: current ? `${T.g}18` : "transparent" }}>
              <div lang="ar" style={{ ...arabic, fontFamily: quranFont, fontSize: 24, lineHeight: 2.1, color: T.arabicColor }}>{v.text}</div>
              <div style={{ fontSize: 12.5, lineHeight: 1.65, color: T.tx2, marginBottom: 6 }}><b style={{ color: T.g }}>{v.key}</b>{tr && ` ${tr}`}</div>
            </div>
          );
        })}
      </div>
      {blocks.map((b, i) => {
        if (b.type === "h") return <h3 key={i} style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 18, fontWeight: 700, lineHeight: 1.35, color: T.g, margin: "18px 0 8px" }}>{b.text}</h3>;
        if (b.type === "quran") return (
          <div key={i} style={{ margin: "12px 0 8px", paddingRight: 12, borderRight: `2px solid ${b.here ? T.g : T.bd}` }}>
            <div style={{ fontSize: 11, fontWeight: 600, textAlign: "right", color: b.here ? T.g : T.tx2 }}>{quoteLabel(b, surahs)}</div>
            <div lang="ar" style={{ ...arabic, fontFamily: quranFont, fontSize: 23, lineHeight: 2.1, color: T.arabicColor }}>
              {b.lines.map((line, j) => <div key={j}>{line}</div>)}
            </div>
            {b.corrected && <div style={{ fontSize: 11, lineHeight: 1.6, color: T.tx2 }}>Corrected: the source names and translates this surah, but printed the Arabic and number of Al-Baqarah 1–2.</div>}
          </div>
        );
        if (b.type === "hadith") return <div key={i} lang="ar" style={{ ...arabic, fontFamily: "'Noto Naskh Arabic',serif", fontSize: 17, lineHeight: 2, color: T.tx2, margin: "8px 0" }}>{b.text}</div>;
        if (b.type === "omitted") return <div key={i} style={{ fontSize: 11, color: T.tx3, margin: "8px 0" }}>[Arabic not shown]</div>;
        return <p key={i} style={{ fontSize: 14, lineHeight: 1.75, color: T.tx, margin: "0 0 10px" }}>{b.text}</p>;
      })}
      {!data.blocks.some((b) => b.type === "p") && (
        <p style={{ fontSize: 13.5, lineHeight: 1.7, color: T.tx2, margin: "8px 0 0" }}>The English edition we use has no explanation for this passage.</p>
      )}
      {more && <button onClick={() => setOpen(!open)} style={{ ...btn(true), marginTop: 4 }}>{open ? "Show less" : "Read more"}</button>}
      <div style={{ fontSize: 11, lineHeight: 1.6, color: T.tx3, marginTop: 12, paddingTop: 10, borderTop: `1px solid ${T.bd}` }}>
        By Hafiz Ibn Kathir (d. 774 AH). Abridged English edition, from{" "}
        <a href={`https://quran.com/${ayah.replace(":", "/")}/tafsirs/en-tafisr-ibn-kathir`} target="_blank" rel="noreferrer" style={{ color: T.g }}>Quran.com</a>.
        Quran quotations are shown in the King Fahd Complex text. “[Arabic not shown]” marks Arabic we couldn't confirm; its English follows.
      </div>
    </section>
  );
}
