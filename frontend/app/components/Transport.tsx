import type { TransportOption } from "../types";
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
            {o.source && <a className="tag" href={o.url} target="_blank" rel="noreferrer">{o.source} · {o.retrieved_on}</a>}
          </div>
        ))}
      </div>
    </div>
  );
}
