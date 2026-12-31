import { memo } from "react";
import { ClothShades, Praying, Reader, Walker } from "./People";
import SkyPath from "./SkyPath";

// The world around the window.

// The window is the front of a mosque: a wall on each side with a lit doorway, and two minarets.
const Mosque = ({ box, wall, dome, lamp, trim }) => {
  const [x, y, w, h] = box.win, g = box.ground, k = box.k, top = g - h * 0.4;
  return <>
    {[-1, 1].map((s) => {
      const near = s < 0 ? x : x + w, out = near + s * 62 * k, m = near + s * 47 * k, tall = Math.min(h * 0.93, g - y + 6), door = near + s * 17 * k;
      return (
        <g key={s}>
          <path d={`M${near - s * 12} ${g}V${top}H${out}V${g}Z`} fill={wall} /><path d={`M${near - s * 12} ${top}H${out + s * 4}v${-7 * k}H${near - s * 12}Z`} fill={trim} />
          <g transform={`translate(${m} ${g}) scale(${k})`}>
            <path d={`M-9 0L-7.5 ${-tall / k + 44}H7.5L9 0Z`} fill={wall} /><path d={`M-12 ${-tall / k + 44}h24v-5h-24zM-9.5 ${-tall * 0.55 / k}h19v-4h-19z`} fill={trim} />
            <g transform={`translate(0 ${-tall / k + 39})`}><path d="M-5.5 0V-19H5.5V0Z" fill={wall} /><path d="M-2.6 -5v-7q0 -4 2.6 -4t2.6 4v7z" fill={lamp} /><path d="M-8 -19Q-7 -30 0 -39Q7 -30 8 -19Z" fill={dome} /><path d="M0 -39v-6" stroke={lamp} strokeWidth="1.6" /></g>
          </g>
          <path className="glow" d={`M${door - 10 * k} ${g}v${-26 * k}q0 ${-11 * k} ${10 * k} ${-19 * k}q${10 * k} ${8 * k} ${10 * k} ${19 * k}v${26 * k}z`} fill={lamp} />
          <path d={`M${door - 4 * k} ${top + 26 * k}v${-9 * k}q0 ${-4 * k} ${4 * k} ${-7 * k}q${4 * k} ${3 * k} ${4 * k} ${7 * k}v${9 * k}z`} fill={lamp} opacity=".85" />
        </g>
      );
    })}
    <path d={`M${x - 66 * k} ${g}H${x + w + 66 * k}l8 ${8 * k}H${x - 66 * k - 8}Z`} fill={trim} />
  </>;
};
const Tree = ({ x, y, size = 1, leaf, light, wait = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}><path d="M-5 0Q-2 -30 -4 -58L5 -58Q3 -30 7 0Z" fill="#6B4632" /><g className="sway" style={{ animationDelay: `${wait}s` }}><path d="M-46 -66Q-54 -92 -30 -100Q-26 -128 2 -126Q32 -128 34 -101Q56 -92 47 -68Q38 -48 12 -52Q-4 -42 -20 -52Q-40 -50 -46 -66Z" fill={leaf} /><path d="M-32 -82Q-28 -112 0 -112Q22 -112 26 -94Q8 -100 -6 -88Q-18 -76 -32 -82Z" fill={light} opacity=".6" /></g></g>
);
const Bird = ({ w, y, time, wait, size, colour }) => <g className="fly" style={{ "--w": `${w}px`, "--y": `${y}px`, "--z": size, animationDuration: `${time}s`, animationDelay: `${wait}s` }}><path className="flap" d="M-15 -5Q-7 -9 0 0Q7 -9 15 -5Q7 -4 0 3Q-7 -4 -15 -5Z" fill={colour} /></g>;
const Cloud = ({ w, y, time, wait, size, fill }) => <g className="drift" style={{ "--w": `${w}px`, "--y": `${y}px`, "--z": size, animationDuration: `${time}s`, animationDelay: `${wait}s` }}><path d="M-42 8Q-50 -4 -34 -8Q-30 -24 -12 -18Q0 -32 16 -18Q36 -22 36 -6Q50 0 40 8Z" fill={fill} /></g>;
const Hills = ({ w, g, h, far, mid, near }) => { const p = (f) => (f * w).toFixed(0); return <>
  <path d={`M0 ${g - 58}Q${p(0.14)} ${g - 112} ${p(0.32)} ${g - 78}Q${p(0.54)} ${g - 128} ${p(0.74)} ${g - 84}Q${p(0.88)} ${g - 108} ${w} ${g - 72}V${h}H0Z`} fill={far} />
  <path d={`M0 ${g - 30}Q${p(0.2)} ${g - 72} ${p(0.46)} ${g - 36}Q${p(0.74)} ${g - 74} ${w} ${g - 32}V${h}H0Z`} fill={mid} />
  <path d={`M0 ${g - 4}Q${p(0.5)} ${g - 14} ${w} ${g - 4}V${h}H0Z`} fill={near} /></>; };
