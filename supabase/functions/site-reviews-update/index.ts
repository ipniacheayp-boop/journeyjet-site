import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "npm:zod@3.23.8";
import { corsHeaders, getCaller, json, REVIEW_CATEGORIES, serviceClient } from "../_shared/siteReviews.ts";

const Fields = {
  displayName: z.string().trim().min(2).max(50),
  rating: z.number().int().min(1).max(5),
  category: z.enum(REVIEW_CATEGORIES),
  title: z.string().trim().min(3).max(100),
  body: z.string().trim().min(30).max(1500),
};

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("approve"), reviewId: z.string().uuid() }),
  z.object({ action: z.literal("reject"), reviewId: z.string().uuid() }),
  z.object({ action: z.literal("remove"), reviewId: z.string().uuid() }),
  z.object({
    action: z.literal("edit"),
    reviewId: z.string().uuid(),
    displayName: Fields.displayName.optional(),
    rating: Fields.rating.optional(),
    category: Fields.category.optional(),
    title: Fields.title.optional(),
    body: Fields.body.optional(),
  }),
  z.object({ action: z.literal("create_testimonial"), ...Fields }),
]);

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { user, isAdmin } = await getCaller(req);
    if (!user) return json({ error: "Unauthorized" }, 401);
    if (!isAdmin) return json({ error: "Forbidden" }, 403);

    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: "Invalid request", issues: parsed.error.flatten() }, 400);
    const input = parsed.data;
    const db = serviceClient();
    const now = new Date().toISOString();

    if (input.action === "create_testimonial") {
      const { data, error } = await db
        .from("site_reviews")
        .insert({
          user_id: null,
          display_name: input.displayName,
          rating: input.rating,
          category: input.category,
          title: input.title,
          body: input.body,
          source: "admin",
          verification_status: "unverified",
          moderation_status: "approved",
          moderated_at: now,
          moderated_by: user.id,
          demo: false,
        })
        .select("id")
        .single();
      if (error) throw error;
      return json({ data }, 201);
    }

    let patch: Record<string, unknown> = { updated_at: now };
    if (input.action === "approve" || input.action === "reject") {
      patch = { ...patch, moderation_status: input.action === "approve" ? "approved" : "rejected", moderated_at: now, moderated_by: user.id };
    } else if (input.action === "remove") {
      patch = { ...patch, is_deleted: true, moderated_at: now, moderated_by: user.id };
    } else {
      if (input.displayName !== undefined) patch.display_name = input.displayName;
      if (input.rating !== undefined) patch.rating = input.rating;
      if (input.category !== undefined) patch.category = input.category;
      if (input.title !== undefined) patch.title = input.title;
      if (input.body !== undefined) patch.body = input.body;
    }

    const { data, error } = await db.from("site_reviews").update(patch).eq("id", input.reviewId).select("id").maybeSingle();
    if (error) throw error;
    if (!data) return json({ error: "Review not found" }, 404);
    return json({ data });
  } catch (e) {
    console.error("site-reviews-update", e);
    return json({ error: "Unable to update the review." }, 500);
  }
});
