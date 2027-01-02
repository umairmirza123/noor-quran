// Turns Quran.com's Tafsir Ibn Kathir (Abridged) into plain blocks for the app.
// Its Arabic Quran quotations use an old encoding with typing mistakes, so they are never
// shown. Each one is found in the verified King Fahd text, and those words are shown
// instead. No match = English only.
const { AYAH_COUNTS } = require("./quran-meta");

// How many ayat each passage explains, in Quran order (base 36, one digit per passage).
const PASSAGE_LENGTHS =
  "1111111111111121212122221211131212221211231212111221421321213111121325221231121122113132112321121222" +
  "3141132223123211111411111131421211112212221211111112331111311111111131132312411124232222323212222143" +
  "3434514621122342132222635332477552364754235132132411222411133111113313243211425423224421241125674134" +
  "1141242325335122121111532217533341233325312242452142432131243233555542436455334136472232112221212222" +
  "1112121112311111221113111221113113421113213221131113122222222122425361212122312412132222264324222112" +
  "2222121141313133111121111128221121342422141112113223112232123123332112211111131312423222211211132112" +
  "3122112122111124112122213331112112211221211112222112221123213211333441254413333144131231412342411532" +
  "1523133144131134417533221211223421321322221213111422132211551122117422522213412724332133111111211122" +
  "2111111511311112222113113135121231313214232313244255265666442652522561123112253222232332233552322111" +
  "2113811124132124224241131252112111221213211121211121224122111231111123222121442112142325344112112221" +
  "25532311212365332121243533421161224623743532322123252211443838265e4544435633337234334428413563653244" +
  "2233436743525422133613522333211142124221112152333324312222b51535b35165688726243452212512231213131131" +
  "32221162123111121382314523643346254339d69b389957f657d55775b54744a38768525542343652111124561443634421" +
  "4443251444222633221222443222235223523321333533371116322222353232421337221342322221133323353233212234" +
  "2122122231111244111121124612224322132224335133144111323124822113222227552643444334445333435597bcc948" +
  "5bf9a6aca93385451347446a6f34221342221354523347251322133353325262364631538234534665343423336242134243" +
  "44432238665aa56987988h45895645333863524534336424453433434122522133112111556477655e977959g486964e8429" +
  "e75395a869dc56988hceeg6c85933542223122133312635237343324142341442144342435122241532256448379cd65c66d" +
  "697bh94g4473774992ak7jfaf39a9fdcage64ec7dggaefc76bb8faaca7d679ae6aaaa5bab885e5538bb8395473635456";

const PASSAGE = {}; // ayah -> { first, last } of the passage that explains it
{
  const keys = AYAH_COUNTS.flatMap((n, s) => Array.from({ length: n }, (_, a) => `${s + 1}:${a + 1}`));
  let at = 0;
  for (const digit of PASSAGE_LENGTHS) {
    const group = keys.slice(at, (at += parseInt(digit, 36)));
    const passage = { first: group[0], last: group[group.length - 1] };
    for (const k of group) PASSAGE[k] = passage;
  }
  if (at !== keys.length) throw new Error("Passage list does not cover the Quran");
}

