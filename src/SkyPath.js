import { useEffect, useRef, useState } from "react";
import { arch, WIN } from "./geometry";

// The sun by day and the moon by night travel along the golden arch: up from the right,
// over the point at the middle of their journey, and down on the left.
const LINE = arch(13.5), EDGE = WIN.w - 15; // the edge along the bottom is not part of the journey
const clock = () => {
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60, day = h >= 6 && h < 18.5;
  return { day, share: day ? (h - 6) / 12.5 : ((h < 6 ? h + 24 : h) - 18.5) / 11.5 };
};

// The lit part of the moon tonight, from the average length of a lunar month.
const MONTH = 29.530588853;
function moon(r) {
  const age = ((((Date.now() / 86400000 - 10962.76) % MONTH) + MONTH) % MONTH) / MONTH;
  const side = age < 0.5 ? 1 : 0, bulge = Math.cos(2 * Math.PI * age) * r;
  return `M0 ${-r}A${r} ${r} 0 0 ${side} 0 ${r}A${Math.abs(bulge).toFixed(2)} ${r} 0 0 ${(bulge > 0) === (side === 1) ? 0 : 1} 0 ${-r}Z`;
}

export default function SkyPath({ onMove }) {
  const line = useRef(null), report = useRef(onMove);
  report.current = onMove;
  const [now, setNow] = useState(clock);
  const [spot, setSpot] = useState(null);
  const from = useRef({ day: now.day, share: 0 });

  useEffect(() => { const t = setInterval(() => setNow(clock()), 60000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const whole = line.current.getTotalLength() - EDGE;
    const start = from.current.day === now.day ? from.current.share : 0, began = performance.now();
    const place = (share) => { const p = line.current.getPointAtLength(whole * (1 - share)); from.current = { day: now.day, share }; setSpot({ x: p.x, y: p.y, share, whole }); report.current(p.x / WIN.w); };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || now.share - start < 0.02) { place(now.share); return undefined; }
    let frame;
    const glide = (t) => { const k = Math.min(1, (t - began) / 2600), e = 1 - (1 - k) ** 3; place(start + (now.share - start) * Math.max(0, e)); if (k < 1) frame = requestAnimationFrame(glide); };
    frame = requestAnimationFrame(glide);
    return () => cancelAnimationFrame(frame);
  }, [now]);

  return (
    <g className={now.day ? "sky-path day" : "sky-path"}>
      <defs><radialGradient id="halo"><stop offset="0" stopColor="var(--orb)" stopOpacity=".85" /><stop offset=".35" stopColor="var(--orb)" stopOpacity=".32" /><stop offset="1" stopColor="var(--orb)" stopOpacity="0" /></radialGradient></defs>
      <path ref={line} d={LINE} className="sky-line" strokeDasharray={spot ? `0 ${spot.whole * (1 - spot.share)} ${spot.whole * spot.share} 9999` : "0 9999"} />
      {spot && <g transform={`translate(${spot.x.toFixed(2)} ${spot.y.toFixed(2)})`}>
        <circle r="40" fill="url(#halo)" className="halo" />
        {now.day ? <circle r="10" className="orb" /> : <><circle r="10" className="orb-dark" /><path d={moon(10)} className="orb" /></>}
      </g>}
    </g>
  );
}
