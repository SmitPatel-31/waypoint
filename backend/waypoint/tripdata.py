"""Gather everything a trip needs from live sources, once, into one record.

Every provider failure is recorded in `errors` and the trip continues without that piece
(resilience): a missing source shows up as "unavailable", never as an invented value.
"""
import hashlib
import math
from datetime import date, timedelta

from .hours import parse_for_date
from .money import parse_price
from .net import ToolError
from .providers import events as ev
from .providers import flights, fx, geo, perdiem, route, weather, wikivoyage

COUNTRY_CURRENCY = {"US": "USD", "JP": "JPY", "GB": "GBP", "CA": "CAD", "AU": "AUD", "IN": "INR", "MX": "MXN",
                    "CH": "CHF", "CN": "CNY", "KR": "KRW", "TH": "THB", "SG": "SGD", "NZ": "NZD"}
EURO = {"AT", "BE", "HR", "CY", "EE", "FI", "FR", "DE", "GR", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PT", "SK",
        "SI", "ES"}

INTEREST_WORDS = {
    "museums": ["museum", "gallery", "art", "exhibit"],
    "outdoors": ["park", "garden", "hike", "trail", "beach", "lake", "nature", "botanical", "canyon"],
    "views": ["view", "observatory", "tower", "lookout", "skyline", "summit", "pier"],
    "history": ["histor", "mission", "monument", "temple", "shrine", "castle", "palace", "capitol", "memorial", "old town"],
    "food": ["market", "food", "restaurant", "cafe", "bakery"],
    "nightlife": ["bar", "club", "nightlife", "brewery", "cocktail"],
    "shows": ["theatre", "theater", "comedy", "concert", "music", "show", "opera", "jazz", "live"],
    "shopping": ["shop", "mall", "market", "boutique", "store"],
    "family": ["zoo", "aquarium", "theme park", "children", "kids"],
}
RELAXED_WORDS = ["park", "garden", "beach", "cafe", "tea", "lake", "botanical", "spa", "view"]


def _pid(page, name):
    return "p-" + hashlib.sha1(f"{page}|{name}".encode()).hexdigest()[:8]


def normalize_trip(t: dict) -> dict:
    start = date.fromisoformat(t["start_date"])
    end = date.fromisoformat(t["end_date"])
    if end < start:
        raise ValueError("end_date is before start_date")
    if (end - start).days > 13:
        raise ValueError("trips are limited to 14 days")
    return {
        "origin": t["origin"].strip(), "destination": t["destination"].strip(),
        "start_date": start.isoformat(), "end_date": end.isoformat(),
        "travelers": max(1, min(8, int(t.get("travelers", 1)))),
        "budget": {"amount": float(t["budget"]), "currency": "USD",
                   "scope": "whole trip, whole party: round-trip transport + lodging + listed food and activity "
                            "prices; excludes local transit, shopping, tips and anything without a listed price"},
        "pace": t.get("pace", "moderate") if t.get("pace") in {"relaxed", "moderate", "packed"} else "moderate",
        "interests": [i for i in t.get("interests", []) if i in INTEREST_WORDS] or ["museums", "food", "views"],
        "transport_mode": t.get("transport_mode", "auto"),
        "assumptions": {"mpg": float(t.get("mpg", 30)), "gas_usd_per_gal": float(t.get("gas_usd_per_gal", 3.50)),
                        "max_drive_h_per_day": float(t.get("max_drive_h_per_day", 8))},
    }


def tags_for(listing):
    hay = f"{listing['name']} {listing['content']} {listing['section']}".lower()
    tags = {i for i, words in INTEREST_WORDS.items() if any(w in hay for w in words)}
    if listing["kind"] == "eat":
        tags.add("food")
    if listing["kind"] == "drink":
        tags.add("nightlife")
    if listing["kind"] == "buy":
        tags.add("shopping")
    relaxed = any(w in hay for w in RELAXED_WORDS)
    return sorted(tags), relaxed


