import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { Icon, Waiting, Problem } from "./ui";

// One printed page of the Madani Mushaf. Each page has its own King Fahd Complex font
// whose characters mean nothing in any other font, so the page is drawn only after that
// font has loaded. If anything fails we show a retry button, never substitute text.
const FONT_URL = "https://verses.quran.foundation/fonts/quran/hafs/v2/woff2";
const MAX_FONT = 34;
const fonts = new Map();

function loadPageFont(page) {
  if (!fonts.has(page)) {
    const face = new FontFace(`qpc-p${page}`, `url(${FONT_URL}/p${page}.woff2) format("woff2")`);
    const ready = face.load().then((f) => document.fonts.add(f));
    ready.catch(() => fonts.delete(page));
    fonts.set(page, ready);
  }
  return fonts.get(page);
}

export default function MushafPage({ page, onPage, onReady, surahs, bismillah, playing, onPlay }) {
  const [state, setState] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const bodyRef = useRef(null);

  useEffect(() => {
    let current = true;
    setState({ status: "loading" });
    (async () => {
      try {
        const [res] = await Promise.all([fetch(`/api/quran?page=${page}`), loadPageFont(page)]);
        if (!res.ok) throw new Error(`Page ${page}: ${res.status}`);
        const data = await res.json();
        if (data.page !== page) throw new Error("Wrong page received");
        if (current) { setState({ status: "ready", data }); if (onReady) onReady(data); }
      } catch (err) {
        console.log("Mushaf:", err.message);
        if (current) setState({ status: "error" });
      }
    })();
    return () => { current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, attempt]);

  // Scale the page so its longest line fits the screen. Lines never wrap or split.
  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body || state.status !== "ready") return undefined;
    const fit = () => {
      body.style.fontSize = "100px";
      const widest = Math.max(...[...body.querySelectorAll("[data-line]")].map((l) => l.getBoundingClientRect().width));
      body.style.fontSize = `${Math.min(MAX_FONT, (body.clientWidth / widest) * 98)}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(body.parentElement);
    return () => observer.disconnect();
  }, [state]);

  const ready = state.status === "ready" && state.data.page === page;
  const names = ready ? state.data.surahs.map((n) => surahs[n - 1].a).join("، ") : "";
  const [turn, setTurn] = useState("");
  const move = (p) => {
    if (p < 1 || p > 604 || p === page) return;
    setTurn(p > page ? "from-left" : "from-right"); // the next page of a Mushaf is on the left
    onPage(p);
    window.scrollTo(0, 0);
  };
  const touch = useRef(null);
  const swipe = {
    onTouchStart: (e) => { touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; },
    onTouchEnd: (e) => {
      if (!touch.current) return;
      const dx = e.changedTouches[0].clientX - touch.current.x, dy = e.changedTouches[0].clientY - touch.current.y;
      touch.current = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) move(page + (dx > 0 ? 1 : -1));
    },
  };
  const [asked, setAsked] = useState("");

  return (
    <div className="mushaf">
      <div className="mushaf-bar">
        <span>{ready ? `Juz ${state.data.juz}` : ""}</span>
        <span lang="ar" dir="rtl" className="mushaf-names">{names}</span>
        <button className="listen" disabled={!ready} onClick={() => onPlay(state.data)}>
          <Icon name={playing ? "pause" : "play"} size={18} />{playing ? "Stop" : "Listen"}
        </button>
      </div>

      <div className="mushaf-paper" {...swipe}>
        {state.status === "loading" && <Waiting>Loading page {page}</Waiting>}
        {state.status === "error" && <Problem retry={() => setAttempt((n) => n + 1)}>This page couldn't be loaded. Check your connection and try again.</Problem>}
        {ready && <div key={page} ref={bodyRef} dir="rtl" role="img" aria-label={`Mushaf page ${page}`} className={`mushaf-body ${turn}`}>
          {state.data.rows.map((row, i) => (
            <div key={i} className="mushaf-row">
              {row.type === "words" && <span data-line style={{ fontFamily: `'qpc-p${page}'`, display: "inline-block" }}>
                {row.words.map((w, j) => <span key={j} className={w.end ? "ayah-end" : undefined}>{w.code}</span>)}
              </span>}
              {row.type === "header" && <span className="mushaf-head"><span>سُورَةُ {surahs[row.surah - 1].a}</span></span>}
              {row.type === "bismillah" && <span className="mushaf-bismillah">{bismillah}</span>}
            </div>
          ))}
        </div>}
      </div>

      <div className="mushaf-nav">
        <button onClick={() => move(page + 1)} disabled={page >= 604}><Icon name="back" size={20} />Next page</button>
        <form onSubmit={(e) => { e.preventDefault(); const n = parseInt(asked, 10); if (n >= 1 && n <= 604) move(n); setAsked(""); e.target.elements[0].blur(); }}>
          <input inputMode="numeric" value={asked} placeholder={String(page)} aria-label="Go to page, 1 to 604" onChange={(e) => setAsked(e.target.value.replace(/\D/g, "").slice(0, 3))} />
          <span>of 604</span>
        </form>
        <button onClick={() => move(page - 1)} disabled={page <= 1}>Previous<Icon name="forward" size={20} /></button>
      </div>
    </div>
  );
}
