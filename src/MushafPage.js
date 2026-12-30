import { useState, useEffect, useLayoutEffect, useRef } from "react";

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

export default function MushafPage({ page, onPage, surahs, isDark, T, icons, quranFont, bismillah, playing, onPlay }) {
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
        if (current) setState({ status: "ready", data });
      } catch (err) {
        console.log("Mushaf:", err.message);
        if (current) setState({ status: "error" });
      }
    })();
    return () => { current = false; };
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

  const c = isDark
    ? { muted: "#7F90A3", gold: "#B89B3E", border: "#141E2A", bar: "#060A10", text: "#DDD6C4", paper: "#0B1018" }
    : { muted: "#75683F", gold: "#7A5C10", border: "#D8D0C0", bar: "#EDE5D4", text: "#1C1C1C", paper: "#FBF7EF" };
  const ready = state.status === "ready" && state.data.page === page;
  const names = ready ? state.data.surahs.map((n) => surahs[n - 1].a).join(" · ") : "";
  const go = (p) => { onPage(p); window.scrollTo(0, 0); };
  const navBtn = (on) => ({ display: "flex", alignItems: "center", gap: 4, background: "none", border: "none", color: on ? c.gold : c.muted, fontSize: 12, fontFamily: "'Manrope'", cursor: on ? "pointer" : "default", fontWeight: 600, opacity: on ? 1 : 0.4, padding: "8px" });

  return (
    <div style={{ background: c.paper, borderRadius: 10, overflow: "hidden", border: `1px solid ${c.border}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "7px 16px", borderBottom: `1px solid ${c.border}`, background: c.bar, minHeight: 42 }}>
        <span style={{ fontSize: 11, color: c.muted, fontWeight: 600, whiteSpace: "nowrap" }}>{ready ? `Juz ${state.data.juz}` : ""}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span dir="rtl" style={{ fontFamily: quranFont, fontSize: 16, color: c.gold }}>{names}</span>
          {ready && <button onClick={() => onPlay(state.data)} aria-label={playing ? "Stop recitation" : "Play this page"}
            style={{ width: 28, height: 28, borderRadius: "50%", border: "none", background: playing ? "#c0392b" : T.em, color: "white", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
            {playing ? icons.pause : icons.play}
          </button>}
        </div>
        <span style={{ fontSize: 11, color: c.muted, fontWeight: 600 }}>{page}</span>
      </div>

      <div style={{ minHeight: 400, padding: "16px 10px 20px" }}>
        {state.status === "loading" && <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
          <div style={{ width: 24, height: 24, border: `3px solid ${c.border}`, borderTopColor: c.gold, borderRadius: "50%", animation: "spin .8s linear infinite" }} />
        </div>}

        {state.status === "error" && <div style={{ textAlign: "center", padding: "70px 20px", color: c.text, fontSize: 14, lineHeight: 1.7 }}>
          <p style={{ marginBottom: 14 }}>This page couldn't be loaded. Check your connection and try again.</p>
          <button onClick={() => setAttempt((n) => n + 1)} style={{ padding: "10px 20px", borderRadius: 8, border: "none", background: T.em, color: "white", fontWeight: 600, cursor: "pointer" }}>Try again</button>
        </div>}

        {ready && <div ref={bodyRef} dir="rtl" role="img" aria-label={`Mushaf page ${page}`} style={{ maxWidth: 640, margin: "0 auto", color: c.text }}>
          {state.data.rows.map((row, i) => (
            <div key={i} style={{ height: "1.95em", display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap" }}>
              {row.type === "words" && <span data-line style={{ fontFamily: `'qpc-p${page}'`, display: "inline-block" }}>
                {row.words.map((w, j) => <span key={j} style={w.end ? { color: c.gold } : undefined}>{w.code}</span>)}
              </span>}
              {row.type === "header" && <span style={{ width: "100%", height: "1.55em", display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${c.gold}`, outline: `1px solid ${c.gold}55`, outlineOffset: -5, borderRadius: 6, background: `${c.gold}14`, color: c.gold }}>
                <span style={{ fontFamily: quranFont, fontSize: ".8em", lineHeight: 1 }}>سُورَةُ {surahs[row.surah - 1].a}</span>
              </span>}
              {row.type === "bismillah" && <span style={{ fontFamily: quranFont, fontSize: ".92em" }}>{bismillah}</span>}
            </div>
          ))}
        </div>}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 12px", borderTop: `1px solid ${c.border}`, background: c.bar }}>
        <button onClick={() => go(page - 1)} disabled={page <= 1} style={navBtn(page > 1)}>{icons.left} Previous</button>
        <span style={{ fontSize: 12, color: c.gold, fontWeight: 700 }}>{page}<span style={{ fontSize: 10, color: c.muted }}> / 604</span></span>
        <button onClick={() => go(page + 1)} disabled={page >= 604} style={navBtn(page < 604)}>Next {icons.right}</button>
      </div>
    </div>
  );
}
