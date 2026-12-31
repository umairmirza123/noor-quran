import { useEffect, useState } from "react";
import { star } from "./geometry";

// The visitor's own local time, straight from their device.
const NAMES = { Calcutta: "Kolkata", Saigon: "Ho Chi Minh City", Katmandu: "Kathmandu", Rangoon: "Yangon" };
const zone = () => { try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone, c = z.split("/").pop().replace(/_/g, " "); return z.includes("/") && !z.startsWith("Etc") ? `${NAMES[c] || c} time` : "Local time"; } catch { return "Local time"; } };
const tongue = () => (/^en/i.test(navigator.language || "") ? navigator.language : "en");
const twelve = () => { try { return new Intl.DateTimeFormat(navigator.language, { hour: "numeric" }).resolvedOptions().hour12 !== false; } catch { return true; } };

export default function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let t;
    const tick = () => { setNow(new Date()); t = setTimeout(tick, 1000 - (Date.now() % 1000)); };
    tick();
    return () => clearTimeout(t);
  }, []);
  const s = now.getSeconds(), m = now.getMinutes() + s / 60, h = (now.getHours() % 12) + m / 60;
  const parts = new Intl.DateTimeFormat(tongue(), { hour: "numeric", minute: "2-digit", hour12: twelve() }).formatToParts(now);
  const half = parts.find((p) => p.type === "dayPeriod")?.value;
  const time = parts.filter((p) => ["hour", "minute"].includes(p.type) || (p.type === "literal" && p.value.trim())).map((p) => p.value).join("");
  const day = new Intl.DateTimeFormat(tongue(), { weekday: "long", day: "numeric", month: "long" }).format(now);
  return (
    <div className="clock">
      <svg viewBox="-50 -50 100 100" aria-hidden="true">
        <path d={star(0, 0, 48, 12, 0.9)} className="clock-star" /><circle r="37" className="clock-face" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={i % 3 ? "M0 -34v3.5" : "M0 -34v7"} transform={`rotate(${i * 30})`} className="clock-mark" />)}
        <path d="M0 5V-18" transform={`rotate(${h * 30})`} className="clock-hour" /><path d="M0 6V-28" transform={`rotate(${m * 6})`} className="clock-minute" />
        <path d="M0 8V-30" transform={`rotate(${s * 6})`} className="clock-second" /><circle r="3" className="clock-pin" />
      </svg>
      <p><time dateTime={now.toTimeString().slice(0, 5)}>{time}{half && <small> {half}</small>}</time><span>{day}</span><span>{zone()}</span></p>
    </div>
  );
}
