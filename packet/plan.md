# Plan

## Executive summary
Waypoint gathers the trip data first, then builds a schedule from those options. When a model run fails, the rules planner can still produce a trip. Check the run history to tell which happened.

## Content
_Content drafted by Claude on 2026-12-10 from the code at that date; Smit to check each line against the code before signing._

1. **Gather** (`tripdata.gather`): geocode both places → Wikivoyage guide + districts (places, hours, prices with page
   revision) → currency rates → weather → drive route → nearest airports + fares (SerpApi) → events + notability →
   banner photo. Each part that fails is recorded in `errors` and shown as unavailable; the rest continues.
2. **Plan**: Claude agent (`claude_agent.py`) with read-only tools, or the rules planner without Claude.
   The agent may only finish by `submit_plan`; plain code builds the plan from place ids and attaches the dated facts.
3. **Check** (`validator.py`): grounding, dated sources, opening hours, travel between stops, overlaps, budget, the
   notable-event rule. Errors go back to the agent to fix; only zero errors counts as done.
4. **Show**: itinerary, budget lines with basis and source, map, before-you-go.
5. **Edit one day**: agent `submit_day` (or rules relax) → `check_edit` → gate → person decides.

**Evidence on each edge:** every price/hours fact carries source, URL and retrieval date; every run records its trace,
model and token counts (Sources panel); every decision records its hash.

**Stop paths:** accepted submission (done) · `max_steps` = 10 model calls · refusal · output truncated (`max_tokens`)
· API error → the rules planner is used and the run says so.

**Refusal paths:** policy denies any tool outside the allow-list; an edit for another day is refused; an edit that fails
the checks never reaches the gate; a stale or mismatched hash applies nothing.

**Budget:** at most 10 calls per run, 16,000 output tokens per call, effort `medium`; Haiku 5.5 by default
(measured ≈ $0.01 per plan on 2026-12-07/10). Network: allow-listed hosts only, paced, cached in SQLite (24 h default,
12 h for fares). SerpApi free tier: 250 searches/month.

## Links (each is a claim — open the target and confirm)
- backend/waypoint/tripdata.py — gather
- backend/waypoint/claude_agent.py — Agent._loop, plan, edit
- backend/waypoint/validator.py, backend/waypoint/edit.py
- FRICTIONAL.md — measured costs

## Review limits (2026-12-15)

Both edit routes check proposals before review and again at approval. A signed session cookie ties the decision to the browser that created the trip. It can’t establish who read the proposal. Paid searches have daily limits. Keep the demo local.
