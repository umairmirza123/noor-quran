import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import "./styles.css";
import { SU, REC, LNG, SURAH_PAGES, BISMILLAH } from "./data";
import { go, useRecitation, useRoute, useStored, useTimeOfDay } from "./hooks";
import { Choice, Icon, Sheet } from "./ui";
import Today from "./Today";
import Library, { SurahRow } from "./Library";
import Listen from "./Listen";
import Search from "./Search";
import Heal from "./Heal";
import Welcome from "./Welcome";
import Install, { installed } from "./Install";
import { AIR } from "./Scene";
import { PageReader, SurahReader } from "./Reader";
import { Hadith, Seerah } from "./Coming";
import Family from "./Family";
import FamilyScroll from "./FamilyScroll";

/* Noor. In loving memory of Sarwat Baig, رحمه الله */

const TABS = [["", "today", "Today"], ["quran", "quran", "Quran"], ["search", "search", "Search"], ["heal", "heal", "Heal"], ["hifz", "hifz", "Hifz"]];
const DEFAULTS = { mode: "study", lang: "en", lang2: "", rec: "ar.alafasy", size: 2 };

function Settings({ theme, setTheme, settings, setSettings, onClose, onDedication, onInstall }) {
  const set = (k) => (v) => setSettings((x) => ({ ...x, [k]: v }));
  return (
    <Sheet title="Settings" onClose={onClose}>
      <div className="settings">
        <h3>Appearance</h3>
        <Choice label="Appearance" value={theme} onChange={setTheme} options={[["auto", "Follow the sky"], ["light", "Day"], ["dark", "Night"]]} />
        <h3 id="size">Arabic size</h3>
        <input type="range" min="0" max="5" step="1" value={settings.size} aria-labelledby="size" onChange={(e) => set("size")(Number(e.target.value))} />
        <div lang="ar" className="quran size-sample">{BISMILLAH}</div>
        <label>Translation
          <select value={settings.lang} onChange={(e) => setSettings((x) => ({ ...x, lang: e.target.value, lang2: x.lang2 === e.target.value ? "" : x.lang2 }))}>{LNG.map((l) => <option key={l.c} value={l.c}>{l.n}</option>)}</select>
        </label>
        <label>Second translation, shown in Study
          <select value={settings.lang2} onChange={(e) => set("lang2")(e.target.value)}><option value="">None</option>{LNG.filter((l) => l.c !== settings.lang).map((l) => <option key={l.c} value={l.c}>{l.n}</option>)}</select>
        </label>
        <label>Reciter
          <select value={settings.rec} onChange={(e) => set("rec")(e.target.value)}>{REC.map((r) => <option key={r.id} value={r.id}>{r.n}</option>)}</select>
        </label>
        <h3>About Noor</h3>
        {!installed() && <button className="link" onClick={onInstall}>Add Noor to your home screen</button>}
        <button className="link" onClick={onDedication}>In loving memory of Sarwat Baig</button>
        <a href="/privacy">Privacy policy</a>
        <a href="/terms">Terms of use</a>
        <div className="ask">
          <strong>Questions are paused</strong>
          <p>We are rebuilding this feature so that every answer comes from a verified source and is checked by scholars. Until then, please take questions about Islam to a qualified scholar or your local imam.</p>
        </div>
      </div>
    </Sheet>
  );
}

