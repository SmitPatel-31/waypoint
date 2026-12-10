# Failure cases

Each case is something that actually happened in a run (date and evidence given), what caught it (or that nothing
did), and its state now. Written by Claude on 2026-12-10 from the runs logged in FRICTIONAL.md and the eval results in
`eval/*/results/`. "Open" means the failure still happens today.

| # | Case | Seen | Caught by | State |
|---|---|---|---|---|
| F1 | Haiku left out a notable event that fit the trip (嵐山花灯路, Kyoto Dec 11) | 2026-12-07, live Haiku run (FRICTIONAL.md) | nothing at first: the plan passed every check | fixed: `notable_event_missing` sends the plan back once (test `test_notable_event_that_fits_is_sent_back_once`) |
| F2 | Edit checker errors were shown but not enforced: a proposal changing another day could be approved | 2026-12-10, found while building the controlled failure | nothing (the UI only displayed the errors) | fixed: `rejected_by_checks` before the gate, `blocked_by_checks` at approval (tests `ControlledFailure`) |
| F3 | No dinner after an evening event in Arashiyama: the area's restaurants list closing by 18:00 | 2026-12-07 rules plan; 2026-12-10 Haiku plan | the validator does not require a dinner slot | open: the day ends without dinner; the plan shows it, it does not invent one |
| F4 | A day pairs distant areas (Nijō Castle, Central, then the Arashiyama event ~10 km away) | 2026-12-07 Haiku run | travel check passes: times are estimated at 25 km/h + 10 min, not routed | open: estimates can be wrong; labeled "estimate, not routed" in the plan notes |
| F5 | Trips more than ~4 weeks out get no events: Google Events lists mostly the coming weeks | 2026-12-07, Kyoto Jan 6-9: 28 events returned, none on the trip dates | shown as "no events listed" | open: a source limit, stated in the README |
| F6 | The departure day's end time is assumed (13:30), because return-flight times are not looked up | every flight plan | stated in the plan notes as an assumption | open |
| F7 | Haiku needs several tries: 3 submissions sent back (stops scheduled while closed, then the missing event) before one was accepted | 2026-12-07 live Haiku run | the validator inside the loop | handled: the checks, not the model, keep the plan valid; costs extra calls |
| F8 | Anyone with the page can approve; the approver's name is free text, not authenticated | by design so far | nothing | open: out of scope for the course build; recorded in packet/gates.md |
