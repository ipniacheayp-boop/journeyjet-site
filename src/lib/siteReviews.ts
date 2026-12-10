import { supabase } from "@/integrations/supabase/client";

export const REVIEW_CATEGORIES = ["flights", "hotels", "car_rentals", "holiday_deals", "other"] as const;
export type ReviewCategory = (typeof REVIEW_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ReviewCategory, string> = {
  flights: "Flights",
  hotels: "Hotels",
  car_rentals: "Car Rentals",
  holiday_deals: "Holiday Deals",
  other: "Other",
};

export interface PublicReview {
  id: string;
  display_name: string;
  title: string | null;
  body: string;
  rating: number;
  category: ReviewCategory;
  source: "customer" | "admin";
  verification_status: "unverified" | "verified";
  created_at: string;
}

export interface AdminReview extends PublicReview {
  user_id: string | null;
  booking_reference: string | null;
  moderation_status: "pending" | "approved" | "rejected";
  moderated_at: string | null;
}

export interface ReviewStats {
  total: number;
  average: number | null;
  distribution: Record<number, number>;
}

/** Percentage of approved reviews for each star value, rounded to whole numbers. */
export function ratingBreakdown(stats: ReviewStats) {
  return [5, 4, 3, 2, 1].map((star) => {
    const count = stats.distribution[star] ?? 0;
    return { star, count, percent: stats.total > 0 ? Math.round((count / stats.total) * 100) : 0 };
  });
}

export const REVIEW_LIMITS = { nameMin: 2, nameMax: 50, titleMin: 3, titleMax: 100, bodyMin: 30, bodyMax: 1500 };

export interface ReviewFormInput {
  displayName: string;
  rating: number;
  category: ReviewCategory | "";
  title: string;
  body: string;
}

export type ReviewFormErrors = Partial<Record<keyof ReviewFormInput, string>>;

export function validateReviewForm(input: ReviewFormInput): ReviewFormErrors {
  const e: ReviewFormErrors = {};
  const name = input.displayName.trim();
  if (name.length < REVIEW_LIMITS.nameMin) e.displayName = "Please enter your name.";
  else if (name.length > REVIEW_LIMITS.nameMax) e.displayName = "Name must be 50 characters or fewer.";
  if (!(input.rating >= 1 && input.rating <= 5)) e.rating = "Please choose a star rating.";
  if (!input.category) e.category = "Please choose what you booked.";
  const title = input.title.trim();
  if (title.length < REVIEW_LIMITS.titleMin) e.title = "Please add a short title.";
  else if (title.length > REVIEW_LIMITS.titleMax) e.title = "Title must be 100 characters or fewer.";
  const body = input.body.trim();
  if (body.length < REVIEW_LIMITS.bodyMin) e.body = "Please write at least 30 characters about your experience.";
  else if (body.length > REVIEW_LIMITS.bodyMax) e.body = "Review must be 1500 characters or fewer.";
  else if (/(https?:\/\/|www\.)/i.test(body)) e.body = "Please remove links from your review.";
  return e;
}

async function readError(error: unknown, fallback: string): Promise<string> {
  const ctx = (error as { context?: Response })?.context;
  if (ctx && typeof ctx.json === "function") {
    try {
      const body = await ctx.json();
      if (body?.error) return body.error;
    } catch {
      /* ignore */
    }
  }
  return fallback;
}

export async function fetchPublicReviews(params: {
  page?: number;
  limit?: number;
  filter?: "recent" | "highest" | "lowest";
  category?: ReviewCategory;
}) {
  const { data, error } = await supabase.functions.invoke("site-reviews-get", { body: params });
  if (error) throw new Error(await readError(error, "Unable to load reviews right now."));
  return data as { data: PublicReview[]; count: number; stats: ReviewStats };
}

export async function submitReview(input: ReviewFormInput & { bookingReference?: string; website?: string; elapsedMs?: number }) {
  const { data, error } = await supabase.functions.invoke("site-reviews-create", { body: input });
  if (error) throw new Error(await readError(error, "Unable to submit your review. Please try again."));
  return data as { data: { id: string; moderation_status: string; verification_status: string } };
}

export async function fetchAdminReviews(status: "pending" | "approved" | "rejected" | "all", page = 1) {
  const { data, error } = await supabase.functions.invoke("site-reviews-get", {
    body: { admin: true, status, page, limit: 50 },
  });
  if (error) throw new Error(await readError(error, "Unable to load reviews."));
  return data as { data: AdminReview[]; count: number };
}

export type AdminReviewAction =
  | { action: "approve" | "reject" | "remove"; reviewId: string }
  | { action: "edit"; reviewId: string; displayName?: string; rating?: number; category?: ReviewCategory; title?: string; body?: string }
  | { action: "create_testimonial"; displayName: string; rating: number; category: ReviewCategory; title: string; body: string };

export async function moderateReview(payload: AdminReviewAction) {
  const { data, error } = await supabase.functions.invoke("site-reviews-update", { body: payload });
  if (error) throw new Error(await readError(error, "Unable to update the review."));
  return data;
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");
}
