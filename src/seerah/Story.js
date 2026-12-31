import { useCallback, useEffect, useRef, useState } from "react";
import { SU, quranApi } from "../data";
import { go } from "../hooks";
import Tafsir from "../Tafsir";
import { Icon, Problem, Sheet, Waiting } from "../ui";
import { STORY } from "./elephant-scenes";

const API = "https://api.alquran.cloud/v1";
const KEYS = [1, 2, 3, 4, 5].map((n) => `105:${n}`);

// The moving picture. Still layers are painted once; people, animals and weather are drawn on every frame.
function Stage({ at }) {
  const box = useRef(null), canvas = useRef(null), last = useRef(null);
  useEffect(() => {
    const el = canvas.current, ctx = el.getContext("2d"), calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, start = null, set = null, before = null;
    const build = () => {
      const w = box.current.clientWidth, h = box.current.clientHeight; if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.4e6 / (w * h)));
      el.width = Math.round(w * dpr); el.height = Math.round(h * dpr);
      const scale = el.height / 100, W = el.width / scale, scene = STORY[at].scene({ W, scale });
      const layers = scene.layers.map(([paint, depth]) => { const k = document.createElement("canvas"); k.width = Math.ceil(W * 1.3 * scale); k.height = Math.ceil(114 * scale); const c = k.getContext("2d"); c.setTransform(scale, 0, 0, scale, k.width / 2, 7 * scale); paint(c); return [k, depth]; });
      set = { scene, layers, scale, W };
    };
    const paint = (t) => {
      const { scene, layers, scale, W } = set, z = scene.zoom(t), [ax, ay] = scene.at, pan = clampPan(scene.pan(t), W);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      const view = (depth) => { const k = 1 + (z - 1) * (0.35 + 0.65 * depth); ctx.setTransform(scale * k, 0, 0, scale * k, el.width / 2 + (ax * (1 - k) - pan * depth) * scale, ay * (1 - k) * scale); };
      layers.forEach(([k, depth]) => { view(depth); ctx.drawImage(k, -k.width / scale / 2, -7, k.width / scale, k.height / scale); });
      view(1); scene.draw(ctx, t);
    };
    const tick = (now) => {
      if (start === null) start = now;
      const t = (now - start) / 1000; if (set) paint(t);
      if (before) { const a = 1 - t / 0.9; if (a > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.drawImage(before, 0, 0, el.width, el.height); ctx.globalAlpha = 1; } else before = null; }
      frame = requestAnimationFrame(tick);
    };
    const show = () => { build(); if (calm && set) paint(set.scene.still || 7); };
    if (last.current && !calm) { before = document.createElement("canvas"); before.width = last.current.width; before.height = last.current.height; before.getContext("2d").drawImage(last.current, 0, 0); }
    show(); last.current = el;
    const watch = new ResizeObserver(() => { const w = box.current?.clientWidth, h = box.current?.clientHeight; if (w && h && Math.abs(w / h - el.width / el.height) > 0.004) show(); });
    watch.observe(box.current);
    if (!calm) frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); };
  }, [at]);
  return <div ref={box} className="stage"><canvas ref={canvas} role="img" aria-label={STORY[at].alt} /></div>;
}
const clampPan = (p, W) => { const m = W * 0.05; return Math.abs(p) < m ? p : Math.sign(p) * m; };

