import type { Block, Issue, Plan } from "../types";
import { hoursText, isHours, isPrice, usd, weekday } from "../lib";
import DayMap from "./DayMap";
import SourceTag from "./SourceTag";

export function BlockRow({ b, plan, mark, issues = [], n }: { b: Block; plan: Plan; mark?: "added" | "removed" | "modified"; issues?: Issue[]; n?: number }) {
  const price = plan.facts[b.cost_fact];
  const hours = plan.facts[b.hours_fact];
  const mine = issues.filter((i) => i.where === b.id);
  return (
    <li className={`block ${mark ?? ""}`}>
      <div className="time">{n != null && <span className="num-badge">{n}</span>}{b.start}–{b.end}<div className="muted small">{b.slot}</div></div>
      <div className="what">
        <strong>{b.url ? <a href={b.url} target="_blank" rel="noreferrer">{b.place}</a> : b.place}</strong>
        <span className="muted"> {b.kind} · {b.area}</span>
        {b.fixed && <span className="tag fixed">fixed</span>}
        {mark && <span className={`tag ${mark}`}>{mark}</span>}
        {b.summary && <div className="muted small">{b.summary}</div>}
        <div className="facts">
          <span>{isPrice(price) && price.status === "ok" ? usd(price.amount) : <span className="warn">price unavailable</span>}</span>
          <span className={isHours(hours) && hours.status === "unknown" ? "warn" : ""}>open {hoursText(isHours(hours) ? hours : undefined)}</span>
          <SourceTag fact={price} />
        </div>
        {isHours(hours) && hours.raw && <div className="muted small">Listed hours: “{hours.raw}”</div>}
        {isPrice(price) && price.raw && <div className="muted small">Listed price: “{price.raw}”</div>}
        {mine.map((i, k) => <div key={k} className={i.level === "error" ? "bad small" : "warn small"}>{i.code}: {i.detail}</div>)}
      </div>
    </li>
  );
}

export default function Itinerary({ plan, issues }: { plan: Plan; issues: Issue[] }) {
  return (
    <div>
      {plan.days.map((d) => (
        <section key={d.day} className="day">
          <div className="dayhead">
            <h3>Day {d.day} <span className="muted">{weekday(d.date)} · {d.area ?? "no area"}</span></h3>
          </div>
          <div className="dayflex">
            {d.blocks.length === 0 ? (d.travel_note ? <p className="muted">✈ {d.travel_note}</p>
              : <p className="warn">Nothing scheduled: no open, reachable listing fit this day.</p>) : (
              <ul>{d.blocks.map((b, i) => <BlockRow key={b.id} b={b} plan={plan} issues={issues} n={i + 1} />)}</ul>
            )}
            <DayMap blocks={d.blocks} />
          </div>
        </section>
      ))}
      <ul className="notes muted small">{plan.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
    </div>
  );
}
