# Waypoint — an AI trip planner you can edit one day at a time

## Executive summary

Waypoint is a web app that plans a trip (example: Boston to Los Angeles for a week) from sourced
prices and opening times, and lets the traveler change one day without disturbing the rest. Claude
agents draft the plan through tools; plain code checks the budget arithmetic, opening hours and
sources; and the traveler approves every change in the browser after seeing exactly what changed.
**Status (2026-12-07): project scaffold only. Nothing below "What ran" has run yet.**

## What it is
- Course: INFO 7375 Final Project, due 2026-12-20
- Languages: Python 3.12 (backend, agents, MCP servers, checks) · TypeScript (Next.js frontend)

## Changed since the October pitch
The pitch was "TripMate" (Ahmedabad to Goa, React/Node/Postgres). The plan of 2026-11-21 renamed it
Waypoint (Boston to LA). On 2026-12-07 Smit decided to keep the full web-app scope for the final rather
than narrow to a command-line tool. Logged in FRICTIONAL.md.

## Architecture
```
Next.js frontend ──► FastAPI backend ──► orchestrator agent (Claude, tool use)
  form, itinerary,       /plan, /edit,        ├─ transport agent ─► MCP: transport (flights, drive)
  diff + gate UI         /gate/{id}           ├─ itinerary agent ─► MCP: places (hours, location)
                              │               └─ logistics agent ─► MCP: context (weather, events)
                              ▼
                    validator (plain code) ── budget · hours · overlaps · grounding · edit-diff
                              ▼
                    Postgres: API cache, saved trips, gate decisions
```

## Toolchain (versions installed 2026-12-07)
- Python 3.12.7 · fastapi 0.165.2 · uvicorn 0.56.0 · pydantic 2.14.4 · anthropic 2.17.0 (installed, not used yet)
- Node 22.16.0 · npm 10.9.2 · Next.js 16.5.1 · React 19.3.1 · TypeScript 5
- Postgres, Mapbox, AWS, GitHub Actions: not set up yet

## Run it from a fresh clone (offline, no API keys)
```bash
cd backend && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
```
```bash
cd backend && .venv/bin/python -m unittest discover -s tests -v
```
```bash
cd backend && .venv/bin/uvicorn waypoint.api:app --port 8000
```
```bash
cd frontend && npm install && npm run dev
```
Then open http://localhost:3000, click **Plan trip**, click **Propose** ("make day 2 more relaxed"),
type your name, and Approve / Refuse / Defer. The frontend proxies `/api/*` to port 8000.

## What ran (2026-12-07, by Claude in Smit's session)
- `.venv/bin/python -m unittest discover -s tests` in `backend/`: 27 tests, OK.
- API smoke run with FastAPI's TestClient: plan total 1126.00 with no issues. The day-2 relax edit
  changed only day 2 (removed d2-a and d2-m, added d2-x1), with a new total of 1072.00 and no check
  errors. Loop trace: search_places -> acted, finish -> done. Approving with a wrong hash returned
  stale_view and left the version at 1; approving with the right hash returned approved and version 2.
  An unsupported request ("add a museum") returned unsupported_offline.
- Browser: plan page, transport cards, budget table, and the gate diff rendered at localhost:3000.

## What did not run / is not built
- No live Claude call yet. Edits come from a deterministic offline rule-based editor that is
  labeled `offline-rules` in the UI. It understands only "make day N more relaxed".
- Only Boston -> LA works, with SYNTHETIC prices and hours. No real APIs, MCP servers, Postgres,
  map, before-you-go panel, eval set, or deploy yet.
- State is in memory (lost on restart). Decisions are appended to `backend/var/decisions.jsonl`.

## Where the agentic parts live (fill in with file:line once built)
| Part | Where | Status |
|---|---|---|
| Loop (observe, decide, act, record, stop) + budget | `backend/waypoint/loop.py` (`run_loop`, `max_steps`); used by `agent.py` | built, offline |
| Tools + permission policy enforced in code | `backend/waypoint/policy.py` (deny by default), `tools.py` (fixture-backed) | built, offline; MCP not yet |
| Memory / state | in-memory plans + versions in `api.py`; decision log `backend/var/decisions.jsonl` | partial; Postgres not yet |
| Stop condition (not "the model said done") | `loop.py`: finish counts only if `check_edit` has no errors; else `rejected_finish` | built |
| Human gate bound to what the approver saw | `gate.py` (SHA-256 of diff + plan), `POST /api/gate/{id}/decide`, gate panel in `frontend/app/planner.tsx` | built |

## Packet
The ten documents are in `packet/`. Also: STRANGER-RUN.md, SOURCES.md, FRICTIONAL.md, DEMO.md, ROADMAP.md.
