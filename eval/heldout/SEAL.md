# Held-out seal

`eval/heldout/cases.json` was written and hashed on 2026-12-10, before the first eval run, and committed on its own.

SHA-256: `22ed7f020c5512f0bbe5e9045a97593987432f27d3f35208707bc6579a26d030`

Check: `shasum -a 256 eval/heldout/cases.json` must print the hash above. If it does not, the set changed after sealing.

Limits, stated plainly: Claude wrote these cases (Smit's roadmap had Smit sealing a set on 2026-12-07; that did not happen).
The planner had already been tuned on Kyoto, Boston→LA and other dev cities, but on none of these four.
