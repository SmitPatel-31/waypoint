# Audit note

## Executive summary
I’d keep the demo local. Both edit routes now block failed proposals. I can verify the browser session that sent a decision, but I can’t tell who read the change.

## What I knew going in

I don’t have a dated prediction from before the independent review. The December 15 prediction covers a later replay. By then the test for the opposite direction already existed.

## What failed

In Kyoto the planner left out a festival and still passed (F1). The check now sends a missed event back for another try. It can still accept a day without dinner (F3). I’d notice that pretty quickly on the trip.

F2 was more serious. An edit could show an error and still be approved. In the replay I expected the main trip path to catch a day 1 deletion during a day 2 edit.

**Fixture result, 2026-12-15.** The prediction held. The fault dropped Lunch Place from day 1. The edit checker returned `immutable_day_changed` and `rejected_by_checks`. Zero gates opened. Clearing the switch and retrying opened one gate for day 2 alone. The saved plan matched the original at version 1 both times. See `evidence/day2-check.txt`. The [live browser run](evidence.md) also caught a day 1 deletion. With the switch off, the browser test refused the day 2 proposal. The saved checksum matched at all three checkpoints.

## Review and fix order

All ten findings have a genuine issue. The [row-by-row assessment](../evidence/review/2026-12-14-independent-review.md) separates observed behavior from possible impact. The December 15 changes cover all ten. The $1 example in finding 1 needs a correction. An edit that lowers an existing overrun can pass. The regression test forces a failed proposal directly.

## Gap Account

I asked to hide unknown prices and hours. That made the schedule shorter, but a traveler looking at the total can’t tell how much is missing. The API still carries the evidence. I’d bring back a count beside the total and let people expand it to see the missing items and dated sources.

The evaluation has a similar blind spot. Four of four held-out plans passed the agent checks. A parser can supply the wrong price to both the planner and the checker. I’d compare the adult price against the original listing in a separate test before trusting that result.

## Sign-off

- **Checked** — Main trip edit rejection and recovery, two price examples and two ambiguous opening times.
- **How** — Synthetic rules trip, saved-plan comparison, direct parser calls and review of the code paths below.
- **Browser decision** — I approved the day 2 edit as `Smit` on December 18 at 9:10:02 a.m. CST. The [decision log](../evidence/2026-12-18-gate.jsonl) matches the proposal shown in the browser.
- **Not checked** — A new user following the README, key rotation or real-world frequency of the parser errors.
- **Not claiming** — Complete trip costs, authenticated approval or consistent enforcement across every route.
- **Cleared by** — Nobody yet.
- **Decision** — Overall sign-off remains withheld. The [December 18 approval](evidence.md#my-gate-decision--december-18-2026) covers one itinerary edit.

## Links (each is a claim — open the target and confirm)
- eval/README.md — dev and held-out results
- eval/deliberate/README.md — 12 deliberate failure cases and their limits
- eval/failures/README.md — failed cases F1–F15
- evidence/review/2026-12-14-independent-review.md — the reviewer's findings, to be judged genuine or false positive
- VERIFICATION.md — what was checked, how, and what was not
- packet/pre-mortem.md — the prediction for the controlled failure
