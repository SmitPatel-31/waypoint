"""FastAPI app. Run: cd backend && .venv/bin/uvicorn waypoint.api:app --reload --port 8000"""
import copy
import json
import uuid
from pathlib import Path

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from . import tools
from .agent import edit_plan
from .budget import compute
from .diff import diff_plans
from .edit import check_edit
from .gate import decide, open_gate
from .validator import validate

VAR = Path(__file__).resolve().parents[1] / "var"
VAR.mkdir(exist_ok=True)
app = FastAPI(title="Waypoint")
PLANS, GATES = {}, {}


def _log(rec):
    with (VAR / "decisions.jsonl").open("a") as f:
        f.write(json.dumps(rec) + "\n")


class TripIn(BaseModel):
    origin: str = "Boston, MA"
    destination: str = "Los Angeles, CA"
    budget: float = 1500.0


class EditIn(BaseModel):
    day: int
    request: str


class DecisionIn(BaseModel):
    decision: str
    seen_sha256: str
    by: str


def _view(pid):
    p = PLANS[pid]
    return {"plan_id": pid, "version": p["version"], "trip": p["trip"], "plan": p["plan"],
            "budget": compute(p["plan"], p["trip"]), "issues": validate(p["plan"], p["trip"]),
            "transport_options": tools.call("search_flights"), "history": p["history"],
            "mode": "offline (synthetic fixtures)" if tools.offline() else "live"}


@app.get("/api/health")
def health():
    import os
    from .config import claude_available, load_env
    load_env()
    return {"ok": True, "claude": claude_available(),
            "optional_keys": {k: bool(os.environ.get(k)) for k in ("TICKETMASTER_API_KEY", "GSA_API_KEY", "SERPAPI_KEY")},
            "demo_fixture_mode": "POST /api/plan (synthetic Boston-LA)", "live_mode": "POST /api/trips"}


@app.post("/api/plan")
def create_plan(t: TripIn):
    if "boston" not in t.origin.lower() or "los angeles" not in t.destination.lower():
        raise HTTPException(422, "Offline mode only has synthetic data for Boston -> Los Angeles.")
    trip = json.loads((tools.FIX / "trip.json").read_text())
    trip["budget"]["amount"] = t.budget
    plan = json.loads((tools.FIX / "plan_original.json").read_text())
    pid = uuid.uuid4().hex[:8]
    PLANS[pid] = {"trip": trip, "plan": plan, "version": 1, "history": []}
    return _view(pid)


@app.get("/api/plan/{pid}")
def get_plan(pid: str):
    if pid not in PLANS:
        raise HTTPException(404, "unknown plan")
    return _view(pid)


@app.post("/api/plan/{pid}/edit")
def propose_edit(pid: str, e: EditIn):
    if pid not in PLANS:
        raise HTTPException(404, "unknown plan")
    p = PLANS[pid]
    r = edit_plan(p["plan"], p["trip"], e.day, e.request)
    if not r.get("proposal"):
        return {"status": r["status"], "message": r.get("message"), "engine": r.get("engine")}
    new = r["proposal"]
    d = diff_plans(p["plan"], new)
    proposal = {"plan_id": pid, "base_version": p["version"], "day": e.day, "request": e.request,
                "diff": d, "plan": new}
    g = open_gate(proposal)
    GATES[g["gate_id"]] = g
    return {"status": r["status"], "engine": r["engine"], "steps": r["steps"], "trace": r["trace"],
            "gate_id": g["gate_id"], "sha256": g["sha256"], "diff": d, "proposed_plan": new,
            "checks": check_edit(p["plan"], new, e.day, p["trip"]),
            "budget_before": compute(p["plan"], p["trip"]), "budget_after": compute(new, p["trip"])}


