import type { Block } from "../types";

// A plain coordinate sketch of one day's stops (no map tiles, no key): order and spread, not streets.
export default function DayMap({ blocks }: { blocks: Block[] }) {
  const pts = blocks.filter((b) => b.lat != null && b.lon != null) as (Block & { lat: number; lon: number })[];
  if (pts.length < 2) return null;
  const lats = pts.map((p) => p.lat), lons = pts.map((p) => p.lon);
  const [la0, la1, lo0, lo1] = [Math.min(...lats), Math.max(...lats), Math.min(...lons), Math.max(...lons)];
  const W = 220, H = 140, pad = 16;
  const sx = (lon: number) => pad + ((lon - lo0) / (lo1 - lo0 || 1e-6)) * (W - 2 * pad);
  const sy = (lat: number) => H - pad - ((lat - la0) / (la1 - la0 || 1e-6)) * (H - 2 * pad);
  const km = Math.round(Math.hypot((la1 - la0) * 111, (lo1 - lo0) * 111 * Math.cos((la0 * Math.PI) / 180)) * 10) / 10;
  return (
    <figure className="daymap">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Sketch of ${pts.length} stops`}>
        <polyline points={pts.map((p) => `${sx(p.lon)},${sy(p.lat)}`).join(" ")} />
        {pts.map((p) => (
          <g key={p.id}>
            <circle cx={sx(p.lon)} cy={sy(p.lat)} r={8} />
            <text x={sx(p.lon)} y={sy(p.lat) + 3.5} textAnchor="middle">{blocks.indexOf(p) + 1}</text>
          </g>
        ))}
      </svg>
      <figcaption className="muted small">Stop order from listing coordinates · spread ≈ {km} km · not a street map</figcaption>
    </figure>
  );
}
