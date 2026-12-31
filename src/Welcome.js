import { useEffect, useState } from "react";
import { BISMILLAH } from "./data";
import { star } from "./geometry";

/* The first page: in loving memory of Sarwat Baig, رحمه الله.
   Lamps are lit one by one above his name. Below, trees stand beside running water, like a charity
   that goes on giving, and small lights keep rising from them. Nothing is drawn behind the Quran's words. */

const Stars = () => <svg className="memorial-stars" aria-hidden="true">{Array.from({ length: 60 }, (_, i) => <circle key={i} className="twinkle" cx={`${(i * i * 7.3 + i * 31 + 4) % 100}%`} cy={`${(i * i * 3.1 + i * 17 + 6) % 100}%`} r={0.8 + (i % 3) * 0.4} fill="#fff" style={{ animationDelay: `${-(i % 9) * 0.7}s` }} />)}</svg>;

const Lamps = () => (
  <svg className="memorial-lamps" viewBox="0 0 400 190" aria-hidden="true">
    <defs>
      <radialGradient id="lamp-glow"><stop offset="0" stopColor="#FFE3A0" stopOpacity=".85" /><stop offset=".3" stopColor="#FFC65C" stopOpacity=".32" /><stop offset="1" stopColor="#FFC65C" stopOpacity="0" /></radialGradient>
      <linearGradient id="lamp-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF6DA" /><stop offset="1" stopColor="#FFBE4D" /></linearGradient>
    </defs>
    {[[92, 78, 0.82, 1.15], [200, 112, 1.12, 0.5], [308, 78, 0.82, 1.55]].map(([x, y, z, wait], i) => (
      <g key={x} transform={`translate(${x} 0)`}><g className="hang" style={{ animationDelay: `${-i * 2.3}s` }}>
        <path d={`M0 -10V${y - 26 * z}`} stroke="#D9A441" strokeWidth="1.2" />
        <g transform={`translate(0 ${y}) scale(${z})`}>
          <circle className="kindle" cy="14" r="64" fill="url(#lamp-glow)" style={{ animationDelay: `${wait}s, ${wait + 1.6}s` }} />
          <path d="M0 -26L-14 6M0 -26L14 6M0 -26V-6" stroke="#D9A441" strokeWidth="1.1" fill="none" /><circle cy="-26" r="2.4" fill="#F0C66E" />
          <path d="M-13 -8H13L7 6C19 10 21 27 9 35L12 42H-12L-9 35C-21 27 -19 10 -7 6Z" fill="#35509E" stroke="#E8BD63" strokeWidth="1.5" strokeLinejoin="round" />
          <path className="kindle" d="M-13 -8H13L7 6C19 10 21 27 9 35L12 42H-12L-9 35C-21 27 -19 10 -7 6Z" fill="url(#lamp-glass)" style={{ animationDelay: `${wait}s, ${wait + 1.6}s` }} />
          <path d="M-13 -8H13M-7 6H7M-9 35H9M-12 42H12" stroke="#C98B2B" strokeWidth="1.8" strokeLinecap="round" /><path d={star(0, 20, 7.5)} fill="none" stroke="#B9782A" strokeWidth="1.1" />
        </g>
      </g></g>
    ))}
  </svg>
);

