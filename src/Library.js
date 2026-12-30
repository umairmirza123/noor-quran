import { useMemo, useState } from "react";
import { SU, JUZ_PAGES } from "./data";
import { go } from "./hooks";
import { Choice, Icon } from "./ui";

const SurahRow = ({ s, opened, onOpen }) => (
  <button className="surah-row" onClick={() => onOpen(s)}>
    <span className={opened ? "surah-no lit" : "surah-no"}>{s.n}</span>
    <span className="surah-name"><strong>{s.e}</strong><small>{s.m}, {s.v} ayat</small></span>
    <span lang="ar" className="arabic-name">{s.a}</span>
  </button>
);

function Surahs({ opened }) {
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("all");
  const list = useMemo(() => {
    const plain = (x) => x.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]/g, "");
    const lo = plain(q);
    return SU.filter((s) => (from === "all" || s.t === from) && (!lo || String(s.n) === lo || plain(s.e).includes(lo) || plain(s.m).includes(lo) || s.a.includes(q.trim())));
  }, [q, from]);
  return (
    <>
      <label className="field"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Surah name or number" aria-label="Surah name or number" /></label>
      <div className="pills">
        {[["all", "All"], ["M", "Meccan"], ["D", "Medinan"]].map(([v, l]) => <button key={v} aria-pressed={from === v} onClick={() => setFrom(v)}>{l}</button>)}
      </div>
      <div className="surah-list">{list.map((s) => <SurahRow key={s.n} s={s} opened={opened.includes(s.n)} onOpen={(x) => go(`surah/${x.n}`)} />)}</div>
      {!list.length && <p className="empty">No surah matches “{q}”. Try part of the name, such as “rahman”, or a number from 1 to 114.</p>}
    </>
  );
}

const Juz = () => (
  <div className="juz-grid">
    {JUZ_PAGES.slice(1).map((page, i) => (
      <button key={page} onClick={() => go(`page/${page}`)}><strong>Juz {i + 1}</strong><small>Page {page}</small></button>
    ))}
  </div>
);

function Saved({ saved, notes, onUnsave }) {
  const keys = [...new Set([...saved, ...Object.keys(notes)])].sort((x, y) => {
    const [a, b] = x.split(":"), [c, d] = y.split(":");
    return a - c || b - d;
  });
  if (!keys.length) return <p className="empty">Nothing saved yet. Open a surah in Study and tap Save under an ayah. Your notes will be here too.</p>;
  return (
    <div className="saved-list">
      {keys.map((k) => {
        const [s, a] = k.split(":");
        return (
          <div key={k} className="saved-row">
            <button onClick={() => go(`surah/${s}/${a}`)}><strong>{SU[s - 1].e} {a}</strong>{notes[k] && <span>{notes[k]}</span>}</button>
            {saved.includes(k) && <button className="round" aria-label={`Remove ${SU[s - 1].e} ${a} from saved`} onClick={() => onUnsave(k)}><Icon name="saved" /></button>}
          </div>
        );
      })}
    </div>
  );
}

export default function Library({ view, opened, saved, notes, onUnsave }) {
  return (
    <div className="column page">
      <h1>Quran</h1>
      <Choice label="Browse by" value={view} onChange={(v) => go(v === "surahs" ? "quran" : `quran/${v}`)} options={[["surahs", "Surahs"], ["juz", "Juz"], ["saved", "Saved"]]} />
      {view === "juz" ? <Juz /> : view === "saved" ? <Saved saved={saved} notes={notes} onUnsave={onUnsave} /> : <Surahs opened={opened} />}
    </div>
  );
}
