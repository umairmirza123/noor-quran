// Throwaway: hands over the finished test films as downloads. Preview only, never merged.
import { Readable } from "node:stream";
export const config = { maxDuration: 120 };
const B = "https://d2ol7oe51mr4n9.cloudfront.net/user_3KOt2bLA7rC02MjlE3e6zn66dh9/";
const F = { ep1: ["50ef2cd8-5917-454d-b65a-9bd8bc5babd3.mp4", "Seerah-1-The-Year-of-the-Elephant.mp4"], ep2: ["e457547e-9792-4d78-8499-ab0bb950f205.mp4", "Seerah-2-Ibrahim-Ismail-and-Zamzam.mp4"], vercel: ["7b9f0969-0e65-46be-a3f6-bcd0c89452fd.mp4", "Year-of-the-Elephant-Vercel.mp4"], higgsfield: ["317ed16d-c302-4726-afe5-86533b4b0367.mp4", "Year-of-the-Elephant-Higgsfield.mp4"] };
export default async function handler(req, res) {
  const f = F[req.query.film];
  if (process.env.VERCEL_ENV !== "preview" || !f) return res.status(404).end();
  const r = await fetch(B + f[0]);
  if (!r.ok) return res.status(502).end();
  res.setHeader("Content-Type", "video/mp4");
  res.setHeader("Content-Disposition", `attachment; filename="${f[1]}"`);
  res.setHeader("Content-Length", r.headers.get("content-length"));
  Readable.fromWeb(r.body).pipe(res);
}
