import type { ErrorRec, Run, Source } from "../types";

export default function Sources({ sources, errors, runs }: { sources: Source[]; errors: ErrorRec[]; runs: Run[] }) {
  return (
    <div className="card">
      <h2>Sources and what failed</h2>
      <table><tbody>
        {sources.map((s, i) => (
          <tr key={i}><td>{s.what}</td><td><a href={s.url} target="_blank" rel="noreferrer">{s.source}</a></td><td className="muted small">{s.retrieved_on}</td></tr>
        ))}
      </tbody></table>
      {errors.length > 0 && (<>
        <h3>Unavailable this run</h3>
        <ul className="list">{errors.map((e, i) => <li key={i} className="warn small"><strong>{e.part}</strong>: {e.message} <span className="muted">({e.error})</span></li>)}</ul>
      </>)}
      <h3>Agent runs</h3>
      <ul className="list">{runs.map((r, i) => (
        <li key={i} className="small"><strong>{r.kind}</strong> · engine {r.engine} · {r.status}{r.fallback ? ` · ${r.fallback}` : ""}{r.error ? ` · ${r.error}` : ""}
          {r.usage && ` · ${r.usage.calls} call(s), ${r.usage.input_tokens} in / ${r.usage.output_tokens} out tokens`}</li>
      ))}</ul>
    </div>
  );
}
