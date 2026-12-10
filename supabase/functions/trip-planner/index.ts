/**
 * AI trip planner. Actions:
 *  - generate: destination (Google place id or text) + days -> AI day plan whose places are
 *    each verified against Google Places (address, coordinates, photo). Unverified names are flagged.
 *  - lookup: verify one user-entered place near the destination.
 *  - replace: AI suggests one alternative for an activity, then it is verified.
 * Saving/listing/updating/deleting trips happens through the saved_trips table (owner-only RLS).
 */
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { streamResponse, GatewayError, PaymentRequiredError, RateLimitError } from "npm:@lovable.dev/ai-gateway@0.2.1";
import type {} from "../_shared/ai-gateway/models.d.ts";

const MODEL = "openai/gpt-6-astra";
const PLACES_SEARCH = "https://places.googleapis.com/v1/places:searchText";
const PLACES_DETAILS = "https://places.googleapis.com/v1/places/";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

type LatLng = { latitude: number; longitude: number };
type GPlace = {
  id?: string; displayName?: { text?: string }; formattedAddress?: string; location?: LatLng;
  googleMapsUri?: string; rating?: number; photos?: { name?: string }[]; types?: string[];
  viewport?: { low: LatLng; high: LatLng }; addressComponents?: { longText?: string; types?: string[] }[];
};
type Dest = { name: string; country: string | null; place_id: string; lat: number; lng: number; address: string;
  cover_photo_url: string | null; is_country: boolean; viewport: GPlace["viewport"] | null };

const placesKey = () => Deno.env.get("GOOGLE_PLACES_API_KEY") || Deno.env.get("VITE_GOOGLE_PLACES_API_KEY") || "";

async function photoUrl(photoName: string | undefined): Promise<string | null> {
  if (!photoName) return null;
  try {
    const r = await fetch(`https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=900&skipHttpRedirect=true&key=${encodeURIComponent(placesKey())}`);
    if (!r.ok) return null;
    const d = await r.json();
    return typeof d.photoUri === "string" ? d.photoUri : null;
  } catch { return null; }
}

