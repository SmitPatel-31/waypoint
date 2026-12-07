"use client";

import { useState } from "react";
import type { Proposal, TripView } from "../types";
import { api, usd } from "../lib";
import { BlockRow } from "./Itinerary";

export default function GatePanel({ prop, base, onDecided }: { prop: Proposal; base: TripView; onDecided: (v: TripView, msg: string) => void }) {
  const [by, setBy] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const checks = prop.checks ?? [];
  const errors = checks.filter((c) => c.level === "error");
  const diff = prop.diff!;
  const after = prop.proposed_plan!;

  async function decide(decision: "approve" | "refuse" | "defer") {
    setBusy(true); setErr("");
    try {
      const r = await api<{ decision: { status: string; detail?: string }; trip: TripView }>(`/api/trips/gate/${prop.gate_id}/decide`,
        { decision, seen_sha256: prop.sha256, by });
      onDecided(r.trip, `Change ${r.decision.status} by ${by}${r.decision.detail ? ` (${r.decision.detail})` : ""}`);
    } catch (e) { setErr(String(e)); } finally { setBusy(false); }
  }

  return (
    <div className="card gate">
      <h2>Review the change before it is saved</h2>
      <p className="muted small">Proposed by: {prop.engine === "claude" ? "Claude edit agent" : "rules editor (no Claude)"}
        {prop.trace && prop.trace.length > 0 && <> · loop: {prop.trace.map((t) => `${t.step}:${t.tool ?? ""}→${t.status}`).join("  ")}</>}</p>
      <div className="diff">
        {base.plan.days.map((d) => {
          const dd = diff.days[String(d.day)];
          if (!dd) return <div key={d.day} className="diffday same">Day {d.day}: unchanged</div>;
          const a = after.days.find((x) => x.day === d.day)!;
          const removed = d.blocks.filter((b) => dd.removed.includes(b.id));
          return (
            <div key={d.day} className="diffday changed">
              <h3>Day {d.day}: changed</h3>
              <ul>
                {removed.map((b) => <BlockRow key={"r" + b.id} b={b} plan={base.plan} mark="removed" />)}
                {a.blocks.map((b) => <BlockRow key={b.id} b={b} plan={after} issues={checks}
                  mark={dd.added.includes(b.id) ? "added" : dd.modified.includes(b.id) ? "modified" : undefined} />)}
              </ul>
            </div>
          );
        })}
        {diff.shared.length > 0 && <div className="diffday bad">Shared items changed: {diff.shared.join(", ")}</div>}
      </div>
      <p>Known budget: {usd(prop.budget_before?.total)} → <strong>{usd(prop.budget_after?.total)}</strong> of {usd(prop.budget_after?.budget)}</p>
      <p>Checks: {errors.length === 0 ? <span className="ok">no errors</span> : errors.map((c, i) => <span key={i} className="tag bad">{c.code} @ {String(c.where)}</span>)}
        {checks.length - errors.length > 0 && <span className="muted small"> · {checks.length - errors.length} warning(s)</span>}</p>
      <p className="small">You are deciding on SHA-256 <code>{prop.sha256}</code></p>
      <div className="row">
        <input placeholder="Your name (required)" value={by} onChange={(e) => setBy(e.target.value)} />
        <button className="primary" disabled={busy || !by.trim() || errors.length > 0} onClick={() => decide("approve")}>Approve</button>
        <button disabled={busy || !by.trim()} onClick={() => decide("refuse")}>Refuse</button>
        <button disabled={busy || !by.trim()} onClick={() => decide("defer")}>Defer</button>
      </div>
      {errors.length > 0 && <p className="bad small">Approve is disabled: the independent checks found errors.</p>}
      {err && <p className="bad">{err}</p>}
    </div>
  );
}
