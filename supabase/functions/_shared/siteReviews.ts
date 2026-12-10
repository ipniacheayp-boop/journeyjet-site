import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

export const REVIEW_CATEGORIES = ["flights", "hotels", "car_rentals", "holiday_deals", "other"] as const;

export const PUBLIC_COLUMNS =
  "id, display_name, title, body, rating, category, source, verification_status, created_at";

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

export const serviceClient = () =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

export async function getCaller(req: Request) {
  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return { user: null, isAdmin: false };
  const admin = serviceClient();
  const { data } = await admin.auth.getUser(auth.slice(7));
  const user = data?.user ?? null;
  if (!user) return { user: null, isAdmin: false };
  const { data: role } = await admin.from("user_roles").select("id").eq("user_id", user.id).eq("role", "admin").maybeSingle();
  return { user, isAdmin: !!role };
}
