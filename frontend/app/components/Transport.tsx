import type { Fare, TransportOption } from "../types";
import { usd } from "../lib";

export default function Transport({ options, chosen }: { options: TransportOption[]; chosen: string }) {
  if (!options.length) return <div className="card"><h2>Getting there</h2><p className="warn">Origin not found, so no transport options.</p></div>;
  return (
    <div className="card">
      <h2>Getting there <span className="muted small">(round trip)</span></h2>
      <div className="options">
        {options.map((o) => (
          <div key={o.mode} className={`option ${o.mode === chosen ? "chosen" : ""}`}>
            <h3>{o.mode}{o.mode === chosen && <span className="tag ok">in plan</span>}{o.sensible === false && <span className="tag warn">short distance</span>}</h3>
            <p className="big">{o.price.status === "ok" ? usd(o.price.usd) : <span className="warn">price unavailable</span>}</p>
            <p>{o.door_to_door_h != null ? `${o.door_to_door_h} h one way` : "time unknown"}
              {o.drive_days_each_way ? ` · ${o.drive_days_each_way} driving day(s) each way` : ""}
              {o.distance_km ? ` · ${Math.round(o.distance_km)} km` : ""}</p>
            <p className="muted small">{o.price.basis ?? o.price.reason}</p>
            {o.time_basis && <p className="muted small">Time: {o.time_basis}</p>}
            {o.note && <p className="muted small">{o.note}</p>}
            {o.departure_airports && o.arrival_airports && (
              <p className="muted small">Searched {o.departure_airports.map((a) => a.iata).join(", ")} → {o.arrival_airports.map((a) => a.iata).join(", ")}
                {o.price_insights?.price_level ? ` · Google rates prices “${o.price_insights.price_level}”` : ""}</p>
            )}
            {o.arrival_local && <p className="small">Fare in the plan lands <b>{o.arrival_local}</b> local time</p>}
            {o.fares && o.fares.length > 0 && <Fares fares={o.fares} chosen={o.chosen_fare ?? 0} />}
            {o.google_flights_url && <a className="small" href={o.google_flights_url} target="_blank" rel="noreferrer">Open this search in Google Flights</a>}
            {o.source && <a className="tag" href={o.url} target="_blank" rel="noreferrer">{o.source} · {o.retrieved_on}</a>}
          </div>
        ))}
      </div>
    </div>
  );
}

const hm = (t: string) => t?.slice(11, 16);
const dur = (m: number | null) => (m == null ? "" : `${Math.floor(m / 60)} h ${m % 60} m`);

function Fares({ fares, chosen }: { fares: Fare[]; chosen: number }) {
  return (
    <ul className="fares">
      {fares.map((f, i) => (
        <li key={i} className={i === chosen ? "chosen-fare" : ""}>
          <span className="big-ish">{usd(f.price)}{i === chosen && <span className="tag ok">in plan</span>}</span>
          <span>{f.airlines.join(" + ") || "airline not given"}</span>
          <span className="muted small">{f.from} {f.depart?.slice(5, 10)} {hm(f.depart)} → {f.to} {f.arrive?.slice(5, 10)} {hm(f.arrive)} · {dur(f.total_minutes)} ·{" "}
            {f.stops === 0 ? "nonstop" : `${f.stops} stop(s)${f.layovers.length ? ` via ${f.layovers.map((l) => l.airport).join(", ")}` : ""}`}
            {f.layovers.some((l) => l.overnight) ? " · overnight layover" : ""}</span>
          <span className="muted small">{f.legs.map((l) => l.flight_number).join(", ")}</span>
        </li>
      ))}
    </ul>
  );
}
