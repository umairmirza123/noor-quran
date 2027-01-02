import { go } from "./hooks";
import { Icon } from "./ui";
import { star, weave } from "./geometry";
import { FamilyCard } from "./Family";

// Sections that are being prepared. The home page shows them under "Coming to Noor", and each has its own page.
// No people, prophets or film scenes are drawn here: a desert road for the Seerah, two books on a shelf for hadith.

const BOOKS = [
  { id: "bukhari", en: "Sahih al-Bukhari", by: "Imam al-Bukhari", ar: ["صحيح", "البخاري"], k: 8, step: 3, c: "#0F6352", dark: "#0A4A3D", light: "#3FA98E" },
  { id: "muslim", en: "Sahih Muslim", by: "Imam Muslim", ar: ["صحيح", "مسلم"], k: 12, step: 5, c: "#8A2A4A", dark: "#671C35", light: "#D06A8A" },
];
const heart = (r, k) => star(0, 0, r, k, 0.88);
const Soon = () => <span className="soon">Coming soon</span>;
const Blessing = () => <span className="blessing">ﷺ</span>;

// The pointed arch both pages look through.
const ARCH = "M8 284V134C8 80 92 50 137 8c45 42 129 72 129 126v150z";
const Arch = ({ label, children }) => (
  <svg className="coming-arch" viewBox="0 0 274 292" role="img" aria-label={label}>
    <defs><clipPath id="coming-arch"><path d={ARCH} /></clipPath></defs>
    <g clipPath="url(#coming-arch)">{children}</g>
    <path d={ARCH} className="arch-rim" /><path d={ARCH} className="arch-gold" />
  </svg>
);

const Dusk = ({ id }) => <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#15225C" /><stop offset=".52" stopColor="#4A4A9C" /><stop offset=".8" stopColor="#F0A35E" /></linearGradient>;
const Stars = ({ at }) => <g fill="#fff">{at.map(([x, y, r = 1.1], i) => <circle key={i} className="star" cx={x} cy={y} r={r} style={{ animationDelay: `${-i * 0.7}s` }} />)}</g>;
const Palm = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><g className="sway" stroke="#24142F" strokeWidth="4" fill="none" strokeLinecap="round">
    <path d="M0 46Q-4 22 2 0M2 0q-14-8-23 5M2 0q-10-15-21-13M2 0q0-15 10-20M2 0q13-11 24-2M2 0q12 1 19 13" />
  </g></g>
);

const SeerahScene = () => (
  <>
    <defs><Dusk id="seerah-sky" /></defs>
    <rect width="274" height="292" fill="url(#seerah-sky)" />
    <Stars at={[[137, 46, 1.4], [110, 74], [166, 70, 1.3], [72, 106], [138, 98], [204, 104, 1.3], [100, 126], [178, 126], [234, 132], [40, 138]]} />
    <path d="M0 196L42 160l26 16 40-38 38 34 24-14 36 25 26-18 42 30v70H0z" fill="#4C3F86" />
    <path d="M0 216q72-25 143-7t131-13v50H0z" fill="#8A4A55" />
    <path d="M0 240q84-22 155-4t119-9v70H0z" fill="#6B3550" />
    <path d="M0 266q96-18 179-2t95-5v40H0z" fill="#44223F" />
    <path d="M62 294C134 278 176 270 148 257C129 247 153 240 150 227L154 227C158 240 139 247 164 257C210 274 174 285 146 294Z" fill="#F3C48B" opacity=".85" />
    <Palm x={217} y={214} /><Palm x={247} y={238} s={0.68} />
  </>
);

