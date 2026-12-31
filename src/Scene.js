import { memo } from "react";
import { WIN } from "./geometry";

// The world behind the window. Everyone in it is drawn simply, modestly and without a face.
const G = 432; // where feet meet the ground

const Head = ({ x = 0, y = -82, skin, cap = "#F7F4EA", beard }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-3.6 4H3.6V13H-3.6Z" fill={skin} /><circle r="7.6" fill={skin} />
    {beard && <path d="M-3 2Q1 5 7.4 1Q8 9 2 10.5Q-3 9 -3 2Z" fill="#3A2A24" />}
    <path d="M-7.8 -1.5Q-8 -10.5 0 -10.5Q8 -10.5 7.8 -2.5Z" fill={cap} />
  </g>
);
const Veil = ({ d, face, colour, skin }) => <><path d={d} fill={colour} /><ellipse cx={face[0]} cy={face[1]} rx="3.6" ry="5.2" fill={skin} /></>;

const Reader = ({ x, flip, woman, robe, shade, veil, skin }) => (
  <g transform={`translate(${x} ${G}) scale(${flip ? -1.12 : 1.12} 1.12)`}>
    <g fill="#7A4E33"><rect x="-22" y="-27" width="52" height="5" rx="2" /><rect x="-23" y="-56" width="5" height="34" rx="2" /><rect x="-20" y="-50" width="4" height="7" /><path d="M-19 -23h4v23h-4zM23 -23h4v23h-4z" /></g>
    <path d={woman ? "M-10 -27Q-12 -42 2 -42L20 -41Q30 -40 31 -30L35 -3L8 -3L10 -26Z" : "M-10 -27Q-12 -42 2 -42L20 -41Q29 -40 29 -30L30 -4L17 -4L17 -26Z"} fill={shade} />
    <path d="M16 -5h14q5 0 6 5h-20z" fill="#2B2A3A" />
    <path d="M-10 -27C-13 -52 -10 -71 2 -72C12 -71 13 -52 12 -27Z" fill={robe} />
    <g className="nod">
      {woman ? <Veil d="M-9 -80Q-7 -92 4 -92Q15 -91 14 -78Q14 -66 17 -52Q3 -45 -13 -50Q-10 -66 -9 -80Z" face={[10.5, -79]} colour={veil} skin={skin} /> : <Head x={4} y={-81} skin={skin} beard />}
    </g>
    <path d="M3 -61Q7 -47 23 -49" fill="none" stroke={woman ? veil : robe} strokeWidth="7.5" strokeLinecap="round" />
    <path d="M3 -61Q7 -47 23 -49" fill="none" stroke="#10183A" strokeOpacity=".13" strokeWidth="7.5" strokeLinecap="round" />
    <circle cx="24" cy="-49.5" r="3.3" fill={skin} />
    <g transform="translate(29 -53) rotate(-24)"><path d="M-11 3L0 6L11 3V-3L0 0L-11 -3Z" fill="#0F6B57" /><path d="M-10 -4Q-5 -7 0 -3Q5 -7 10 -4V1Q5 -2 0 2Q-5 -2 -10 1Z" fill="#FFFDF3" /><path className="leaf-turn" d="M0 -3Q5 -9 9 -6V-1Q5 -4 0 2Z" fill="#F1EAD2" /></g>
  </g>
);

const Walker = ({ i, from, to, at, robe, woman, veil, skin, size = 1, time = 26 }) => (
  <g className="walk" style={{ "--x0": `${from}px`, "--x1": `${to}px`, "--s0": size, "--s1": size * 0.4, "--rest": at, animationDuration: `${time}s`, animationDelay: `${-i * 4.7}s` }}>
    <g className="step">
      <g className="legs"><path d="M-3 -14L-7 0" /><path d="M3 -14L7 0" /></g>
      <path d={woman ? "M-8 -66Q0 -74 8 -66L17 -5Q0 -1 -17 -5Z" : "M-8 -66Q0 -74 8 -66L13 -9Q0 -5 -13 -9Z"} fill={robe} />
      {woman ? <Veil d="M-10 -80Q-10 -92 0 -92Q10 -92 10 -80L14 -46Q0 -39 -14 -46Z" face={[-6.4, -79]} colour={veil} skin={skin} />
        : <><path className="arm" d="M1 -62L4 -38" stroke={robe} strokeWidth="7" strokeLinecap="round" /><path className="arm" d="M1 -62L4 -38" stroke="#10183A" strokeOpacity=".16" strokeWidth="7" strokeLinecap="round" /><g transform="scale(-1 1)"><Head y={-79} skin={skin} beard={size > 0.8} /></g></>}
    </g>
  </g>
);

