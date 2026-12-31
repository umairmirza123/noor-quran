import { memo } from "react";
import { star } from "./geometry";

// A small living scene for each feeling. Every one tells its story as a slow loop, and rests on a finished picture when motion is off.
const Sky = ({ id, stops }) => <><defs><linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">{stops.map((c, i) => <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />)}</linearGradient></defs><rect width="160" height="220" fill={`url(#${id}-sky)`} /></>;
const Glow = ({ id, x, y, r, c, className }) => <g className={className}><defs><radialGradient id={`${id}-glow`}><stop offset="0" stopColor={c} stopOpacity=".95" /><stop offset=".35" stopColor={c} stopOpacity=".42" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient></defs><circle cx={x} cy={y} r={r} fill={`url(#${id}-glow)`} /></g>;
const Twinkles = ({ at, c = "#fff" }) => at.map(([x, y, r = 1], i) => <circle key={i} className="twinkle" cx={x} cy={y} r={r} fill={c} style={{ animationDelay: `${-i * 0.9}s` }} />);
const wave = (y, h) => { let d = `M-80 ${y}`; for (let x = -80; x < 240; x += 40) d += `q10 ${-h} 20 0t20 0`; return `${d}V232H-80Z`; };
const Cloud = ({ c, ...p }) => <path {...p} d="M-34 9C-46 9 -46 -6 -34 -7C-34 -20 -17 -24 -10 -15C-4 -27 17 -25 18 -11C31 -14 40 -4 34 4C33 8 30 9 27 9Z" fill={c} />;

