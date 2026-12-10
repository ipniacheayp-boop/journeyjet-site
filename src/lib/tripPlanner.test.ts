import { describe, expect, it } from "vitest";
import { dayCost, recomputeDistances, tripCost, validateTripInput, type TripActivity, type TripItinerary } from "./tripPlanner";

const act = (cost: number, lat?: number, lng?: number): TripActivity => ({
  id: String(Math.random()), slot: "morning", name: "x", kind: "attraction", description: "", estimated_cost_usd: cost, duration_minutes: 60,
  transport: "", travel_time_from_previous: "", completed: false, verified: lat != null, distance_from_previous_km: null,
  place: lat != null ? { place_id: "p", name: "x", address: "", lat, lng: lng!, maps_uri: null, rating: null, photo_url: null } : null,
});

describe("trip planner rules", () => {
  it("requires a destination and 1–30 whole days", () => {
    expect(validateTripInput("", 3).destination).toBeTruthy();
    expect(validateTripInput("London", 0).days).toBeTruthy();
    expect(validateTripInput("London", 31).days).toBeTruthy();
    expect(validateTripInput("London", 2.5).days).toBeTruthy();
    expect(validateTripInput("London", 30)).toEqual({});
  });
  it("adds daily and total budgets with whole-dollar rounding up", () => {
    const t = { itinerary_days: [{ day: 1, title: "", area: "", tips: [], activities: [act(10.2), act(0)] }, { day: 2, title: "", area: "", tips: [], activities: [act(25)] }] } as unknown as TripItinerary;
    expect(dayCost(t.itinerary_days[0])).toBe(11);
    expect(tripCost(t)).toBe(36);
  });
  it("measures distance only between consecutive verified places, skipping unverified ones", () => {
    const r = recomputeDistances([act(0, 51.5007, -0.1246), act(0), act(0, 51.5033, -0.1196)]);
    expect(r[0].distance_from_previous_km).toBeNull();
    expect(r[1].distance_from_previous_km).toBeNull();
    expect(r[2].distance_from_previous_km).toBe(0.5);
  });
});
