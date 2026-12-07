"use client";

import { useEffect, useId, useRef, useState } from "react";

type Suggestion = { value: string; label: string; country_code: string; population: number | null; airports: string[] };

// Type-ahead for a city. Suggestions come from /api/suggest (Open-Meteo geocoding + nearest airports).
export default function PlaceInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [focused, setFocused] = useState(false);
  const typed = useRef(false);
  const id = useId();

  useEffect(() => {
    if (!typed.current || value.trim().length < 2) return;
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/suggest?q=${encodeURIComponent(value)}`, { signal: ctl.signal })
        .then((r) => r.json())
        .then((d) => { setItems(d.items ?? []); setActive(-1); setOpen(true); })
        .catch(() => {});
    }, 250);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [value]);

  const pick = (s: Suggestion) => { typed.current = false; onChange(s.value); setOpen(false); };
  const shown = open && focused && value.trim().length >= 2 ? items : [];

  return (
    <label className="grow place">{label}
      <input required value={value} autoComplete="off" role="combobox" aria-expanded={shown.length > 0}
        aria-controls={id} aria-autocomplete="list"
        onChange={(e) => { typed.current = true; onChange(e.target.value); }}
        onFocus={() => setFocused(true)}
        onBlur={() => { setFocused(false); setTimeout(() => setOpen(false), 150); }}
        onKeyDown={(e) => {
          if (!shown.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % shown.length); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a <= 0 ? shown.length - 1 : a - 1)); }
          else if (e.key === "Enter" && active >= 0) { e.preventDefault(); pick(shown[active]); }
          else if (e.key === "Escape") setOpen(false);
        }} />
      {shown.length > 0 && (
        <ul className="suggest" id={id} role="listbox">
          {shown.map((s, i) => (
            <li key={s.value + i} role="option" aria-selected={i === active} className={i === active ? "active" : ""}
              onMouseDown={(e) => { e.preventDefault(); pick(s); }}>
              <span>{s.label}</span>
              <span className="muted small">{s.airports.length ? `✈ ${s.airports.join(" · ")}` : "no airport nearby"}</span>
            </li>
          ))}
        </ul>
      )}
    </label>
  );
}
