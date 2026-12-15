# Demo recording

## Executive summary
The recording needs to show one edit from the tool call through the decision in the browser. The existing film uses a synthetic voice. My own walkthrough is still pending.

## Existing film

[Local film](youtube/smit-waypoint-film/Waypoint%20-%20Smit%20Patel%20-%20Final%20Project%20Film%20%281080p%29.mp4) (4:03 per the build log, local workspace only)

- Filename — `Waypoint - Smit Patel - Final Project Film (1080p).mp4`
- SHA-256 — `afb44ccbd6c727c5a6dce47996a085c2054a70f0adae57533fadfb25592a9570`

## Walkthrough outline (target 4:30)

- 0:00–0:40 — Show the original trip and point out the crowded day.
- 0:40–1:50 — Open a run trace. Follow one tool request to its result and explain what makes the loop stop.
- 1:50–2:40 — Ask for a lighter day 2. Compare the stops and the cost.
- 2:40–3:50 — Decide in the drawer and check the saved version and neighboring days.
- 3:50–4:30 — Point out one missing cost and explain what the total leaves out.

## Personal recording (pending)
- Link:
- Filename:
- SHA-256: (`shasum -a 256 <file>`)
- Shows: loop at __, tools at __, human gate at __

## Links (each is a claim — open the target and confirm)
- README.md — "Where the agentic parts live" (what the recording should point at)
- backend/waypoint/claude_agent.py — the loop
- backend/waypoint/policy.py — the tool policy
- frontend/app/components/GatePanel.tsx — the human gate
