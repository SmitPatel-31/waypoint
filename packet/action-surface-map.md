# Action-surface map

## Executive summary
_TODO (Smit): what this document is, why to read it, what it decided — plain language._

## Content
_Content drafted by Claude on 2026-12-10 from the code at that date; Smit to check each line against the code before signing._

| Action | Read / propose / write / send | Authority needed | External or irreversible? | Where enforced |
|---|---|---|---|---|
| geocode, weather, drive route, guide pages, places, hours, prices, currency, per diem | read | none (allow-listed tools and hosts) | no | `policy.py` ALLOWED_TOOLS; `net.py` ALLOWED_HOSTS |
| flight fares, events (SerpApi) | read | user's own `SERPAPI_KEY` | no (search only; spends free-tier quota) | same; key redacted in logs |
| event notability (Wikipedia title search) | read | none | no | `notable.py` |
| draft a whole plan (`submit_plan`) | propose | none | no | PROPOSE_TOOLS; plain-code validator must pass |
| change one day (`submit_day`) | propose | none | no | edit checker must pass; a failing proposal never opens a gate |
| apply a change to the saved trip | write (in memory) + log line in `backend/var/decisions.jsonl` | a named person approves the exact SHA-256 shown | no (old version kept in history; a new edit can undo) | `gate.py`, `trips.py` `decide_gate` (re-checks at approval) |
| MCP tools (places, transport, context) | read | same policy check per call | no | `mcp/*/server.py` → `policy.authorize` |
| book / pay / email / message / delete | — | **never**: no such tool exists; a model asking for one gets "Denied by policy" | yes | `policy.py` deny by default; tests `test_mcp`, `ClaudeLoop` |
| browser loads banner photo (Wikimedia) and Mapbox tiles | read (by the user's browser) | Mapbox: the user's public token | no | frontend only; nothing sent but the token and map position |

## Links (each is a claim — open the target and confirm)
- backend/waypoint/policy.py — ALLOWED_TOOLS / PROPOSE_TOOLS / authorize
- backend/waypoint/net.py — ALLOWED_HOSTS
- backend/waypoint/trips.py — propose_edit (rejected_by_checks), decide_gate (blocked_by_checks)
- mcp/README.md — the MCP tools and their policy names