const ARABIC = /[\u0621-\u063a\u0641-\u064a]/;
const ARABIC_RUN = /[\u0600-\u06ff\u200c-\u200f][\u0600-\u06ff\u200c-\u200f\s:،]*/g;
const ENTITIES = { "&nbsp;": " ", "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };

// The source lost the \ufdfa after the Prophet's name in about 600 places and left its gap behind
// ("to the Prophet , and"). It is put back only where that gap shows, and not where the
// blessing is already written out in words. Every place with another
// prophet's name nearby, and every rare wording, was read: all are about Muhammad \ufdfa.
const restoreBlessing = (html) => html.replace(
  /\b(Prophet|Messenger|Muhammad)(?:&nbsp;|[ \u00a0])+(?=[,.;:?!)\]](?! *may Allah.s peace)|["'](?=[\s<]|$)|<\/(?:p|div|h[1-6])>)|\b(Prophet|Messenger|Muhammad) {2,}(?=[A-Za-z])/g,
  (m, a, b) => (a ? `${a} \ufdfa` : `${b} \ufdfa `));

const toPlain = (html) => html
  .replace(/<[^>]*>/g, " ")
  .replace(/&(nbsp|amp|lt|gt|quot|#39);/g, (m) => ENTITIES[m])
  .replace(/\s+/g, " ")
  .trim();

// Latin paragraphs: a stray Arabic lengthening stroke is used as a dash, and a few
// words carry a stray Arabic letter ("S\u0644ahih").
const cleanLatin = (text) => text
  .replace(/ ?\u0640+ ?/g, " \u2013 ")
  .replace(ARABIC_RUN, (run) => (/\s/.test(run) ? " " : ""))
  .replace(/\s+/g, " ")
  .replace(/\b(Prophet|Messenger|Muhammad) (?=[,.;:?!)\]](?! *may Allah.s peace))/g, "$1 \ufdfa") // the name itself had a stray letter
  .trim();

// Blocks: h = heading, p = English, hadith = Arabic hadith as published, quran = quotation to resolve.
function parseTafsir(source) {
  const html = restoreBlessing(source);
  const blocks = [];
  const push = (kind, raw) => {
    const text = toPlain(raw);
    if (!text) return;
    if (!ARABIC.test(text)) blocks.push({ type: kind, text: cleanLatin(text) });
    else if (/[a-z]{2}/i.test(text)) blocks.push({ type: kind, text: cleanLatin(text) });
    else if (/[\u00ab\u00bb]/.test(text)) blocks.push({ type: "hadith", text });
    else blocks.push({ type: "quran", raw: text });
  };
  let end = 0;
  for (const m of html.matchAll(/<(p|div|h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/g)) {
    push("p", html.slice(end, m.index));
    push(m[1][0] === "h" ? "h" : "p", m[2]);
    end = m.index + m[0].length;
  }
  push("p", html.slice(end));
  return blocks.filter((b) => b.type === "quran" || b.text);
}

// Letters only, so old and new spellings of the same word compare equal.
const letters = (x) => x
  .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200c-\u200f\ufeff]/g, "")
  .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627").replace(/\u0621/g, "").replace(/\u0624/g, "\u0648")
  .replace(/[\u0626\u0649\u06cc]/g, "\u064a").replace(/\u0629/g, "\u0647").replace(/\u06a9/g, "\u0643")
  .replace(/[^\u0627-\u064a]/g, "");
const strong = (x) => x.replace(/[\u0627\u0648\u064a]/g, "");
const vowelled = (x) => x
  .replace(/\u06e1/g, "\u0652").replace(/\u0656/g, "\u0650").replace(/\u0657/g, "\u064b").replace(/\u065e/g, "\u064c")
  .replace(/[^\u0621-\u063a\u0641-\u0651]/g, "").replace(/[\u0623\u0625\u0622]/g, "\u0627").replace(/\u0649/g, "\u064a");
const distance = (a, b) => {
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const q = [i];
    for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = q;
  }
  return p[b.length];
};

// The source printed the wrong Arabic here. At 2:2 it says "Allah said in Surat As-Sajdah"
// and translates 32:1-2, but the Arabic is 2:1-2.
const CORRECTIONS = {
  "2:2": [{ from: ["2:1", "2:2"], to: ["32:1", "32:2"] }],
};

// verses: { "1:1": "..." } for the whole Quran, King Fahd text.
function buildLookup(verses) {
  const surahs = {}, where = new Map();
  for (const key of Object.keys(PASSAGE)) {
    if (!verses[key]) throw new Error(`No text for ${key}`);
    const [s, a] = key.split(":").map(Number);
    const o = (surahs[s] = surahs[s] || { words: [], text: "", starts: new Map(), ends: new Map() });
    verses[key].split(/[\s\u00a0]+/).forEach((word) => {
      const l = letters(word);
      if (!l) return;
      const n = o.words.length;
      o.words.push({ a, word, l });
      if (!where.has(l)) where.set(l, []);
      where.get(l).push([s, n]);
      o.starts.set(o.text.length, n);
      o.text += strong(l);
      if (!o.ends.has(o.text.length)) o.ends.set(o.text.length, n);
    });
  }
  return { surahs, where, verses };
}

