"""Events via Ticketmaster Discovery. Needs TICKETMASTER_API_KEY; without it returns 'no_key' honestly."""
import os

from ..net import ToolError, fetch_json


def events(lat, lon, start, end):
    key = os.environ.get("TICKETMASTER_API_KEY")
    if not key:
        raise ToolError("no_key", "events need TICKETMASTER_API_KEY (free at developer.ticketmaster.com)", "Ticketmaster")
    f = fetch_json("https://app.ticketmaster.com/discovery/v2/events.json",
                   {"apikey": key, "latLong": f"{lat},{lon}", "radius": 25, "unit": "km", "size": 20,
                    "startDateTime": f"{start.isoformat()}T00:00:00Z", "endDateTime": f"{end.isoformat()}T23:59:59Z",
                    "sort": "date,asc"}, ttl_hours=6, redact=("apikey",))
    out = []
    for e in (f.data.get("_embedded") or {}).get("events", []):
        d = e.get("dates", {}).get("start", {})
        pr = (e.get("priceRanges") or [{}])[0]
        out.append({"name": e.get("name"), "date": d.get("localDate"), "time": d.get("localTime"),
                    "venue": ((e.get("_embedded") or {}).get("venues") or [{}])[0].get("name"),
                    "price_min": pr.get("min"), "currency": pr.get("currency"), "url": e.get("url")})
    return {"events": out, "source": "Ticketmaster Discovery API", "url": f.url, "retrieved_on": f.retrieved_on}
