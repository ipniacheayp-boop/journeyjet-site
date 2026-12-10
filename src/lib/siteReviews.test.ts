import { describe, expect, it } from "vitest";
import { ratingBreakdown, validateReviewForm } from "./siteReviews";

const valid = {
  displayName: "Priya",
  rating: 4,
  category: "flights" as const,
  title: "Easy rebooking",
  body: "Changed my return date twice and support sorted it quickly each time.",
};

describe("ratingBreakdown", () => {
  it("computes percentages from real counts", () => {
    const rows = ratingBreakdown({ total: 4, average: 4.5, distribution: { 5: 2, 4: 2 } });
    expect(rows.find((r) => r.star === 5)?.percent).toBe(50);
    expect(rows.find((r) => r.star === 1)?.percent).toBe(0);
  });
  it("shows zero for every star when there are no reviews", () => {
    expect(ratingBreakdown({ total: 0, average: null, distribution: {} }).every((r) => r.percent === 0)).toBe(true);
  });
});

describe("validateReviewForm", () => {
  it("accepts a complete review", () => {
    expect(validateReviewForm(valid)).toEqual({});
  });
  it("requires a star rating and category", () => {
    const e = validateReviewForm({ ...valid, rating: 0, category: "" });
    expect(e.rating).toBeDefined();
    expect(e.category).toBeDefined();
  });
  it("rejects short reviews and links", () => {
    expect(validateReviewForm({ ...valid, body: "Too short" }).body).toBeDefined();
    expect(validateReviewForm({ ...valid, body: "Great site, visit https://spam.example for more deals now" }).body).toBeDefined();
  });
});
