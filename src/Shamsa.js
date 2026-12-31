import { memo } from "react";
import { rays, star, weave } from "./geometry";

// A shamsa is the sunburst that opens an illuminated Mushaf. Here each surah has its own:
// one ray for each ayah, around a star whose points vary from surah to surah.
const FOLDS = [[8, 3], [10, 3], [12, 4], [16, 5], [12, 5], [14, 4]];

export const Shamsa = memo(({ s, children, className = "" }) => {
  const [k, step] = FOLDS[s.n % FOLDS.length];
  return (
    <span className={`shamsa ${className}`}>
      <svg viewBox="-100 -100 200 200" aria-hidden="true">
        <g className={s.v <= 12 ? "shamsa-rays few" : "shamsa-rays"}><path d={rays(s.v, 86, s.v > 20 ? 92 : 98, 98)} strokeWidth={s.v > 120 ? 0.8 : s.v > 40 ? 1.4 : 2.4} /></g>
        <circle r="82" />
        <g className="shamsa-weave"><path d={weave(80, k, step)} /><path d={weave(80, k, step)} transform={`rotate(${180 / k})`} /></g>
        <path className="shamsa-heart" d={star(0, 0, 62, k, 0.88)} />
      </svg>
      {children && <span className="shamsa-name">{children}</span>}
    </span>
  );
});

export const Medal = memo(({ n, lit }) => {
  const [k] = FOLDS[n % FOLDS.length];
  return (
    <span className={lit ? "medal lit" : "medal"}>
      <svg viewBox="-24 -24 48 48" aria-hidden="true"><path d={star(0, 0, 23, k, 0.84)} /><circle r="16.5" /></svg>
      <b>{n}</b>
    </span>
  );
});