const PETALS = ["#FF7D6B", "#FFD35C", "#FFFFFF", "#FF9CC0"];
const Flowers = ({ w, y, tall }) => Array.from({ length: Math.round(w / 26) }, (_, i) => { const x = 12 + i * 26 + ((i * 7) % 11), at = y + ((i * 37) % tall); return <g key={i} className="sway" style={{ animationDelay: `${-i * 0.7}s` }}><path d={`M${x} ${at}v13`} stroke="#2E7D4F" strokeWidth="1.8" /><circle cx={x} cy={at} r="4.4" fill={PETALS[i % 4]} /><circle cx={x} cy={at} r="1.6" fill="#8A5A12" /></g>; });
const Stars = ({ w, g }) => <g fill="#fff">{Array.from({ length: Math.min(90, Math.round(w / 8)) }, (_, i) => <circle key={i} className="star" cx={(i * 137.5 + 21) % w} cy={8 + ((i * 71.3) % (g - 90))} r={0.8 + (i % 3) * 0.5} style={{ animationDelay: `${-(i % 7)}s` }} />)}</g>;

export const AIR = {
  dawn: ["#262A66", "#8364A4", "#F2A98F"], morning: ["#6BBDEE", "#B4E2F6", "#FFF0CC"], midday: ["#57ADE8", "#9AD2F4", "#E2F5FA"], afternoon: ["#7FBCE0", "#CFE0D0", "#FFD98C"],
  sunset: ["#3D3580", "#C65F7C", "#FFB765"], evening: ["#1A2056", "#5E4588", "#E0876F"], night: ["#070C28", "#131D52", "#2C3E7A"],
};
const LAND = {
  dawn: ["#6C5590", "#4B4078", "#57497F"], morning: ["#A9D8C6", "#7CC48F", "#5DB474"], midday: ["#9ED3C0", "#74BE88", "#58AD6B"], afternoon: ["#C2C79A", "#9DB36B", "#86A656"],
  sunset: ["#7C5590", "#54407C", "#6B4F86"], evening: ["#5B4684", "#3F3470", "#4B3F7C"], night: ["#1D2A60", "#17224F", "#33427F"],
};
const STONE = {
  dawn: ["#6A5A98", "#3A3068", "#57497F"], morning: ["#FBF6E9", "#2F9C95", "#E2D3AE"], midday: ["#FFFBF0", "#2F9C95", "#E6D8B5"], afternoon: ["#FBEFD6", "#2C8C88", "#E0C58F"],
  sunset: ["#6B4E8C", "#35295F", "#8F6493"], evening: ["#4C3F7F", "#2A2358", "#64528F"], night: ["#3B4C96", "#24306E", "#4C5EA8"],
};

