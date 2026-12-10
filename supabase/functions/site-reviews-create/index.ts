import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "npm:zod@3.23.8";
import { corsHeaders, getCaller, json, REVIEW_CATEGORIES, serviceClient } from "../_shared/siteReviews.ts";

const Body = z.object({
  displayName: z.string().trim().min(2).max(50),
  rating: z.number().int().min(1).max(5),
  category: z.enum(REVIEW_CATEGORIES),
  title: z.string().trim().min(3).max(100),
  body: z.string().trim().min(30).max(1500),
  bookingReference: z.string().trim().max(40).optional().or(z.literal("")),
  website: z.string().max(0).optional().or(z.literal("")), // honeypot
  elapsedMs: z.number().min(0).optional(),
});

const LINK_RE = /(https?:\/\/|www\.)/gi;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { user } = await getCaller(req);
    if (!user) return json({ error: "Please sign in to write a review." }, 401);

    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: "Please check the form and try again.", issues: parsed.error.flatten().fieldErrors }, 400);
    const input = parsed.data;

    // Spam protection: honeypot, too-fast submissions, link stuffing.
    if (input.website || (input.elapsedMs !== undefined && input.elapsedMs < 4000)) {
      return json({ error: "We couldn't accept this review. Please try again." }, 400);
    }
    if ((input.body.match(LINK_RE) ?? []).length > 0) {
      return json({ error: "Please remove links from your review." }, 400);
    }

    const db = serviceClient();
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count: recent } = await db
      .from("site_reviews")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", since);
    if ((recent ?? 0) > 0) return json({ error: "You can submit one review every 24 hours." }, 429);

    // Booking verification: only when the reference belongs to this user's confirmed booking.
    let verification_status = "unverified";
    let booking_reference: string | null = null;
    const ref = input.bookingReference?.trim();
    if (ref) {
      const isUuid = /^[0-9a-f-]{36}$/i.test(ref);
      const orFilter = [`duffel_booking_reference.eq.${ref.toUpperCase()}`, `amadeus_pnr.eq.${ref.toUpperCase()}`];
      if (isUuid) orFilter.push(`id.eq.${ref}`);
      const { data: booking } = await db
        .from("bookings")
        .select("id")
        .eq("user_id", user.id)
        .eq("status", "confirmed")
        .or(orFilter.join(","))
        .limit(1)
        .maybeSingle();
      if (!booking) {
        return json({ error: "We couldn't find a confirmed booking with that reference on your account. Leave it blank to submit without verification." }, 400);
      }
      verification_status = "verified";
      booking_reference = ref.toUpperCase();
    }

    const { data, error } = await db
      .from("site_reviews")
      .insert({
        user_id: user.id,
        display_name: input.displayName,
        title: input.title,
        body: input.body,
        rating: input.rating,
        category: input.category,
        source: "customer",
        moderation_status: "pending",
        verification_status,
        booking_reference,
        demo: false,
      })
      .select("id, moderation_status, verification_status")
      .single();
    if (error) throw error;
    return json({ data }, 201);
  } catch (e) {
    console.error("site-reviews-create", e);
    return json({ error: "Unable to submit your review. Please try again." }, 500);
  }
});
