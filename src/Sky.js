import { useMemo } from "react";

// The home sky: the sun or moon follows the clock, and 114 lights, one per surah,
// stand in a dome above still water. A light glows once its surah has been opened.
const ROWS = [[64, 14], [88, 18], [112, 22], [136, 27], [160, 33]];
const CX = 195, HORIZON = 262;
const LIGHTS = ROWS.flatMap(([r, count]) => Array.from({ length: count }, (_, i) => {
  const angle = (Math.PI * i) / (count - 1); // right to left, as Arabic is read
  return { x: CX + r * Math.cos(angle), y: HORIZON - 14 - r * Math.sin(angle) };
}));

const body = () => {
  const h = { dawn: 5, morning: 9, midday: 13, afternoon: 16.5, sunset: 18.3, evening: 21, night: 1 }[new URLSearchParams(window.location.search).get("sky")] || 1;
  const day = h >= 6 && h < 18.5;
  const share = day ? (h - 6) / 12.5 : ((h < 6 ? h + 24 : h) - 18.5) / 11.5;
  return { day, x: 40 + 310 * share, y: 225 - 165 * Math.sin(Math.PI * share) };
};

export default function Sky({ tod, opened, children }) {
  const lit = useMemo(() => new Set(opened), [opened]);
  const orb = useMemo(body, [tod]);
  const dome = (
    <g>{LIGHTS.map((l, i) => (
      <circle key={i} cx={l.x} cy={l.y} r={lit.has(i + 1) ? 4.2 : 2.1} className={lit.has(i + 1) ? "light lit" : "light"} style={{ animationDelay: `${i * 11}ms` }} />
    ))}</g>
  );
  return (
    <section className={`sky sky-${tod}`}>
      <svg className="sky-art" viewBox="0 0 390 400" aria-hidden="true">
        <defs>
          <radialGradient id="orb"><stop offset="0" stopColor="var(--orb)" stopOpacity=".75" /><stop offset="1" stopColor="var(--orb)" stopOpacity="0" /></radialGradient>
          <clipPath id="water"><rect x="-400" y={HORIZON} width="1200" height="140" /></clipPath>
        </defs>
        <circle cx={orb.x} cy={orb.y} r="74" fill="url(#orb)" />
        <circle cx={orb.x} cy={orb.y} r={orb.day ? 19 : 14} fill="var(--orb)" />
        {dome}
        <g clipPath="url(#water)">
          <g className="reflection" transform={`translate(0 ${HORIZON * 1.6}) scale(1 -.6)`}>{dome}</g>
          <g className="ripples">{[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={orb.x} cy={HORIZON + 12 + i * 21} rx={16 + i * 9} ry="1.3" style={{ animationDelay: `${i * -1.1}s` }} />)}</g>
        </g>
      </svg>
      <div className="sky-text">{children}</div>
    </section>
  );
}
