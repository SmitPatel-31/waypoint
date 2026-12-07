"use client";

import { useState } from "react";
import type { TripInput } from "../types";

const INTERESTS = ["museums", "outdoors", "views", "history", "food", "nightlife", "shows", "shopping", "family"];

function plusDays(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export default function TripForm({ busy, onSubmit }: { busy: boolean; onSubmit: (t: TripInput) => void }) {
  const [t, setT] = useState<TripInput>({
    origin: "Boston, MA", destination: "Los Angeles, CA", start_date: plusDays(30), end_date: plusDays(33),
    travelers: 2, budget: 2500, pace: "moderate", interests: ["museums", "food", "views"],
    transport_mode: "auto", mpg: 30, gas_usd_per_gal: 3.5,
  });
  const set = <K extends keyof TripInput>(k: K, v: TripInput[K]) => setT((x) => ({ ...x, [k]: v }));
  const toggle = (i: string) =>
    set("interests", t.interests.includes(i) ? t.interests.filter((x) => x !== i) : [...t.interests, i]);

  return (
    <form className="card form" onSubmit={(e) => { e.preventDefault(); onSubmit(t); }}>
      <div className="row">
        <label className="grow">From <input required value={t.origin} onChange={(e) => set("origin", e.target.value)} /></label>
        <label className="grow">To (city, state or country) <input required value={t.destination} onChange={(e) => set("destination", e.target.value)} /></label>
        <label>Start <input type="date" required value={t.start_date} onChange={(e) => set("start_date", e.target.value)} /></label>
        <label>End <input type="date" required value={t.end_date} onChange={(e) => set("end_date", e.target.value)} /></label>
      </div>
      <div className="row">
        <label>Travelers <input type="number" min={1} max={8} value={t.travelers} onChange={(e) => set("travelers", Number(e.target.value))} /></label>
        <label>Budget (USD, whole trip) <input type="number" min={0} value={t.budget} onChange={(e) => set("budget", Number(e.target.value))} /></label>
        <label>Pace
          <select value={t.pace} onChange={(e) => set("pace", e.target.value as TripInput["pace"])}>
            <option value="relaxed">relaxed</option><option value="moderate">moderate</option><option value="packed">packed</option>
          </select>
        </label>
        <label>Getting there
          <select value={t.transport_mode} onChange={(e) => set("transport_mode", e.target.value as TripInput["transport_mode"])}>
            <option value="auto">auto</option><option value="flight">flight</option><option value="drive">drive</option>
          </select>
        </label>
        <label title="Your assumption, used only for the driving fuel estimate">Car mpg <input type="number" min={5} value={t.mpg} onChange={(e) => set("mpg", Number(e.target.value))} /></label>
        <label title="Your assumption, used only for the driving fuel estimate">Gas $/gal <input type="number" step="0.01" min={0} value={t.gas_usd_per_gal} onChange={(e) => set("gas_usd_per_gal", Number(e.target.value))} /></label>
      </div>
      <div className="row interests">
        {INTERESTS.map((i) => (
          <label key={i} className={`chip ${t.interests.includes(i) ? "on" : ""}`}>
            <input type="checkbox" checked={t.interests.includes(i)} onChange={() => toggle(i)} /> {i}
          </label>
        ))}
        <button className="primary" disabled={busy}>{busy ? "Planning… (first lookup of a city can take 20–40 s)" : "Plan trip"}</button>
      </div>
    </form>
  );
}