// One person in prayer. Everyone moves together: standing, bowing, standing, prostrating, sitting, prostrating.
const Praying = ({ x, y = G + 14, size = 0.9, woman, robe, veil, skin }) => (
  <g transform={`translate(${x} ${y}) scale(${-size} ${size})`}>
    <path d="M-34 1h84l-5 6h-86z" fill={woman ? "#8C3F5C" : "#1F6A62"} opacity=".9" />
    <g className="stand">
      <path d={woman ? "M-16 0L-9 -64Q0 -74 9 -64L17 0Z" : "M-11 0L-9 -64Q0 -74 9 -64L12 0Z"} fill={robe} />
      {woman ? <Veil d="M-9 -79Q-8 -92 2 -92Q12 -91 11 -78L13 -36Q0 -30 -13 -36Z" face={[8, -79]} colour={veil} skin={skin} /> : <><path d="M0 -58L11 -47L4 -45" fill="none" stroke="#10183A" strokeOpacity=".22" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /><Head x={2} y={-79} skin={skin} beard /></>}
    </g>
    <g className="bow">
      <path d={woman ? "M-13 0L-10 -44L6 -46L13 0Z" : "M-9 0L-10 -44L6 -46L9 0Z"} fill={robe} /><path d="M-10 -40Q-10 -55 4 -55L31 -53Q36 -46 30 -41L4 -36Z" fill={robe} />
      <path d="M27 -46L9 -23" stroke={woman ? veil : robe} strokeWidth="6" strokeLinecap="round" /><path d="M27 -46L9 -23" stroke="#10183A" strokeOpacity=".18" strokeWidth="6" strokeLinecap="round" />
      {woman ? <Veil d="M12 -56Q40 -62 49 -48Q50 -38 40 -35Q24 -30 12 -36Z" face={[45, -43]} colour={veil} skin={skin} /> : <g transform="translate(41 -47) rotate(78)"><Head y={0} skin={skin} beard /></g>}
    </g>
    <g className="bend">
      <path d="M-28 0Q-32 -13 -21 -19Q-15 -33 1 -29Q22 -23 33 -7L27 0Z" fill={robe} />
      <path d="M22 -13L31 -1" stroke={woman ? veil : robe} strokeWidth="6" strokeLinecap="round" />
      {woman ? <Veil d="M2 -29Q30 -27 46 -6L43 0L14 0Z" face={[42, -3.6]} colour={veil} skin={skin} /> : <g transform="translate(39 -7.5) rotate(112)"><Head y={0} skin={skin} beard /></g>}
    </g>
    <g className="sit">
      <path d="M-17 0Q-20 -14 -10 -17L-10 -42Q0 -52 9 -42L11 -18L24 -15Q28 -6 24 0Z" fill={robe} />
      {woman ? <Veil d="M-9 -56Q-8 -69 2 -69Q12 -68 11 -55L16 -18Q0 -12 -13 -18Z" face={[8, -56]} colour={veil} skin={skin} /> : <><path d="M3 -38L18 -17" stroke="#10183A" strokeOpacity=".2" strokeWidth="6" strokeLinecap="round" /><Head x={2} y={-56} skin={skin} beard /></>}
    </g>
  </g>
);

