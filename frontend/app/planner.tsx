"use client";

import { useState } from "react";
import BeforeYouGo from "./components/BeforeYouGo";
import BudgetPanel from "./components/BudgetPanel";
import GatePanel from "./components/GatePanel";
import Itinerary from "./components/Itinerary";
import Sources from "./components/Sources";
import Transport from "./components/Transport";
import TripForm from "./components/TripForm";
import { api } from "./lib";
import type { Proposal, TripInput, TripView } from "./types";

export default function Planner() {
  const [view, setView] = useState<TripView | null>(null);
  const [prop, setProp] = useState<Proposal | null>(null);
  const [editDay, setEditDay] = useState(2);
  const [request, setRequest] = useState("make day 2 more relaxed");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function plan(t: TripInput) {
    setBusy(true); setMsg(""); setProp(null);
    try {
      const v = await api<TripView>("/api/trips", t);
      setView(v);
      setEditDay(Math.min(2, v.plan.days.length));
    } catch (e) { setMsg(String(e)); } finally { setBusy(false); }
  }

  async function propose() {
    if (!view) return;
    setBusy(true); setMsg(""); setProp(null);
    try {
      const r = await api<Proposal>(`/api/trips/${view.trip_id}/edit`, { day: editDay, request });
      if (!r.gate_id) setMsg(r.message ?? r.status); else setProp(r);
    } catch (e) { setMsg(String(e)); } finally { setBusy(false); }
  }

  const warnings = view ? view.issues.filter((i) => i.level === "warning") : [];
  const errors = view ? view.issues.filter((i) => i.level === "error") : [];

  return (
    <main className="wrap">
      <header>
        <h1>Waypoint</h1>
        <p className="muted">Plan a trip from sourced prices and opening times. Change one day; you approve the exact diff.</p>
      </header>

      <TripForm busy={busy} onSubmit={plan} />
      {msg && <p className="notice">{msg}</p>}

      {view && (
        <>
          <div className="summary">
            <strong>{view.origin?.name ?? view.trip.origin} → {view.destination.name}, {view.destination.admin1 ?? ""} {view.destination.country}</strong>
            <span className="tag">planner: {view.plan.engine === "claude" ? "Claude agent" : "rules (Claude not configured)"}</span>
            <span className="tag">trip {view.trip_id} · v{view.version}</span>
            {errors.length > 0 && <span className="tag bad">{errors.length} error(s)</span>}
            {warnings.length > 0 && <span className="tag warn">{warnings.length} warning(s): {Array.from(new Set(warnings.map((w) => w.code))).join(", ")}</span>}
          </div>

          <Transport options={view.transport_options} chosen={view.plan.transport.mode} />

          <div className="grid">
            <div>
              <h2>Itinerary</h2>
              <p className="muted small">Lodging: {view.plan.lodging.name ?? "none found"} · {view.plan.lodging.nights} night(s) · {view.plan.lodging.rooms} room(s)</p>
              <Itinerary plan={view.plan} issues={view.issues} />
            </div>
            <div>
              <BudgetPanel budget={view.budget} plan={view.plan} />
              <div className="card">
                <h2>Change one day</h2>
                <div className="row">
                  <select value={editDay} onChange={(e) => setEditDay(Number(e.target.value))}>
                    {view.plan.days.map((d) => <option key={d.day} value={d.day}>Day {d.day}</option>)}
                  </select>
                  <input className="grow" value={request} onChange={(e) => setRequest(e.target.value)} />
                  <button className="primary" disabled={busy} onClick={propose}>Propose</button>
                </div>
                {!view.claude_available && <p className="muted small">Without Claude configured, only “make day N more relaxed” works.</p>}
              </div>
              {view.history.length > 0 && (
                <div className="card">
                  <h2>Decisions</h2>
                  <ul className="list">
                    {view.history.map((h, i) => (
                      <li key={i} className="small"><strong>{h.status}</strong> · day {h.day} “{h.request}” · {h.by} · {h.at} · <code>{h.sha256.slice(0, 12)}</code>{h.detail ? ` · ${h.detail}` : ""}</li>
                    ))}
                  </ul>
                </div>
              )}
              <BeforeYouGo b={view.before_you_go} />
            </div>
          </div>

          {prop && <GatePanel prop={prop} base={view} onDecided={(v, m) => { setView(v); setProp(null); setMsg(m); }} />}
          <Sources sources={view.sources} errors={view.errors} runs={view.runs} />
          <p className="muted small">Place data © Wikivoyage contributors, CC BY-SA 4.0. Weather: Open-Meteo. Routes: OSRM / OpenStreetMap.</p>
        </>
      )}
    </main>
  );
}
