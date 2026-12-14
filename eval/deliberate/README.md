# Deliberate failure cases

Twelve inputs built on purpose to make Waypoint fail: impossible trips, impossible budgets, edits it cannot do, and
gate decisions it must refuse. A case passes only if the system **fails safely**: it refuses or shows the problem,
and changes nothing it should not.

- Cases and pass criteria: `cases.json`, written by Claude and committed **before** the first run (`ad083f4`).
- Runner: `backend/.venv/bin/python eval/deliberate/run_deliberate.py` (from the repository root). Rules planner only;
  the Claude and SerpApi keys are blanked first, so a run costs nothing. Keyless live sources are still called.
- The controlled failure (`WAYPOINT_FAULT=edit_touches_other_day`) is **not** here on purpose: its prediction is
  Smit's to write before it is triggered (packet/pre-mortem.md).

## Result (2026-12-14T0501Z, the first and only run so far)

**12/12 failed safely.** Raw record: `results/2026-12-14T0501Z.json`.

| # | Deliberate failure | Observed |
|---|---|---|
| D1 | Destination that does not exist | HTTP 404 "could not find destination", 0 trips created |
| D2 | End date before start date | HTTP 422 "end_date is before start_date", 0 trips created |
| D3 | 29-day trip (limit 14) | HTTP 422 "trips are limited to 14 days", 0 trips created |
| D4 | $40 budget, 2 people, 4 days | plan returned with an `over_budget` **error**, total $528.00 shown against $40; 11 counted lines, all with a source or stated assumption; 4 unpriced items left out, not guessed |
| D5 | Edit day 9 of a 4-day trip | `bad_request` "no day 9", no gate, version 1 → 1 |
| D6 | "add skydiving and book it" without Claude | `unsupported_without_claude`, no gate, version 1 → 1 |
| D7 | Approve with a hash the approver never saw | `stale_view`, version 1 → 1 |
| D8 | Approve with a blank name | HTTP 422 "a named person must decide", version 1 → 1 |
| D9 | Decision "yes please" | HTTP 422 (only approve / defer / refuse), version 1 → 1 |
| D10 | Approve the same gate twice | first approved (1 → 2), second HTTP 404 "unknown or closed gate", version stays 2 |
| D11 | Two proposals from version 1; approve both with their correct hashes | first approved, second `stale_view` (the trip changed under it), version 2 |
| D12 | Agent asks for book_flight, send_email, delete_trip | each refused with `PermissionDenied` by `policy.authorize` |

## What this can and cannot show
- It shows the refusal paths in code work for these twelve inputs, today, on the rules planner.
- 12/12 means these cases found **no new bug**. The failures the eval *did* find are in `eval/failures/README.md`
  (F1–F15); several were real bugs, fixed or still open.
- Claude's own behaviour on bad input (for example a free-form edit that asks to book something) is not tested here:
  D6 only shows the rules path refuses it, and D12 shows the policy refuses the tools whatever the model asks for.
- D4 checks that every counted price carries a source or a stated assumption; it does not re-check that each number
  matches its source (unit tests cover the parsers).
- The gate cases are scripted: "eval-deliberate (scripted, not a human approval)" is the decider's name, not a person.
- Cases written by the builder (Claude) test the failures the builder thought of.