const Mosque = ({ x, y, size = 1, wall, dome, lamp }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    {[-74, 74].map((m) => <g key={m} transform={`translate(${m} 0)`}><path d="M-7 0V-128H7V0ZM-10 -128h20v5h-20zM-5 -128v-18h10v18z" fill={wall} /><path d="M-7 -146Q-6 -156 0 -166Q6 -156 7 -146Z" fill={dome} /><path d="M-2.5 -138q0 -4 2.5 -4t2.5 4v7h-5z" fill={lamp} /></g>)}
    <path d="M-58 0V-58H58V0Z" fill={wall} /><path d="M-62 -62H62V-56H-62Z" fill={dome} />
    <path d="M-34 -62C-46 -84 -22 -104 0 -122C22 -104 46 -84 34 -62Z" fill={dome} /><path d="M0 -122V-134" stroke={lamp} strokeWidth="2" /><path d="M3 -141a6 6 0 1 0 0 9a4.6 4.6 0 1 1 0 -9z" fill={lamp} />
    <path className="glow" d="M-13 0V-26Q-13 -38 0 -46Q13 -38 13 -26V0Z" fill={lamp} />
    {[-43, -27, 27, 43].map((w) => <path key={w} d={`M${w - 5} -18V-32Q${w - 5} -38 ${w} -42Q${w + 5} -38 ${w + 5} -32V-18Z`} fill={lamp} opacity=".85" />)}
  </g>
);
const Tree = ({ x, y = G - 8, size = 1, leaf, light, wait = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}><path d="M-5 0Q-2 -30 -4 -58L5 -58Q3 -30 7 0Z" fill="#6B4632" /><g className="sway" style={{ animationDelay: `${wait}s` }}><path d="M-46 -66Q-54 -92 -30 -100Q-26 -128 2 -126Q32 -128 34 -101Q56 -92 47 -68Q38 -48 12 -52Q-4 -42 -20 -52Q-40 -50 -46 -66Z" fill={leaf} /><path d="M-32 -82Q-28 -112 0 -112Q22 -112 26 -94Q8 -100 -6 -88Q-18 -76 -32 -82Z" fill={light} opacity=".6" /></g></g>
);
const Bird = ({ y, time, wait, size, colour }) => <g className="fly" style={{ "--y": `${y}px`, "--z": size, animationDuration: `${time}s`, animationDelay: `${wait}s` }}><path className="flap" d="M-15 -5Q-7 -9 0 0Q7 -9 15 -5Q7 -4 0 3Q-7 -4 -15 -5Z" fill={colour} /></g>;
const Cloud = ({ y, time, wait, size, fill }) => <g className="drift" style={{ "--y": `${y}px`, "--z": size, animationDuration: `${time}s`, animationDelay: `${wait}s` }}><path d="M-42 8Q-50 -4 -34 -8Q-30 -24 -12 -18Q0 -32 16 -18Q36 -22 36 -6Q50 0 40 8Z" fill={fill} /></g>;
const Hills = ({ far, mid, near }) => <><path d="M0 366Q60 318 128 346Q200 300 270 340Q330 316 372 346V512H0Z" fill={far} /><path d="M0 392Q80 352 170 384Q270 350 372 390V512H0Z" fill={mid} /><path d={`M0 ${G - 10}Q110 ${G - 26} 200 ${G - 12}T372 ${G - 14}V512H0Z`} fill={near} /></>;
const Flowers = () => <g>{[[40, 458, "#FF7D6B"], [66, 470, "#FFD35C"], [96, 455, "#fff"], [130, 474, "#FF9CC0"], [176, 462, "#FFD35C"], [214, 476, "#fff"], [250, 458, "#FF7D6B"], [284, 472, "#FF9CC0"], [318, 456, "#FFD35C"], [340, 474, "#fff"]].map(([x, y, c], i) => <g key={i} className="sway" style={{ animationDelay: `${-i * 0.7}s` }}><path d={`M${x} ${y}v12`} stroke="#2E7D4F" strokeWidth="1.8" /><circle cx={x} cy={y} r="4.4" fill={c} /><circle cx={x} cy={y} r="1.6" fill="#8A5A12" /></g>)}</g>;
const Stars = () => <g fill="#fff">{Array.from({ length: 34 }, (_, i) => <circle key={i} className="star" cx={(i * 97 + 31) % 360} cy={70 + ((i * 53) % 230)} r={0.9 + (i % 3) * 0.55} style={{ animationDelay: `${-(i % 7)}s` }} />)}</g>;

const AIR = {
  dawn: ["#2A2E6B", "#8A6BA8", "#F2A98F"], morning: ["#5DB4EA", "#A8DDF5", "#FFF0CC"], midday: ["#3F9FE4", "#8CCBF2", "#E2F5FA"], afternoon: ["#6FB4DE", "#CFE0D0", "#FFD98C"],
  sunset: ["#4A3F8C", "#D5697A", "#FFB765"], evening: ["#1E2560", "#6A4A90", "#E58A76"], night: ["#070C28", "#141E54", "#2F4280"],
};

