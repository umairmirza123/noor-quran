// Sunrise and sunset for whoever is looking, worked out on their own device. The time zone gives a
// nearby city, so nothing is asked for and nothing is sent. These set the scene only; they are not prayer times.
const CITY = { "Africa/Algiers": [37, 3], "Africa/Cairo": [30, 31], "Africa/Casablanca": [34, -8], "Africa/Dar_es_Salaam": [-7, 39], "Africa/Johannesburg": [-26, 28], "Africa/Khartoum": [16, 33], "Africa/Lagos": [6, 3], "Africa/Mogadishu": [2, 45], "Africa/Nairobi": [-1, 37], "Africa/Tripoli": [33, 13], "Africa/Tunis": [37, 10],
  "America/Anchorage": [61, -150], "America/Bogota": [5, -74], "America/Chicago": [42, -88], "America/Denver": [40, -105], "America/Los_Angeles": [34, -118], "America/Mexico_City": [19, -99], "America/New_York": [41, -74], "America/Phoenix": [33, -112], "America/Sao_Paulo": [-24, -47], "America/Toronto": [44, -79], "America/Vancouver": [49, -123],
  "Asia/Almaty": [43, 77], "Asia/Amman": [32, 36], "Asia/Baghdad": [33, 44], "Asia/Bahrain": [26, 51], "Asia/Baku": [40, 50], "Asia/Bangkok": [14, 101], "Asia/Beirut": [34, 36], "Asia/Calcutta": [23, 80], "Asia/Kolkata": [23, 80], "Asia/Colombo": [7, 80], "Asia/Damascus": [34, 36], "Asia/Dhaka": [24, 90], "Asia/Dubai": [25, 55], "Asia/Gaza": [32, 34], "Asia/Hebron": [32, 35], "Asia/Hong_Kong": [22, 114], "Asia/Jakarta": [-6, 107], "Asia/Jerusalem": [32, 35], "Asia/Kabul": [35, 69], "Asia/Karachi": [30, 70], "Asia/Kathmandu": [28, 85], "Asia/Kuala_Lumpur": [3, 102], "Asia/Kuwait": [29, 48], "Asia/Manila": [15, 121], "Asia/Muscat": [24, 58], "Asia/Qatar": [25, 52], "Asia/Riyadh": [24, 45], "Asia/Seoul": [38, 127], "Asia/Shanghai": [31, 121], "Asia/Singapore": [1, 104], "Asia/Tashkent": [41, 69], "Asia/Tehran": [36, 51], "Asia/Tokyo": [36, 140],
  "Australia/Brisbane": [-27, 153], "Australia/Melbourne": [-38, 145], "Australia/Perth": [-32, 116], "Australia/Sydney": [-34, 151], "Pacific/Auckland": [-37, 175],
  "Europe/Amsterdam": [52, 5], "Europe/Berlin": [52, 13], "Europe/Brussels": [51, 4], "Europe/Istanbul": [40, 32], "Europe/London": [52, 0], "Europe/Madrid": [40, -4], "Europe/Moscow": [56, 38], "Europe/Oslo": [60, 11], "Europe/Paris": [49, 2], "Europe/Rome": [42, 12], "Europe/Sarajevo": [44, 18], "Europe/Stockholm": [59, 18], "Europe/Vienna": [48, 16] };
const DEG = Math.PI / 180;

function whereabouts(now) {
  let zone = "";
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
  if (CITY[zone]) return CITY[zone];
  const y = now.getFullYear(), jan = -new Date(y, 0, 1).getTimezoneOffset(), jul = -new Date(y, 6, 1).getTimezoneOffset();
  return [jan > jul ? -33 : jul > jan ? 42 : 20, Math.min(jan, jul) / 4]; // summer time tells the hemisphere, the clock tells the longitude
}

// Hours on the local clock when the sun stands at `height` degrees, before and after noon.
export function sunTimes(now = new Date()) {
  const [lat, lon] = whereabouts(now);
  const day = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / 86400000);
  const g = (2 * Math.PI * (day - 1)) / 365;
  const late = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const tilt = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g);
  const noon = (720 - 4 * lon - late - now.getTimezoneOffset()) / 60;
  const half = (height) => { const c = (Math.sin(height * DEG) - Math.sin(lat * DEG) * Math.sin(tilt)) / (Math.cos(lat * DEG) * Math.cos(tilt)); return Math.abs(c) > 1 ? null : Math.acos(c) / DEG / 15; };
  const up = Math.max(1.5, Math.min(10.5, half(-0.83) ?? (lat * tilt > 0 ? 10.5 : 1.5))); // far north and south, keep a short day or night
  const dark = Math.min(half(-17) ?? up + 1.5, up + 1.8, 11.6);
  return { dawn: noon - dark, rise: noon - up, noon, set: noon + up, dark: noon + dark };
}

export function skyNow(now = new Date()) {
  const t = sunTimes(now), clock = now.getHours() + now.getMinutes() / 60;
  let h = clock; // measured from this day's noon, so a sunset after midnight still works
  while (h < t.noon - 12) h += 24;
  while (h >= t.noon + 12) h -= 24;
  const day = h >= t.rise && h < t.set;
  const tod = h < t.dawn || h >= t.dark ? "night" : h < t.rise ? "dawn" : h < t.noon - 0.75 ? "morning" : h < t.noon + (t.set - t.noon) * 0.4 ? "midday"
    : h < t.set - 0.75 ? "afternoon" : h < t.set + 0.4 ? "sunset" : "evening";
  const share = day ? (h - t.rise) / (t.set - t.rise) : (h >= t.set ? h - t.set : h + 24 - t.set) / (24 - (t.set - t.rise));
  return { tod, day, share: Math.max(0, Math.min(1, share)) };
}