const LIGHTS = [[-44, -62], [-26, -84], [-6, -98], [18, -90], [40, -70], [-52, -40], [-18, -58], [10, -66], [32, -46], [52, -44], [-34, -30], [-2, -40]];
const Tree = ({ x, y, z, wait }) => (
  <g transform={`translate(${x} ${y}) scale(${z})`}>
    <path d="M-9 6C-5 -12 -7 -26 -5 -40L-24 -58L-20 -61L-3 -47L0 -76H4L5 -46L22 -62L26 -58L8 -38C7 -24 6 -10 12 6Z" fill="#3A2C50" />
    <g className="sway" style={{ animationDelay: `${wait}s` }}>
      <path d="M-62 -34C-74 -46 -64 -64 -50 -64C-52 -84 -32 -94 -20 -88C-14 -110 16 -110 22 -92C40 -98 56 -84 50 -68C68 -66 74 -46 60 -34C50 -22 30 -24 22 -32C10 -22 -12 -22 -20 -32C-32 -22 -52 -22 -62 -34Z" fill="#1E5C6E" />
      <path d="M-46 -52C-42 -72 -26 -78 -16 -74C-10 -92 12 -94 18 -80C32 -84 42 -76 42 -66C28 -72 18 -66 12 -58C0 -68 -16 -64 -22 -54C-30 -60 -40 -58 -46 -52Z" fill="#2F8089" opacity=".75" />
      {LIGHTS.map(([a, b], i) => <circle key={i} className="twinkle" cx={a} cy={b} r={i % 3 ? 2 : 2.8} fill={i % 4 ? "#FFD980" : "#FFF3CF"} style={{ animationDelay: `${-i * 0.8}s` }} />)}
    </g>
  </g>
);
const Garden = () => (
  <svg className="memorial-garden" viewBox="0 0 600 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE7AE" /><stop offset=".3" stopColor="#7FA6E6" /><stop offset="1" stopColor="#2F54B4" /></linearGradient></defs>
    <path d="M0 112Q90 66 190 102Q300 60 410 100Q510 68 600 110V220H0Z" fill="#2B4298" opacity=".7" /><path d="M0 132Q150 102 300 122Q450 102 600 132V220H0Z" fill="#1D3380" />
    <path d="M294 121C318 138 262 148 286 164C312 180 232 196 214 222H400C396 196 344 184 338 166C332 148 330 138 306 121Z" fill="url(#water)" />
    <path d="M0 146Q130 120 276 150C262 156 268 166 268 174C262 190 226 200 212 222H0Z" fill="#1B4A66" /><path d="M600 146Q470 120 326 148C338 156 336 166 344 176C358 190 394 200 402 222H600Z" fill="#1B4A66" />
    {[[290, 136, 16], [288, 152, 26], [290, 168, 30], [276, 184, 48], [262, 200, 60], [306, 208, 54]].map(([x, y, l], i) => <path key={i} className="shine" d={`M${x} ${y}h${l}`} stroke="#FFF4D2" strokeWidth="1.8" strokeLinecap="round" style={{ animationDelay: `${-i * 0.9}s` }} />)}
    <Tree x={58} y={150} z={0.8} wait={-2} /><Tree x={542} y={150} z={0.8} wait={-5} /><Tree x={148} y={172} z={1.02} wait={0} /><Tree x={452} y={172} z={1.02} wait={-3.4} />
    {[[196, 196], [178, 206], [232, 178], [116, 200], [404, 192], [424, 206], [372, 176], [488, 200], [92, 210], [510, 212]].map(([x, y], i) => <g key={i} className="sprig" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${-i * 0.6}s` }}><path d={`M${x} ${y}v-11`} stroke="#4FA98F" strokeWidth="1.6" />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={x} cy={y - 16} rx="2" ry="3.6" fill={i % 2 ? "#FFF6E0" : "#F6B9C6"} transform={`rotate(${a} ${x} ${y - 13})`} />)}<circle cx={x} cy={y - 13} r="1.7" fill="#F2B437" /></g>)}
    {[[112, 0], [128, 4], [104, 8], [488, 2], [472, 6], [496, 10], [70, 5], [530, 9]].map(([x, d]) => <circle key={x} className="rise" cx={x} cy="96" r="2.2" fill="#FFE7AE" style={{ animationDelay: `${-d}s` }} />)}
  </svg>
);

export default function Welcome({ again, onDone }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const leave = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) onDone();
    else { setLeaving(true); setTimeout(onDone, 620); }
  };
  return (
    <main className={leaving ? "memorial leaving" : "memorial"}>
      <Stars />
      <div className="memorial-arch" aria-hidden="true"><Lamps /><Garden /></div>
      <div className="memorial-in">
        <div lang="ar" className="quran">{BISMILLAH}</div>
        <p className="arabic-old" lang="ar">إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ</p>
        <p>This app is built as a sadaqah jariyah in loving memory of</p>
        <h1>Sarwat Baig</h1>
        <p className="arabic-old mercy" lang="ar">رحمه الله</p>
        <svg className="memorial-rule" viewBox="-90 -10 180 20" aria-hidden="true"><path d="M-84 0H-16M16 0H84" stroke="currentColor" strokeWidth="1" /><path d={star(0, 0, 8)} fill="currentColor" /></svg>
        <p>May Allah grant him the highest ranks in Jannah. Every ayah read, every heart healed, every word memorized through this app, may the reward reach him.</p>
        <blockquote>
          “When a person dies, their deeds come to an end except for three: ongoing charity, beneficial knowledge, or a righteous child who prays for them.”
          <footer>Prophet Muhammad ﷺ, Sahih Muslim 1631</footer>
        </blockquote>
        <button className="button strong" onClick={leave}>{again ? "Return to Noor" : "Open Noor"}</button>
      </div>
    </main>
  );
}
