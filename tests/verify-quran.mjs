// Checks every ayah and every Mushaf page the app can show, end to end.
//   node tests/verify-quran.mjs                      runs the API code directly
//   node tests/verify-quran.mjs https://example.com  checks a deployed site
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { AYAH_COUNTS } = require("../lib/quran-meta.js");
const base = process.argv[2]?.replace(/\/$/, "");
const handler = base ? null : require("../api/quran.js");

async function call(query) {
  if (base) {
    const r = await fetch(`${base}/api/quran?${new URLSearchParams(query)}`);
    if (!r.ok) throw new Error(`${JSON.stringify(query)}: ${r.status}`);
    return r.json();
  }
  let status, body;
  const res = { setHeader() {}, status(s) { status = s; return this; }, json(b) { body = b; return this; } };
  await handler({ method: "GET", query }, res);
  if (status !== 200) throw new Error(`${JSON.stringify(query)}: ${status}`);
  return body;
}
async function each(items, fn, size = 5) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: size }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k]); }
  }));
  return out;
}
const upTo = (n) => Array.from({ length: n }, (_, i) => String(i + 1));
let failed = 0;
const check = (name, ok, detail = "") => { if (!ok) failed++; console.log(ok ? "PASS" : "FAIL", name, detail); };

const allKeys = AYAH_COUNTS.flatMap((n, s) => upTo(n).map((a) => `${s + 1}:${a}`));
const surahs = await each(upTo(114), (surah) => call({ surah }));
const verses = surahs.flatMap((s) => s.verses);
check("all 6,236 ayat, in order", JSON.stringify(verses.map((v) => v.key)) === JSON.stringify(allKeys), verses.length);
check("no leftover ayah numbers", verses.every((v) => !/[٠-٩0-9]/.test(v.text)));
check("no signs from other encodings (black circle)", verses.every((v) => !/[\u06DF\u06D9\u25CC\uFFFD]/.test(v.text)));
check("15 sajdah ayat", verses.filter((v) => v.sajdah).length === 15);

const pages = await each(upTo(604), (page) => call({ page }));
const words = pages.flatMap((p) => p.rows.filter((r) => r.type === "words").flatMap((r) => r.words));
const rows = pages.flatMap((p) => p.rows);
check("604 pages with full line counts", pages.length === 604 && pages.every((p) => p.rows.length === (p.page <= 2 ? 8 : 15)));
check("every ayah starts once, in order", JSON.stringify(words.filter((w) => w.first).map((w) => w.key)) === JSON.stringify(allKeys));
check("every ayah ends once, in order", JSON.stringify(words.filter((w) => w.end).map((w) => w.key)) === JSON.stringify(allKeys));
check("114 surah headings, in order", rows.filter((r) => r.type === "header").map((r) => r.surah).join() === upTo(114).join());
check("112 Bismillah lines (not surahs 1 and 9)", rows.filter((r) => r.type === "bismillah").length === 112);

// Independent second source: Tanzil text via alquran.cloud, compared after removing
// differences that are only in how the two projects store the same written sign.
const other = (await (await fetch("https://api.alquran.cloud/v1/quran/quran-uthmani")).json()).data.surahs
  .flatMap((s) => s.ayahs.map((a) => {
    const t = a.text.replace("\uFEFF", "").trim();
    return a.numberInSurah === 1 && s.number !== 1 && s.number !== 9 ? t.split(" ").slice(4).join(" ") : t;
  }));
const common = (s) => s
  .replace(/[\s\u00A0\u0640\u06D6-\u06DB\u06DE\u06E9\u0654\u0655\u0621]/g, "")
  .replace(/[أإآ]/g, "ا").replace(/[ئي]/g, "ى").replace(/ؤ/g, "و").replace(/\u06E7/g, "\u06E6")
  .replace(/[\u064B-\u065F\u0670\u06DC-\u06EDA-Z]+/g, (m) => [...m].sort().join(""));
const kingFahd = (s) => common(s.replace(/\u06E4/g, "").replace(/\u0623\u0653/g, "\u064E\u0627")
  .replace(/\u06E1/g, "S").replace(/\u0652/g, "Z").replace(/\u0657/g, "A").replace(/\u065E/g, "B").replace(/\u0656/g, "C"));
const tanzil = (s) => common(s.replace(/\u0652/g, "S").replace(/\u06DF/g, "Z")
  .replace(/\u064B\u06ED/g, "A").replace(/\u064C\u06ED/g, "B").replace(/\u064D\u06E2/g, "C")
  .replace(/\u064B\u06E2/g, "\u064E\u06E2").replace(/\u064C\u06E2/g, "\u064F\u06E2").replace(/\u064D\u06ED/g, "\u0650\u06ED"));
const differ = verses.filter((v, i) => kingFahd(v.text) !== tanzil(other[i])).map((v) => v.key);
check("letters and vowels match second source (5 known edition differences)", differ.join() === "12:11,12:39,12:41,17:7,52:37", differ.join());

console.log(failed ? `${failed} check(s) FAILED` : "All checks passed");
process.exit(failed ? 1 : 0);