function Player({ r, onOpen }) {
  const [s, a] = r.key.split(":").map(Number);
  const share = r.time.of ? r.time.at / r.time.of : 0;
  const on = r.status === "playing" || r.status === "loading";
  return (
    <div className="player" role="region" aria-label="Recitation">
      <input type="range" min="0" max="1000" value={Math.round(share * 1000)} aria-label="Position in the ayah" style={{ "--share": `${share * 100}%` }} onChange={(e) => r.seek(e.target.value / 1000)} />
      <button className="player-name" onClick={onOpen} aria-label={`${SU[s - 1].e} ${a}. Open the listening view`}>
        <strong>{SU[s - 1].e} {a}</strong>
        <small>{r.status === "error" ? "Couldn't play. Check your connection." : r.status === "loading" ? "Loading" : r.reciterName}</small>
      </button>
      <button className="round" disabled={!r.hasPrev} onClick={() => r.step(-1)} aria-label="Previous ayah"><Icon name="prev" /></button>
      <button className="round strong" onClick={r.toggle} aria-label={on ? "Pause" : "Play"}><Icon name={on ? "pause" : "play"} size={26} /></button>
      <button className="round" disabled={!r.hasNext} onClick={() => r.step(1)} aria-label="Next ayah"><Icon name="next" /></button>
      <button className="round" onClick={r.stop} aria-label="Stop recitation"><Icon name="close" /></button>
    </div>
  );
}

const Hifz = () => (
  <div className="column page">
    <h1>Hifz</h1>
    <p className="lead">Hide the words, recite from memory, and tap to check yourself. Start with the short surahs of Juz 30.</p>
    <div className="surah-list">
      {SU.filter((s) => s.n >= 78).reverse().map((s) => (
        <SurahRow key={s.n} s={s} to="hifz" />
      ))}
    </div>
  </div>
);

const readTheme = () => { try { return localStorage.getItem("noor_theme") || "auto"; } catch { return "auto"; } };
const within = (x, max) => { const n = parseInt(x, 10); return n >= 1 && n <= max ? n : null; };

