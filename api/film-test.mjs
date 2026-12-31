// Throwaway: makes test film parts on Vercel AI Gateway. Preview only, never merged.
import { experimental_generateVideo as generateVideo, generateImage, generateSpeech } from "ai";
export const config = { maxDuration: 300 };
const OK = /^(bytedance\/seedream-5\.5|bytedance\/seedance-2\.6-flash|elevenlabs\/(eleven-v4|sound-effects-v2)|google\/gemini-3\.8-flash-tts|microsoft\/mai-voice-2\.1)$/;
export default async function handler(req, res) {
  if (process.env.VERCEL_ENV !== "preview") return res.status(404).end();
  const token = req.headers["x-vercel-oidc-token"] || process.env.VERCEL_OIDC_TOKEN;
  const b = req.body || {};
  try {
    if (req.method === "GET") {
      const r = await fetch("https://ai-gateway.vercel.sh/v1/credits", { headers: { Authorization: `Bearer ${token}` } });
      const c = await r.json();
      return res.status(200).json({ balance: c.balance, used: c.total_used });
    }
    if (!OK.test(b.model || "")) return res.status(400).json({ error: "model not allowed" });
    let f;
    if (b.kind === "image") f = (await generateImage({ model: b.model, prompt: b.images ? { text: b.prompt, images: b.images } : b.prompt, size: b.size, providerOptions: b.options, maxRetries: 0 })).images[0];
    else if (b.kind === "video") f = (await generateVideo({ model: b.model, prompt: { image: b.image, text: b.prompt }, duration: b.duration, resolution: "1280x720", generateAudio: false, providerOptions: b.options, maxRetries: 0 })).videos[0];
    else if (b.kind === "speech") f = (await generateSpeech({ model: b.model, text: b.text, voice: b.voice, instructions: b.instructions, outputFormat: b.format, providerOptions: b.options, maxRetries: 0 })).audio;
    else return res.status(400).json({ error: "kind" });
    res.setHeader("Content-Type", f.mediaType || "application/octet-stream"); res.setHeader("Cache-Control", "no-store");
    const u = Buffer.from(f.uint8Array); for (let i = 0; i < u.length; i += 1 << 20) res.write(u.subarray(i, i + (1 << 20))); res.end();
  } catch (e) { res.status(500).json({ error: String(e?.message || e).slice(0, 900), name: e?.name, status: e?.statusCode }); }
}
