import { useState, useEffect, useRef, useCallback } from "react";
import { flushSync } from "react-dom";
import { audioSrc } from "./data";

// Saved in this browser only.
export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { const raw = localStorage.getItem(key); return raw === null ? initial : JSON.parse(raw); } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }, [key, value]);
  return [value, setValue];
}

// Address-bar routes (#/surah/2/255), so the phone's back button works.
const parse = () => window.location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
export const go = (path) => { window.location.hash = `/${path}`; };
// Opens a surah with its medallion growing into the page.
export const goFrom = (e, path) => {
  const m = e.currentTarget.querySelector(".medal, .shamsa");
  if (m) m.style.viewTransitionName = "shamsa";
  go(path);
};
export function useRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    let from = parse();
    const place = (r) => (["surah", "page"].includes(r[0]) ? "reader" : r[0] === "quran" ? "quran" : r.slice(0, 2).join("/"));
    const on = () => {
      const to = parse(), moved = place(to) !== place(from);
      from = to;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (moved && !still && document.startViewTransition) document.startViewTransition(() => flushSync(() => setRoute(to)));
      else setRoute(to);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}

export const timeOfDay = (h = new Date().getHours()) =>
  h >= 4 && h < 6 ? "dawn" : h >= 6 && h < 12 ? "morning" : h >= 12 && h < 15 ? "midday"
    : h >= 15 && h < 18 ? "afternoon" : h >= 18 && h < 20 ? "sunset" : h >= 20 && h < 22 ? "evening" : "night";

export function useTimeOfDay() {
  const [tod, setTod] = useState(timeOfDay);
  useEffect(() => { const i = setInterval(() => setTod(timeOfDay()), 60000); return () => clearInterval(i); }, []);
  return tod;
}

// Recitation of a list of ayat, one after another.
export function useRecitation() {
  const audio = useRef(null);
  const list = useRef({ keys: [], at: 0, reciter: "" });
  const [now, setNow] = useState({ key: null, status: "idle", source: null });
  const [time, setTime] = useState({ at: 0, of: 0 });

  const start = useCallback((at) => {
    const { keys, reciter, source } = list.current;
    list.current.at = at;
    const key = keys[at];
    const [s, a] = key.split(":").map(Number);
    const el = audio.current;
    el.src = audioSrc(reciter, s, a);
    setTime({ at: 0, of: 0 });
    setNow({ key, status: "loading", source });
    const p = el.play();
    if (p && p.catch) p.catch((e) => { if (e.name !== "AbortError") setNow({ key, status: "error", source }); });
  }, []);

  const stop = useCallback(() => {
    audio.current.pause();
    list.current = { keys: [], at: 0, reciter: "" };
    setNow({ key: null, status: "idle", source: null });
  }, []);

  if (!audio.current && typeof Audio !== "undefined") audio.current = new Audio();
  useEffect(() => {
    const el = audio.current;
    const on = {
      timeupdate: () => setTime({ at: el.currentTime, of: el.duration || 0 }),
      playing: () => setNow((n) => (n.key ? { ...n, status: "playing" } : n)),
      pause: () => setNow((n) => (n.key && n.status === "playing" ? { ...n, status: "paused" } : n)),
      ended: () => { const { keys, at } = list.current; if (at + 1 < keys.length) start(at + 1); else stop(); },
    };
    Object.entries(on).forEach(([k, f]) => el.addEventListener(k, f));
    return () => { Object.entries(on).forEach(([k, f]) => el.removeEventListener(k, f)); el.pause(); };
  }, [start, stop]);

  const play = useCallback((keys, at, reciter, source = null) => {
    list.current = { keys, at, reciter, source };
    start(at);
  }, [start]);
  const toggle = useCallback(() => {
    const el = audio.current;
    if (!el.paused) el.pause();
    else el.play().catch(() => setNow((n) => ({ ...n, status: "error" })));
  }, []);
  const step = useCallback((d) => {
    const { keys, at } = list.current;
    if (at + d >= 0 && at + d < keys.length) start(at + d);
  }, [start]);
  const jump = useCallback((at) => { if (at >= 0 && at < list.current.keys.length) start(at); }, [start]);
  const seek = useCallback((share) => { const el = audio.current; if (el.duration) el.currentTime = share * el.duration; }, []);
  const { keys, at } = list.current;
  return { ...now, time, keys, at, play, toggle, step, jump, stop, seek, hasPrev: at > 0, hasNext: at + 1 < keys.length };
}
