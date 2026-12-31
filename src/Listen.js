import { useEffect, useRef, useState } from "react";
import { SU } from "./data";
import { go } from "./hooks";
import { rays } from "./geometry";
import { useSurah, useTranslation } from "./Reader";
import { Icon, Sheet } from "./ui";

// The listening view. The dial has one ray for each ayah being recited; turn it to move through them.
export default function Listen({ r, lang, onClose }) {
  const [s, a] = r.key.split(":").map(Number);
  const surah = SU[s - 1];
  const [text] = useSurah(s);
  const translation = useTranslation(surah, lang);
  const count = r.keys.length, step = 360 / count;
  const dial = useRef(null), grab = useRef(null), body = useRef(null);
  const [turn, setTurn] = useState(null); // while the dial is being turned: where it points, in ayat
  const point = turn === null ? r.at : turn;
  const target = Math.max(0, Math.min(count - 1, Math.round(point)));
  const targetAyah = r.keys[target].split(":");
  const share = r.time.of ? r.time.at / r.time.of : 0;
  const on = r.status === "playing" || r.status === "loading";
  const verse = text.status === "ready" && text.n === s ? text.verses.find((v) => v.num === a) : null;
  const rtl = ["ur", "fa"].includes(lang);
  useEffect(() => { body.current?.scrollTo(0, 0); }, [r.key]);

  const angle = (e) => { const b = dial.current.getBoundingClientRect(); return (Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180) / Math.PI; };
  const down = (e) => { if (count < 2) return; grab.current = { last: angle(e), at: r.at }; dial.current.setPointerCapture(e.pointerId); };
  const move = (e) => {
    if (!grab.current) return;
    const now = angle(e), d = ((now - grab.current.last + 540) % 360) - 180;
    grab.current.last = now;
    grab.current.at = Math.max(0, Math.min(count - 1, grab.current.at - d / step));
    setTurn(grab.current.at);
  };
  const up = () => { if (!grab.current) return; const to = Math.round(grab.current.at); grab.current = null; setTurn(null); if (to !== r.at) r.jump(to); };
  const key = (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); r.step(d); } };

  return (
    <Sheet title={r.reciterName} className="listening night" onClose={onClose}>
      <div className={on ? "listen-view on" : "listen-view"}>
        <div ref={dial} className={turn === null ? "dial" : "dial held"} role="slider" tabIndex={0} aria-label="Ayah" aria-valuemin={1} aria-valuemax={count} aria-valuenow={target + 1} aria-valuetext={`${SU[targetAyah[0] - 1].e} ${targetAyah[1]}`}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}>
          <i className="dial-glow" aria-hidden="true" />
          <svg viewBox="-150 -150 300 300" aria-hidden="true">
            <g className={count <= 12 ? "dial-rays few" : "dial-rays"} style={{ transform: `rotate(${-point * step}deg)` }}><path d={rays(count, 124, 136, count > 20 ? 141 : 136)} strokeWidth={count > 150 ? 1 : count > 60 ? 1.8 : 3} /></g>
            <path className="dial-mark" d="M0 -141l-7 -12h14z" />
            <circle className="dial-track" r="110" />
            <circle className="dial-time" r="110" pathLength="1" strokeDasharray={`${share} 1`} transform="rotate(-90)" />
          </svg>
          <div className="dial-name"><span lang="ar" className="arabic-name">{SU[targetAyah[0] - 1].a}</span><strong>Ayah {targetAyah[1]}</strong></div>
        </div>
        <div ref={body} className="listen-text">
          {verse && <div key={r.key} className="listen-ayah"><div lang="ar" className="quran">{verse.text}</div>
            {translation.ayahs[a - 1] && <p className="translation" lang={lang} dir={rtl ? "rtl" : "ltr"}>{translation.ayahs[a - 1]}</p>}</div>}
          {text.status === "error" && <p className="fine">The words couldn't be loaded. The recitation will continue.</p>}
        </div>
        {r.status === "error" && <p className="fine" role="alert">Couldn't play. Check your connection.</p>}
        <div className="listen-keys">
          <button className="round" disabled={!r.hasPrev} onClick={() => r.step(-1)} aria-label="Previous ayah"><Icon name="prev" size={28} /></button>
          <button className="round strong" onClick={r.toggle} aria-label={on ? "Pause" : "Play"}><Icon name={on ? "pause" : "play"} size={36} /></button>
          <button className="round" disabled={!r.hasNext} onClick={() => r.step(1)} aria-label="Next ayah"><Icon name="next" size={28} /></button>
        </div>
        <button className="link" onClick={() => { onClose(); go(`surah/${s}/${a}`); }}>Open {surah.e} {a}</button>
      </div>
    </Sheet>
  );
}
