"use client";

import { useState } from "react";
import type { Block, Budget, Day, Fact, Plan, PlanView, Proposal } from "./types";

const usd = (n: number | null | undefined) =>
  n === null || n === undefined ? "unavailable" : `$${n.toFixed(2)}`;

async function api<T>(path: string, body?: unknown): Promise<T> {
  const r = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail));
  return data as T;
}

function SourceTag({ fact }: { fact?: Fact }) {
  if (!fact) return <span className="tag bad">no source</span>;
  return (
    <span className="tag" title={`source: ${fact.source}`}>
      {fact.source} · {fact.retrieved_on}
    </span>
  );
}

function BlockRow({ b, plan, mark }: { b: Block; plan: Plan; mark?: "added" | "removed" | "modified" }) {
  const price = b.cost_fact ? plan.facts[b.cost_fact] : undefined;
  const hours = b.hours_fact ? plan.facts[b.hours_fact] : undefined;
  return (
    <li className={`block ${mark ?? ""}`}>
      <div className="time">{b.start}–{b.end}</div>
      <div className="what">
        <strong>{b.place}</strong> <span className="muted">{b.area}</span>
        {b.fixed && <span className="tag fixed">fixed</span>}
        {mark && <span className={`tag ${mark}`}>{mark}</span>}
        <div className="facts">
          <span>{price?.status === "ok" ? usd(price.amount) : <span className="warn">price unavailable</span>}</span>
          {hours && <span>open {hours.open}–{hours.close}</span>}
          <SourceTag fact={price} />
        </div>
      </div>
    </li>
  );
}

function DayCard({ day, plan }: { day: Day; plan: Plan }) {
  return (
    <section className="day">
      <h3>Day {day.day} <span className="muted">{day.date}</span></h3>
      <ul>{day.blocks.map((b) => <BlockRow key={b.id} b={b} plan={plan} />)}</ul>
    </section>
  );
}

function BudgetTable({ budget, plan }: { budget: Budget; plan: Plan }) {
  return (
    <div className="card">
      <h2>Budget</h2>
      <table>
        <tbody>
          {budget.all_lines.map((l, i) => (
            <tr key={i}>
              <td>{l.label}{l.unit ? <span className="muted"> ({l.unit})</span> : null}</td>
              <td className="num">{l.status === "ok" ? usd(l.amount) : <span className="warn">{l.status}</span>}</td>
              <td><SourceTag fact={plan.facts[l.fact]} /></td>
            </tr>
          ))}
          <tr className="total">
            <td>Total{budget.incomplete && <span className="warn"> (incomplete)</span>}</td>
            <td className="num">{usd(budget.total)}</td>
            <td>of {usd(budget.budget)} · {usd(budget.remaining)} left</td>
          </tr>
        </tbody>
      </table>
      <p className="muted small">{budget.currency}. Scope: {budget.scope}.</p>
      {budget.unpriced.length > 0 && <p className="warn small">Not priced (not guessed): {budget.unpriced.join(", ")}</p>}
    </div>
  );
}

function GatePanel({ prop, base, onDecided }: { prop: Proposal; base: PlanView; onDecided: (v: PlanView, msg: string) => void }) {
  const [by, setBy] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const errors = prop.checks.filter((c) => c.level === "error");

  async function decide(decision: "approve" | "refuse" | "defer") {
    setBusy(true); setErr("");
    try {
      const r = await api<{ decision: { status: string }; plan: PlanView }>(`/api/gate/${prop.gate_id}/decide`, {
        decision, seen_sha256: prop.sha256, by,
      });
      onDecided(r.plan, `Gate ${prop.gate_id}: ${r.decision.status} by ${by}`);
    } catch (e) { setErr(String(e)); } finally { setBusy(false); }
  }

  return (
    <div className="card gate">
      <h2>Review the change before it is saved</h2>
      <p className="muted small">
        Engine: {prop.engine} · loop: {prop.trace.map((t) => `${t.step}:${t.action.tool ?? t.action.action}→${t.status}`).join("  ")}
      </p>
      <div className="diff">
        {base.plan.days.map((d) => {
          const dd = prop.diff.days[String(d.day)];
          if (!dd) return <div key={d.day} className="diffday same">Day {d.day}: unchanged</div>;
          const after = prop.proposed_plan.days.find((x) => x.day === d.day)!;
          const removed = d.blocks.filter((b) => dd.removed.includes(b.id));
          return (
            <div key={d.day} className="diffday changed">
              <h3>Day {d.day}: changed</h3>
              <ul>
                {removed.map((b) => <BlockRow key={"r" + b.id} b={b} plan={base.plan} mark="removed" />)}
                {after.blocks.map((b) => (
                  <BlockRow key={b.id} b={b} plan={prop.proposed_plan}
                    mark={dd.added.includes(b.id) ? "added" : dd.modified.includes(b.id) ? "modified" : undefined} />
                ))}
              </ul>
            </div>
          );
        })}
        {prop.diff.shared.length > 0 && <div className="diffday bad">Shared items changed: {prop.diff.shared.join(", ")}</div>}
      </div>
      <p>Budget: {usd(prop.budget_before.total)} → <strong>{usd(prop.budget_after.total)}</strong> of {usd(prop.budget_after.budget)}</p>
      <p>Checks: {prop.checks.length === 0 ? <span className="ok">all passed</span> :
        prop.checks.map((c, i) => <span key={i} className={c.level === "error" ? "bad tag" : "warn tag"}>{c.code} @ {String(c.where)}</span>)}</p>
      <p className="small">You are deciding on SHA-256 <code>{prop.sha256}</code></p>
      <div className="row">
        <input placeholder="Your name (required)" value={by} onChange={(e) => setBy(e.target.value)} />
        <button disabled={busy || !by.trim() || errors.length > 0} onClick={() => decide("approve")}>Approve</button>
        <button className="secondary" disabled={busy || !by.trim()} onClick={() => decide("refuse")}>Refuse</button>
        <button className="secondary" disabled={busy || !by.trim()} onClick={() => decide("defer")}>Defer</button>
      </div>
      {errors.length > 0 && <p className="bad small">Approve is disabled: the independent checks found errors.</p>}
      {err && <p className="bad">{err}</p>}
    </div>
  );
}

