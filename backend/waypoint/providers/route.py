"""Driving route via the public OSRM demo server (OpenStreetMap data). Keyless; paced to 1 req/s."""
from ..net import ToolError, fetch_json


def drive(a, b):
    f = fetch_json(f"https://router.project-osrm.org/route/v1/driving/{a[1]},{a[0]};{b[1]},{b[0]}",
                   {"overview": "false"}, ttl_hours=24 * 7)
    if f.data.get("code") != "Ok" or not f.data.get("routes"):
        raise ToolError("not_found", f"no driving route ({f.data.get('code')})", "OSRM")
    r = f.data["routes"][0]
    return {"distance_km": round(r["distance"] / 1000, 1), "duration_h": round(r["duration"] / 3600, 1),
            "source": "OSRM demo server (OpenStreetMap)", "url": f.url, "retrieved_on": f.retrieved_on}