@app.post("/api/gate/{gid}/decide")
def decide_gate(gid: str, d: DecisionIn):
    g = GATES.get(gid)
    if g is None:
        raise HTTPException(404, "unknown or closed gate")
    try:
        r = decide(g, d.decision, d.seen_sha256, d.by)
    except ValueError as ex:
        raise HTTPException(422, str(ex))
    prop = g["proposal"]
    p = PLANS[prop["plan_id"]]
    if r["status"] == "approved":
        if p["version"] != prop["base_version"]:
            r["status"] = "stale_view"
            r["detail"] = "plan changed since this proposal was made"
        else:
            p["plan"] = copy.deepcopy(prop["plan"])
            p["version"] += 1
    if r["status"] != "deferred":
        GATES.pop(gid, None)
    rec = {**r, "plan_id": prop["plan_id"], "day": prop["day"], "request": prop["request"]}
    p["history"].append(rec)
    _log(rec)
    return {"decision": rec, "plan": _view(prop["plan_id"])}


# ---------------- live trips (any city) ----------------
from datetime import date as _date, timedelta as _td

from . import trips as _trips
from .config import load_env as _load_env
from .net import ToolError as _ToolError

_load_env()


class LiveTripIn(BaseModel):
    origin: str
    destination: str
    start_date: str = (_date.today() + _td(days=30)).isoformat()
    end_date: str = (_date.today() + _td(days=33)).isoformat()
    travelers: int = 1
    budget: float = 1500.0
    currency: str = "USD"  # the budget's currency; converted to USD at the ECB rate
    pace: str = "moderate"
    interests: list[str] = ["museums", "food", "views"]
    transport_mode: str = "auto"
    mpg: float = 30
    gas_usd_per_gal: float = 3.50
    engine: str | None = None  # "rules" forces the free rules planner (testing); default: Claude when configured


class LiveEditIn(BaseModel):
    day: int
    request: str
    engine: str | None = None  # "rules" forces the free rules editor (testing); default: Claude when configured


@app.get("/api/suggest")
def live_suggest(q: str = ""):
    """Type-ahead for the From/To fields (Open-Meteo geocoding, keyless) with each place's nearest airports."""
    from .providers import airports, geo
    try:
        items = geo.suggest(q)
    except _ToolError as e:
        return {"items": [], "error": e.as_dict()}
    for it in items:
        it["airports"] = [a["iata"] for a in airports.nearest(it.pop("lat"), it.pop("lon"))]
    return {"items": items, "source": "Open-Meteo geocoding (GeoNames); airports: OurAirports"}


@app.post("/api/trips")
def live_create(t: LiveTripIn):
    try:
        d = t.model_dump()
        eng = d.pop("engine", None)
        if eng not in (None, "rules", "claude"):
            raise ValueError("engine must be 'rules' or 'claude'")
        return _trips.create(d, engine=eng)
    except ValueError as e:
        raise HTTPException(422, str(e))
    except _ToolError as e:
        raise HTTPException(502 if e.kind not in {"not_found"} else 404, str(e))


@app.get("/api/trips/{tid}")
def live_get(tid: str):
    if tid not in _trips.TRIPS:
        raise HTTPException(404, "unknown trip (trips are in memory; restarting the backend clears them)")
    return _trips.view(tid)


@app.post("/api/trips/{tid}/edit")
def live_edit(tid: str, e: LiveEditIn):
    if tid not in _trips.TRIPS:
        raise HTTPException(404, "unknown trip")
    if e.engine not in (None, "rules", "claude"):
        raise HTTPException(422, "engine must be 'rules' or 'claude'")
    return _trips.propose_edit(tid, e.day, e.request, engine=e.engine)


@app.post("/api/trips/gate/{gid}/decide")
def live_decide(gid: str, d: DecisionIn):
    try:
        return _trips.decide_gate(gid, d.decision, d.seen_sha256, d.by)
    except KeyError as e:
        raise HTTPException(404, str(e))
    except ValueError as e:
        raise HTTPException(422, str(e))
