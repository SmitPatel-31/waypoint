import type { Budget, Plan } from "../types";
import { isPrice, usd } from "../lib";
import SourceTag from "./SourceTag";

export default function BudgetPanel({ budget, plan }: { budget: Budget; plan: Plan }) {
  const over = budget.total > budget.budget;
  return (
    <div className="card">
      <h2>Budget</h2>
      <table>
        <tbody>
          {budget.all_lines.map((l, i) => {
            const f = plan.facts[l.fact];
            return (
              <tr key={i}>
                <td>{l.label}{l.unit ? <span className="muted"> ({l.unit})</span> : null}
                  {isPrice(f) && f.basis && <div className="muted small">{f.basis}</div>}</td>
                <td className="num">{l.status === "ok" ? usd(l.amount) : <span className="warn">{l.status}</span>}
                  {isPrice(f) && (f.assumption || f.estimate) && <div className="tag warn">{f.assumption ? "your assumption" : "estimate"}</div>}</td>
                <td><SourceTag fact={f} /></td>
              </tr>
            );
          })}
          <tr className="total">
            <td>Known total{budget.incomplete && <span className="warn"> (incomplete)</span>}</td>
            <td className={`num ${over ? "bad" : ""}`}>{usd(budget.total)}</td>
            <td>of {usd(budget.budget)} · {usd(budget.remaining)} left</td>
          </tr>
        </tbody>
      </table>
      <p className="muted small">USD. Scope: {budget.scope}.</p>
      {budget.unpriced.length > 0 && (
        <p className="warn small">{budget.unpriced.length} item(s) have no listed price and are not in the total (not guessed).</p>
      )}
    </div>
  );
}