// Arabic books open from the right, so the spine is on the right.
const Book = ({ x, b }) => (
  <g transform={`translate(${x} 120)`}>
    <g transform="translate(90 0) scale(-1 1)">
      <path d="M6 128h86l8 6H-4z" fill="#1A0E08" opacity=".45" />
      <path d="M80 3h10v122H80z" fill="#F3E3BE" /><path d="M83 3v122M86 3v122" stroke="#CDB483" strokeWidth=".8" />
      <path d="M0 4q0-4 4-4h78v128H4q-4 0-4-4z" fill={b.c} /><path d="M0 4q0-4 4-4h5v128H4q-4 0-4-4z" fill={b.dark} /><path d="M11.5 0v128" stroke={b.light} opacity=".5" />
      <g fill="none" stroke="#E8BC5E">
        <rect x="16" y="6" width="60" height="116" rx="4" strokeWidth="1.3" /><rect x="19" y="9" width="54" height="110" rx="2.5" strokeWidth=".7" opacity=".7" />
        <path d="M19 25Q35 25 35 9M73 25Q57 25 57 9M19 103Q35 103 35 119M73 103Q57 103 57 119" strokeWidth=".9" />
        <path d={heart(24.8, b.k)} transform="translate(46 64)" strokeWidth="1.4" fill={b.dark} />
      </g>
    </g>
    {b.ar.map((w, i) => <text key={w} x="44" y={60 + i * 15} className="book-title" lang="ar">{w}</text>)}
  </g>
);

