import { useEffect, useState } from "react";
import { Icon, Sheet } from "./ui";

// Android offers an install window. It can arrive before the app has drawn, so it is kept here.
let offer = null;
const waiting = new Set();
const tell = () => waiting.forEach((f) => f(offer));
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); offer = e; tell(); });
window.addEventListener("appinstalled", () => { offer = null; tell(); });

const agent = navigator.userAgent;
const apple = /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
const android = /Android/.test(agent);
const insideAnotherApp = /FBAN|FBAV|Instagram|Line\//.test(agent);
export const onPhone = apple || android;
export const installed = () => window.navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches;

const ShareMark = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3.5M8 7l4-4 4 4M8 10.5H6V20.5h12v-10h-2" /></svg>;

export default function Install({ onClose }) {
  const [ready, setReady] = useState(offer);
  useEffect(() => { waiting.add(setReady); return () => { waiting.delete(setReady); }; }, []);
  const add = async () => { ready.prompt(); const { outcome } = await ready.userChoice; offer = null; tell(); if (outcome === "accepted") onClose(); };
  return (
    <Sheet title="Noor on your home screen" onClose={onClose}>
      <div className="install">
        <img src="/icon-192.png" width="92" height="92" alt="" />
        <p>Noor gets its own icon and opens full screen, like any other app. It's free and updates itself.</p>
        {ready ? <button className="button strong" onClick={add}>Add Noor</button>
          : apple ? <ol>
            {insideAnotherApp && <li>Open this page in Safari first.</li>}
            <li>Tap Share <ShareMark />. On newer iPhones, tap the three dots first.</li>
            <li>Choose <b>Add to Home Screen</b>.</li>
            <li>Tap <b>Add</b>.</li>
          </ol>
            : android ? <ol>
              {insideAnotherApp && <li>Open this page in Chrome first.</li>}
              <li>Tap the three dots at the top of Chrome.</li>
              <li>Choose <b>Add to Home screen</b>, then <b>Install</b>.</li>
            </ol>
              : <p>Open <b>{window.location.host}</b> on your phone, then come to Settings and choose this again.</p>}
        {apple && <p className="fine">On iPhone, the home screen app keeps its own stars, saved ayat and notes, separate from the ones in Safari.</p>}
      </div>
    </Sheet>
  );
}

// A small invitation near the end of the home page, on phones, until it is closed.
export function Invitation({ onOpen }) {
  const [closed, setClosed] = useState(() => { try { return localStorage.getItem("noor_invited") === "1"; } catch { return false; } });
  if (!onPhone || closed || installed()) return null;
  const close = () => { setClosed(true); try { localStorage.setItem("noor_invited", "1"); } catch {} };
  return (
    <div className="column"><div className="invitation">
      <img src="/icon-192.png" width="52" height="52" alt="" />
      <button onClick={onOpen}><strong>Keep Noor on your home screen</strong><span>Open it like an app</span></button>
      <button className="round" onClick={close} aria-label="Don't show this again"><Icon name="close" size={20} /></button>
    </div></div>
  );
}
