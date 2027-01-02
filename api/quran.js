// Server-side source for all Arabic Quran text and Mushaf pages (Quran Foundation).
//   ?page=1..604      one printed Mushaf page
//   ?surah=1..114     a whole surah
//   ?ayahs=2:255,3:8  up to 10 single ayat
//   ?tafsir=2:255     the Ibn Kathir (abridged) passage that explains an ayah
// Credentials are optional and come only from Vercel environment variables.
const { buildPage, buildSurah, cleanVerse } = require("../lib/mushaf");
const { AYAH_COUNTS } = require("../lib/quran-meta");
const { PASSAGE, parseTafsir, buildLookup, findQuote, passageAyat } = require("../lib/tafsir");

const AUTH_URL = "https://oauth2.quran.foundation/oauth2/token";
const API_URL = "https://api.quran.com/api/v4";
const TEXT_FIELDS = "fields=text_qpc_hafs,text_uthmani";

let cachedToken = null;
let tokenExpiry = 0;

async function authHeaders() {
  const id = process.env.QF_CLIENT_ID;
  const secret = process.env.QF_CLIENT_SECRET;
  if (!id || !secret) return {};

  if (!cachedToken || Date.now() >= tokenExpiry) {
    const res = await fetch(AUTH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
      },
      body: "grant_type=client_credentials&scope=content",
    });
    if (!res.ok) throw new Error(`Token request failed: ${res.status}`);
    const data = await res.json();
    if (!data.access_token) throw new Error("Token response had no access token");
    cachedToken = data.access_token;
    tokenExpiry = Date.now() + (data.expires_in || 3600) * 1000 - 60000;
  }
  return { "x-auth-token": cachedToken, "x-client-id": id };
}

async function get(path, headers) {
  let last;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 300 * attempt));
    try {
      const res = await fetch(path[0] === "/" ? API_URL + path : path, { headers });
      if (res.ok) return await res.json();
      last = new Error(`${path.split("?")[0]}: ${res.status}`);
    } catch (err) {
      last = err;
    }
  }
  throw last;
}

async function getPage(page, headers) {
  const near = [page - 1, page, page + 1].filter((p) => p >= 1 && p <= 604);
  const results = await Promise.all(near.map((p) => get(
    `/verses/by_page/${p}?words=true&word_fields=code_v2,v2_page,line_number,char_type_name&per_page=50&mushaf=1`,
    headers
  )));
  return buildPage(page, results.flatMap((r) => r.verses));
}

async function getSurah(surah, headers) {
  const calls = Math.ceil(AYAH_COUNTS[surah - 1] / 50);
  const results = await Promise.all(Array.from({ length: calls }, (_, i) =>
    get(`/verses/by_chapter/${surah}?${TEXT_FIELDS}&per_page=50&page=${i + 1}`, headers)
  ));
  return { surah, verses: buildSurah(surah, results.flatMap((r) => r.verses)) };
}

async function getAyahs(keys, headers) {
  const results = await Promise.all(keys.map((k) => get(`/verses/by_key/${k}?${TEXT_FIELDS}`, headers)));
  const verses = results.map((r) => cleanVerse(r.verse));
  if (!verses.every((v, i) => v.key === keys[i])) throw new Error("Ayah mismatch");
  return { verses };
}

// Quotations in the tafsir can come from anywhere in the Quran, so this keeps the whole
// verified text in memory for a day.
const DAY = 86400000;
let lookup = null;
let lookupExpiry = 0;

function getLookup(headers) {
  if (lookup && Date.now() < lookupExpiry) return lookup;
  lookupExpiry = Date.now() + DAY;
  lookup = (async () => {
    const calls = AYAH_COUNTS.flatMap((n, i) =>
      Array.from({ length: Math.ceil(n / 50) }, (_, p) => `/verses/by_chapter/${i + 1}?${TEXT_FIELDS}&per_page=50&page=${p + 1}`));
    const verses = {};
    await Promise.all(Array.from({ length: 16 }, async () => {
      while (calls.length) {
        for (const v of (await get(calls.pop(), headers)).verses) {
          const c = cleanVerse(v);
          verses[c.key] = c.text;
        }
      }
    }));
    return buildLookup(verses);
  })();
  lookup.catch(() => { lookup = null; });
  return lookup;
}

// For Surah Al-Fil the usual address gives the explanation of the surah before it (104).
// The text Quran.com itself shows comes from this one, which needs our credentials.
const TAFSIR_ELSEWHERE = {
  "105:1": "https://apis.quran.foundation/content/api/qdc/tafsirs/en-tafisr-ibn-kathir/by_ayah/105:1",
};
// Until the credentials are set, the app says the text is missing and links to this page.
const TAFSIR_PAGE = { "105:1": "https://quran.com/105:1/tafsirs/en-tafisr-ibn-kathir" };

async function getTafsir(key, headers) {
  const { first, last } = PASSAGE[key];
  if (TAFSIR_ELSEWHERE[first] && !headers["x-auth-token"]) {
    const quran = await getLookup(headers);
    return { first, last, ayat: passageAyat(PASSAGE[key], quran.verses), blocks: [], readAt: TAFSIR_PAGE[first] };
  }
  const [quran, { tafsir }] = await Promise.all([
    getLookup(headers),
    get(TAFSIR_ELSEWHERE[first] || `/tafsirs/169/by_ayah/${key}`, headers),
  ]);
  // The source names the passage's first ayat; it must be the passage we expect.
  if (!tafsir || tafsir.resource_id !== 169 || !tafsir.text || Object.keys(tafsir.verses)[0] !== first) {
    throw new Error("Tafsir passage mismatch");
  }
  const parsed = parseTafsir(tafsir.text);
  const blocks = parsed.map((b, i) => (b.type === "quran"
    ? findQuote(b.raw, first, quran, parsed[i + 1] && parsed[i + 1].text) || { type: "omitted" }
    : b));
  // An explanation that quotes none of its own ayat belongs to another passage.
  if (TAFSIR_ELSEWHERE[first] && !blocks.some((b) => b.here)) throw new Error("Tafsir is about another passage");
  return { first, last, ayat: passageAyat(PASSAGE[key], quran.verses), blocks };
}

const inRange = (value, max) => /^\d{1,3}$/.test(value) && +value >= 1 && +value <= max;
const validKey = (k) => {
  const m = /^(\d{1,3}):(\d{1,3})$/.exec(k);
  return !!m && inRange(m[1], 114) && inRange(m[2], AYAH_COUNTS[m[1] - 1]);
};

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { page, surah, ayahs, tafsir } = req.query;
  let load;
  if (typeof page === "string" && inRange(page, 604)) load = (h) => getPage(+page, h);
  else if (typeof surah === "string" && inRange(surah, 114)) load = (h) => getSurah(+surah, h);
  else if (typeof ayahs === "string") {
    const keys = ayahs.split(",");
    if (keys.length <= 10 && keys.every(validKey)) load = (h) => getAyahs(keys, h);
  }
  else if (typeof tafsir === "string" && validKey(tafsir)) load = (h) => getTafsir(tafsir, h);
  if (!load) return res.status(400).json({ error: "Use page=1-604, surah=1-114, ayahs=2:255 or tafsir=2:255" });

  try {
    const data = await load(await authHeaders());
    // One day, well inside Quran Foundation's 7-day caching limit.
    res.setHeader("Cache-Control", "public, s-maxage=86400");
    return res.status(200).json(data);
  } catch (err) {
    // Showing nothing is better than showing Quran text that failed a check.
    console.error("Quran source error:", err.message);
    return res.status(502).json({ error: "This part of the Quran is not available right now" });
  }
};
