import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TravelerReviews from "./TravelerReviews";
const state = vi.hoisted(() => ({ data: undefined as any, isLoading: false, isError: false }));
vi.mock("@tanstack/react-query", () => ({ keepPreviousData: undefined, useQuery: () => ({ ...state, isFetching: false, refetch: vi.fn() }) }));
vi.mock("@/hooks/useLanguage", () => ({ useLanguage: () => ({ tText: (s: string) => s, formatDate: () => "Jan 2" }) }));
vi.mock("@/components/WriteReviewModal", () => ({ default: () => null }));
describe("Homepage review visibility", () => {
  beforeEach(() => { state.data = undefined; state.isLoading = false; state.isError = false; });
  it("omits the homepage section when there are no genuine published reviews", () => {
    state.data = { stats: { total: 0 }, data: [], count: 0 };
    expect(renderToStaticMarkup(createElement(TravelerReviews, { variant: "home" }))).toBe("");
  });
  it("omits the homepage section when review availability is unknown", () => {
    state.isLoading = true;
    expect(renderToStaticMarkup(createElement(TravelerReviews, { variant: "home" }))).toBe("");
    state.isLoading = false; state.isError = true;
    expect(renderToStaticMarkup(createElement(TravelerReviews, { variant: "home" }))).toBe("");
  });
  it("keeps the review submission invitation on the dedicated reviews page", () => {
    state.data = { stats: { total: 0 }, data: [], count: 0 };
    expect(renderToStaticMarkup(createElement(TravelerReviews, { variant: "page" }))).toContain("Write a Review");
  });
});
