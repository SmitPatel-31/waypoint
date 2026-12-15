# Data boundary

## Executive summary
A trip includes dates and locations that can go to outside providers. Restarting clears the in-memory itinerary, but cached responses and saved evaluation files can stay on disk.

## Content
_Content drafted by Claude on 2026-12-10 from the code at that date; Smit to check each line against the code before signing._

| Source / file | Label | Provenance (origin, date) | Retention | Deletion |
|---|---|---|---|---|
| fixtures/boston-lax/*.json | synthetic | written by Claude, 2026-12-07 (marked SYNTHETIC) | in repo | git |
| backend/tests SYNTHETIC data | synthetic | in test code | in repo | git |
| Wikivoyage pages (places, hours, prices, guide text) | public, CC BY-SA 4.0 | en.wikivoyage.org, page + revision id + date on every fact | SQLite cache `backend/var/cache.sqlite` (24 h reuse, kept until deleted) | delete the file |
| Open-Meteo, OSRM, Frankfurter, GSA, Wikipedia titles | public | provider + date in each fact | same cache | same |
| SerpApi results (Google Flights / Events) | public data via a third-party API; subject to SerpApi terms | serpapi.com, retrieved_at in each fare/event | same cache; eval snapshots `eval/*/snapshots/` (gitignored) | delete the files |
| backend/data/airports.csv | public domain | OurAirports, downloaded 2026-12-07 | in repo | git |
| Trip requests (cities, dates, party size, budget) | personal-ish (the traveler's plans) | typed by the user | in memory only; lost on restart | restart |
| Gate decisions (name typed, hash, time) | personal (a name) | typed by the approver | `backend/var/decisions.jsonl` | delete the file |
| API keys (Anthropic, SerpApi, Mapbox) | secret | the user's own accounts | `backend/.env`, `frontend/.env.local` (gitignored) | rotate at the provider |
| Eval cases | synthetic | written by Claude 2026-12-10 (`eval/*/cases.json`) | in repo | git |

Sent to Anthropic (Claude API): the trip request and the candidate places/guide text the agent looks up. Not sent: keys
for other services, gate decisions. Sent to SerpApi/Google: origin/destination airports, dates, party size, city name.
Persona traveler: none used.

## Links (each is a claim — open the target and confirm)
- SOURCES.md — licenses
- backend/waypoint/net.py — cache and allow-list
- .gitignore — what stays out of git
