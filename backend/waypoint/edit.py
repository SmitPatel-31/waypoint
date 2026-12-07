"""Check that an edit to one day leaves everything else intact."""
from .diff import diff_plans
from .validator import validate, _issue


def _fact_ids(day):
    ids = set()
    for b in day.get("blocks", []):
        ids.update(x for x in (b.get("cost_fact"), b.get("hours_fact")) if x)
    return ids


def check_edit(old, new, target_day, trip):
    issues = []
    d = diff_plans(old, new)
    for n in d["changed_days"]:
        if n != target_day:
            issues.append(_issue("immutable_day_changed", "error", n, f"edit was for day {target_day}"))
    for key in d["shared"]:
        issues.append(_issue("shared_constraint_changed", "error", key, "edit may not change this"))

    # Facts used by untouched days must not change either (a price change is a silent day change).
    changed = set(d["changed_days"])
    for day in old.get("days", []):
        n = day["day"]
        if n == target_day or n in changed:
            continue
        for fid in _fact_ids(day):
            if old["facts"].get(fid) != new.get("facts", {}).get(fid):
                issues.append(_issue("immutable_day_changed", "error", n, f"fact {fid} changed"))
                break

    new_blocks = {b["id"]: (day["day"], b) for day in new.get("days", []) for b in day.get("blocks", [])}
    for day in old.get("days", []):
        for b in day.get("blocks", []):
            if not b.get("fixed"):
                continue
            hit = new_blocks.get(b["id"])
            if hit is None or hit[0] != day["day"] or hit[1] != b:
                issues.append(_issue("fixed_block_changed", "error", b["id"], "fixed blocks may not move or be removed"))

    return issues + validate(new, trip)
