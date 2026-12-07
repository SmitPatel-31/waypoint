import type { BeforeYouGo as B } from "../types";
import { weekday } from "../lib";

export default function BeforeYouGo({ b }: { b: B }) {
  const w = b.weather;
  return (
    <div className="card">
      <h2>Before you go</h2>
      <h3>Weather</h3>
      {w ? (
        <>
          <p className={`small ${w.kind === "forecast" ? "" : "warn"}`}>{w.source} · retrieved {w.retrieved_on}</p>
          <table className="wx"><tbody>
            {w.days.map((d) => (
              <tr key={d.date}><td>{weekday(d.date)}</td><td className="num">{d.tmin_c?.toFixed(0)}–{d.tmax_c?.toFixed(0)} °C</td>
                <td className="num">{d.precip_mm?.toFixed(1)} mm{d.precip_prob_pct != null ? ` · ${d.precip_prob_pct}%` : ""}</td>
                <td className="muted small">{d.observed_date ? `observed ${d.observed_date}` : ""}</td></tr>
            ))}
          </tbody></table>
        </>
      ) : <p className="warn">Weather unavailable.</p>}

      <h3>Pack</h3>
      <ul className="list">{b.packing.map((p, i) => <li key={i}><strong>{p.item}</strong> <span className="muted small">— {p.why}</span></li>)}</ul>

      {b.documents.length > 0 && (<><h3>Documents</h3><ul className="list">{b.documents.map((d, i) => <li key={i}>{d}</li>)}</ul></>)}

      <h3>Book ahead?</h3>
      {b.advance_bookings.length === 0 ? <p className="muted small">No planned stop mentions reservations in its guide listing. That is not proof none are needed.</p> : (
        <ul className="list">{b.advance_bookings.map((x, i) => (
          <li key={i}><strong>Day {x.day}: {x.place}</strong><div className="muted small">“{x.quote}” — <a href={x.url} target="_blank" rel="noreferrer">{x.source}</a></div></li>
        ))}</ul>
      )}

      <h3>Getting around</h3>
      {b.local_transport.length === 0 ? <p className="muted small">The guide had no matching passage.</p> :
        b.local_transport.map((p, i) => (
          <details key={i}><summary>{p.heading} <span className="muted small">({p.page}, rev {p.revid})</span></summary>
            <p className="small">{p.text}</p><a className="tag" href={p.url} target="_blank" rel="noreferrer">Wikivoyage · {p.retrieved_on}</a></details>
        ))}
      {b.stay_safe.map((p, i) => (
        <details key={"s" + i}><summary>Stay safe: {p.heading}</summary><p className="small">{p.text}</p>
          <a className="tag" href={p.url} target="_blank" rel="noreferrer">Wikivoyage · {p.retrieved_on}</a></details>
      ))}

      <h3>Events</h3>
      {b.events.length ? (
        <>
          <p className="muted small">Only events that pass the notability rule (own Wikipedia article, or named in the travel guide; never classes,
            workshops or meetups) go into the itinerary. The rest are listed here.</p>
          <ul className="list">{[...b.events].sort((x, y) => Number(!!y.notable) - Number(!!x.notable)).map((e, i) => (
            <li key={i} className={e.notable ? "" : "muted"}>
              {e.notable && <span className="tag ok">worth going</span>} {e.when ?? `${e.date ?? ""} ${e.time ?? ""}`} ·{" "}
              <a href={e.url} target="_blank" rel="noreferrer">{e.name}</a> <span className="muted small">{e.venue}</span>
              {e.notable_reason && <div className="small">{e.notable_reason}</div>}
            </li>
          ))}</ul>
        </>
      ) : <p className="warn small">{b.events_status === "ok" ? "No events listed on Google for these dates (Google mostly lists the coming weeks)." : b.events_status}</p>}
    </div>
  );
}
