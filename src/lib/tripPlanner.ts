import { supabase } from "@/integrations/supabase/client";
import { invokeSupabaseFunction } from "@/lib/invokeSupabaseFunction";

export type Slot = "morning" | "afternoon" | "evening";
export interface VerifiedPlace { place_id: string; name: string; address: string; lat: number; lng: number; maps_uri: string | null; rating: number | null; photo_url: string | null }
export interface TripActivity {
  id: string; slot: Slot; name: string; kind: string; description: string; estimated_cost_usd: number; duration_minutes: number;
  transport: string; travel_time_from_previous: string; completed: boolean; verified: boolean; place: VerifiedPlace | null; distance_from_previous_km: number | null;
}
export interface TripDay { day: number; title: string; area: string; tips: string[]; activities: TripActivity[] }
export interface TripDestination { name: string; country: string | null; place_id: string; lat: number; lng: number; address: string; cover_photo_url: string | null; is_country: boolean }
export interface TripItinerary { destination: TripDestination; days: number; overview: string; transport_tips: string[]; travel_tips: string[]; itinerary_days: TripDay[]; generated_at: string }
export interface SavedTrip { id: string; destination: string; country: string | null; days: number; itinerary: TripItinerary; estimated_budget_usd: number | null; created_at: string; updated_at: string }

export const DRAFT_KEY = "tripile.tripDraft";
export const MIN_DAYS = 1;
export const MAX_DAYS = 30;

export function validateTripInput(destination: string, days: number): { destination?: string; days?: string } {
  const errors: { destination?: string; days?: string } = {};
  if (destination.trim().length < 2) errors.destination = "Please choose a destination.";
  if (!Number.isInteger(days) || days < MIN_DAYS || days > MAX_DAYS) errors.days = "Choose between 1 and 30 days.";
  return errors;
}

export const dayCost = (d: TripDay) => d.activities.reduce((s, a) => s + Math.max(0, Math.ceil(a.estimated_cost_usd || 0)), 0);
export const tripCost = (t: TripItinerary) => t.itinerary_days.reduce((s, d) => s + dayCost(d), 0);

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, r = (x: number) => (x * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
/** Recomputes straight-line distances between consecutive verified stops after edits. */
export function recomputeDistances(acts: TripActivity[]): TripActivity[] {
  let prev: VerifiedPlace | null = null;
  return acts.map((a) => {
    const d = prev && a.place ? Math.round(haversineKm(prev, a.place) * 10) / 10 : null;
    if (a.place) prev = a.place;
    return { ...a, distance_from_previous_km: d };
  });
}

export const mapLocations = (t: TripItinerary) => t.itinerary_days.flatMap((d) => d.activities.filter((a) => a.place).map((a) => ({ day: d.day, name: a.place!.name, lat: a.place!.lat, lng: a.place!.lng })));

async function call<T>(body: Record<string, unknown>): Promise<T> {
  // Generation is never auto-retried: a repeated request would bill a second AI run.
  const { data, error } = await invokeSupabaseFunction<T & { error?: string }>("trip-planner", body, { noNetworkRetry: true, preserveErrorPayload: true });
  if (error || !data || data.error) {
    throw new Error(data?.error || "We couldn't reach the trip planner. Please try again.");
  }
  return data;
}

export const generateItinerary = (destination: string, days: number, exclude?: string[]) =>
  call<{ itinerary: TripItinerary }>({ action: "generate", destination, days, exclude }).then((r) => r.itinerary);
export const lookupPlace = (query: string, d: TripDestination) =>
  call<{ place: VerifiedPlace }>({ action: "lookup", query, destination: { name: d.name, place_id: d.place_id } }).then((r) => r.place);
export const suggestReplacement = (a: TripActivity, d: TripDestination, avoid: string[]) =>
  call<{ activity: TripActivity }>({ action: "replace", destination: { name: d.name, place_id: d.place_id }, activity: { name: a.name, slot: a.slot, kind: a.kind }, avoid }).then((r) => r.activity);

const row = (t: TripItinerary) => ({
  destination: t.destination.name, country: t.destination.country, days: t.days,
  itinerary: t as unknown as never, estimated_budget_usd: tripCost(t), map_locations: mapLocations(t) as unknown as never,
});

export async function saveTrip(t: TripItinerary, userId: string): Promise<string> {
  const { data, error } = await supabase.from("saved_trips").insert({ ...row(t), user_id: userId }).select("id").single();
  if (error) throw new Error("We couldn't save your trip. Please try again.");
  return data.id;
}
export async function updateTrip(id: string, t: TripItinerary) {
  const { error } = await supabase.from("saved_trips").update(row(t)).eq("id", id);
  if (error) throw new Error("We couldn't save your changes. Please try again.");
}
export async function listTrips(): Promise<SavedTrip[]> {
  const { data, error } = await supabase.from("saved_trips").select("id,destination,country,days,itinerary,estimated_budget_usd,created_at,updated_at").order("updated_at", { ascending: false });
  if (error) throw new Error("We couldn't load your trips.");
  return (data ?? []) as unknown as SavedTrip[];
}
export async function getTrip(id: string): Promise<SavedTrip | null> {
  const { data, error } = await supabase.from("saved_trips").select("id,destination,country,days,itinerary,estimated_budget_usd,created_at,updated_at").eq("id", id).maybeSingle();
  if (error) throw new Error("We couldn't load this trip.");
  return data as unknown as SavedTrip | null;
}
export async function deleteTrip(id: string) {
  const { error } = await supabase.from("saved_trips").delete().eq("id", id);
  if (error) throw new Error("We couldn't delete this trip.");
}
