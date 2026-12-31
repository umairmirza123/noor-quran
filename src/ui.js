import { useEffect, useRef } from "react";

const paths = {
  today: <><path d="M5.5 20.5V11C5.5 7 9 6 12 3c3 3 6.5 4 6.5 8v9.5z" /><path d="m12 10 1.3 2.2 2.2 1.3-2.2 1.3L12 17l-1.3-2.2-2.2-1.3 2.2-1.3z" fill="currentColor" stroke="none" /></>,
  quran: <><path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5z" /><path d="M12 6.5V19.5" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.3-4.3" /></>,
  heal: <path d="M12 20S4 15.3 4 9.5A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 20 9.5C20 15.3 12 20 12 20z" />,
  hifz: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r=".8" fill="currentColor" /></>,
  settings: <><path d="M4 8h9M18 8h2M4 16h2M11 16h9" /><circle cx="15.5" cy="8" r="2.3" /><circle cx="8.5" cy="16" r="2.3" /></>,
  back: <path d="m15 5-7 7 7 7" />,
  forward: <path d="m9 5 7 7-7 7" />,
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />,
  pause: <path d="M8 5.5h3v13H8zM13.5 5.5h3v13h-3z" fill="currentColor" stroke="none" />,
  prev: <><path d="M18 6v12l-8-6z" fill="currentColor" stroke="none" /><path d="M7 6v12" /></>,
  next: <><path d="M6 6v12l8-6z" fill="currentColor" stroke="none" /><path d="M17 6v12" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  save: <path d="M7 4h10v16l-5-4-5 4z" />,
  saved: <path d="M7 4h10v16l-5-4-5 4z" fill="currentColor" />,
  note: <><path d="M5 19h14" /><path d="M7 15l1-3.5L16 4l2.5 2.5-7.5 7.5z" /></>,
  copy: <><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 5.5h-9a2 2 0 0 0-2 2v8" /></>,
  tafsir: <><path d="M5 4h11l3 3v13H5z" /><path d="M8.5 10h7M8.5 13.5h7M8.5 17h4" /></>,
};
export const Icon = ({ name, size = 22 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
);

export const arabicDigits = (n) => String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

// A panel that rises from the bottom on phones and opens from the side on wide screens.
export function Sheet({ title, onClose, children, className = "" }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const d = ref.current;
    const before = document.activeElement;
    d.showModal();
    document.body.classList.add("no-scroll");
    return () => { document.body.classList.remove("no-scroll"); if (before && before.focus) before.focus({ preventScroll: true }); };
  }, []);
  return (
    <dialog ref={ref} className={`sheet ${className}`} aria-label={title}
      onCancel={(e) => { e.preventDefault(); close.current(); }}
      onClick={(e) => { if (e.target === ref.current) close.current(); }}>
      <div className="sheet-in">
        <header className="sheet-head">
          <h2>{title}</h2>
          <button className="round" onClick={() => close.current()} aria-label="Close"><Icon name="close" /></button>
        </header>
        <div className="sheet-body">{children}</div>
      </div>
    </dialog>
  );
}

export const Choice = ({ label, value, options, onChange }) => (
  <div className="choice" role="radiogroup" aria-label={label}>
    {options.map(([v, text]) => (
      <button key={String(v)} role="radio" aria-checked={v === value} className={v === value ? "on" : ""} onClick={() => onChange(v)}>{text}</button>
    ))}
  </div>
);

export const Waiting = ({ children }) => (
  <div className="waiting" role="status"><span className="ember" />{children}</div>
);
export const Problem = ({ children, retry }) => (
  <div className="problem" role="alert"><p>{children}</p><button className="button" onClick={retry}>Try again</button></div>
);