// box: the size of the room, where the window stands in it, where the ground begins, and how large to draw people.
export default memo(function Scene({ tod, box, onSun }) {
  const { w, h, win, ground: g, k, band } = box, cx = win[0] + win[2] / 2, u = 78 * Math.min(k, 1.3), feet = g + band - 10, q = Math.min(k, (band - 12) / 96);
  const [far, mid, near] = LAND[tod], [wall, dome, trim] = STONE[tod];
  const day = tod === "morning" || tod === "midday" || tod === "afternoon";
  const garden = tod === "midday" || tod === "afternoon", walk = tod === "sunset" || tod === "evening", warm = tod === "afternoon";
  const leaf = warm ? ["#7A9440", "#D2BE5A"] : ["#35965A", "#86D07C"];
  const lamp = day ? "#5B7FA8" : "#FFD27A", side = win[2] / 2;
  const birds = tod === "morning" ? [[0.2, 17, 0, 1], [0.3, 19, -3, 0.8], [0.14, 21, -8, 0.9], [0.4, 24, -13, 0.7], [0.5, 20, -16, 0.85]] : garden ? [[0.3, 30, -9, 0.7]] : walk ? [[0.24, 34, -6, 0.7], [0.28, 36, -8, 0.6]] : [];
  const sky = (f) => (w > 795 ? 30 : win[1] - 4) + (g - win[1] - 90) * f;
  return (
    <svg className="scene" viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
      <ClothShades />
      {!day && tod !== "sunset" && <Stars w={w} g={g} />}
      <SkyPath box={box} onMove={onSun} />
      {day && <><Cloud w={w} y={sky(0.2)} time={110} wait={-16} size={1.1} fill={warm ? "#FFF1D6" : "#fff"} /><Cloud w={w} y={sky(0.42)} time={140} wait={-112} size={0.85} fill={warm ? "#FFF1D6" : "#fff"} /></>}
      {birds.map(([y, t, d, z]) => <Bird key={y} w={w} y={sky(y)} time={t} wait={d} size={z} colour={walk ? "#2A2350" : "#1D3A66"} />)}
      <Hills w={w} g={g} h={h} far={far} mid={mid} near={near} />
      {w > 900 && [0.56, 0.7, 0.86, 0.97].map((f, i) => <Tree key={f} x={w * f} y={g + 6} size={0.9 + (i % 2) * 0.4} leaf={day ? leaf[0] : dome} light={day ? leaf[1] : mid} wait={-i} />)}
      <Mosque box={box} wall={wall} dome={dome} trim={trim} lamp={lamp} />
      <ellipse cx={cx} cy={g + band * 0.55} rx={w > 795 ? Math.min(cx * 0.96, side + 190 * k) : w * 0.62} ry={band * 0.5} fill={day ? "#F3E3BC" : "#FFD27A"} opacity={day ? 0.55 : 0.14} />
      {day && <><Tree x={cx - side - 62 * k} y={g + 16 * k} size={0.8 * k} leaf={leaf[0]} light={leaf[1]} /><Tree x={cx + side + 64 * k} y={g + 14 * k} size={0.74 * k} leaf={leaf[0]} light={leaf[1]} wait={-4} /></>}
      {tod === "morning" && <><Flowers w={w} y={g + band * 0.42} tall={band * 0.5} /></>}
      {garden && <>
        <Reader x={cx - 1.32 * u} y={feet} k={0.95 * q} robe="#F4EFE2" shade="#7C6A4A" skin="#C68E67" /><Reader x={cx + 1.32 * u} y={feet} k={0.95 * q} flip woman robe="#6B4E9E" shade="#5B4189" veil="#CDB9EA" skin="#E2B491" />
        {[-2, -1.2, 1, 1.9].map((f, i) => <path key={f} className="fall" style={{ "--x": `${cx + f * u}px`, "--g": `${g}px`, animationDelay: `${-i * 3.4}s` }} d="M0 0Q5 -5 9 0Q5 4 0 0Z" fill={warm ? "#E2A53C" : "#7CCB78"} />)}
      </>}
      {walk && [
        [-1.8, -1, 0.06, { robe: "#F4EFE2", skin: "#C68E67", rug: "#8C2F4E" }], [1.55, 1, 0.05, { woman: true, robe: "#8C3F5C", veil: "#F0C1C6", child: { robe: "#C9849C", veil: "#FBE3E0" } }], [-1.3, -1, 0.42, { robe: "#D5DEEE", skin: "#8A5A3C", vest: "#3E4A6B", child: { robe: "#E8C983", skin: "#8A5A3C" } }],
        [2.15, 1, 0.34, { woman: true, robe: "#1F6F78", veil: "#8FD0CB" }], [-2.1, -1, 0.7, { robe: "#DCE6D6", skin: "#B07A55", vest: "#5D6B4B" }],
      ].map(([f, s, at, who], i) => <Walker key={i} i={i} {...who} size={1.06 * k} from={cx + f * u} to={cx + s * (side + 17 * k)} y0={g + band - 2} y1={g + 4} at={at} />)}
      {tod === "night" && <><Praying x={cx - 1.76 * u} y={feet} size={0.88 * q} robe="#F4EFE2" vest="#5D6B4B" skin="#C68E67" /><Praying x={cx - 0.58 * u} y={feet} size={0.88 * q} robe="#D5DEEE" skin="#8A5A3C" /><Praying x={cx + 0.6 * u} y={feet} size={0.88 * q} woman robe="#5E4690" veil="#C6B2E6" skin="#E2B491" /><Praying x={cx + 1.78 * u} y={feet} size={0.88 * q} woman robe="#1F6F78" veil="#8FD0CB" skin="#B98260" /></>}
      {tod === "dawn" && <><Praying x={cx - 1.1 * u} y={feet} size={0.96 * q} robe="#F4EFE2" vest="#5D6B4B" skin="#C68E67" /><Praying x={cx + 1.1 * u} y={feet} size={0.96 * q} woman robe="#5E4690" veil="#C6B2E6" skin="#E2B491" /></>}
    </svg>
  );
});
