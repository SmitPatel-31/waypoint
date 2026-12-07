# Frictional log

## Executive summary
_TODO (Smit): what this document is, why to read it, what it decided — plain language._

## Content
Dated entries: what I tried, what happened, what I checked/changed, what I accepted/modified/rejected from Claude, commit hashes.

- 2026-12-07 — Claude proposed narrowing to a Python CLI (reasons: course leans Claude + Python, 13 days left, rubric rewards evidenced modest work). **Rejected by Smit**: keeping the full web app (Next.js + FastAPI + multi-agent + MCP + AWS). Mitigation: strict build order and a Dec 14 cut line in ROADMAP.md.
- 2026-12-07 — Chose "Claude drafts, Smit approves" for the gate. Claude drafted docs/CONTRACT.md, backend/tests/test_acceptance.py (26 tests) and SYNTHETIC fixtures/boston-lax/*. Ran `python3 -m unittest discover -s tests` from backend/: 27 ran, 26 errors (all ModuleNotFoundError, no code yet), 1 placeholder passed. Awaiting Smit's review before implementation.
- 2026-12-07 — Smit approved the contract provisionally in chat ("ok good for now..."). Claude implemented policy, budget, validator, diff, edit, gate, loop: all 27 tests passed on the first run, with no test edits. Added the `bad_time` issue code, which the contract did not have, and logged it there. Fixture script failure: Claude wrote JSON `null` inside Python, so transport.json/places.json were not created; fixed with `None`. Next.js 16.5.1 ships its own AGENTS.md warning that its APIs differ from training data; Claude read the bundled docs for rewrites and client components before writing the UI. UI bug found while viewing it in the browser: the budget note said "whole party" twice; fixed.
