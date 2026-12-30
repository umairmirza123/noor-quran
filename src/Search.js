import { useRef, useState } from "react";
import { API, SU, THEMES } from "./data";
import { go } from "./hooks";
import { Icon, Problem, Waiting } from "./ui";

// Kept while the app is open, so going back from an ayah returns to the same results.
let kept = { q: "", result: null };

// Literal word search in a published translation. Never shows unrelated ayat as if they matched.
export default function Search() {
  const [q, setQ] = useState(kept.q);
  const [state, setState] = useState({ status: kept.result ? "done" : "idle", result: kept.result });
  const id = useRef(0);

  const find = async (raw) => {
    const word = raw.trim();
    if (!word) return;
    const mine = ++id.current;
    setQ(raw);
    setState({ status: "loading", word });
    try {
      const r = await fetch(`${API}/search/${encodeURIComponent(word)}/all/en.sahih`);
      if (r.status !== 404 && !r.ok) throw new Error(`Search failed: ${r.status}`);
      const d = r.status === 404 ? null : await r.json();
      if (mine !== id.current) return;
      const all = d?.data?.matches || [];
      const result = { word, count: d?.data?.count ?? all.length, items: all.slice(0, 50) };
      kept = { q: raw, result };
      setState({ status: "done", result });
    } catch { if (mine === id.current) setState({ status: "error", word }); }
  };
  const mark = (text, word) => {
    const at = text.toLowerCase().indexOf(word.toLowerCase());
    return at < 0 ? text : <>{text.slice(0, at)}<mark>{text.slice(at, at + word.length)}</mark>{text.slice(at + word.length)}</>;
  };
  const { status, result } = state;

  return (
    <div className="column page">
      <h1>Search</h1>
      <form className="search-form" onSubmit={(e) => { e.preventDefault(); find(q); }}>
        <label className="field"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Word in the translation" aria-label="Word to search for" /></label>
        <button className="button strong" type="submit">Search</button>
      </form>
      <div className="pills">{THEMES.map((t) => <button key={t.id} onClick={() => find(t.word)}>{t.name}</button>)}</div>
      {status === "idle" && <p className="empty">Search looks for your exact word in the Saheeh International English translation.</p>}
      {status === "loading" && <Waiting>Searching for “{state.word}”</Waiting>}
      {status === "error" && <Problem retry={() => find(state.word)}>The search didn't go through. Check your connection and try again.</Problem>}
      {status === "done" && result && <>
        <p className="count" role="status">{result.count === 0 ? `No ayah contains “${result.word}”. Try a different word.` : `${result.count} ${result.count === 1 ? "ayah contains" : "ayat contain"} “${result.word}”${result.count > result.items.length ? `. Showing the first ${result.items.length}.` : ""}`}</p>
        <div className="results">
          {result.items.map((m) => (
            <button key={m.number} onClick={() => go(`surah/${m.surah.number}/${m.numberInSurah}`)}>
              <strong>{SU[m.surah.number - 1].e} {m.numberInSurah}</strong>
              <span className="translation">{mark(m.text, result.word)}</span>
            </button>
          ))}
        </div>
      </>}
    </div>
  );
}
