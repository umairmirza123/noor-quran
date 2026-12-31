import { memo, useEffect, useMemo, useRef } from "react";
import { SU } from "./data";
import { arch, CARVED, JEWELS, nearestPane, PANES, STARS, WIN } from "./geometry";
import { startLight } from "./light";

// What the sky outside sends through the clear panes: two tints for each time of day.
const SKY = {
  dawn: ["#F0A9A0", "#8E8FE6"], morning: ["#8AD8F2", "#B5E4DC"], midday: ["#5FC3F7", "#9BE0F0"], afternoon: ["#FFD48A", "#8CCFE6"],
  sunset: ["#FF9C6E", "#9A6FD0"], evening: ["#8C7CEB", "#4C7FE0"], night: ["#3E78E8", "#36B3CF"],
};
export const paneColour = (n) => (SU[n - 1].t === "M" ? "#FFB938" : "#3FD59A");
const NOBODY = new Set();

// The glass itself. With `numbers`, every star carries the number of its surah.
const Glass = ({ tod, lit, fresh = NOBODY, numbers }) => {
  const [one, two] = SKY[tod];
  return (
    <>
      <defs>
        <radialGradient id="glass-M"><stop offset="0" stopColor="#FFF0C2" /><stop offset=".55" stopColor="#FFC24A" /><stop offset="1" stopColor="#F29A1F" /></radialGradient>
        <radialGradient id="glass-D"><stop offset="0" stopColor="#D8FFE9" /><stop offset=".55" stopColor="#4FDFA6" /><stop offset="1" stopColor="#1DB083" /></radialGradient>
        <clipPath id="within"><path d={arch(3)} /></clipPath>
        <linearGradient id="glass-clear" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={WIN.w * 0.5} y2={WIN.h}><stop offset="0" stopColor={two} /><stop offset="1" stopColor={one} /></linearGradient>
      </defs>
      <path className="window-frame" d={arch(19)} />
      <path className="window-rule" d={arch(13.5)} />
      <path className="window-lead" d={arch(8)} />
      <path className="carved" clipPath="url(#within)" d={CARVED.join("")} />
      <g className="panes">
        {!numbers && JEWELS.map((j, i) => <circle key={i} cx={j.x} cy={j.y} r="4.6" className="clear" fill={two} />)}
        {STARS.map((d, i) => {
          const on = lit.has(i + 1);
          return <path key={i} d={d} className={on ? (fresh.has(i + 1) ? "pane lit fresh" : "pane lit") : "pane"} fill={on ? `url(#glass-${SU[i].t})` : numbers ? "#33427F" : "url(#glass-clear)"} />;
        })}
        {numbers && PANES.map((p, i) => <text key={i} x={p.x} y={p.y + 4.2} className={lit.has(i + 1) ? "lit" : undefined}>{i + 1}</text>)}
      </g>
    </>
  );
};

// The same window, large, with a number on every star. Used for choosing a surah.
export const NumberedWindow = ({ opened, chosen, onChoose }) => {
  const lit = useMemo(() => new Set(opened), [opened]), c = PANES[chosen - 1];
  const pick = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const n = nearestPane(((e.clientX - box.left) / box.width) * WIN.w, ((e.clientY - box.top) / box.height) * WIN.h);
    if (n) onChoose(n);
  };
  return (
    <svg className="big-window" viewBox={`0 0 ${WIN.w} ${WIN.h}`} aria-hidden="true" onClick={pick} onPointerMove={(e) => { if (e.pointerType === "mouse" && e.buttons) pick(e); }}>
      <Glass tod="night" lit={lit} numbers /><circle className="chosen" cx={c.x} cy={c.y} r="18" />
    </svg>
  );
};

let shown = null; // panes already lit when the window was last on screen

export default memo(function GlassWindow({ tod, night, opened, onChoose, roomRef, onPlace, sunAt }) {
  const canvas = useRef(null), svg = useRef(null), light = useRef(null);
  const lit = useMemo(() => new Set(opened), [opened]);
  const fresh = useMemo(() => new Set(shown ? opened.filter((n) => !shown.has(n)) : []), [opened]);
  const [one, two] = SKY[tod];

  useEffect(() => { const t = setTimeout(() => { shown = new Set(opened); }, 1200); return () => clearTimeout(t); }, [opened]);

  useEffect(() => {
    light.current = startLight(canvas.current, { still: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
    sunAt.move = (x) => light.current?.from(x);
    const measure = () => {
      const room = roomRef.current.getBoundingClientRect(), w = svg.current.getBoundingClientRect();
      if (!room.width || !w.width) return;
      const win = [w.left - room.left, w.top - room.top, w.width, w.height];
      light.current?.size(room.width, room.height, win);
      onPlace(room.width, room.height, win);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(roomRef.current);
    return () => { watch.disconnect(); light.current?.stop(); light.current = null; };
  }, [roomRef, onPlace, sunAt]);

  // The same panes, painted small, tell the light which colours to carry.
  useEffect(() => {
    if (!light.current) return;
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const g = c.getContext("2d");
    g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
    g.scale(512 / WIN.w, 512 / WIN.h);
    JEWELS.forEach((j) => { g.globalAlpha = 0.5; g.fillStyle = two; g.beginPath(); g.arc(j.x, j.y, 4, 0, 7); g.fill(); });
    STARS.forEach((d, i) => { const on = lit.has(i + 1); g.globalAlpha = on ? 1 : 0.2; g.fillStyle = on ? paneColour(i + 1) : one; g.fill(new Path2D(d)); });
    light.current.paint(c, { sun: sunAt.current, day: !night });
  }, [lit, one, two, night]);

  useEffect(() => { if (fresh.size) { const t = setTimeout(() => light.current?.flare(), 500); return () => clearTimeout(t); } return undefined; }, [fresh]);

  const pick = (e) => {
    const box = svg.current.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * WIN.w, y = ((e.clientY - box.top) / box.height) * WIN.h;
    light.current?.lean((x / WIN.w - 0.5) * 0.9);
    const n = nearestPane(x, y);
    if (n) onChoose(n);
  };
  return (
    <>
      <svg ref={svg} className="window" viewBox={`0 0 ${WIN.w} ${WIN.h}`} aria-hidden="true"
        onPointerDown={pick} onPointerMove={(e) => { if (e.pointerType === "mouse" || e.buttons) pick(e); }} onPointerLeave={() => light.current?.lean(0)}>
        <Glass tod={tod} lit={lit} fresh={fresh} />
      </svg>
      <canvas ref={canvas} className="room-light" aria-hidden="true" />
    </>
  );
});
