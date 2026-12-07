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

## Toolchain (pin versions once installed)
- Python 3.12.x, FastAPI, uvicorn, anthropic, mcp
- Node 20+, Next.js, Mapbox GL
- Postgres 16 (Docker locally, RDS in AWS)
- AWS (ECS or Lambda) · GitHub Actions

## Exact commands (fill in as each one works)
```bash
cd backend && python3 -m unittest discover -s tests -v
```
```bash
cd backend && uvicorn waypoint.api:app --reload
```
```bash
cd frontend && npm install && npm run dev
```
```bash
cd backend && python3 -m eval.run_eval
```
Offline mode (no keys, fixtures only) must work for the stranger run: `WAYPOINT_OFFLINE=1`.

## What ran
- Nothing yet.

## What did not run
- Everything above.

## Where the agentic parts live (fill in with file:line once built)
| Part | Where | Status |
|---|---|---|
| Loop (observe, decide, act, record, stop) + budget | `backend/waypoint/orchestrator.py` | not built |
| Tools + permission policy enforced in code | `mcp/*`, `backend/waypoint/policy.py` | not built |
| Memory / state | Postgres + `backend/waypoint/state.py` | not built |
| Stop condition (not "the model said done") | validator pass or budget exhausted | not built |
| Human gate bound to what the approver saw | `/gate/{id}` + diff SHA-256, frontend approve/refuse/defer | not built |

## Packet
The ten documents are in `packet/`. Also: STRANGER-RUN.md, SOURCES.md, FRICTIONAL.md, DEMO.md, ROADMAP.md.
