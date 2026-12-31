import { useEffect, useRef, useState } from "react";
import { skyNow } from "./sun";

// The sun by day and the moon by night cross the sky behind the window: up from the right,
// highest in the middle of their journey, and down on the left.
// The lit part of the moon tonight, from the average length of a lunar month.
const MONTH = 29.530588853;
function moon(r) {
  const age = ((((Date.now() / 86400000 - 10962.76) % MONTH) + MONTH) % MONTH) / MONTH;
  const side = age < 0.5 ? 1 : 0, bulge = Math.cos(2 * Math.PI * age) * r;
  return `M0 ${-r}A${r} ${r} 0 0 ${side} 0 ${r}A${Math.abs(bulge).toFixed(2)} ${r} 0 0 ${(bulge > 0) === (side === 1) ? 0 : 1} 0 ${-r}Z`;
}

export default function SkyPath({ box, onMove }) {
  const report = useRef(onMove);
  report.current = onMove;
  const [now, setNow] = useState(skyNow);
  const [spot, setSpot] = useState(null);
  const from = useRef({ day: now.day, share: 0 });

  useEffect(() => { const t = setInterval(() => setNow(skyNow()), 60000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const start = from.current.day === now.day ? from.current.share : 0, began = performance.now();
    const place = (share) => {
      const angle = Math.PI * share, x = box.w / 2 + (box.w / 2 - 34) * Math.cos(angle), low = box.ground - 74, y = low - (low - box.peak) * Math.sin(angle);
      from.current = { day: now.day, share }; setSpot({ x, y }); report.current((x - box.win[0]) / box.win[2]);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || now.share - start < 0.02) { place(now.share); return undefined; }
    let frame;
    const glide = (t) => { const k = Math.min(1, (t - began) / 2600), e = 1 - (1 - k) ** 3; place(start + (now.share - start) * Math.max(0, e)); if (k < 1) frame = requestAnimationFrame(glide); };
    frame = requestAnimationFrame(glide);
    return () => cancelAnimationFrame(frame);
  }, [now, box]);

  return (
    <g className={now.day ? "sky-path day" : "sky-path"}>
      <defs><radialGradient id="halo"><stop offset="0" stopColor="var(--orb)" stopOpacity=".85" /><stop offset=".35" stopColor="var(--orb)" stopOpacity=".32" /><stop offset="1" stopColor="var(--orb)" stopOpacity="0" /></radialGradient></defs>
      {spot && <g transform={`translate(${spot.x.toFixed(2)} ${spot.y.toFixed(2)})`}>
        <circle r="66" fill="url(#halo)" className="halo" />
        {now.day ? <circle r="19" className="orb" /> : <><circle r="16" className="orb-dark" /><path d={moon(16)} className="orb" /></>}
      </g>}
    </g>
  );
}