def gather(trip_in: dict, today: date | None = None) -> dict:
    trip = normalize_trip(trip_in)
    errors, sources = [], []
    start, end = date.fromisoformat(trip["start_date"]), date.fromisoformat(trip["end_date"])

    def attempt(label, fn):
        try:
            return fn()
        except ToolError as e:
            errors.append({"part": label, **e.as_dict()})
            return None

    o = attempt("origin", lambda: geo.geocode(trip["origin"]))
    d = attempt("destination", lambda: geo.geocode(trip["destination"]))
    if not d:
        raise ToolError("not_found", f"could not find destination {trip['destination']!r}")
    dm = d["match"]
    sources.append({"what": "destination location", "source": d["source"], "url": d["url"], "retrieved_on": d["retrieved_on"]})
    cc = dm.get("country_code") or ""
    local_ccy = COUNTRY_CURRENCY.get(cc) or ("EUR" if cc in EURO else None)

    typed = trip["destination"].split(",")[0].strip()
    qualified = [f"{dm['name']} ({q})" for q in (dm.get("admin1"), dm.get("country")) if q and q != dm["name"]]
    guide = attempt("places & guide", lambda: wikivoyage.city_guide(typed, alt_names=qualified + [dm["name"]]))
    if guide:
        errors.extend({"part": "guide district page", **e} for e in guide["errors"])
        for p in guide["pages"]:
            sources.append({"what": f"places, hours, prices: {p['title']}", "source": f"Wikivoyage rev {p['revid']} ({guide['license']})",
                            "url": p["url"], "retrieved_on": p["retrieved_on"]})

    rates = {}

    def usd(amount, ccy):
        if ccy == "USD":
            return amount, None
        if ccy not in rates:
            rates[ccy] = attempt(f"exchange rate {ccy}", lambda: fx.rate(ccy, "USD"))
        r = rates[ccy]
        if not r:
            return None, None
        return round(amount * r["rate"], 2), r

    places = []
    if guide:
        for l in guide["listings"]:
            if l["kind"] == "go":
                continue
            pr = parse_price(l["price_raw"], local_ccy)
            price = None
            if pr:
                amt, rate = usd(pr["amount"], pr["currency"])
                if amt is not None:
                    price = {"usd": amt, "original": pr, "fx": rate}
            tags, relaxed = tags_for(l)
            area = l["page"].rsplit("/", 1)[1] if "/" in l["page"] else l["page"]
            hours = {}
            for i in range((end - start).days + 1):
                day = start + timedelta(days=i)
                hours[day.isoformat()] = parse_for_date(l["hours_raw"], day)
            places.append({"id": _pid(l["page"], l["name"]), **{k: l[k] for k in (
                "kind", "name", "lat", "lon", "hours_raw", "price_raw", "content", "address", "url", "page",
                "revid", "page_url", "retrieved_on")}, "area": area, "tags": tags, "relaxed": relaxed,
                "price": price, "hours": hours})
        seen = set()
        places = [p for p in places if not (p["id"] in seen or seen.add(p["id"]))]
    if not any(p["kind"] in {"see", "do"} for p in places):
        errors.append({"part": "places & guide", "error": "not_found", "source": "Wikivoyage",
                       "message": "the travel guide has no sightseeing listings for this destination; the itinerary will be empty"})

    w = attempt("weather", lambda: weather.weather(dm["lat"], dm["lon"], start, end, today))
    if w:
        sources.append({"what": "weather", "source": w["source"], "url": w["url"], "retrieved_on": w["retrieved_on"]})

    transport = []
    if o:
        om = o["match"]
        a, b = (om["lat"], om["lon"]), (dm["lat"], dm["lon"])
        fe = flights.flight_estimate(a, b)
        fl = {"mode": "flight", "door_to_door_h": fe["door_to_door_h"], "distance_km": fe["distance_km"],
              "time_basis": fe["basis"], "sensible": fe["sensible"],
              "price": {"status": "unavailable", "reason": "no fare source; check an airline or fare search"}}
        fr = attempt("flight fares", lambda: flights.fares(a, b, start, end, trip["travelers"], today)) if fe["sensible"] else None
        if fr:
            # Cheapest fare among those landing on the earliest date seen: a fare $5 cheaper that lands a
            # day later costs a day of the trip. The full list stays visible.
            first_day = min(o["arrive"][:10] for o in fr["options"])
            best = min((o for o in fr["options"] if o["arrive"][:10] == first_day), key=lambda o: o["price"])
            fl["arrival_local"] = best["arrive"]
            fl["chosen_fare"] = fr["options"].index(best)
            party = best["price"] if flights.PRICE_IS_PARTY_TOTAL else best["price"] * trip["travelers"]
            fl.update({"fares": fr["options"], "departure_airports": fr["departure_airports"],
                       "arrival_airports": fr["arrival_airports"], "price_insights": fr["price_insights"],
                       "google_flights_url": fr["google_flights_url"], "source": fr["source"], "url": fr["url"],
                       "retrieved_on": fr["retrieved_on"], "retrieved_at": fr["retrieved_at"]})
            if best["total_minutes"]:
                fl["door_to_door_h"] = round(best["total_minutes"] / 60 + 2.0, 1)
                fl["time_basis"] = "cheapest fare's outbound flight time (Google Flights) + 2 h airports"
            fl["price"] = {"status": "ok", "usd": round(party, 2),
                           "basis": (("cheapest" if best is fr["options"][0] else f"cheapest fare landing {first_day}") +
                                     f" round-trip economy {best['from']}→{best['to']} "
                                     f"({', '.join(best['airlines']) or 'airline not given'}, {best['stops']} stop(s)), "
                                     + (f"${best['price']:.2f} for {trip['travelers']} adult(s)" if flights.PRICE_IS_PARTY_TOTAL
                                        else f"${best['price']:.2f} x {trip['travelers']} adult(s)")
                                     + ("" if flights.PRICE_IS_PARTY_TOTAL is not None else
                                        " (NOT YET CHECKED whether Google's price is per adult or for all; counted per adult)")
                                     + f"; Google Flights price at {fr['retrieved_at']} UTC, changes often")}
            sources.append({"what": "flight fares", "source": fr["source"], "url": fr["url"], "retrieved_on": fr["retrieved_on"]})
        transport.append(fl)
        r = attempt("driving route", lambda: route.drive(a, b))
        if r:
            asm = trip["assumptions"]
            miles = r["distance_km"] * 0.621371
            fuel = round(2 * miles / asm["mpg"] * asm["gas_usd_per_gal"], 2)
            drive_days = max(1, math.ceil(r["duration_h"] / asm["max_drive_h_per_day"]))
            transport.append({"mode": "drive", "door_to_door_h": r["duration_h"], "distance_km": r["distance_km"],
                              "drive_days_each_way": drive_days, "time_basis": "OSRM driving time, no stops",
                              "source": r["source"], "url": r["url"], "retrieved_on": r["retrieved_on"],
                              "price": {"status": "ok", "usd": fuel, "assumption": True,
                                        "basis": f"fuel only, round trip: 2 x {miles:.0f} mi / {asm['mpg']:.0f} mpg x "
                                                 f"${asm['gas_usd_per_gal']:.2f}/gal (your assumptions); excludes en-route motels"}})
            sources.append({"what": "driving route", "source": r["source"], "url": r["url"], "retrieved_on": r["retrieved_on"]})
        transport.append({"mode": "train/bus", "price": {"status": "unavailable", "reason": "no keyless train or bus source"},
                          "door_to_door_h": None, "note": "see the guide's 'By train' / 'By bus' sections"})

    pdm = None
    if cc == "US":
        state = geo.US_STATES.get(dm.get("admin1") or "", "")
        if state:
            pdm = attempt("GSA per diem", lambda: perdiem.us_rates(dm["name"], state, start.year, start.month))
            if pdm:
                sources.append({"what": "lodging/meals ceiling (estimate)", "source": pdm["source"], "url": pdm["url"],
                                "retrieved_on": pdm["retrieved_on"]})

    evs = attempt("events", lambda: ev.events(dm["lat"], dm["lon"], start, end))

    return {"trip": trip, "origin": o, "destination": d, "local_currency": local_ccy,
            "international": bool(o and o["match"].get("country_code") != cc),
            "places": places, "sections": guide["sections"] if guide else [],
            "guide_title": guide["title"] if guide else None,
            "weather": w, "transport": transport, "perdiem": pdm, "events": evs, "fx": {k: v for k, v in rates.items() if v},
            "errors": errors, "sources": sources}