// The Year of the Elephant, told in moving scenes. The words sit below the picture, never on it.
export default function Story({ step, recitation, reciter }) {
  const n = Math.max(1, Math.min(STORY.length, Number(step) || 1)), at = n - 1, s = STORY[at];
  const [surah, setSurah] = useState(null), [error, setError] = useState(false), [attempt, setAttempt] = useState(0), [sheet, setSheet] = useState(null);
  const words = useRef(null), touch = useRef(null);
  useEffect(() => {
    let on = true; setError(false);
    Promise.all([quranApi(`ayahs=${KEYS.join(",")}`), fetch(`${API}/surah/105/en.sahih`).then((r) => r.json()).catch(() => null)])
      .then(([ar, tr]) => { if (on) setSurah(ar.verses.map((v, i) => ({ key: v.key, ar: v.text, tr: tr?.code === 200 ? tr.data.ayahs[i].text : "" }))); })
      .catch(() => { if (on) setError(true); });
    return () => { on = false; };
  }, [attempt]);
  const move = useCallback((d) => { const to = n + d; if (to >= 1 && to <= STORY.length) window.location.replace(`#/seerah/elephant/${to}`); }, [n]);
  useEffect(() => { words.current?.scrollTo(0, 0); }, [n]);
  useEffect(() => { const on = (e) => { if (document.querySelector("dialog[open]")) return; if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }; window.addEventListener("keydown", on); return () => window.removeEventListener("keydown", on); }, [move]);
  const down = (e) => { touch.current = [e.clientX, e.clientY]; };
  const up = (e) => { if (!touch.current) return; const dx = e.clientX - touch.current[0], dy = e.clientY - touch.current[1]; touch.current = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1); };
  const open = (to) => { if (to === "tafsir") setSheet("tafsir"); else go(to); };
  const ayah = (key) => surah?.find((v) => v.key === key);
  const playing = recitation.key?.startsWith("105:") && recitation.status !== "paused";
  const listen = () => (recitation.key?.startsWith("105:") ? recitation.toggle() : recitation.play(KEYS, 0, reciter));
  const Verse = ({ v }) => <div className="story-ayah"><div lang="ar" className="quran">{v.ar}</div><p className="translation">{v.tr}</p></div>;

  return (
    <div className="story night">
      <div className="story-scene" onPointerDown={down} onPointerUp={up} onPointerCancel={() => { touch.current = null; }}>
        <Stage at={at} />
        <div className="story-top">
          <div className="story-steps" role="group" aria-label="Scenes">{STORY.map((x, i) => <button key={x.id} aria-label={`Scene ${i + 1}: ${x.title}`} aria-current={i === at ? "step" : undefined} className={i <= at ? "done" : ""} onClick={() => move(i - at)} />)}</div>
          <button className="round" onClick={() => { recitation.stop(); go(""); }} aria-label="Close the story"><Icon name="close" /></button>
        </div>
      </div>
      <div className="story-words" ref={words}>
        <div className="story-page" key={s.id}>
          <h1>{s.title}</h1>
          {s.ayah && (ayah(s.ayah) ? <Verse v={ayah(s.ayah)} /> : error ? <Problem retry={() => setAttempt((x) => x + 1)}>This ayah couldn't be loaded. Check your connection and try again.</Problem> : <Waiting>Loading the ayah</Waiting>)}
          {s.text.map((p) => <p key={p}>{p}</p>)}
          <p className="story-from">From: {s.from.map(([label, to], i) => <span key={label}>{i > 0 && ", "}{to.startsWith("http") ? <a href={to} target="_blank" rel="noreferrer">{label}</a> : <button className="link" onClick={() => open(to)}>{label}</button>}</span>)}</p>
          {s.end && <>
            <h2>Surah Al-Fil</h2>
            <button className="button strong" onClick={listen}><Icon name={playing ? "pause" : "play"} size={20} />{playing ? "Pause" : "Listen"}</button>
            {surah ? surah.map((v) => <Verse key={v.key} v={v} />) : error ? <Problem retry={() => setAttempt((x) => x + 1)}>The surah couldn't be loaded. Check your connection and try again.</Problem> : <Waiting>Loading the surah</Waiting>}
            <h2>What is certain, and what is reported</h2>
            <p>The Quran tells us about the army, the birds and the stones, and authentic hadith confirm that Allah held the elephant back. Names, numbers and conversations come from early reports that Ibn Kathir gathered in his tafsir. Scholars differ on how strong the report about the year of birth is.</p>
            <h2>About the pictures</h2>
            <p>They are drawings to help you imagine the events. We never draw the prophets, the family of the Prophet ﷺ or his Companions. Other people are drawn without faces. The Kaaba is shown as early reports describe it: low, built of stone and without a roof.</p>
          </>}
        </div>
      </div>
      <div className="story-nav">
        <button className="round" disabled={at === 0} onClick={() => move(-1)} aria-label="Previous scene"><Icon name="back" /></button>
        <span>{n} of {STORY.length}</span>
        {at < STORY.length - 1 ? <button className="button strong" onClick={() => move(1)}>Next<Icon name="forward" size={20} /></button> : <button className="button strong" onClick={() => move(-at)}>Watch again</button>}
      </div>
      {sheet === "tafsir" && <Sheet title="Tafsir Ibn Kathir (abridged)" className="night" onClose={() => setSheet(null)}><Tafsir ayah="105:1" load={quranApi} surahs={SU} translation={(key) => ayah(key)?.tr || ""} /></Sheet>}
    </div>
  );
}
