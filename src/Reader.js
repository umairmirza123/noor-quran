import { useEffect, useRef, useState } from "react";
import { API, SU, LNG, SURAH_PAGES, BISMILLAH, quranApi } from "./data";
import { go } from "./hooks";
import { Choice, Icon, Problem, Sheet, Waiting, arabicDigits } from "./ui";
import MushafPage from "./MushafPage";
import Tafsir from "./Tafsir";
import { Shamsa } from "./Shamsa";

const MODES = [["mushaf", "Mushaf"], ["mixed", "Read"], ["study", "Study"]];
const RTL = ["ur", "fa"];
const replaceRoute = (path) => window.location.replace(`#/${path}`);

export function useSurah(n) {
  const [state, setState] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let on = true;
    setState({ status: "loading" });
    quranApi(`surah=${n}`)
      .then((d) => on && setState({ status: "ready", n, verses: d.verses }))
      .catch(() => on && setState({ status: "error" }));
    return () => { on = false; };
  }, [n, attempt]);
  return [state, () => setAttempt((x) => x + 1)];
}

export function useTranslation(s, code) {
  const [state, setState] = useState({ ayahs: [], failed: false });
  useEffect(() => {
    let on = true;
    setState({ ayahs: [], failed: false });
    const lang = LNG.find((l) => l.c === code);
    if (!lang) return undefined;
    fetch(`${API}/surah/${s.n}/${lang.id}`).then((r) => r.json()).then((d) => {
      if (d.code !== 200 || d.data?.ayahs?.length !== s.v) throw new Error("Incomplete translation");
      if (on) setState({ ayahs: d.data.ayahs.map((a) => a.text), failed: false });
    }).catch(() => on && setState({ ayahs: [], failed: true }));
    return () => { on = false; };
  }, [s, code]);
  return state;
}

const Words = ({ text, level }) => {
  const [flipped, setFlipped] = useState({});
  useEffect(() => setFlipped({}), [level]);
  return (
    <div lang="ar" className="quran words">
      {text.split(/\s+/).map((w, i) => {
        const hidden = (level === "all" || (level === "some" && i % 2 === 1)) !== !!flipped[i];
        return <button key={i} className={hidden ? "hidden-word" : ""} aria-label={hidden ? "Hidden word, tap to show" : undefined} onClick={() => setFlipped((f) => ({ ...f, [i]: !f[i] }))}>{w}</button>;
      })}
    </div>
  );
};

function ModeBar({ mode, onMode, onSettings }) {
  return (
    <div className="mode-bar">
      <Choice label="Reading mode" value={mode} options={MODES} onChange={onMode} />
      <button className="round" onClick={onSettings} aria-label="Reading settings"><Icon name="settings" /></button>
    </div>
  );
}

export function PageReader({ page, settings, setSettings, recitation, onSettings, onOpened, onLast }) {
  const [data, setData] = useState(null);
  const playing = recitation.source === `page-${page}`;
  const listen = (d) => {
    if (playing) { recitation.stop(); return; }
    const starts = d.ayat.filter((a) => a.startsHere);
    recitation.play((starts.length ? starts : d.ayat).map((a) => a.key), 0, settings.rec, `page-${page}`);
  };
  const ready = (d) => {
    setData(d);
    onOpened(d.surahs);
    const [s, a] = d.ayat[0].key.split(":").map(Number);
    onLast({ s, a, page: d.page });
  };
  const change = (m) => {
    if (m === "mushaf") return;
    setSettings((x) => ({ ...x, mode: m }));
    const first = data && data.page === page ? (data.ayat.find((a) => a.startsHere) || data.ayat[0]).key.split(":") : [SURAH_PAGES.findIndex((p, i) => i && p >= page) || 1, 1];
    replaceRoute(`surah/${first[0]}/${first[1]}`);
  };
  return (
    <div className="column wide page reader">
      <button className="back-link" onClick={() => go("quran")}><Icon name="back" />All surahs</button>
      <ModeBar mode="mushaf" onMode={change} onSettings={onSettings} />
      <MushafPage page={page} onPage={(p) => replaceRoute(`page/${p}`)} onReady={ready} surahs={SU} bismillah={BISMILLAH} playing={playing} onPlay={listen} />
    </div>
  );
}

