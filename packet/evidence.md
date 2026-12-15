# Evidence

## Executive summary
The saved runs show what passed and where the checks fell short. The day 2 replay below uses synthetic data. A dated decision in the browser is still outstanding.

## Content
_Content drafted by Claude on 2026-12-10; Smit to re-run at least one command in each section and add the human observations._

### 1. Code inspection
- Permission policy: `backend/waypoint/policy.py` — deny by default; only read and propose tools; no book/pay/send tool exists.
- Stop condition: `backend/waypoint/claude_agent.py` `Agent._loop` — `done` only after an accepted `submit_*`.
- Gate: `backend/waypoint/gate.py` (SHA-256 of the proposal), `backend/waypoint/trips.py` `propose_edit` / `decide_gate`
  (checks enforced before the gate and again at approval).

### 2. Fixture / test output (no network, no keys)
```bash
cd backend && .venv/bin/python -m unittest discover -s tests
```
Observed 2026-12-10: all tests OK (the count grows as tests are added; see the latest run). Includes the acceptance
contract (only day 2 changes, budget and fixed constraints hold, missing prices visible) on SYNTHETIC fixtures, the
controlled-failure tests, and the MCP stdio tests.

### 3. Model (Claude) output, dated
- 2026-12-10, `claude-haiku-5-5`: `backend/.venv/bin/python eval/run_eval.py dev` and `... heldout` — results in
  `eval/dev/results/` and `eval/heldout/results/`, summary in `eval/README.md`. Held-out seal hash checked before the run:
  `22ed7f020c5512f0bbe5e9045a97593987432f27d3f35208707bc6579a26d030`.
- 2026-12-07, `claude-opus-5-5` and `claude-haiku-5-5`: single live plans and edits for Kyoto, token counts in FRICTIONAL.md.

### 4. Human observation
_TODO (Smit): what you saw yourself in the browser (plan, edit drawer, approve/refuse), with the date. Claude's own
browser checks are in FRICTIONAL.md and are not human observations._

### Day 2 replay

**Fixture result, 2026-12-15.** The prediction held. The fault dropped Lunch Place from day 1. The edit checker returned `immutable_day_changed` and `rejected_by_checks`. Zero gates opened. Clearing the switch and retrying opened one gate for day 2 alone. The saved plan matched the original at version 1 both times. See `evidence/day2-check.txt`. The live run remains separate.

Run from `backend/` with `PYTHONPATH=.:tests .venv/bin/python ../evidence/day2-check.py`. The replay disables network access and replaces the disk logger for the test.

## Links (each is a claim — open the target and confirm)
- eval/README.md, eval/heldout/SEAL.md, eval/failures/README.md, eval/deliberate/README.md
- evidence/frictional/ — Frictional audits before and after, with the clean-container run receipt
- VERIFICATION.md
- backend/tests/
- FRICTIONAL.md
