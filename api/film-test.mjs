// Throwaway: one-off test clips on Vercel AI Gateway. Preview only, never merged.
import { experimental_generateVideo as generateVideo } from "ai";
export const config = { maxDuration: 300 };
const U = "https://d8j0ntlcm91z4.cloudfront.net/user_3KOt2bLA7rC02MjlE3e6zn66dh9/";
const SHOTS = {
  kneel: [U + "hf_20261231_160047_323e7bd3-e670-4604-a87e-698c09ea1d7c.png", "Painterly animated film. The great elephant stays kneeling on the ground, calm and immovable, breathing slowly, ears gently moving, trunk curling, and it does not stand up. The three small men strain and lean back, heaving on the ropes, feet slipping in the sand, but the elephant does not move at all. Dust drifts, light shifts softly over the mountains. Very slow push in on the elephant. The men keep facing away with cloth over their faces; nobody turns towards the camera. Single continuous shot, no cuts, no text."],
  birds: [U + "hf_20261231_160158_26b735cd-545d-4669-aa0a-b44789d5c236.png", "Painterly animated film. Thousands of small dark birds stream in from the sea horizon, flock after flock, wings beating, sweeping up and over the camera until the sky grows dark with them. Clouds roll, shafts of light shift, red banners whip in the rising wind. Below, the army stands still looking up at the sky, and the elephant lifts its trunk. Slow camera tilt up into the flocks. Soldiers stay facing away; nobody turns towards the camera. Single continuous shot, no cuts, no text."],
};
export default async function handler(req, res) {
  const token = req.headers["x-vercel-oidc-token"] || process.env.VERCEL_OIDC_TOKEN;
  if (process.env.VERCEL_ENV !== "preview") return res.status(404).end();
  try {
    if (req.query.do === "credits") {
      const r = await fetch("https://ai-gateway.vercel.sh/v1/credits", { headers: { Authorization: `Bearer ${token}` } });
      return res.status(200).json({ status: r.status, credits: await r.json(), identity: !!token });
    }
    const shot = SHOTS[req.query.do];
    if (!shot) return res.status(400).json({ error: "unknown" });
    const out = await generateVideo({ model: "bytedance/seedance-2.6-flash", prompt: { image: shot[0], text: shot[1] }, duration: 5, resolution: "1280x720", aspectRatio: "3:4", generateAudio: false, maxRetries: 0, providerOptions: { bytedance: { pollTimeoutMs: 280000 } } });
    res.setHeader("Content-Type", "video/mp4"); res.setHeader("Cache-Control", "no-store");
    res.write(Buffer.from(out.videos[0].uint8Array)); res.end();
  } catch (e) { res.status(500).json({ error: String(e?.message || e).slice(0, 900), name: e?.name, status: e?.statusCode }); }
}
