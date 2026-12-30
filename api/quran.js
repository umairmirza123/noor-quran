// Server-side proxy for Mushaf page data from Quran Foundation.
// Credentials come only from Vercel environment variables. Never put them in code.

const AUTH_URL = "https://oauth2.quran.foundation/oauth2/token";
const API_URL = "https://api.quran.com/api/v4";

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

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const page = Number(req.query.page);
  if (!Number.isInteger(page) || page < 1 || page > 604) {
    return res.status(400).json({ error: "page must be a whole number from 1 to 604" });
  }

  try {
    const headers = await authHeaders();
    for (const mushaf of [1, 2]) {
      const apiRes = await fetch(
        `${API_URL}/verses/by_page/${page}?words=true&word_fields=code_v2,v2_page,line_number,char_type_name&per_page=50&mushaf=${mushaf}`,
        { headers }
      );
      if (!apiRes.ok) continue;
      const data = await apiRes.json();
      if (data.verses?.length) {
        // One day, well inside Quran Foundation's 7-day caching limit.
        res.setHeader("Cache-Control", "public, s-maxage=86400");
        return res.status(200).json(data);
      }
    }
    return res.status(502).json({ error: "Mushaf page is not available right now" });
  } catch (err) {
    console.error("Mushaf proxy error:", err.message);
    return res.status(502).json({ error: "Mushaf page is not available right now" });
  }
}