// printed: the reference the tafsir itself gives after the quotation, if any.
function match(text, first, { surahs, where }, printed) {
const ws = text.split(/[^\u0600-\u06ff\u200c-\u200f\ufeff]+/).map(letters).filter(Boolean);
  if (!ws.length) return null;
  let exact = true;
  let found = (where.get(ws[0]) || []).filter(([s, n]) => ws.every((w, j) => surahs[s].words[n + j]?.l === w))
    .map(([s, n]) => ({ s, from: n, to: n + ws.length - 1 }));
  if (!found.length) {
    exact = false;
    const k = strong(ws.join("")); if (k.length < 8) return null;
    for (const s in surahs) for (let p = surahs[s].text.indexOf(k); p >= 0; p = surahs[s].text.indexOf(k, p + 1)) {
      const from = surahs[s].starts.get(p), to = surahs[s].ends.get(p + k.length);
      if (from !== undefined && to >= from) found.push({ s: +s, from, to });
    }
  }
  const v = vowelled(text);
  for (const f of found) {
    const w = surahs[f.s].words.slice(f.from, f.to + 1);
    f.d = distance(v, vowelled(w.map((x) => x.word).join(" "))) / Math.max(1, v.length);
    f.here = PASSAGE[`${f.s}:${w[0].a}`].first === first;
    f.printed = !!printed && printed.s === f.s && w[0].a <= printed.to && w[w.length - 1].a >= printed.from;
    f.same = w.map((x) => x.word).join(" ");
  }
  found.sort((x, y) => x.d - y.d || y.here - x.here);
  const close = found.filter((f) => f.d <= found[0].d + 0.02);
  const best = close.find((f) => f.printed) || close.find((f) => f.here) || found[0];
  if (!best) return null;
  // Tiny phrases elsewhere in the Quran ("then he said") are ordinary Arabic, not quotations.
  if (!best.here && ws.length <= 2) return null;
  if (best.d > (exact ? 0.34 : 0.15)) return null;
  // The same words can stand in several places. Then the place is only named if the tafsir
  // names it or it is the ayah being explained.
  const certain = best.printed || best.here || !found.some((f) => f !== best && f.same === best.same);
  const lines = [];
  for (const w of surahs[best.s].words.slice(best.from, best.to + 1)) {
    if (!lines.length || lines[lines.length - 1].ayah !== w.a) lines.push({ surah: +best.s, ayah: w.a, words: [], certain });
    lines[lines.length - 1].words.push(w.word);
  }
  return lines;
}

// The verified lines for a quotation, one per ayah, or null.
function findLines(text, first, lookup, printed) {
  const one = match(text, first, lookup, printed);
  if (one) return one;
  const parts = text.split(/\s+-\s*|\s*-\s+|\u06dd|\.\.\.|\u2026/).filter((p) => letters(p));
  if (parts.length < 2) return null;
  const found = parts.map((p) => match(p, first, lookup, printed));
  return found.every(Boolean) ? found.flat() : null;
}

const wordCount = (text) => text.split(/[\s\u00a0]+/).filter(letters).length;

// A quotation as the app shows it: verified lines, and which ayat they are.
//   here: the passage being explained, not another part of the Quran
//   part: only some words of the ayah
function findQuote(text, first, lookup, next) {
  const m = /^\([^()]*(?:\([^()]*\)[^()]*)*\)\.?\s*[[(]?(\d{1,3}):\s?(\d{1,3})(?:-(\d{1,3}))?/.exec(next || "");
  const printed = m && { s: +m[1], from: +m[2], to: +(m[3] || m[2]) };
  const found = findLines(text, first, lookup, printed);
  if (!found) return null;

  const keys = found.map((l) => `${l.surah}:${l.ayah}`);
  const fix = (CORRECTIONS[first] || []).find((c) => c.from.join() === keys.join());
  if (fix) return { type: "quran", lines: fix.to.map((k) => lookup.verses[k]), refs: fix.to, here: false, part: false, corrected: true };

  const quote = { type: "quran", lines: found.map((l) => l.words.join(" ")) };
  if (found.every((l) => l.certain)) {
    quote.refs = keys.filter((k, i) => keys.indexOf(k) === i);
    quote.here = keys.every((k) => PASSAGE[k].first === first);
    quote.part = found.some((l, i) => l.words.length < wordCount(lookup.verses[keys[i]]));
  }
  return quote;
}

// The ayat a passage explains, in full.
function passageAyat({ first, last }, verses) {
  const keys = Object.keys(PASSAGE);
  return keys.slice(keys.indexOf(first), keys.indexOf(last) + 1).map((key) => ({ key, text: verses[key] }));
}

module.exports = { PASSAGE, parseTafsir, buildLookup, findQuote, passageAyat };