export default memo(function Scene({ tod, children }) {
  const [top, mid, low] = AIR[tod];
  const garden = tod === "midday" || tod === "afternoon", walk = tod === "sunset" || tod === "evening";
  return (
    <g className="scene">
      <defs><linearGradient id="air" x1="0" y1="0" x2="0" y2="1"><stop offset=".08" stopColor={top} /><stop offset=".45" stopColor={mid} /><stop offset=".74" stopColor={low} /></linearGradient></defs>
      <rect width={WIN.w} height={WIN.h} fill="url(#air)" />
      {(tod === "night" || tod === "evening" || tod === "dawn") && <Stars />}
      {children}
      {tod === "morning" && <>
        <Cloud y={190} time={90} wait={-20} size={1} fill="#fff" /><Cloud y={250} time={120} wait={-80} size={0.7} fill="#fff" />
        <Hills far="#A9D8C6" mid="#7CC48F" near="#4FA868" />
        <path d="M150 512Q176 470 250 446Q300 428 262 408Q238 396 268 384" fill="none" stroke="#8FD8F0" strokeWidth="17" strokeLinecap="round" /><path className="shimmer" d="M160 508Q184 470 252 447Q296 430 262 409" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="12 26" />
        <Tree x={62} size={0.98} leaf="#3C9A5B" light="#8ED47F" /><Tree x={322} size={0.78} leaf="#4BA865" light="#A4DE8B" wait={-3} /><Flowers />
        {[[150, 17, 0, 1], [176, 19, -3, 0.8], [128, 21, -8, 0.9], [214, 24, -13, 0.7], [240, 20, -16, 0.85]].map(([y, t, w, z]) => <Bird key={y} y={y} time={t} wait={w} size={z} colour="#1D3A66" />)}
      </>}
      {garden && <>
        <Cloud y={180} time={130} wait={-50} size={0.9} fill={tod === "midday" ? "#fff" : "#FFF1D6"} /><Bird y={210} time={30} wait={-9} size={0.7} colour="#34506F" />
        <Hills far={tod === "midday" ? "#9ED3C0" : "#C2C79A"} mid={tod === "midday" ? "#74BE88" : "#9DB36B"} near={tod === "midday" ? "#58AD6B" : "#7E9F50"} />
        <Tree x={52} size={1.24} leaf={tod === "midday" ? "#2F8F55" : "#6F8F3C"} light={tod === "midday" ? "#7CCB78" : "#D2BE5A"} /><Tree x={326} size={1.16} leaf={tod === "midday" ? "#3B9A5E" : "#84963D"} light={tod === "midday" ? "#8AD283" : "#E0C462"} wait={-4} />
        <path d="M0 446Q186 430 372 446V462Q186 448 0 462Z" fill="#EBD9B0" opacity=".8" />
        <Reader x={98} robe="#F6F3E8" shade="#DDD8C6" skin="#C98F68" /><Reader x={284} flip woman robe="#7B5EA7" shade="#664B8E" veil="#C9B2E8" skin="#E0B08C" />
        {[70, 120, 250, 330].map((x, i) => <path key={x} className="fall" style={{ "--x": `${x}px`, animationDelay: `${-i * 3.4}s` }} d="M0 0Q5 -5 9 0Q5 4 0 0Z" fill={tod === "midday" ? "#7CCB78" : "#E2A53C"} />)}
      </>}
      {walk && <>
        <Bird y={196} time={34} wait={-6} size={0.7} colour="#2A2350" /><Bird y={214} time={36} wait={-8} size={0.6} colour="#2A2350" />
        <Hills far="#7C5590" mid="#54407C" near="#3B3166" />
        <Mosque x={186} y={400} size={1.22} wall="#4A3A78" dome="#2F2760" lamp="#FFD27A" />
        <path d="M164 400H208L300 512H72Z" fill="#E9B98A" opacity=".5" />
        <Walker i={0} from={62} to={176} at={0.12} robe="#F3EEDD" skin="#C98F68" /><Walker i={1} from={318} to={196} at={0.2} woman robe="#1F6F78" veil="#7CC7C4" skin="#E0B08C" /><Walker i={2} from={96} to={180} at={0.42} robe="#C7D3EA" skin="#8A5A3C" /><Walker i={3} from={284} to={194} at={0.5} woman robe="#8C3F5C" veil="#F0B7BE" skin="#B98260" size={0.96} /><Walker i={4} from={250} to={190} at={0.34} robe="#E8C983" skin="#E0B08C" size={0.66} /><Walker i={5} from={132} to={183} at={0.66} robe="#DDE8DA" skin="#C98F68" />
      </>}
      {(tod === "night" || tod === "dawn") && <>
        <Hills far={tod === "night" ? "#1D2A60" : "#6C5590"} mid={tod === "night" ? "#17224F" : "#4B4078"} near={tod === "night" ? "#121A40" : "#352F62"} />
        <Mosque x={186} y={404} size={1.05} wall={tod === "night" ? "#3B4C96" : "#51437F"} dome={tod === "night" ? "#2A387C" : "#3A3068"} lamp="#FFD27A" />
        <path d="M0 418Q186 404 372 418V512H0Z" fill={tod === "night" ? "#3A4A90" : "#57497F"} />
        <ellipse cx="186" cy="450" rx="190" ry="34" fill="#FFD27A" opacity=".16" />
        {tod === "night" && <><Praying x={62} size={0.84} robe="#F3EEDD" skin="#C98F68" /><Praying x={140} size={0.84} robe="#C7D3EA" skin="#8A5A3C" /></>}
        {tod === "dawn" && <Praying x={92} robe="#F3EEDD" skin="#C98F68" />}
        <Praying x={tod === "night" ? 232 : 268} size={0.84} woman robe="#6A4C93" veil="#CDB8EC" skin="#E0B08C" />{tod === "night" && <Praying x={310} size={0.84} woman robe="#1F6F78" veil="#93D3CE" skin="#B98260" />}
      </>}
    </g>
  );
});
