# Gates

## Executive summary
I want to see what moves and what it costs before I accept an edit. The main trip flow checks the proposal twice. The name on the decision is typed in, so it can’t prove who approved it.

## Content
_Content drafted by Claude on 2026-12-10 from the code at that date; Smit to check each line against the code before signing._

**One gate: applying a change to a trip.** Plans are drafts; nothing changes the saved trip without it.

- **What the approver sees:** the drawer (`frontend/app/components/GatePanel.tsx`) shows every day, marked unchanged or
  with stops added / removed / moved; the known cost before → after; the independent check result; and the SHA-256 of
  the exact proposal (diff, full new plan and both budget summaries) being decided.
- **Before the gate opens:** the edit checker (`edit.py` `check_edit` + `validator.py`) must pass: only the requested day
  changed, no shared item (transport, lodging) changed, fixed blocks kept, prices/hours grounded, open at that time,
  reachable and within budget. An existing overrun may stay if the edit doesn’t increase the total. If not, no gate opens and the trip is unchanged (`rejected_by_checks`).
- **Decisions:** approve / refuse / defer, each with a typed name. The client sends the hash it showed; if it differs
  from the stored one the result is `stale_view` and nothing is applied. Approval re-runs the checks (`blocked_by_checks`
  if anything fails) and refuses if the trip moved to a newer version meanwhile (`stale_view`).
- **While pending:** the trip stays at its current version; the proposal waits in memory. Defer keeps it open.
- **Expiry:** none by time. A proposal goes stale when the trip changes version, and every pending proposal is lost
  when the backend restarts (in-memory state). Not built: a time-based expiry.
- **Rollback:** each decision is appended to `backend/var/decisions.jsonl` and to the trip history with its hash; the
  previous plan is the base of the next edit, so a change is undone by another gated edit. Not built: one-click revert.
- **Who may approve:** only the session that created the trip. The typed name is a label. A wrong hash leaves the gate open.

## Links (each is a claim — open the target and confirm)
- backend/waypoint/gate.py — digest, decide
- backend/waypoint/trips.py — propose_edit, decide_gate
- frontend/app/components/GatePanel.tsx — what is shown
- backend/tests/test_backend.py — ControlledFailure tests

## Review limits (2026-12-15)

Both edit routes check proposals before review and again at approval. A signed session cookie ties the decision to the browser that created the trip. It can’t establish who read the proposal. Paid searches have daily limits. Keep the demo local.
