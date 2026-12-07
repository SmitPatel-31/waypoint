"""Flights. No keyless fare source exists, so the fare is reported as unavailable (never guessed).
Flight time is an ESTIMATE from great-circle distance: distance / 800 km/h + 3 h airport/transfer time."""
from .geo import haversine_km


def flight_estimate(a, b):
    km = haversine_km(a, b)
    return {"distance_km": round(km), "door_to_door_h": round(km / 800 + 3.0, 1),
            "basis": "estimate: great-circle km / 800 km/h + 3 h airports", "sensible": km >= 400}
