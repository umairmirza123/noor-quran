import { useEffect, useMemo, useRef } from "react";
import { SU } from "./data";
import { arch, CARVED, JEWELS, nearestPane, PANES, STARS, WIN } from "./geometry";
import { startLight } from "./light";
import SkyPath from "./SkyPath";
import Scene from "./Scene";

// What the sky outside sends through the clear panes: two tints for each time of day.
const SKY = {
  dawn: ["#F0A9A0", "#8E8FE6"], morning: ["#8AD8F2", "#B5E4DC"], midday: ["#5FC3F7", "#9BE0F0"], afternoon: ["#FFD48A", "#8CCFE6"],
  sunset: ["#FF9C6E", "#9A6FD0"], evening: ["#8C7CEB", "#4C7FE0"], night: ["#3E78E8", "#36B3CF"],
};
export const paneColour = (n) => (SU[n - 1].t === "M" ? "#FFB938" : "#3FD59A");
let shown = null; // panes already lit when the window was last on screen

export default function GlassWindow({ tod, night, opened, chosen, onChoose, roomRef }) {
  const canvas = useRef(null), svg = useRef(null), light = useRef(null), sun = useRef(0.5);
  const lit = useMemo(() => new Set(opened), [opened]);
  const fresh = useMemo(() => new Set(shown ? opened.filter((n) => !shown.has(n)) : []), [opened]);
  const [one, two] = SKY[tod];

  useEffect(() => { const t = setTimeout(() => { shown = new Set(opened); }, 1200); return () => clearTimeout(t); }, [opened]);

  useEffect(() => {
    light.current = startLight(canvas.current, { still: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
    if (!light.current) return undefined;
    const measure = () => {
      const room = roomRef.current.getBoundingClientRect(), w = svg.current.getBoundingClientRect();
      if (room.width && w.width) light.current.size(room.width, room.height, [w.left - room.left, w.top - room.top, w.width, w.height]);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(roomRef.current);
    return () => { watch.disconnect(); light.current.stop(); light.current = null; };
  }, [roomRef]);

  // The same panes, painted small, tell the light which colours to carry.
  useEffect(() => {
    if (!light.current) return;
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const g = c.getContext("2d");
    g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
    g.scale(512 / WIN.w, 512 / WIN.h);
    JEWELS.forEach((j) => { g.globalAlpha = 0.2; g.fillStyle = two; g.beginPath(); g.arc(j.x, j.y, 4, 0, 7); g.fill(); });
    STARS.forEach((d, i) => { const on = lit.has(i + 1); g.globalAlpha = on ? 1 : 0.09; g.fillStyle = on ? paneColour(i + 1) : one; g.fill(new Path2D(d)); });
    light.current.paint(c, { sun: sun.current, day: !night });
  }, [lit, one, two, night]);

  useEffect(() => { if (fresh.size) { const t = setTimeout(() => light.current?.flare(), 500); return () => clearTimeout(t); } return undefined; }, [fresh]);

  const pick = (e) => {
    const box = svg.current.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * WIN.w, y = ((e.clientY - box.top) / box.height) * WIN.h;
    light.current?.lean((x / WIN.w - 0.5) * 0.9);
    const n = nearestPane(x, y);
    if (n) onChoose(n);
  };
  const c = chosen && PANES[chosen - 1];
  return (
    <>
      <svg ref={svg} className="window" viewBox={`0 0 ${WIN.w} ${WIN.h}`} aria-hidden="true"
        onPointerDown={pick} onPointerMove={(e) => { if (e.pointerType === "mouse" || e.buttons) pick(e); }} onPointerLeave={() => light.current?.lean(0)}>
        <defs>
          <radialGradient id="glass-M"><stop offset="0" stopColor="#FFF0C2" /><stop offset=".55" stopColor="#FFC24A" /><stop offset="1" stopColor="#F29A1F" /></radialGradient>
          <radialGradient id="glass-D"><stop offset="0" stopColor="#D8FFE9" /><stop offset=".55" stopColor="#4FDFA6" /><stop offset="1" stopColor="#1DB083" /></radialGradient>
          <clipPath id="within"><path d={arch(3)} /></clipPath>
          <linearGradient id="glass-clear" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={WIN.w * 0.5} y2={WIN.h}><stop offset="0" stopColor={two} /><stop offset="1" stopColor={one} /></linearGradient>
        </defs>
        <path className="window-frame" d={arch(19)} />
        <path className="window-rule" d={arch(13.5)} />
        <path className="window-lead" d={arch(8)} />
        <g clipPath="url(#within)"><Scene tod={tod}><SkyPath onMove={(x) => { sun.current = x; light.current?.from(x); }} /></Scene></g>
        <path className="carved" clipPath="url(#within)" d={CARVED.join("")} />
        <g className="panes">
          {JEWELS.map((j, i) => <circle key={i} cx={j.x} cy={j.y} r="1.7" className="clear" fill={two} />)}
          {STARS.map((d, i) => {
            const on = lit.has(i + 1);
            return <path key={i} d={d} className={on ? (fresh.has(i + 1) ? "pane lit fresh" : "pane lit") : "pane"} fill={on ? `url(#glass-${SU[i].t})` : "url(#glass-clear)"} />;
          })}
        </g>
        {c && <circle className="chosen" cx={c.x} cy={c.y} r="19" />}
      </svg>
      <canvas ref={canvas} className="room-light" aria-hidden="true" />
    </>
  );
}