const SCENES = {
  // Rough water settles as the clouds move away from the moon.
  anxious: <>
    <Sky id="anx" stops={["#0F2450", "#28599F", "#6FB4E6"]} />
    <Twinkles at={[[36, 58], [122, 44, 1.2], [60, 34], [104, 78]]} />
    <Glow id="anx" x="80" y="72" r="58" c="#DDF0FF" className="ease-in" /><circle cx="80" cy="72" r="17" fill="#F7FBFF" /><circle cx="74" cy="68" r="3" fill="#D5E4F3" /><circle cx="86" cy="78" r="4" fill="#DDE9F5" />
    <g className="part left"><Cloud c="#C3D6EE" transform="translate(56 84) scale(1.05)" /></g><g className="part right"><Cloud c="#9DBADD" transform="translate(108 70) scale(1.05)" /></g>
    <rect x="-5" y="184" width="170" height="42" fill="#153873" />
    {[["#3F80C4", 128, 15, 0], ["#2A62AB", 144, 18, 1], ["#1D4A90", 163, 18, 2], ["#153873", 184, 14, 3]].map(([c, y, h, i]) => <g key={i} className="settle-sea" style={{ transformOrigin: `80px ${y}px` }}><path className={i % 2 ? "roll back" : "roll"} d={wave(y, h)} fill={c} /></g>)}
    <g className="ease-in" fill="#EAF6FF"><path d="M66 134h28v1.8h-28zM71 150h18v1.8h-18zM63 168h34v1.8h-34z" opacity=".7" /></g>
  </>,
  // The sun comes up over a full field of wheat.
  grateful: <>
    <Sky id="gra" stops={["#F2A33A", "#FFCF6B", "#FFEDBB"]} />
    <g className="sunrise"><g className="spin" style={{ transformOrigin: "80px 104px" }}>{Array.from({ length: 16 }, (_, i) => <path key={i} d="M78 40L80 14L82 40Z" fill="#FFF6D6" opacity={i % 2 ? 0.35 : 0.65} transform={`rotate(${i * 22.5} 80 104)`} />)}</g><Glow id="gra" x="80" y="104" r="70" c="#FFFBE8" /><circle cx="80" cy="104" r="29" fill="#FFF7DA" /></g>
    <path d="M-5 132Q40 112 84 128T165 120V225H-5Z" fill="#DE8E2B" /><path d="M-5 150Q50 134 100 146T165 142V225H-5Z" fill="#C27120" />
    {Array.from({ length: 17 }, (_, i) => { const x = 2 + i * 10, h = 46 + ((i * 17) % 22), y = 214; return (
      <g key={i} className="wheat" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${-i * 0.35}s` }}><path d={`M${x} ${y}Q${x - 1} ${y - h / 2} ${x + 2} ${y - h}`} stroke="#8F4E12" strokeWidth="1.7" fill="none" />
        {[0, 1, 2, 3].map((j) => <g key={j} fill={i % 2 ? "#FFD873" : "#F8C04E"}><ellipse cx={x - 1.6} cy={y - h + 4 + j * 5.4} rx="2.3" ry="4" transform={`rotate(-24 ${x - 1.6} ${y - h + 4 + j * 5.4})`} /><ellipse cx={x + 4.6} cy={y - h + 4 + j * 5.4} rx="2.3" ry="4" transform={`rotate(24 ${x + 4.6} ${y - h + 4 + j * 5.4})`} /></g>)}<ellipse cx={x + 1.6} cy={y - h - 2.4} rx="2.2" ry="4.4" fill="#FFE08C" /></g>); })}
    {[[30, 0], [58, 3], [96, 5], [126, 1.6]].map(([x, d]) => <circle key={x} className="mote" cx={x} cy="150" r="1.7" fill="#FFFBE6" style={{ animationDelay: `${-d}s` }} />)}
  </>,
  // Soft rain, with light growing behind the cloud and flowers below.
  sad: <>
    <Sky id="sad" stops={["#2B2F73", "#5A69BE", "#AAB9EE"]} />
    <Glow id="sad" x="104" y="68" r="62" c="#FFE9B8" className="ease-in" />
    <path d="M-5 158Q40 134 86 150T165 144V225H-5Z" fill="#4A56A6" /><path d="M-5 178Q60 160 165 176V225H-5Z" fill="#333B85" />
    {Array.from({ length: 14 }, (_, i) => <path key={i} className="rain" d="M0 0L-2.4 11" stroke="#DCE6FF" strokeWidth="1.5" strokeLinecap="round" style={{ "--x": `${40 + ((i * 5) % 14) * 6}px`, "--y": `${106 + ((i * 23) % 44)}px`, animationDelay: `${-i * 0.23}s`, animationDuration: `${1.7 + (i % 3) * 0.25}s` }} />)}
    <g className="float"><Cloud c="#E9EEFF" transform="translate(92 74) scale(1.15)" /><Cloud c="#C4CFF7" transform="translate(68 86) scale(1.3)" /></g>
    {[[34, 176, 0], [126, 172, 1.4], [84, 170, 2.6]].map(([x, y, d]) => <g key={x} className="sprig" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${-d}s` }}><path d={`M${x} ${y}q-1 -9 0 -17`} stroke="#8FD6B8" strokeWidth="1.8" fill="none" />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={x} cy={y - 22} rx="2.6" ry="4.4" fill="#FFE3F0" transform={`rotate(${a} ${x} ${y - 18})`} />)}<circle cx={x} cy={y - 18} r="2.4" fill="#FFCF6B" /></g>)}
  </>,
  // A seed opens and grows towards the light.
  hopeful: <>
    <Sky id="hop" stops={["#2FA67F", "#86DDAE", "#F3F7C4"]} />
    <Glow id="hop" x="80" y="58" r="66" c="#FFFBD8" className="breathe" />
    <path d="M-5 140Q36 116 80 134T165 124V225H-5Z" fill="#57BC88" opacity=".8" /><path d="M-5 162Q80 138 165 162V225H-5Z" fill="#1C7A5E" /><path d="M52 157Q80 141 108 157Q80 166 52 157Z" fill="#6B4630" />
    <path className="stem" pathLength="100" d="M80 154C76 134 85 122 80 104C77 92 81 82 80 72" fill="none" stroke="#1E7F4F" strokeWidth="4.2" strokeLinecap="round" />
    {[[79.5, 132, -1, 1, 0], [81.4, 118, 1, 1.05, 1], [79, 99, -1, 0.85, 2], [80, 87, 1, 0.75, 3]].map(([x, y, s, z, i]) => <g key={i} transform={`translate(${x} ${y}) scale(${s * z} ${z})`}><g className="leaf" style={{ animationDelay: `${i * 0.45}s` }}><path d="M0 0C6 -16 22 -18 33 -14C28 -2 14 6 0 0Z" fill={i % 2 ? "#3DBE72" : "#2FA863"} /><path d="M1 -.6Q14 -6 27 -12" stroke="#D6F7C8" strokeWidth="1" fill="none" opacity=".7" /></g></g>)}
    <g transform="translate(80 72)"><g className="bloom">{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <ellipse key={a} cy="-8" rx="4" ry="8" fill={a % 90 ? "#FFE9A8" : "#FFF9E2"} transform={`rotate(${a})`} />)}<circle r="4.6" fill="#F5A93B" /></g></g>
    {[[44, 0], [118, 3]].map(([x, d]) => <circle key={x} className="mote" cx={x} cy="140" r="1.8" fill="#FFFDE0" style={{ animationDelay: `${-d}s` }} />)}
  </>,
  // A lantern keeps the dark away.
  scared: <>
    <Sky id="fea" stops={["#1C1140", "#43287F", "#6F48B4"]} />
    <Twinkles at={[[34, 70], [126, 62, 1.2], [44, 118], [118, 124, 1.2], [26, 100]]} c="#E7DAFF" />
    <path d="M-5 225V150Q-5 116 14 104Q33 116 33 150V225ZM127 225V150Q127 116 146 104Q165 116 165 150V225Z" fill="#2C1A60" opacity=".75" />
    <g className="swing-lamp"><path d="M80 -4V54" stroke="#E6BE6A" strokeWidth="1.8" /><Glow id="fea" x="80" y="94" r="76" c="#FFC65C" className="flicker" />
      <circle cx="80" cy="57" r="4" fill="none" stroke="#F0C66E" strokeWidth="2.2" /><path d="M62 78Q64 62 80 60Q96 62 98 78Z" fill="#D9A441" /><path d="M58 78H102V83H58Z" fill="#F0C66E" /><path d="M61 83H99L94 116H66Z" fill="#FFE7A6" /><path d="M61 83H99L94 116H66Z" fill="#FFB53E" opacity=".45" />
      <path className="flame" d="M80 111C72 107 74 98 80 90C86 98 88 107 80 111Z" fill="#FFFBE8" /><path d="M71 83L73.4 116M89 83L86.6 116M61 83L66 116M99 83L94 116" stroke="#B9782A" strokeWidth="2" fill="none" /><path d="M63 116H97L92 124H68Z" fill="#D9A441" /><circle cx="80" cy="128" r="3" fill="#F0C66E" /></g>
    {[[52, 0], [106, 2.4], [70, 4.4]].map(([x, d]) => <circle key={x} className="mote" cx={x} cy="156" r="1.6" fill="#FFE3A0" style={{ animationDelay: `${-d}s` }} />)}
  </>,
  // A star over the dunes, and a path that leads to it.
  seeking: <>
    <Sky id="gui" stops={["#122B55", "#3B6C95", "#F2CE86"]} />
    <Twinkles at={[[40, 62], [120, 50], [54, 36, 1.2], [112, 86], [32, 88]]} />
    <Glow id="gui" x="80" y="58" r="56" c="#FFF0BE" className="breathe" /><g className="spin slow" style={{ transformOrigin: "80px 58px" }}><path d={star(80, 58, 27, 8, 0.36)} fill="#FFF6D2" /></g><circle cx="80" cy="58" r="7.4" fill="#FFD976" />
    <g transform="translate(0 -20)"><path d="M-5 134Q30 114 72 130Q116 112 165 130V225H-5Z" fill="#D9A765" /><path d="M-5 150Q44 128 96 148Q130 136 165 150V225H-5Z" fill="#B98048" /><path d="M-5 180Q60 160 165 182V248H-5Z" fill="#8F6040" />
    <path d="M56 225C96 196 112 184 90 168C70 154 76 146 80 134L82.4 134C82 146 82 152 104 166C134 184 122 200 108 225Z" fill="#FFE5A6" opacity=".62" /><path className="lead" d="M82 222C112 194 124 184 98 167C76 153 79 146 81 135" fill="none" stroke="#FFFBE6" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="1 11" /></g>
  </>,
  // Still water, a boat at rest.
  peaceful: <>
    <Sky id="pea" stops={["#2F9DA8", "#8FE0DA", "#FDF0D0"]} />
    <Glow id="pea" x="106" y="92" r="50" c="#FFF8DC" className="breathe" /><circle cx="106" cy="92" r="13" fill="#FFFBEA" />
    <g className="float"><Cloud c="#EFFFFB" transform="translate(48 60) scale(.62)" /></g>
    <path d="M-5 126L26 94L48 116L70 88L104 126Z" fill="#4FB0AE" /><path d="M60 126L112 104L165 126Z" fill="#79CBC2" /><rect y="125" x="-5" width="170" height="100" fill="#3BA6AB" /><path d="M-5 126L26 152L48 134L70 158L104 126Z" fill="#2F8F97" opacity=".5" />
    {[[100, 132, 24], [94, 140, 34], [101, 149, 20], [30, 158, 26], [104, 170, 30], [44, 180, 34]].map(([x, y, l], i) => <path key={i} className="shine" d={`M${x} ${y}h${l}`} stroke="#EAFFFA" strokeWidth="1.7" strokeLinecap="round" style={{ animationDelay: `${-i * 1.1}s` }} />)}
    <g className="rock"><path d="M58 158Q80 166 102 158L96 170Q80 175 64 170Z" fill="#8B4F2E" /><path d="M58 158Q80 166 102 158L101 161Q80 169 59 161Z" fill="#C98148" /><path d="M75 160L78 106" stroke="#6B3A20" strokeWidth="2.2" /><path d="M78 106C98 120 104 138 103 153Q88 156 76 154Z" fill="#FFF9EA" /><path d="M78 106C86 122 88 140 86 155Q80 155.4 76 154Z" fill="#E9DCC0" /></g>
    <path d="M62 174Q80 182 98 174Q90 188 80 188T62 174Z" fill="#1F7480" opacity=".5" />
  </>,
  // One bird on a branch, until another comes to sit beside it.
  lonely: <>
    <Sky id="lon" stops={["#7B2E62", "#D5677C", "#FFC9A6"]} />
    <Glow id="lon" x="80" y="82" r="62" c="#FFF1DC" className="breathe" /><circle cx="80" cy="82" r="30" fill="#FFF0DA" />
    <path d="M-5 164Q50 142 100 158T165 150V225H-5Z" fill="#A5486E" /><path d="M-5 184Q70 166 165 182V225H-5Z" fill="#74305A" />
    <path d="M168 112C130 122 96 126 28 120" fill="none" stroke="#4E2340" strokeWidth="5" strokeLinecap="round" /><path d="M118 121Q104 134 92 136M52 121.6Q42 114 34 106" fill="none" stroke="#4E2340" strokeWidth="2.6" strokeLinecap="round" />
    <g className="sway" fill="#F7B1B4">{[[30, 104], [38, 111], [94, 137], [104, 132], [138, 112], [148, 122]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="6" ry="3" transform={`rotate(${i * 47} ${x} ${y})`} />)}</g>
    <g transform="translate(52 121)"><g className="look"><Bird c="#5B2A5E" b="#E98F9A" /></g></g>
    <g className="arrive"><g transform="translate(110 122) scale(-1 1)"><Bird c="#2F5E86" b="#F6C98C" flying /></g></g>
  </>,
};
function Bird({ c, b, flying }) {
  return <><path d="M-4 -3L-4 1M1 -3L1 1" stroke="#4E2340" strokeWidth="1.4" /><path d="M-26 1L-10 -13C-8 -22 0 -26 5 -25C12 -25 15 -19 13 -13C12 -5 4 -2 -3 -2C-9 -2 -14 -5 -26 1Z" fill={c} /><path d="M13 -15C13 -6 5 -2 -2 -2C2 -8 5 -12 13 -15Z" fill={b} /><path d="M14 -21L20 -18.6L13.6 -16.6Z" fill="#F2B03D" /><circle cx="8.6" cy="-19.6" r="1.3" fill="#fff" /><path className={flying ? "beat" : undefined} d="M-15 -5C-13 -14 -5 -17 1 -14C0 -8 -6 -5 -15 -5Z" fill="#fff" opacity=".28" /></>;
}

export default memo(function MoodScene({ mood }) {
  return <svg className={`mood-scene mood-${mood}`} viewBox="0 0 160 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{SCENES[mood]}</svg>;
});
