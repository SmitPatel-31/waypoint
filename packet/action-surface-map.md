# Action-surface map

## Executive summary
A search can use paid quota before I see a plan. The approval step controls changes to the itinerary. It doesn’t control those searches. Waypoint has no booking or payment tool.

## Content
_Content drafted by Claude on 2026-12-10 from the code at that date; Smit to check each line against the code before signing._

| Action | Read / propose / write / send | Authority needed | External or irreversible? | Where enforced |
|---|---|---|---|---|
| geocode, weather, drive route, guide pages, places, hours, prices, currency, per diem | read | none (allow-listed tools and hosts) | no | `policy.py` ALLOWED_TOOLS; `net.py` ALLOWED_HOSTS |
| flight fares, events (SerpApi) | read | user's own `SERPAPI_KEY` | no (search only; spends free-tier quota) | same; key redacted in logs |
| event notability (Wikipedia title search) | read | none | no | `notable.py` |
| draft a whole plan (`submit_plan`) | propose | none | no | PROPOSE_TOOLS; plain-code validator must pass |
| change one day (`submit_day`) | propose | none | no | edit checker must pass; a failing proposal never opens a gate |
| apply a change to the saved trip | write (in memory) + log line in `backend/var/decisions.jsonl` | a named person approves the exact SHA-256 shown | no (history records decisions and a new edit can undo a change) | `gate.py`, `trips.py` `decide_gate` (re-checks at approval) |
| MCP tools (places, transport, context) | read | same policy check per call | no | `mcp/*/server.py` → `policy.authorize` |
| book / pay / email / message / delete | — | **never**: no such tool exists; a model asking for one gets "Denied by policy" | yes | `policy.py` deny by default; tests `test_mcp`, `ClaudeLoop` |
| browser loads banner photo (Wikimedia) and Mapbox tiles | read (by the user's browser) | Mapbox: the user's public token | no | frontend only; nothing sent but the token and map position |

## Links (each is a claim — open the target and confirm)
- backend/waypoint/policy.py — ALLOWED_TOOLS / PROPOSE_TOOLS / authorize
- backend/waypoint/net.py — ALLOWED_HOSTS
- backend/waypoint/trips.py — propose_edit (rejected_by_checks), decide_gate (blocked_by_checks)
- mcp/README.md — the MCP tools and their policy names

## Review limits (2026-12-15)

Both edit routes check proposals before review and again at approval. A signed session cookie ties the decision to the browser that created the trip. It can’t establish who read the proposal. Paid searches have daily limits. Keep the demo local.
