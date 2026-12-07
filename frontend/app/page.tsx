import { Suspense } from "react";
import Planner from "./planner";

// The trip form defaults its dates from today, so it renders per request, not at prerender.
export default function Home() {
  return (
    <Suspense fallback={<main className="wrap"><h1>Waypoint</h1><p className="muted">Loading…</p></main>}>
      <Planner />
    </Suspense>
  );
}
