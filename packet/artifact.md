# Artifact

## Executive summary
Start without keys to try the rules planner and the day editor. A working page alone won’t tell you which planner ran, so check the engine recorded with the trip.

## Content
_Content drafted by Claude on 2026-12-10 from the code at that date; Smit to check each line against the code before signing._

Run it from a fresh clone (details and options in README.md, sections "Install", "Tests", "Usage (run it)"):

```bash
cd backend && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
cd backend && .venv/bin/python -m unittest discover -s tests
cd backend && .venv/bin/uvicorn waypoint.api:app --port 8000
cd frontend && npm install && npm run dev        # http://localhost:3000
```

Without any key the rules planner runs and fares/events show as unavailable. With `ANTHROPIC_API_KEY` (or
`ant auth login`) the Claude agent plans; with `SERPAPI_KEY` fares and events are live.
Optional: `docker-compose up --build`; MCP servers in `mcp/`; eval with `backend/.venv/bin/python eval/run_eval.py dev`.

## Links (each is a claim — open the target and confirm)
- README.md — "Install", "Tests" and "Usage (run it)"
- STRANGER-RUN.md — what happened when someone else tried
