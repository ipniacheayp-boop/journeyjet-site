import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "npm:zod@3.23.8";
import { corsHeaders, getCaller, json, PUBLIC_COLUMNS, REVIEW_CATEGORIES, serviceClient } from "../_shared/siteReviews.ts";

const Body = z.object({
  filter: z.enum(["recent", "highest", "lowest"]).default("recent"),
  page: z.coerce.number().int().min(1).max(500).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(9),
  category: z.enum(REVIEW_CATEGORIES).optional(),
  admin: z.boolean().optional(),
  status: z.enum(["pending", "approved", "rejected", "all"]).optional(),
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const raw = req.method === "POST" ? await req.json().catch(() => ({})) : Object.fromEntries(new URL(req.url).searchParams);
    const parsed = Body.safeParse(raw);
    if (!parsed.success) return json({ error: "Invalid request" }, 400);
    const { filter, page, limit, category, admin, status } = parsed.data;
    const db = serviceClient();

    if (admin) {
      const { isAdmin } = await getCaller(req);
      if (!isAdmin) return json({ error: "Forbidden" }, 403);
      let q = db
        .from("site_reviews")
        .select(`${PUBLIC_COLUMNS}, user_id, booking_reference, moderation_status, moderated_at`, { count: "exact" })
        .eq("is_deleted", false)
        .eq("demo", false)
        .order("created_at", { ascending: false });
      if (status && status !== "all") q = q.eq("moderation_status", status);
      const { data, count, error } = await q.range((page - 1) * limit, page * limit - 1);
      if (error) throw error;
      return json({ data: data ?? [], count: count ?? 0 });
    }

    // Public: approved, non-deleted, non-demo only.
    let q = db
      .from("site_reviews")
      .select(PUBLIC_COLUMNS, { count: "exact" })
      .eq("is_deleted", false)
      .eq("demo", false)
      .eq("moderation_status", "approved");
    if (category) q = q.eq("category", category);
    if (filter === "highest") q = q.order("rating", { ascending: false });
    if (filter === "lowest") q = q.order("rating", { ascending: true });
    q = q.order("created_at", { ascending: false });
    const { data, count, error } = await q.range((page - 1) * limit, page * limit - 1);
    if (error) throw error;

    const { data: ratings, error: statsError } = await db
      .from("site_reviews")
      .select("rating")
      .eq("is_deleted", false)
      .eq("demo", false)
      .eq("moderation_status", "approved");
    if (statsError) throw statsError;

    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let sum = 0;
    for (const r of ratings ?? []) {
      distribution[r.rating] = (distribution[r.rating] ?? 0) + 1;
      sum += r.rating;
    }
    const total = ratings?.length ?? 0;
    return json({
      data: data ?? [],
      count: count ?? 0,
      stats: { total, average: total ? Math.round((sum / total) * 10) / 10 : null, distribution },
    });
  } catch (e) {
    console.error("site-reviews-get", e);
    return json({ error: "Unable to load reviews right now." }, 500);
  }
});
