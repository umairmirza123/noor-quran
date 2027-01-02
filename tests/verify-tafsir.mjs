// Checks the tafsir for every ayah, end to end.
//   node tests/verify-tafsir.mjs                      runs the API code directly
//   node tests/verify-tafsir.mjs https://example.com  checks a deployed site
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { AYAH_COUNTS } = require("../lib/quran-meta.js");
const { PASSAGE } = require("../lib/tafsir.js");
const base = process.argv[2]?.replace(/\/$/, "");
const handler = base ? null : require("../api/quran.js");

async function call(query) {
  if (base) {
    let r;
    for (let i = 0; i < 3; i++) { r = await fetch(`${base}/api/quran?${new URLSearchParams(query)}`); if (r.ok) return r.json(); }
    throw new Error(`${JSON.stringify(query)}: ${r.status}`);
  }
  let status, body;
  const res = { setHeader() {}, status(s) { status = s; return this; }, json(b) { body = b; return this; } };
  await handler({ method: "GET", query }, res);
  if (status !== 200) throw new Error(`${JSON.stringify(query)}: ${status}`);
  return body;
}
async function each(items, fn, size = 10) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: size }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}
let failed = 0;
const check = (name, ok, note = "") => { if (!ok) failed++; console.log(ok ? "PASS" : "FAIL", name, note); };

const keys = AYAH_COUNTS.flatMap((n, s) => Array.from({ length: n }, (_, a) => `${s + 1}:${a + 1}`));
const quran = {};
await each(AYAH_COUNTS.map((_, i) => String(i + 1)), async (s) => { for (const v of (await call({ surah: s })).verses) quran[v.key] = v.text.replace(/[\s\u00a0]+/g, " "); }, 5);
const wholeText = Object.values(quran).join("\n");

// Locally every ayah is asked for; on a live site one ayah per passage plus its last ayah.
const ask = base ? keys.filter((k) => PASSAGE[k].first === k || PASSAGE[k].last === k) : keys;
const results = await each(ask, (k) => call({ tafsir: k }));
const wrong = ask.filter((k, i) => results[i].first !== PASSAGE[k].first || results[i].last !== PASSAGE[k].last);
check(`tafsir opens for all ${ask.length} ayat asked, in the right passage`, !wrong.length, wrong.slice(0, 5).join());

const badTop = ask.filter((k, i) => {
  const r = results[i], at = keys.indexOf(r.first), want = keys.slice(at, keys.indexOf(r.last) + 1);
  return !want.includes(k) || r.ayat.map((v) => v.key).join() !== want.join() || r.ayat.some((v) => v.text.replace(/[\s\u00a0]+/g, " ") !== quran[v.key]);
});
check("every passage opens with its full ayat, including the one asked for", !badTop.length, badTop.slice(0, 5).join());

const passages = results.filter((r, i) => r.first === ask[i]);
check("1,896 passages", passages.length === 1896, passages.length);
const surah = (k) => k.split(":")[0];
const crossing = passages.filter((p) => surah(p.first) !== surah(p.last)).map((p) => p.first);
check("no explanation is shared by two surahs", !crossing.length, crossing.join());
// Without Quran Foundation credentials, 105 links to Quran.com instead.
const linked = passages.filter((p) => p.readAt).map((p) => surah(p.first));
if (linked.length) console.log("  not in the app yet, linked instead: surah", linked.join());
const silent = AYAH_COUNTS.map((_, i) => String(i + 1)).filter((s) => !linked.includes(s) && !passages.some((p) => surah(p.first) === s && p.blocks.some((b) => b.here)));
check("the explanation of every surah quotes that surah", !silent.length, silent.join());
const blocks = passages.flatMap((p) => p.blocks.map((b) => ({ ...b, at: p.first })));
const lines = blocks.filter((b) => b.type === "quran").flatMap((b) => b.lines.map((l) => ({ l, at: b.at })));
const unknown = lines.filter(({ l }) => !l || !wholeText.includes(l));
check(`all ${lines.length} lines of quoted Quran are in the verified text`, !unknown.length, unknown.slice(0, 5).map((x) => x.at).join());
const badLabel = blocks.filter((b) => b.refs && !b.lines.every((l) => b.refs.some((k) => quran[k].includes(l.replace(/[\s\u00a0]+/g, " ")))));
check("every quotation label names an ayah that contains those words", !badLabel.length, badLabel.slice(0, 5).map((b) => b.at).join());
const badHere = blocks.filter((b) => b.refs && b.here !== b.refs.every((k) => PASSAGE[k].first === b.at));
check("quotations from the explained ayat are told apart from others", !badHere.length, badHere.length);
const fixed = blocks.filter((b) => b.corrected);
check("the misprint at 2:2 is corrected to 32:1-2", fixed.length === 1 && fixed[0].at === "2:2" && fixed[0].refs.join() === "32:1,32:2", fixed.length);
check("no source HTML or unmatched Arabic reaches the app",
  !blocks.some((b) => b.raw || (b.text && /<\/?[a-z][^>]*>|&[a-z]+;/i.test(b.text)) || (/^(p|h)$/.test(b.type) && /[\u0621-\u064a]/.test(b.text))));
const gaps = blocks.filter((b) => b.text && /\b(Prophet|Messenger|Muhammad) [,.;:?!)\]](?! *may Allah.s peace)/.test(b.text));
check("no gap where the blessing on the Prophet was lost", !gaps.length, gaps.slice(0, 5).map((b) => b.at).join());
check("the blessing is never written twice", !blocks.some((b) => b.text && /\ufdfa[ ,]*\ufdfa/.test(b.text)));
const noEnglish = passages.filter((p) => !p.readAt && !p.blocks.some((b) => b.type === "p")).map((p) => p.first).join();
check("English text everywhere except the 2 passages the source is missing", noEnglish === "60:7,68:17", noEnglish);

// Independent check: the tafsir often prints "(68:11)" after a quotation. It should be the
// ayah we matched. The source misprints a few of these, so 97% is the pass mark.
const plain = (x) => x.replace(/[^\u0621-\u064a\u0671]/g, "");
let refs = 0, agree = 0;
for (const p of passages) p.blocks.forEach((b, i) => {
  const next = p.blocks[i + 1];
  const m = b.type === "quran" && next?.type === "p" && /^\([^()]*(?:\([^()]*\)[^()]*)*\)\.?\s*[[(](\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?[\])]/.exec(next.text);
  if (!m) return;
  refs++;
  const to = +(m[3] || m[2]);
  let text = ""; for (let a = +m[2]; a <= to; a++) text += plain(quran[`${m[1]}:${a}`] || "");
  if (b.lines.some((l) => text.includes(plain(l)))) agree++;
});
check("quotations agree with the references the tafsir prints", refs > 2000 && agree / refs >= 0.97, `${agree} of ${refs}`);

console.log(`  labels: ${blocks.filter((b) => b.here).length} from the ayah explained, ${blocks.filter((b) => b.refs && !b.here).length} from elsewhere, ${blocks.filter((b) => b.type === "quran" && !b.refs).length} unnamed`);
const count = (t) => blocks.filter((b) => b.type === t).length;
const shown = count("quran"), hidden = count("omitted");
check("at least 95% of Arabic quotations can be shown", shown / (shown + hidden) >= 0.95, `${shown} shown, ${hidden} English only`);
console.log(failed ? `${failed} check(s) FAILED` : "All checks passed");
process.exit(failed ? 1 : 0);