const HadithScene = () => (
  <>
    <defs>
      <linearGradient id="hadith-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0D1C47" /><stop offset=".55" stopColor="#1D3A6B" /><stop offset="1" stopColor="#3A3A5E" /></linearGradient>
      <radialGradient id="hadith-glow"><stop offset="0" stopColor="#FFE2A0" stopOpacity=".95" /><stop offset=".3" stopColor="#FFC867" stopOpacity=".5" /><stop offset="1" stopColor="#FFB14A" stopOpacity="0" /></radialGradient>
      <linearGradient id="hadith-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8C5527" /><stop offset="1" stopColor="#4B2812" /></linearGradient>
      <pattern id="hadith-tiles" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="translate(5 0)"><g fill="none" stroke="#E8BC5E"><path d={star(22, 22, 15)} /><circle cx="22" cy="22" r="6" strokeWidth=".8" /><path d="M5 0A5 5 0 0 1 0 5M39 0A5 5 0 0 0 44 5M0 39A5 5 0 0 1 5 44M44 39A5 5 0 0 0 39 44" /></g></pattern>
    </defs>
    <rect width="274" height="292" fill="url(#hadith-wall)" /><rect width="274" height="250" fill="url(#hadith-tiles)" opacity=".2" />
    <circle className="glow" cx="137" cy="82" r="150" fill="url(#hadith-glow)" />
    <g transform="translate(137 0)" stroke="#C98A2B" strokeWidth="1.5">
      <path d="M0 8v40M-11 62L0 46l11 16" stroke="#E8BC5E" fill="none" />
      <path d="M-12 62h24l-5 11q16 6 15 20-2 14-15 18h-14q-13-4-15-18-1-14 15-20z" fill="#FFE9B5" />
      <path d="M-21 88q21 7 42 0M-7 73h14M-9 111h18l3 5h-24z" fill="#D9A441" />
      <path d={star(0, 86, 7.5)} fill="#E59A2E" stroke="none" />
    </g>
    <rect y="246" width="274" height="9" fill="#B87A3C" /><rect y="255" width="274" height="40" fill="url(#hadith-wood)" /><path d="M0 246h274" stroke="#F0C078" strokeWidth="1.5" />
    {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${14 + i * 36.5} 284q0-20 14-20t14 20`} fill="#3A1E0D" stroke="#C08645" strokeWidth="1.2" />)}
    <Book x={42} b={BOOKS[0]} /><Book x={141} b={BOOKS[1]} />
    <path d="M238 246v-9q-4-2-4-7 0-6 10-6t10 6q0 5-4 7v9z" fill="#21406F" stroke="#E8BC5E" /><path d="M245 226L257 186" stroke="#D9A766" strokeWidth="2.6" strokeLinecap="round" />
    <rect x="12" y="236" width="25" height="10" rx="1.5" fill="#2F5C8F" /><rect x="14" y="227" width="21" height="9" rx="1.5" fill="#B9762D" /><path d="M12 241h25M14 231.5h21" stroke="#F3E3BE" strokeWidth="1.4" />
  </>
);

// Going back returns to the place on the home page these pages were opened from.
const home = () => { go(""); [60, 700].forEach((t) => setTimeout(() => document.querySelector(".coming")?.scrollIntoView({ block: "center" }), t)); };
const Back = () => <button className="back-link" onClick={home}><Icon name="back" />Today</button>;

export const Seerah = () => (
  <div className="column page coming-page">
    <Back />
    <Arch label="A desert road winding through mountains at dusk, with two palm trees and no people"><SeerahScene /></Arch>
    <h1>The Seerah</h1>
    <p className="lead">The life of the Prophet Muhammad{"\u00a0"}<Blessing />, told in short animated films.</p>
    <Soon />
    <FamilyCard from="seerah" />
    <div className="coming-card">
      <h2>Made with care</h2>
      <p>The prophets, the Prophet's family and his Companions are never pictured. Each film shows its sources, and opens here only after a scholar has approved it.</p>
    </div>
  </div>
);

export const Hadith = () => (
  <div className="column page coming-page">
    <Back />
    <Arch label="Two gilded books, Sahih al-Bukhari and Sahih Muslim, standing on a carved shelf under a glowing mosque lamp"><HadithScene /></Arch>
    <h1>Hadith</h1>
    <p className="lead">The words and ways of the Prophet{"\u00a0"}<Blessing />, from the two collections scholars trust most.</p>
    <Soon />
    <ul className="coming-card coming-books">
      {BOOKS.map((b) => (
        <li key={b.id}>
          <svg viewBox="-24 -24 48 48" aria-hidden="true"><path d={heart(23, b.k)} fill={b.c} /><path d="M0 -6.5C-2.5 -8.5 -6 -9 -10 -8.5V7c4-.5 7.500 0 10 2 2.500-2 6-2.500 10-2V-8.500C6 -9 2.500 -8.500 0 -6.500zV9" fill="none" stroke="#FFF3D2" strokeWidth="1.7" strokeLinejoin="round" /></svg>
          <span><strong>{b.en}</strong><small>{b.by}</small></span>
          <span lang="ar" className="arabic-name">{b.ar.join(" ")}</span>
        </li>
      ))}
    </ul>
    <p className="coming-note">Arabic beside English, with a number on every hadith so that you can check it.</p>
  </div>
);

export const ComingToNoor = () => (
  <section className="coming column">
    <FamilyCard from="" />
    <h2>Coming to Noor</h2>
    <p>New sections we are working on.</p>
    <button className="seerah-card" onClick={() => go("seerah")}>
      <svg viewBox="0 0 350 158" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
        <defs><Dusk id="card-sky" /></defs>
        <rect width="350" height="158" fill="url(#card-sky)" />
        <Stars at={[[196, 24], [228, 44], [256, 18, 1.3], [288, 38], [318, 20, 1.2], [334, 56], [302, 64]]} />
        <path d="M140 118L186 82l26 16 40-34 36 30 24-12 38 28v50H140z" fill="#4C3F86" /><path d="M0 126q70-30 160-8t190-14v54H0z" fill="#8A4A55" /><path d="M0 142q90-22 190-4t160-10v30H0z" fill="#5A2F48" />
        <path d="M196 158C232 151 252 146 237 139C226 133 240 129 239 121L241.500 121C244 129 234 133 248 139C272 148 254 153 244 158Z" fill="#F3C48B" opacity=".85" />
        <Palm x={300} y={98} />
      </svg>
      <span><strong>The Seerah</strong><span>The life of the Prophet{"\u00a0"}<Blessing /> in short films</span><Soon /></span>
    </button>
    <div className="covers">
      {BOOKS.map((b) => (
        <button key={b.id} className="cover" style={{ "--c": b.c, "--spine": b.dark }} onClick={() => go("hadith")}>
          <span className="cover-star" lang="ar">
            <svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="86" /><path d={weave(80, b.k, b.step)} opacity=".7" /><path d={heart(62, b.k)} className="cover-heart" /></svg>
            <span>{b.ar[0]}<br />{b.ar[1]}</span>
          </span>
          <strong>{b.en}</strong>
          <small>Coming soon</small>
        </button>
      ))}
    </div>
  </section>
);
