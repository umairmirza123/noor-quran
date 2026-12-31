// The people around the window: natural shapes, flowing clothes and no faces.
export const ClothShades = () => (
  <defs>
    <linearGradient id="cloth"><stop offset="0" stopColor="#0E1638" stopOpacity=".26" /><stop offset=".3" stopColor="#0E1638" stopOpacity=".02" /><stop offset=".62" stopColor="#fff" stopOpacity=".2" /><stop offset="1" stopColor="#0E1638" stopOpacity=".12" /></linearGradient>
    <linearGradient id="skin"><stop offset="0" stopColor="#4A1F12" stopOpacity=".3" /><stop offset=".55" stopColor="#4A1F12" stopOpacity="0" /></linearGradient>
  </defs>
);
const Cloth = ({ d, c }) => <><path d={d} fill={c} /><path d={d} fill="url(#cloth)" /></>;
const Folds = ({ d, o = 0.17 }) => <path d={d} fill="none" stroke="#0E1638" strokeOpacity={o} strokeWidth="1.1" strokeLinecap="round" />;
const Trim = ({ d, c = "#E2B65A", w = 1.3 }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" />;
const Hand = ({ x, y, skin, rx = 3.3, ry = 2.5, turn = 0 }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={skin} transform={turn ? `rotate(${turn} ${x} ${y})` : undefined} />;

// A man's head from the side, looking right.
const Head = ({ x, y, turn = 0, skin, hair = "#2E211F", cap = "#FBF8EF", beard = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path d="M-3.6 3L-4.2 14H4.6L3.4 5Z" fill={skin} /><path d="M-3.6 6Q0 10.5 4 7.5L4.6 14H-4.2Z" fill="#4A1F12" opacity=".22" />
    <path d="M-6.2 -7C-6.4 -12 6.2 -12.4 6.8 -5.4C7.5 -1 6.8 4 3.8 7.4C1.7 9.5 -1.7 9 -3.8 6.4C-6 3.6 -6.4 -2 -6.2 -7Z" fill={skin} />
    <path d="M-6.4 -6C-7.8 0 -6.4 4.4 -4.4 5.6L-3 1.4L-2.2 -5Z" fill={hair} />
    <ellipse cx="-1.7" cy="0.4" rx="1.5" ry="2.2" fill={skin} /><ellipse cx="-1.7" cy="0.4" rx="1.5" ry="2.2" fill="#4A1F12" opacity=".16" />
    {beard && <path d="M-3.2 1.8C-2 4.2 0.8 4.2 3 3.2C4.8 2.6 6.4 2 7 0.9C7.4 5 5.8 9.8 2.5 11.8C-1 12.6 -4.4 9 -4.6 4.4Z" fill={hair} />}
    <path d="M-7.3 -4.4C-7.8 -11.8 -3 -14 0.4 -14C4.6 -14 7.9 -11.2 7.7 -5.2Q0.4 -2.6 -7.3 -4.4Z" fill={cap} /><path d="M-7.3 -4.4Q0.4 -2.6 7.7 -5.2L7.7 -7.4Q0.4 -4.8 -7.4 -6.6Z" fill="#0E1638" opacity=".13" /><path d="M-6.4 -9.4Q0.4 -7.6 7 -10" fill="none" stroke="#C9A24B" strokeWidth=".8" strokeDasharray="1.2 1.2" />
  </g>
);
// A woman's face within her scarf: the opening, an inner band, and no features.
const Opening = ({ x, y, skin, veil, turn = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}><ellipse rx="6.6" ry="8.3" fill="#fff" opacity=".42" /><ellipse cx="0.4" cy="0.5" rx="5.5" ry="7.2" fill={skin} /><path d="M-5.1 0.5A5.5 7.2 0 0 0 3 6.9Q-3 5 -2.6 -6A5.5 7.2 0 0 0 -5.1 0.5Z" fill="#4A1F12" opacity=".16" /><path d="M-5.6 -3.2Q0.4 -8.6 6.2 -3Q5 -8.6 0.4 -8.8Q-4.6 -8.6 -5.6 -3.2Z" fill={veil} /></g>
);

const Bench = () => (
  <g><path d="M-24 -62Q-29 -62 -28.4 -56L-25 -25H-19.6L-22.4 -58Z" fill="#8B5A38" /><path d="M-25.6 -54L-20.6 -54.6M-24.8 -45L-20 -45.6M-24 -36L-19.4 -36.6" stroke="#5E3A24" strokeWidth="1.6" />
    <path d="M-25 -28H36Q38.6 -28 38.6 -25.6T36 -23H-25Z" fill="#A56F45" /><path d="M-25 -25H38.4Q38 -23 36 -23H-25Z" fill="#6E4529" />
    <path d="M-21 -23L-24 1H-19.4L-15.6 -23ZM27 -23L31 1H35.6L32.6 -23Z" fill="#7A4E30" /><path d="M-20 -9H31" stroke="#6E4529" strokeWidth="2" /></g>
);
const Quran = () => (
  <g transform="translate(33 -56) rotate(-20)"><path d="M-13 4.4Q-6 2 0 5.6Q6 2 13 4.4V-4.6Q6 -7 0 -3.4Q-6 -7 -13 -4.6Z" fill="#0D5C4B" /><path d="M-12 2.6Q-6 0.2 0 3.6V-4.4Q-6 -8 -12 -5.4Z" fill="#FFFDF4" /><path d="M12 2.6Q6 0.2 0 3.6V-4.4Q6 -8 12 -5.4Z" fill="#FBF3DD" />
    <path d="M-10 -3.4Q-6 -5 -2.2 -3M-10 -1Q-6 -2.6 -2.2 -0.6M2.2 -3Q6 -5 10 -3.4M2.2 -0.6Q6 -2.6 10 -1" fill="none" stroke="#B9A06A" strokeWidth=".8" /><path className="leaf-turn" d="M0 -4.4Q6 -10.4 11 -7.4V0Q6 -3 0 3.6Z" fill="#fff" /></g>
);

export const Reader = ({ x, y, k, flip, woman, robe, shade, veil, skin }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`}>
    <ellipse cx="6" cy="1.5" rx="42" ry="4.4" fill="#0E1638" opacity=".16" />
    <Bench />
    {woman ? <>
      <path d="M22 -4H36Q42 -3.6 43 0H22Z" fill="#3B2A44" />
      <Cloth d="M-13 -28C-14 -41 -4 -44.6 4 -44L22 -43.6C33 -43 36 -36 37 -28L41 -3.4C32 -0.4 18 -0.4 9 -3.4L11 -25Z" c={robe} /><Folds d="M20 -40C24 -28 23 -14 21 -3M29 -38C32 -26 32 -14 32 -3M6 -34Q14 -32 22 -36" /><Trim d="M10 -5.4C19 -2.6 32 -2.6 40.6 -5.4" />
      <Cloth d="M-13 -27C-16 -46 -13 -62 -8 -67C-3 -71 7 -70 11 -66C15 -60 14.6 -44 13 -27C4 -23.4 -6 -23.4 -13 -27Z" c={robe} />
      <Cloth d="M4 -58L24 -56L27 -48L8 -41.6C2 -44 0 -52 4 -58Z" c={shade} /><Trim d="M24 -56L27 -48.4" w={1.6} />
      <g className="nod"><Cloth d="M-10 -84C-10 -95 -4 -98.5 2 -98.5C8.6 -98.5 13.6 -94 13.6 -84C13.8 -76 17 -67 18.6 -58C19 -50 9 -46.4 0 -45.6C-10 -45 -18.4 -47.6 -17.4 -55C-15 -66 -10.6 -74 -10 -84Z" c={veil} /><Folds d="M-5 -74C2 -67 10 -68 13 -74M-9 -66C0 -56 12 -58 16 -64M-12 -56C-4 -50 8 -51 14 -55M-7 -88C-9 -80 -9 -72 -12 -64" /><Opening x={5.6} y={-84} skin={skin} veil={veil} turn={8} /></g>
    </> : <>
      <path d="M17 -6H31C37 -5.6 40.6 -3 41 0H17Z" fill="#5B3A26" /><path d="M17 -1.4H41V0H17Z" fill="#2E1D14" />
      <Cloth d="M-12 -28C-13 -40 -4 -44 4 -43.6L22 -43C31 -42.6 34 -37 33.6 -30L35 -5.4C30 -3 22 -3 16.6 -5.4L17.6 -25L-8 -24Z" c={robe} /><Folds d="M8 -39Q18 -37 25 -40M24 -36C27 -26 26 -14 25 -5M18 -25Q22 -30 26 -31" />
      <Cloth d="M-13 -27C-16 -48 -14 -64 -9 -69C-4 -73.4 6 -73 10.6 -68C14.4 -63 14 -46 12.6 -27C4 -23.4 -6 -23.4 -13 -27Z" c={robe} />
      <Cloth d="M-13.4 -27C-16.4 -48 -14.4 -64.4 -9.4 -69.2C-6 -72 -2 -72.4 1.4 -72C-0.6 -58 1.6 -42 4.4 -25C-4 -23.4 -9.6 -24.6 -13.4 -27Z" c={shade} /><Folds d="M-6 -60C-8 -48 -7 -36 -6 -26" /><path d="M5.6 -70L7.4 -52" stroke="#0E1638" strokeOpacity=".2" />
      <g className="nod"><Head x={3.4} y={-84} turn={10} skin={skin} /></g>
      <Cloth d="M-4 -66.6C2 -69 7 -63 8.4 -57L11.6 -49.6L24 -54L27 -47.6L9.4 -40.6C2.6 -42.6 -5 -56 -4 -66.6Z" c={robe} /><Folds d="M8.6 -56Q9 -50 11 -46.6M14 -45.4L17 -49.6" /><Trim d="M23.8 -53.6L26.8 -47.8" c="#C9BFA2" />
    </>}
    <Hand x={38} y={-54} skin={skin} rx={2.6} /><Quran /><Hand x={28.6} y={-51} skin={skin} rx={3.6} ry={2.8} turn={-24} />
  </g>
);

// Walking towards the mosque, seen from behind.
const ManBack = ({ robe, skin, cap = "#FBF8EF", hair = "#2E211F", rug, vest }) => (
  <g>
    <g className="heel"><path d="M-9.4 -9H-3.4L-3.8 -2H-9Z" fill={skin} /><path d="M-10 -3H-3Q-2.4 0.6 -6.4 0.6T-10 -3Z" fill="#4A2F20" /></g><g className="heel other"><path d="M3.4 -9H9.4L9 -2H3.8Z" fill={skin} /><path d="M3 -3H10Q10.4 0.6 6.4 0.6T3 -3Z" fill="#4A2F20" /></g>
    <path d="M-4 -78H4L5 -67H-5Z" fill={skin} />
    <g className="swing"><Cloth d="M-10 -65C-17 -58 -19 -46 -18.6 -34L-12.6 -33.4C-12.4 -44 -9 -50 -7.6 -58Z" c={robe} /><Hand x={-15.6} y={-31.4} skin={skin} rx={2.6} ry={3.4} /></g>
    <g className="swing other"><g transform="scale(-1 1)"><Cloth d="M-10 -65C-17 -58 -19 -46 -18.6 -34L-12.6 -33.4C-12.4 -44 -9 -50 -7.6 -58Z" c={robe} /><Hand x={-15.6} y={-31.4} skin={skin} rx={2.6} ry={3.4} /></g></g>
    <Cloth d="M-12 -62C-10 -68 -4 -70.6 0 -70.6C4 -70.6 10 -68 12 -62C13.6 -44 15 -22 16.4 -7C8 -3.4 -8 -3.4 -16.4 -7C-15 -22 -13.6 -44 -12 -62Z" c={robe} />
    {vest && <Cloth d="M-12.2 -62C-10 -68 -4 -70.8 0 -70.8C4 -70.8 10 -68 12.2 -62C13.4 -52 13.8 -44 14 -36Q0 -32.4 -14 -36C-13.8 -44 -13.4 -52 -12.2 -62Z" c={vest} />}
    <Folds d="M0 -34V-6M-7 -30C-8 -20 -9 -12 -9.6 -6M7 -30C8 -20 9 -12 9.6 -6" /><path d="M-5.4 -70Q0 -67 5.4 -70" fill="none" stroke="#0E1638" strokeOpacity=".25" strokeWidth="1.2" />
    {rug && <g transform="rotate(-8 14 -38)"><rect x="8" y="-54" width="9" height="30" rx="4.5" fill={rug} /><path d="M8 -47H17M8 -31H17" stroke="#F3D58A" strokeWidth="1.6" /></g>}
    <path d="M-7 -84C-7.4 -76 -4.4 -72 0 -72S7.4 -76 7 -84Z" fill={skin} /><path d="M-7.2 -86C-7.6 -78.6 -5 -75.4 0 -75.4S7.6 -78.6 7.2 -86Z" fill={hair} /><ellipse cx="-7.3" cy="-81" rx="1.3" ry="2.1" fill={skin} /><ellipse cx="7.3" cy="-81" rx="1.3" ry="2.1" fill={skin} />
    <path d="M-7.6 -84C-8 -92 -4 -95 0 -95S8 -92 7.6 -84Q0 -81.4 -7.6 -84Z" fill={cap} /><path d="M-7.6 -84Q0 -81.4 7.6 -84V-86.4Q0 -83.8 -7.6 -86.4Z" fill="#0E1638" opacity=".14" />
  </g>
);
const WomanBack = ({ robe, veil }) => (
  <g>
    <g className="heel"><ellipse cx="-6" cy="-2" rx="4" ry="2.4" fill="#33243C" /></g><g className="heel other"><ellipse cx="6" cy="-2" rx="4" ry="2.4" fill="#33243C" /></g>
    <Cloth d="M-13 -58C-16 -38 -20 -18 -22 -5.4C-10 -1.4 10 -1.4 22 -5.4C20 -18 16 -38 13 -58Z" c={robe} /><Folds d="M-6 -34C-8 -22 -10 -12 -11 -3.6M1 -34C1 -22 1.6 -12 2 -3M8 -34C10 -22 12 -12 13 -4" /><Trim d="M-21.4 -7.6C-10 -3.6 10 -3.6 21.4 -7.6" />
    <Cloth d="M-10.6 -82C-10.6 -93 -5 -97 0 -97C5 -97 10.6 -93 10.6 -82C11 -70 17 -56 19 -41C12 -33 -12 -33 -19 -41C-17 -56 -11 -70 -10.6 -82Z" c={veil} /><Folds d="M-8 -78C-3 -72 3 -72 8 -78M-5 -70C-8 -58 -10 -48 -11 -37M3 -70C4 -58 5 -48 5 -36M9 -66C12 -56 13 -48 14 -39" />
  </g>
);
export const Walker = ({ i, from, to, y0, y1, at, size = 1, time = 30, woman, child, ...look }) => (
  <g className="walk" style={{ "--x0": `${from}px`, "--x1": `${to}px`, "--s0": size, "--s1": size * 0.42, "--y0": `${y0}px`, "--y1": `${y1}px`, "--rest": at, animationDuration: `${time}s`, animationDelay: `${-i * 6}s` }}>
    <ellipse cy="0" rx="20" ry="3.4" fill="#0E1638" opacity=".2" />
    <g className="step" style={{ animationDelay: `${-i * 0.4}s` }}>
      {woman ? <WomanBack {...look} /> : <ManBack {...look} />}
      {child && <g transform={`translate(${woman ? 30 : 29} 0) scale(.6)`}>{child.veil ? <WomanBack {...child} /> : <ManBack {...child} />}</g>}
    </g>
  </g>
);

// One person in prayer. Everyone moves together: standing, bowing, standing, prostrating, sitting, prostrating.
const Rug = ({ c }) => <g><path d="M-40 -1H50L56 5H-46Z" fill={c} /><path d="M-36 0.6H47L51 3.6H-40Z" fill="none" stroke="#F3D58A" strokeWidth=".9" /><path d="M-46 5v2.4M-40 5v2.4M-34 5v2.4M44 5v2.4M50 5v2.4M56 5v2.4" stroke="#F3D58A" strokeWidth=".9" /></g>;
export const Praying = ({ x, y, size, woman, robe, veil, skin, vest }) => (
  <g transform={`translate(${x} ${y}) scale(${-size} ${size})`}>
    <Rug c={woman ? "#8C2F4E" : "#17665C"} />
    {woman ? <>
      <g className="stand"><Cloth d="M-12 -58C-16 -38 -19 -18 -21 -1.6C-9 2 11 2 22 -1.6C19 -18 16 -38 13 -58Z" c={robe} /><Folds d="M-5 -30C-7 -20 -9 -10 -10 0M4 -30C5 -20 6 -10 7 0.6M12 -30C14 -20 15 -10 16 -0.4" /><Trim d="M-20.6 -4C-9 -0.4 11 -0.4 21.6 -4" />
        <Cloth d="M-10 -82C-10 -93 -4 -96.5 1 -96.5C7.4 -96.5 12.6 -92 12.6 -82C12.8 -73 16 -62 19 -45C20 -37 10 -31.6 0 -31.6C-10 -31.6 -19.4 -36 -18 -45C-15 -61 -10.6 -72 -10 -82Z" c={veil} /><Folds d="M-5 -72C2 -65 9 -66 12 -72M-9 -63C0 -53 11 -55 15 -61M-13 -50C-8 -42 -6 -38 -6 -33M8 -44C10 -40 11 -37 11 -34" />
        <path d="M-6 -52C0 -56 8 -56 13 -53L13.6 -47C7 -45 0 -45 -5 -47Z" fill={veil} /><path d="M-6 -52C0 -56 8 -56 13 -53L13.6 -47C7 -45 0 -45 -5 -47Z" fill="#0E1638" opacity=".14" /><Hand x={6.6} y={-51} skin={skin} rx={4.2} ry={2.4} turn={6} /><Opening x={4.8} y={-82} skin={skin} veil={veil} turn={6} /></g>
      <g className="bow"><Cloth d="M-16 -44C-18 -28 -19 -14 -20 -1.6C-10 1.8 4 1.8 13 -1.6C12 -14 12 -28 11 -40Z" c={robe} /><Folds d="M-9 -30C-10 -20 -11 -10 -12 0M1 -30C2 -20 3 -10 3.6 0" /><Trim d="M-19.6 -4C-10 -0.6 4 -0.6 12.6 -4" /><Cloth d="M-16 -42C-17 -56 -8 -60 2 -60L20 -60L18 -38C8 -34 -8 -34 -16 -42Z" c={robe} />
        <Cloth d="M5 -60.6C16 -63 30 -62.6 38 -61.6C48 -63 55 -56 54.4 -48.6C54 -42 48 -39 42 -39.6C37 -33 28 -28 17 -26C8 -28 1 -40 2 -50Z" c={veil} /><Folds d="M16 -58C20 -48 20 -38 17 -29M28 -59C32 -50 31 -40 28 -33M39 -59C37 -52 38 -46 41 -41" /><Hand x={14} y={-25.6} skin={skin} /><Opening x={49} y={-47.6} skin={skin} veil={veil} turn={72} s={0.82} /></g>
      <g className="bend"><Cloth d="M-32 -1C-36 -12 -30 -21 -21 -25C-10 -34 4 -32 14 -26L22 -1C6 1.4 -20 1.6 -32 -1Z" c={robe} /><Folds d="M-10 0C-4 -8 -3 -15 -7 -24M-22 -2C-20 -9 -21 -15 -23 -20" /><Trim d="M-34 -5C-31 -2 -28 -1 -24 -0.6" />
        <Cloth d="M0 -31.4C16 -32 36 -27 46 -15C52 -7 51 -0.6 45 0L14 0.6C6 -6 -2 -18 0 -31.4Z" c={veil} /><Folds d="M12 -29C20 -20 22 -10 20 0M26 -26C33 -18 35 -8 33 0" /><Hand x={41} y={-0.6} skin={skin} rx={4} ry={1.7} /><Opening x={47.4} y={-6} skin={skin} veil={veil} turn={100} s={0.5} /></g>
      <g className="sit"><Cloth d="M-20 -1C-24 -13 -18 -21 -9 -22L12 -22C23 -22 31 -17 32 -8.6C32.4 -3.6 29 0 24 0.4L-12 1Z" c={robe} /><Folds d="M10 -14Q20 -14 27 -9M-14 -4Q0 -8 14 -3" /><Trim d="M-20 -3.4C-8 -1 14 -1 29 -3.4" />
        <Cloth d="M-10 -60C-10 -71 -4 -74.5 1 -74.5C7.4 -74.5 12.6 -70 12.6 -60C12.8 -51 17 -41 20 -27C21 -18 10 -12.6 0 -12.6C-10 -12.6 -20 -17 -18.6 -26C-15 -40 -10.6 -50 -10 -60Z" c={veil} /><Folds d="M-5 -50C2 -43 9 -44 12 -50M-9 -41C0 -31 12 -33 16 -39M-12 -28C-9 -22 -8 -18 -8 -14" /><Hand x={19} y={-19.6} skin={skin} rx={3.8} ry={2.2} /><Opening x={4.8} y={-60} skin={skin} veil={veil} turn={12} /></g>
    </> : <>
      <g className="stand"><ellipse cx="-4" cy="-0.6" rx="5.6" ry="2.3" fill={skin} /><ellipse cx="8" cy="0.2" rx="6" ry="2.3" fill={skin} />
        <Cloth d="M-12 -62C-10 -68 -4 -70.4 1 -70.4C6.6 -70.4 11.6 -67.4 13.2 -61C15.4 -50 15 -36 15.8 -22L17.4 -4C8 -0.6 -8 -0.6 -15.4 -4C-14.6 -20 -15.4 -44 -12 -62Z" c={robe} /><Folds d="M-6 -38C-7 -24 -7.6 -12 -8.4 -3M4 -40C5 -26 6 -12 6.6 -2M11 -38C12 -26 12.6 -14 13 -4" />
        {vest && <Cloth d="M-12.4 -62C-10 -68.4 -5 -70.6 0 -70.6C-1 -58 0 -46 2 -36C-4 -34 -10 -34.6 -14 -37C-14.4 -46 -14 -54 -12.4 -62Z" c={vest} />}
        <path d="M-3.6 -70Q1.6 -65.6 6.4 -69.6M2 -67V-54" fill="none" stroke="#0E1638" strokeOpacity=".28" strokeWidth="1.1" />
        <Head x={2} y={-81.6} turn={8} skin={skin} />
        <Cloth d="M-10 -63C-14.6 -54 -11.6 -45.6 -4 -44.6L9.6 -46.4L10 -52.6L-0.6 -52.6C-2.6 -55 -2 -60 -2.6 -65Z" c={robe} /><Folds d="M-8 -56Q-7 -50 -2 -48.4" /><Trim d="M9.8 -52.4L9.6 -46.6" c="#C9BFA2" /><Hand x={12} y={-49.6} skin={skin} rx={3.6} ry={2.7} /></g>
      <g className="bow"><ellipse cx="-4" cy="-0.6" rx="5.6" ry="2.3" fill={skin} /><ellipse cx="5" cy="0.2" rx="6" ry="2.3" fill={skin} />
        <Cloth d="M-14 -44C-16 -28 -14 -14 -14.6 -4C-7 -0.8 5 -0.8 11.6 -4C10.6 -14 11 -28 11 -38Z" c={robe} /><Folds d="M-6 -32C-7 -20 -7 -12 -7.4 -3M4 -32C5 -20 5 -12 5.4 -3" />
        <Cloth d="M-14.6 -42C-15.6 -55 -7 -59.4 2 -59.4C14 -59.8 27 -58.6 33.6 -55.6C38 -52 36.6 -45 31 -43.4C20 -40.6 10 -37.6 6 -35.4C0 -33.6 -10 -35.6 -14.6 -42Z" c={vest || robe} /><Folds d="M-4 -56C2 -50 4 -44 4 -38M12 -57Q17 -50 16 -42" />
        <Head x={43} y={-50.6} turn={82} skin={skin} /><Cloth d="M23 -54C30.6 -54.6 33 -48 29.6 -43.6L14.4 -22.6L8.6 -26.4L19 -45Z" c={robe} /><Hand x={10.6} y={-22.4} skin={skin} rx={3} ry={3.4} turn={30} /></g>
      <g className="bend"><ellipse cx="-32" cy="-3" rx="3.4" ry="3.6" fill={skin} /><Cloth d="M-31 -1C-35 -12 -29 -20 -20.6 -24.4C-10 -33.4 4 -32.4 14 -26.6C24 -20.6 31 -15 34 -8.6C34.6 -4 31 -2 26 -2L-8 0.8C-16 1.6 -26 1.2 -31 -1Z" c={vest || robe} /><Cloth d="M-31 -1C-35 -12 -29 -20 -20.6 -24.4C-15 -28.6 -9 -30.6 -3 -30.6C-1 -20 -4 -10 -10 0.9C-18 1.5 -26 1.2 -31 -1Z" c={robe} /><Folds d="M-20 -1C-17 -8 -18 -14 -21 -20M8 -28Q14 -18 12 -4" />
        <Head x={42} y={-10.4} turn={116} skin={skin} /><Cloth d="M20 -21.6C27 -18.6 31.6 -11.6 35.4 -3.4L29 -0.8C25 -8 19.6 -11.6 16.6 -15.6Z" c={robe} /><Hand x={35.6} y={-1.2} skin={skin} rx={4.4} ry={1.9} /></g>
      <g className="sit"><ellipse cx="-19" cy="-2.4" rx="4" ry="2.8" fill={skin} /><Cloth d="M-18 -1C-22 -12.6 -17 -20 -9 -21L10 -22C21 -22 29 -17.6 30 -9C30.4 -4 27.6 -0.4 22.6 0L-10 0.8Z" c={robe} /><Folds d="M8 -15Q18 -15 25 -10M-10 -4Q2 -7 12 -3" />
        <Cloth d="M-12.6 -17C-13.6 -32 -12.6 -44 -8.6 -48C-3 -51.6 5.6 -51.6 10 -47.4C13.6 -43 13.6 -30 12.4 -17C4 -13.6 -6 -13.6 -12.6 -17Z" c={robe} />{vest && <Cloth d="M-12.8 -17C-13.8 -32 -12.8 -44 -8.8 -48.2C-5.4 -51 -2 -51.4 1.4 -51.2C0 -40 1 -28 3 -14.6C-3 -13.6 -9 -14.6 -12.8 -17Z" c={vest} />}
        <Head x={2.6} y={-62.4} turn={14} skin={skin} /><Cloth d="M-5 -46C1 -47.6 4.6 -43 5.6 -38L7.8 -28.6L18.4 -24.4L17 -18L3 -21C-3 -28 -7 -38 -5 -46Z" c={robe} /><Hand x={20.4} y={-20.6} skin={skin} rx={3.6} ry={2.4} turn={14} /></g>
    </>}
  </g>
);