export function SurahReader({ s, ayah, hifz, settings, setSettings, recitation, onSettings, onOpened, onLast, saved, onSave, notes, onNote, say }) {
  const [surah, retry] = useSurah(s.n);
  const first = useTranslation(s, settings.lang);
  const second = useTranslation(s, hifz ? null : settings.lang2);
  const [sheet, setSheet] = useState(null); // { type: "tafsir" | "note", key }
  const [draft, setDraft] = useState("");
  const [level, setLevel] = useState("some");
  const mode = hifz ? "hifz" : settings.mode === "mixed" ? "mixed" : "study";
  const ready = surah.status === "ready" && surah.n === s.n;
  const listRef = useRef(null);
  const scrolled = useRef(null);

  useEffect(() => { if (ready) onOpened([s.n]); }, [ready, s.n]);

  // Arrive at the ayah that was asked for, once.
  useEffect(() => {
    if (!ready) return;
    const want = `${s.n}:${ayah || 0}`;
    if (scrolled.current === want) return;
    scrolled.current = want;
    if (ayah > 1) document.getElementById(`ayah-${ayah}`)?.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
  }, [ready, s.n, ayah]);

  // Remember the ayah at the top of the screen.
  useEffect(() => {
    if (!ready || hifz) return undefined;
    let timer;
    const note = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const row = [...(listRef.current?.children || [])].find((el) => el.getBoundingClientRect().bottom > 170);
        if (row) onLast({ s: s.n, a: Number(row.dataset.ayah) });
      }, 250);
    };
    note();
    window.addEventListener("scroll", note, { passive: true });
    return () => { clearTimeout(timer); window.removeEventListener("scroll", note); };
  }, [ready, s.n, hifz, mode]);

  // Follow the recitation down the page.
  const [ps, pa] = recitation.key ? recitation.key.split(":").map(Number) : [];
  const here = recitation.source === "surah" && ps === s.n;
  const started = useRef(null);
  useEffect(() => {
    if (!here) { started.current = null; return; }
    if (started.current !== null) document.getElementById(`ayah-${pa}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    started.current = pa;
  }, [here, pa]);

  const listen = (a) => {
    if (recitation.key === `${s.n}:${a}`) { recitation.toggle(); return; }
    recitation.play(Array.from({ length: s.v }, (_, i) => `${s.n}:${i + 1}`), a - 1, settings.rec, "surah");
  };
  const change = (m) => {
    setSettings((x) => ({ ...x, mode: m }));
    if (m === "mushaf") replaceRoute(`page/${SURAH_PAGES[s.n]}`);
  };
  const copy = (v, tr) => {
    navigator.clipboard?.writeText(`${v.plain}\n${tr || ""}\n${s.e} ${v.num}`).then(() => say("Copied"), () => say("Your browser blocked copying"));
  };
  const rtl = (code) => (RTL.includes(code) ? "rtl" : "ltr");

  return (
    <div className="column page reader">
      <button className="back-link" onClick={() => go(hifz ? "hifz" : "quran")}><Icon name="back" />{hifz ? "All short surahs" : "All surahs"}</button>
      <header className="surah-head">
        <Shamsa s={s}><span lang="ar" className="arabic-name">{s.a}</span></Shamsa>
        <h1>{s.e}</h1>
        <p>{s.m}. {s.t === "M" ? "Meccan" : "Medinan"}, {s.v} ayat, Juz {s.j}</p>
      </header>

      {hifz
        ? <div className="mode-bar"><Choice label="Hide words" value={level} onChange={setLevel} options={[["none", "Show all"], ["some", "Hide some"], ["all", "Hide all"]]} /></div>
        : <ModeBar mode={mode} onMode={change} onSettings={onSettings} />}
      {hifz && <p className="hint">Recite aloud, then tap a word to check yourself.</p>}

      {surah.status === "error" && <Problem retry={retry}>This surah couldn't be loaded. Check your connection and try again.</Problem>}
      {surah.status !== "error" && !ready && <Waiting>Loading {s.e}</Waiting>}
      {ready && <>
        {s.n !== 1 && s.n !== 9 && <div lang="ar" className="quran bismillah">{BISMILLAH}</div>}
        {first.failed && <p className="hint" role="status">The translation couldn't be loaded. The Arabic is complete.</p>}
        <div ref={listRef} className={`ayat ${mode}`}>
          {surah.verses.map((v, i) => {
            const key = `${s.n}:${v.num}`;
            const on = here && pa === v.num;
            const active = on && recitation.status !== "paused";
            const tr = first.ayahs[i], tr2 = second.ayahs[i];
            return (
              <article key={key} id={`ayah-${v.num}`} data-ayah={v.num} className={on ? "ayah playing" : "ayah"}>
                <div className="ayah-top">
                  <button className={saved.includes(key) ? "ayah-no saved" : "ayah-no"} onClick={() => listen(v.num)} aria-label={`${active ? "Pause" : "Listen from"} ayah ${v.num}`}>{active ? <Icon name="pause" size={18} /> : mode === "mixed" ? arabicDigits(v.num) : v.num}</button>
                  {v.sajdah && <span className="sajdah">Sajdah</span>}
                </div>
                {hifz ? <Words text={v.text} level={level} /> : <div lang="ar" className="quran">{v.text}</div>}
                {tr && !(hifz && level === "all") && <p className="translation" lang={settings.lang} dir={rtl(settings.lang)}>{tr}</p>}
                {tr2 && mode === "study" && <p className="translation second" lang={settings.lang2} dir={rtl(settings.lang2)}>{tr2}</p>}
                {mode === "study" && <>
                  {notes[key] && <button className="note" onClick={() => { setDraft(notes[key]); setSheet({ type: "note", key }); }}>{notes[key]}</button>}
                  <div className="ayah-actions">
                    <button className="wide" onClick={() => setSheet({ type: "tafsir", key })}><Icon name="tafsir" size={20} />Tafsir</button>
                    <button className="wide" onClick={() => listen(v.num)}><Icon name={active ? "pause" : "play"} size={20} />{active ? "Pause" : "Listen"}</button>
                    <button aria-label={saved.includes(key) ? "Remove from saved" : "Save"} aria-pressed={saved.includes(key)} onClick={() => { onSave(key); say(saved.includes(key) ? "Removed from saved" : "Saved"); }}><Icon name={saved.includes(key) ? "saved" : "save"} /></button>
                    <button aria-label="Note" onClick={() => { setDraft(notes[key] || ""); setSheet({ type: "note", key }); }}><Icon name="note" /></button>
                    <button aria-label="Copy" onClick={() => copy(v, tr)}><Icon name="copy" /></button>
                  </div>
                </>}
              </article>
            );
          })}
        </div>
        <nav className="surah-next" aria-label="More surahs">
          {s.n > 1 && <button onClick={() => go(`${hifz ? "hifz" : "surah"}/${s.n - 1}`)}><small>Previous</small>{SU[s.n - 2].e}</button>}
          {s.n < 114 && <button onClick={() => go(`${hifz ? "hifz" : "surah"}/${s.n + 1}`)}><small>Next</small>{SU[s.n].e}</button>}
        </nav>
      </>}

      {sheet?.type === "tafsir" && <Sheet title="Tafsir Ibn Kathir (abridged)" onClose={() => setSheet(null)}>
        <Tafsir ayah={sheet.key} load={quranApi} surahs={SU} translation={(key) => { const [x, a] = key.split(":").map(Number); return x === s.n ? first.ayahs[a - 1] : ""; }} />
      </Sheet>}
      {sheet?.type === "note" && <Sheet title={`Note on ${s.e} ${sheet.key.split(":")[1]}`} onClose={() => setSheet(null)}>
        <form className="note-form" onSubmit={(e) => { e.preventDefault(); onNote(sheet.key, draft); setSheet(null); say(draft.trim() ? "Note saved" : "Note deleted"); }}>
          <textarea autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} rows={6} aria-label="Your note" placeholder="What does this ayah mean to you today?" />
          <p className="fine">Notes stay on this device. Only you can see them.</p>
          <div className="row">
            <button className="button strong" type="submit" disabled={!draft.trim() && !notes[sheet.key]}>{draft.trim() || !notes[sheet.key] ? "Save note" : "Delete note"}</button>
          </div>
        </form>
      </Sheet>}
    </div>
  );
}
