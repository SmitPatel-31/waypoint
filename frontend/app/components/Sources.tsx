import type { ErrorRec, Run, Source } from "../types";

export default function Sources({ sources, errors, runs }: { sources: Source[]; errors: ErrorRec[]; runs: Run[] }) {
  return (
    <details className="card sources">
      <summary>
        <span><h3 style={{ display: "inline", margin: 0 }}>Sources, failures and agent runs</h3>
          <span className="muted small"> · {sources.length} sources{errors.length ? ` · ${errors.length} unavailable` : ""}</span></span>
        <span className="link-btn">Show</span>
      </summary>
      <table className="src-table"><tbody>
        {sources.map((s, i) => (
          <tr key={i}><td>{s.what}</td><td><a href={s.url} target="_blank" rel="noreferrer">{s.source}</a></td><td className="muted xs num">{s.retrieved_on}</td></tr>
        ))}
      </tbody></table>
      {errors.length > 0 && (<>
        <h3 style={{ marginTop: 18 }}>Unavailable this run</h3>
        <ul>{errors.map((e, i) => <li key={i} className="passage small"><b>{e.part}</b> <span className="pill warn">{e.error}</span><div className="muted xs">{e.message}</div></li>)}</ul>
      </>)}
      <h3 style={{ marginTop: 18 }}>Agent runs</h3>
      <ul>{runs.map((r, i) => (
        <li key={i} className="passage small"><b>{r.kind}</b> · {r.engine} · <span className={r.status === "done" ? "ok" : "warn"}>{r.status}</span>
          {r.usage && <span className="muted"> · {r.usage.model ? `${r.usage.model} · ` : ""}{r.usage.calls} call(s), {r.usage.input_tokens.toLocaleString()} in / {r.usage.output_tokens.toLocaleString()} out tokens</span>}
          {r.fallback && <div className="muted xs">{r.fallback}</div>}{r.error && <div className="bad xs">{r.error}</div>}</li>
      ))}</ul>
    </details>
  );
}
