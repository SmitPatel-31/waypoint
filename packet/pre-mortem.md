# Pre-mortem (written BEFORE building)

## Executive summary
_TODO (Smit): what this document is, why to read it, what it decided — plain language._

## Content
Predicted failures, each with detection, owner, response, residual risk. Pick ONE to trigger on purpose as the controlled failure (suggested: the edit silently changes day 3, or a missing price gets invented).

## Links (each is a claim — open the target and confirm)
- backend/waypoint/faults.py — `touch_other_day`, the switch that injects the failure (`WAYPOINT_FAULT=edit_touches_other_day`)
- backend/waypoint/edit.py — `check_edit`, the independent check expected to catch it
- backend/waypoint/trips.py — `propose_edit` (`rejected_by_checks`) and `decide_gate` (`blocked_by_checks`)
- backend/tests/test_backend.py — `ControlledFailure` unit tests (not the live trigger)
- eval/failures/README.md — failures that already happened (F1–F15)