export default function Planner() {
  const [origin, setOrigin] = useState("Boston, MA");
  const [destination, setDestination] = useState("Los Angeles, CA");
  const [budget, setBudget] = useState(1500);
  const [view, setView] = useState<PlanView | null>(null);
  const [editDay, setEditDay] = useState(2);
  const [request, setRequest] = useState("make day 2 more relaxed");
  const [prop, setProp] = useState<Proposal | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function plan() {
    setBusy(true); setMsg(""); setProp(null);
    try { setView(await api<PlanView>("/api/plan", { origin, destination, budget })); }
    catch (e) { setMsg(String(e)); } finally { setBusy(false); }
  }

  async function propose() {
    if (!view) return;
    setBusy(true); setMsg(""); setProp(null);
    try {
      const r = await api<Proposal>(`/api/plan/${view.plan_id}/edit`, { day: editDay, request });
      if (!r.gate_id) setMsg(r.message ?? r.status); else setProp(r);
    } catch (e) { setMsg(String(e)); } finally { setBusy(false); }
  }

  return (
    <main className="wrap">
      <header>
        <h1>Waypoint</h1>
        <p className="muted">Plan a trip from sourced facts. Change one day; a person approves the exact diff.</p>
        {view && <span className="tag mode">{view.mode} · plan {view.plan_id} v{view.version}</span>}
      </header>

      <div className="card row">
        <label>From <input value={origin} onChange={(e) => setOrigin(e.target.value)} /></label>
        <label>To <input value={destination} onChange={(e) => setDestination(e.target.value)} /></label>
        <label>Budget (USD) <input type="number" value={budget} onChange={(e) => setBudget(Number(e.target.value))} /></label>
        <button disabled={busy} onClick={plan}>Plan trip</button>
      </div>
      {msg && <p className="notice">{msg}</p>}

      {view && (
        <>
          <div className="card">
            <h2>Getting there</h2>
            <div className="options">
              {view.transport_options.map((o) => (
                <div key={o.mode} className={`option ${o.mode === view.plan.transport.mode ? "chosen" : ""}`}>
                  <h3>{o.mode}{o.mode === view.plan.transport.mode && <span className="tag ok">in plan</span>}</h3>
                  <p className="big">{o.price.status === "ok" ? usd(o.price.amount) : <span className="warn">price unavailable</span>}</p>
                  <p>{o.door_to_door_hours} h door to door</p>
                  <p className="muted small">{o.tradeoff}</p>
                  <span className="tag">{o.price.source} · {o.price.retrieved_on}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid">
            <div>
              <h2>Itinerary · {view.trip.origin} → {view.trip.destination}</h2>
              {view.plan.days.map((d) => <DayCard key={d.day} day={d} plan={view.plan} />)}
            </div>
            <div>
              <BudgetTable budget={view.budget} plan={view.plan} />
              <div className="card">
                <h2>Change one day</h2>
                <div className="row">
                  <select value={editDay} onChange={(e) => setEditDay(Number(e.target.value))}>
                    {view.plan.days.map((d) => <option key={d.day} value={d.day}>Day {d.day}</option>)}
                  </select>
                  <input className="grow" value={request} onChange={(e) => setRequest(e.target.value)} />
                  <button disabled={busy} onClick={propose}>Propose</button>
                </div>
              </div>
              {view.history.length > 0 && (
                <div className="card">
                  <h2>Decisions</h2>
                  <ul className="history">
                    {view.history.map((h, i) => (
                      <li key={i}><strong>{h.status}</strong> · day {h.day} “{h.request}” · {h.by} · {h.at} · <code>{h.sha256.slice(0, 12)}</code>{h.detail ? ` · ${h.detail}` : ""}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {prop && <GatePanel prop={prop} base={view} onDecided={(v, m) => { setView(v); setProp(null); setMsg(m); }} />}
        </>
      )}
    </main>
  );
}
