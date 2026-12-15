# Pre-mortem for the day 2 replay

## Executive summary
The easiest mistake to miss is a stop disappearing on a day I didn’t ask to edit. The test below checks whether the app catches that before it asks me to approve anything.

## Content
I own the recovery. If another day changes, reject the proposal, turn off the fault and retry from the same version. Even a clean retry could leave an awkward gap between stops.

A second risk is a missing fare. I’d compare the provider response with the budget lines and leave the fare out of the known total if there’s no quote. The traveler could still mistake that subtotal for the full cost.

## Links (each is a claim — open the target and confirm)
- backend/waypoint/faults.py — `touch_other_day`, the switch that injects the failure (`WAYPOINT_FAULT=edit_touches_other_day`)
- backend/waypoint/edit.py — `check_edit`, the independent check expected to catch it
- backend/waypoint/trips.py — `propose_edit` (`rejected_by_checks`) and `decide_gate` (`blocked_by_checks`)
- backend/tests/test_backend.py — `ControlledFailure` unit tests (not the live trigger)
- eval/failures/README.md — failures that already happened (F1–F15)

## Controlled check planned on 2026-12-15

For a local rules trip with stops on both days, I expect a day 2 edit with `WAYPOINT_FAULT=edit_touches_other_day` to lose a day 1 stop in the proposal. My confidence is 95%. The existing day 1 test covers the reverse direction, and `check_edit` compares every other day before opening a gate. I expect `immutable_day_changed`, no new gate and no change to the saved plan or version. With the switch off, the same request should reach review.

This prediction follows implementation and the earlier unit test. It covers a separate fixture run.