export default function App() {
  const route = useRoute();
  const tod = useTimeOfDay();
  const [theme, setTheme] = useState(readTheme);
  const [saved, setSaved] = useStored("noor_bm", []);
  const [notes, setNotes] = useStored("noor_journal", {});
  const [opened, setOpened] = useStored("noor_read", []);
  const [last, setLast] = useStored("noor_last", null);
  const [stored, setSettings] = useStored("noor_settings", DEFAULTS);
  const [welcomed, setWelcomed] = useStored("noor_welcomed", false);
  const settings = { ...DEFAULTS, ...stored };
  const [sheet, setSheet] = useState(null);
  const [memorial, setMemorial] = useState(null); // where to return to after the memorial page
  const remember = () => { setSheet(null); setMemorial(window.scrollY); };
  const recitation = useRecitation();
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const night = theme === "dark" || (theme === "auto" && ["dawn", "sunset", "evening", "night"].includes(tod));
  useEffect(() => { try { localStorage.setItem("noor_theme", theme); } catch {} }, [theme]);
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = night ? "night" : "day";
    try { localStorage.setItem("noor_night", night ? "1" : "0"); } catch {} // read by index.html before the first paint
  }, [night]);
  // The strip around the phone's clock takes the colour of what is under it.
  const bar = !welcomed || memorial !== null ? "#070B20" : !route[0] ? AIR[tod][0] : night ? "#0A0F26" : "#F2F6FA";
  useEffect(() => { document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bar); }, [bar]);
  useEffect(() => { document.documentElement.style.setProperty("--quran-size", `${[22, 25, 28, 32, 37, 43][settings.size] || 28}px`); }, [settings.size]);

  const say = useCallback((text) => { clearTimeout(timer.current); setToast(text); timer.current = setTimeout(() => setToast(null), 2200); }, []);
  const onSave = useCallback((k) => setSaved((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k])), [setSaved]);
  const onNote = useCallback((k, text) => setNotes((p) => { const n = { ...p }; if (text.trim()) n[k] = text.trim(); else delete n[k]; return n; }), [setNotes]);
  const onOpened = useCallback((list) => setOpened((p) => (list.every((n) => p.includes(n)) ? p : [...new Set([...p, ...list])])), [setOpened]);

  const [a, b, c] = route;
  const n = within(b, 114), page = within(b, 604);
  const wantsMushaf = a === "surah" && n && !c && settings.mode === "mushaf";
  useEffect(() => { if (wantsMushaf) window.location.replace(`#/page/${SURAH_PAGES[n]}`); }, [wantsMushaf, n]);
  const screen = a === "surah" || a === "page" ? "quran" : a || "";
  const tab = ["hadith", "seerah", "family"].includes(a) ? "" : screen; // opened from the home page, until they have a tab of their own
  useEffect(() => { if (a !== "surah" && a !== "page" && !(a === "hifz" && b)) window.scrollTo(0, 0); }, [a, b]);

  const shared = { settings, setSettings, recitation, onOpened, onLast: setLast, onSettings: () => setSheet("settings") };
  const surahReader = (hifz) => <SurahReader key={`${hifz}-${n}`} s={SU[n - 1]} ayah={within(c, SU[n - 1].v)} hifz={hifz} {...shared} saved={saved} onSave={onSave} notes={notes} onNote={onNote} say={say} />;
  const reciterName = REC.find((r) => r.id === settings.rec)?.n;

  if (!welcomed || memorial !== null) return <Welcome again={welcomed} onDone={() => { const y = memorial; setWelcomed(true); setMemorial(null); if (y > 200) [0, 700].forEach((t) => setTimeout(() => document.querySelector(".dedication-line")?.scrollIntoView({ block: "center" }), t)); }} />;
  return (
    <div className={recitation.key ? "app has-player" : "app"}>
      {a !== "family" && (screen !== "quran" || (a !== "surah" && a !== "page")) ? <button className="round settings-button" onClick={() => setSheet("settings")} aria-label="Settings"><Icon name="settings" /></button> : null}
      <main key={a === "surah" || a === "page" ? "reader" : screen}>
        {a === "page" && page ? <PageReader page={page} {...shared} />
          : a === "surah" && n ? (wantsMushaf ? null : surahReader(false))
            : a === "hifz" ? (n ? surahReader(true) : <Hifz />)
              : a === "quran" ? <Library view={["juz", "saved"].includes(b) ? b : "surahs"} opened={opened} saved={saved} notes={notes} onUnsave={onSave} />
                : a === "search" ? <Search />
                  : a === "heal" ? <Heal mood={b} recitation={recitation} />
                    : a === "hadith" ? <Hadith />
                    : a === "seerah" ? <Seerah />
                    : a === "family" ? <><div className="compare" role="group" aria-label="Compare the designs"><button className={b !== "2" ? "on" : ""} onClick={() => go("family")}>Design 1</button><button className={b === "2" ? "on" : ""} onClick={() => go("family/2")}>Design 2</button></div>{b === "2" ? <FamilyScroll /> : <Family who={b} />}</>
                    : <Today tod={tod} night={night} opened={opened} last={last} onDedication={remember} onInstall={() => setSheet("install")} onListen={(keys) => recitation.play(keys, 0, settings.rec)} />}
      </main>
      <div className="dock">
        {recitation.key && <Player r={{ ...recitation, reciterName }} onOpen={() => setSheet("listen")} />}
        <nav className="tabs" aria-label="Main" style={{ "--at": Math.max(0, TABS.findIndex(([path]) => path === tab)) }}>
          {TABS.map(([path, icon, label]) => (
            <button key={label} aria-current={tab === path ? "page" : undefined} onClick={() => { if (screen === path && !b) window.scrollTo({ top: 0, behavior: "smooth" }); go(path); }}><Icon name={icon} size={24} /><span>{label}</span></button>
          ))}
        </nav>
      </div>
      {toast && <div className="toast" role="status">{toast}</div>}
      {sheet === "settings" && <Settings theme={theme} setTheme={setTheme} settings={settings} setSettings={setSettings} onClose={() => setSheet(null)} onDedication={remember} onInstall={() => setSheet("install")} />}
      {sheet === "install" && <Install onClose={() => setSheet(null)} />}
      {sheet === "listen" && recitation.key && <Listen r={{ ...recitation, reciterName }} lang={settings.lang} onClose={() => setSheet(null)} />}
    </div>
  );
}
