// Pure Mushaf logic: no network, so it can be tested against all 604 pages.
const { AYAH_COUNTS } = require("./quran-meta");

const LINES = 15;
const FIRST_GLYPH = 0xfc41;

const linesOnPage = (page) => (page <= 2 ? 8 : LINES);

// Builds one printed page of the Madani Mushaf (King Fahd Complex, V2 fonts).
// `verses` must cover the API's results for this page AND its neighbours: the API
// files some ayat under the page before or after the one their words are printed on.
function buildPage(page, verses) {
  const seen = new Set();
  const ordered = verses
    .filter((v) => !seen.has(v.id) && seen.add(v.id))
    .sort((a, b) => a.id - b.id);

  const byLine = new Map();
  const ayat = [];
  let juz = null;
  for (const v of ordered) {
    const words = v.words.filter((w) => w.v2_page === page);
    if (!words.length) continue;
    if (juz === null) juz = v.juz_number;
    ayat.push({ key: v.verse_key, startsHere: words[0].position === 1 });
    for (const w of words) {
      if (!byLine.has(w.line_number)) byLine.set(w.line_number, []);
      byLine.get(w.line_number).push({
        code: w.code_v2,
        end: w.char_type_name === "end",
        key: v.verse_key,
        first: w.position === 1,
      });
    }
  }
  if (!byLine.size) throw new Error(`Page ${page}: no words`);

  // Every page font starts at the same glyph and runs on without gaps, so a missing,
  // repeated or misplaced word always breaks this sequence.
  const codes = [...byLine.keys()].sort((a, b) => a - b)
    .flatMap((l) => byLine.get(l))
    .flatMap((w) => [...w.code.replace(/\s/g, "")]);
  codes.forEach((c, i) => {
    if (c.codePointAt(0) !== FIRST_GLYPH + i) throw new Error(`Page ${page}: glyph ${i} out of sequence`);
  });

  const total = linesOnPage(page);
  const rows = Array.from({ length: total }, (_, i) =>
    byLine.has(i + 1) ? { type: "words", words: byLine.get(i + 1) } : null
  );
  const put = (line, row) => {
    if (rows[line - 1] !== null) throw new Error(`Page ${page}: line ${line} is not free`);
    rows[line - 1] = row;
  };

  // Surah heading and Bismillah sit on the empty lines above each first ayah.
  for (const [line, words] of byLine) {
    const start = words.find((w) => w.first && w.key.endsWith(":1"));
    if (!start) continue;
    const surah = Number(start.key.split(":")[0]);
    let at = line - 1;
    if (surah !== 1 && surah !== 9) {
      if (at >= 1) put(at, { type: "bismillah", surah });
      at--;
    }
    if (at >= 1) put(at, { type: "header", surah });
  }

  // A heading can also be the last line of a page, with its surah starting overleaf.
  if (rows[total - 1] === null) {
    const [s, a] = ayat[ayat.length - 1].key.split(":").map(Number);
    if (a === AYAH_COUNTS[s - 1] && s < 114) put(total, { type: "header", surah: s + 1 });
  }
  const empty = rows.findIndex((r) => r === null);
  if (empty !== -1) throw new Error(`Page ${page}: line ${empty + 1} is unexplained`);

  return { page, juz, surahs: [...new Set(ayat.map((v) => Number(v.key.split(":")[0])))], ayat, rows };
}

// The King Fahd text ends each ayah with its number; the app draws the number itself.
function cleanVerse(v) {
  const n = String(v.verse_number).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const text = v.text_qpc_hafs.trimEnd();
  if (!text.endsWith(n)) throw new Error(`${v.verse_key}: unexpected ending`);
  return {
    key: v.verse_key,
    num: v.verse_number,
    text: text.slice(0, -n.length).trim(),
    plain: v.text_uthmani.trim(), // standard Unicode, for copying into other apps
    juz: v.juz_number,
    sajdah: v.text_qpc_hafs.includes("\u06E9"),
  };
}

function buildSurah(surah, verses) {
  const out = verses.map(cleanVerse);
  if (out.length !== AYAH_COUNTS[surah - 1]) throw new Error(`Surah ${surah}: ${out.length} ayat`);
  out.forEach((v, i) => {
    if (v.key !== `${surah}:${i + 1}` || !v.text) throw new Error(`Surah ${surah}: problem at ayah ${i + 1}`);
  });
  return out;
}

module.exports = { buildPage, buildSurah, cleanVerse, linesOnPage };