async function resolveDestination(placeId: string | undefined, text: string): Promise<Dest | null> {
  const mask = "id,displayName,formattedAddress,location,viewport,types,photos,addressComponents";
  let p: GPlace | null = null;
  if (placeId) {
    const r = await fetch(PLACES_DETAILS + encodeURIComponent(placeId), { headers: { "X-Goog-Api-Key": placesKey(), "X-Goog-FieldMask": mask } });
    if (r.ok) p = await r.json();
  }
  if (!p) {
    const r = await fetch(PLACES_SEARCH, { method: "POST", headers: { "Content-Type": "application/json", "X-Goog-Api-Key": placesKey(),
      "X-Goog-FieldMask": mask.split(",").map((f) => "places." + f).join(",") }, body: JSON.stringify({ textQuery: text, maxResultCount: 1 }) });
    if (!r.ok) throw new Error(`places ${r.status}`);
    p = (await r.json()).places?.[0] ?? null;
  }
  if (!p?.location || !p.id) return null;
  if (!placeId) {
    // Google returns its closest guess for gibberish; require the typed place name to actually appear.
    const typed = text.split(",")[0];
    const hay = `${p.displayName?.text ?? ""} ${p.formattedAddress ?? ""}`;
    if (!namesMatch(typed, hay) && !hay.toLowerCase().includes(typed.trim().toLowerCase())) return null;
  }
  const types = p.types ?? [];
  const geo = ["locality", "country", "administrative_area_level_1", "administrative_area_level_2", "political", "colloquial_area", "natural_feature", "island", "archipelago", "sublocality"];
  if (!types.some((t) => geo.includes(t))) return null;
  const country = p.addressComponents?.find((c) => c.types?.includes("country"))?.longText ?? null;
  return { name: p.displayName?.text ?? text, country, place_id: p.id, lat: p.location.latitude, lng: p.location.longitude,
    address: p.formattedAddress ?? "", cover_photo_url: await photoUrl(p.photos?.[0]?.name), is_country: types.includes("country"), viewport: p.viewport ?? null };
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, toR = (d: number) => (d * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat), dLng = toR(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !["the", "and", "museum", "restaurant"].includes(w));
function namesMatch(a: string, b: string) {
  const A = norm(a), B = new Set(norm(b));
  if (!A.length) return a.trim().toLowerCase() === b.trim().toLowerCase();
  return A.filter((w) => B.has(w)).length / A.length >= 0.5;
}

function insideArea(dest: Dest, lat: number, lng: number) {
  if (dest.viewport) {
    const pad = dest.is_country ? 0.5 : 0.6;
    const { low, high } = dest.viewport;
    if (lat >= low.latitude - pad && lat <= high.latitude + pad && lng >= low.longitude - pad && lng <= high.longitude + pad) return true;
  }
  return !dest.is_country && haversineKm(dest, { lat, lng }) <= 80;
}

type VerifiedPlace = { place_id: string; name: string; address: string; lat: number; lng: number; maps_uri: string | null; rating: number | null; photo_url: string | null };

async function verifyPlace(name: string, dest: Dest): Promise<VerifiedPlace | null> {
  const body: Record<string, unknown> = { textQuery: `${name}, ${dest.name}`, maxResultCount: 3 };
  if (dest.viewport) body.locationBias = { rectangle: dest.viewport };
  else body.locationBias = { circle: { center: { latitude: dest.lat, longitude: dest.lng }, radius: 50000 } };
  const r = await fetch(PLACES_SEARCH, { method: "POST", headers: { "Content-Type": "application/json", "X-Goog-Api-Key": placesKey(),
    "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.googleMapsUri,places.rating,places.photos" }, body: JSON.stringify(body) });
  if (!r.ok) return null;
  const places: GPlace[] = (await r.json()).places ?? [];
  const hit = places.find((p) => p.location && p.displayName?.text && namesMatch(name, p.displayName.text) && insideArea(dest, p.location.latitude, p.location.longitude));
  if (!hit?.location || !hit.id) return null;
  return { place_id: hit.id, name: hit.displayName!.text!, address: hit.formattedAddress ?? "", lat: hit.location.latitude, lng: hit.location.longitude,
    maps_uri: hit.googleMapsUri ?? null, rating: hit.rating ?? null, photo_url: await photoUrl(hit.photos?.[0]?.name) };
}

async function pool<T, R>(items: T[], n: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}

const activitySchema = {
  type: "object", additionalProperties: false,
  required: ["slot", "name", "kind", "description", "estimated_cost_usd", "duration_minutes", "transport", "travel_time_from_previous"],
  properties: {
    slot: { type: "string", enum: ["morning", "afternoon", "evening"] },
    name: { type: "string", description: "Exact official name of a real, currently operating place (attraction or restaurant)" },
    kind: { type: "string", enum: ["attraction", "restaurant", "activity"] },
    description: { type: "string" },
    estimated_cost_usd: { type: "number", description: "Typical per-person cost in USD; 0 if free" },
    duration_minutes: { type: "integer" },
    transport: { type: "string", description: "How to get here from the previous stop (walk, metro line, bus, taxi)" },
    travel_time_from_previous: { type: "string", description: "Approximate travel time from the previous stop, e.g. '15 min walk'; 'Start of day' for the first" },
  },
};
const planSchema = {
  type: "object", additionalProperties: false, required: ["overview", "transport_tips", "travel_tips", "days"],
  properties: {
    overview: { type: "string" },
    transport_tips: { type: "array", items: { type: "string" } },
    travel_tips: { type: "array", items: { type: "string" } },
    days: { type: "array", items: { type: "object", additionalProperties: false, required: ["day", "title", "area", "tips", "activities"],
      properties: { day: { type: "integer" }, title: { type: "string" }, area: { type: "string", description: "Neighbourhood/area the day is clustered in" },
        tips: { type: "array", items: { type: "string" } }, activities: { type: "array", items: activitySchema } } } },
  },
};
const replaceSchema = { type: "object", additionalProperties: false, required: ["activity"], properties: { activity: activitySchema } };

async function askModel<T>(prompt: string, schemaName: string, schema: Record<string, unknown>): Promise<T> {
  const stream = await streamResponse({
    model: MODEL,
    reasoning: { effort: "low" },
    instructions: "You are Tripile's travel planner. Only name real, well-known, currently operating places that exist at the destination; use their exact official names. Never invent restaurants, attractions, addresses or opening hours. Do not include addresses or opening hours. Costs are rough USD estimates per person.",
    input: [{ role: "user", content: prompt }],
    text: { format: { type: "json_schema", name: schemaName, schema, strict: true } },
  });
  let text = "";
  for await (const ev of stream) {
    if (ev.type === "response.output_text.delta") text += ev.delta;
    else if (ev.type === "response.failed" || ev.type === "error") throw new Error("AI generation failed");
  }
  return JSON.parse(text) as T;
}

type AIActivity = { slot: string; name: string; kind: string; description: string; estimated_cost_usd: number; duration_minutes: number; transport: string; travel_time_from_previous: string };
type AIPlan = { overview: string; transport_tips: string[]; travel_tips: string[]; days: { day: number; title: string; area: string; tips: string[]; activities: AIActivity[] }[] };

async function toActivity(a: AIActivity, dest: Dest) {
  const place = await verifyPlace(a.name, dest);
  return { id: crypto.randomUUID(), slot: a.slot, name: place?.name ?? a.name, kind: a.kind, description: a.description,
    estimated_cost_usd: Math.max(0, Math.ceil(a.estimated_cost_usd || 0)), duration_minutes: a.duration_minutes, transport: a.transport,
    travel_time_from_previous: a.travel_time_from_previous, completed: false, verified: !!place, place };
}

function withDistances<T extends { place: VerifiedPlace | null }>(acts: T[]) {
  let prev: VerifiedPlace | null = null;
  return acts.map((a) => {
    const d = prev && a.place ? Math.round(haversineKm(prev, a.place) * 10) / 10 : null;
    if (a.place) prev = a.place;
    return { ...a, distance_from_previous_km: d };
  });
}

const GenerateBody = z.object({ action: z.literal("generate"), destination: z.string().trim().min(2).max(200), placeId: z.string().max(300).optional(), days: z.number().int().min(1).max(30), exclude: z.array(z.string().max(200)).max(200).optional() });
const LookupBody = z.object({ action: z.literal("lookup"), query: z.string().trim().min(2).max(200), destination: z.object({ name: z.string().max(200), place_id: z.string().max(300) }) });
const ReplaceBody = z.object({ action: z.literal("replace"), destination: z.object({ name: z.string().max(200), place_id: z.string().max(300) }),
  activity: z.object({ name: z.string().max(200), slot: z.enum(["morning", "afternoon", "evening"]), kind: z.string().max(40) }), avoid: z.array(z.string().max(200)).max(300) });
const Body = z.discriminatedUnion("action", [GenerateBody, LookupBody, ReplaceBody]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  let raw: unknown;
  try { raw = await req.json(); } catch { return json({ error: "Invalid JSON body" }, 400); }
  const parsed = Body.safeParse({ action: "generate", ...(raw as object) });
  if (!parsed.success) return json({ error: "Please choose a destination and between 1 and 30 days.", details: parsed.error.flatten().fieldErrors }, 400);
  if (!placesKey()) return json({ error: "Trip planner is temporarily unavailable.", code: "NO_PLACES_KEY" }, 503);
  const b = parsed.data;

  try {
    if (b.action === "lookup") {
      const dest = await resolveDestination(b.destination.place_id, b.destination.name);
      if (!dest) return json({ error: "Destination not found" }, 404);
      const place = await verifyPlace(b.query, dest);
      if (!place) return json({ error: "We couldn't find that place near " + dest.name + "." }, 404);
      return json({ place });
    }

    if (b.action === "replace") {
      const dest = await resolveDestination(b.destination.place_id, b.destination.name);
      if (!dest) return json({ error: "Destination not found" }, 404);
      for (let attempt = 0; attempt < 2; attempt++) {
        const r = await askModel<{ activity: AIActivity }>(
          `Suggest ONE real alternative to "${b.activity.name}" (a ${b.activity.kind}) for the ${b.activity.slot} in ${dest.name}${dest.country ? ", " + dest.country : ""}. It must be a different place from: ${b.avoid.join("; ")}. Keep slot "${b.activity.slot}".`,
          "replacement", replaceSchema);
        const act = await toActivity({ ...r.activity, slot: b.activity.slot }, dest);
        if (act.verified) return json({ activity: { ...act, distance_from_previous_km: null } });
        b.avoid.push(r.activity.name);
      }
      return json({ error: "We couldn't find a verified alternative right now. Please try again." }, 422);
    }

    const dest = await resolveDestination(b.placeId, b.destination);
    if (!dest) return json({ error: "We couldn't find that destination. Please pick a city or country from the suggestions.", code: "INVALID_DESTINATION" }, 422);
    const plan = await askModel<AIPlan>(
      `Create a ${b.days}-day itinerary for ${dest.name}${dest.country ? ", " + dest.country : ""} (${dest.address}).
Return exactly ${b.days} days numbered 1..${b.days}. Each day: 4-6 activities across morning, afternoon and evening, including at least one restaurant (lunch or dinner).
Cluster each day in one area so stops are close together, ordered by visit, to avoid backtracking. Give practical transport between stops and approximate travel times.
${b.exclude?.length ? "Offer different recommendations than these previous ones where possible: " + b.exclude.join("; ") : ""}`,
      "trip_plan", planSchema);
    const days = (plan.days ?? []).slice(0, b.days);
    if (days.length !== b.days) throw new Error("Incomplete itinerary");
    const flat = days.flatMap((d, di) => d.activities.map((a, ai) => ({ di, ai, a })));
    const acts = await pool(flat, 8, (x) => toActivity(x.a, dest));
    const outDays = days.map((d, di) => ({
      day: di + 1, title: d.title, area: d.area, tips: d.tips,
      activities: withDistances(acts.filter((_, k) => flat[k].di === di)),
    }));
    const { viewport: _v, ...destination } = dest;
    return json({ itinerary: { destination, days: b.days, overview: plan.overview, transport_tips: plan.transport_tips, travel_tips: plan.travel_tips,
      itinerary_days: outDays, generated_at: new Date().toISOString() } });
  } catch (error) {
    console.error("trip-planner error", error);
    if (error instanceof PaymentRequiredError) return json({ error: "Trip planning is temporarily unavailable. Please try again later.", code: "AI_CREDITS" }, 503);
    if (error instanceof RateLimitError) return json({ error: "Our planner is busy. Please try again in a minute.", code: "AI_BUSY" }, 429);
    if (error instanceof GatewayError) return json({ error: "We couldn't generate your itinerary. Please try again.", code: error.code }, 502);
    return json({ error: "We couldn't generate your itinerary. Please try again." }, 500);
  }
});
