import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Star, BadgeCheck, PenLine, MessageSquareText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import WriteReviewModal from "@/components/WriteReviewModal";
import { useLanguage } from "@/hooks/useLanguage";
import {
  CATEGORY_LABELS,
  PublicReview,
  REVIEW_CATEGORIES,
  ReviewCategory,
  fetchPublicReviews,
  initials,
  ratingBreakdown,
} from "@/lib/siteReviews";

const Stars = ({ rating, size = "h-4 w-4" }: { rating: number; size?: string }) => (
  <div className="flex items-center gap-0.5" aria-hidden="true">
    {[1, 2, 3, 4, 5].map((i) => (
      <Star key={i} className={`${size} ${i <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
    ))}
  </div>
);

const ReviewCard = ({ review }: { review: PublicReview }) => {
  const { tText, formatDate } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const long = review.body.length > 260;
  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 text-card-foreground">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground" aria-hidden="true">
          {initials(review.display_name)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{review.display_name}</p>
          <p className="text-xs text-muted-foreground">
            {formatDate(review.created_at, { month: "short", day: "numeric", year: "numeric" })}
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <Stars rating={review.rating} />
        <span className="sr-only">{tText(`Rated ${review.rating} out of 5`)}</span>
      </div>
      {review.title && <h3 className="mt-2 text-base font-semibold leading-snug">{review.title}</h3>}
      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
        {expanded || !long ? review.body : `${review.body.slice(0, 260).trimEnd()}…`}
      </p>
      {long && (
        <button type="button" onClick={() => setExpanded((v) => !v)} className="mt-1 self-start text-xs font-medium text-primary hover:underline">
          {tText(expanded ? "Show less" : "Read more")}
        </button>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4 text-xs">
        <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">{tText(CATEGORY_LABELS[review.category] ?? "Other")}</span>
        {review.verification_status === "verified" && (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {tText("Verified booking")}
          </span>
        )}
        {review.source === "admin" && (
          <span className="rounded-full border border-border px-2.5 py-1 text-muted-foreground" title={tText("Shared with Tripile directly and added by our team; not independently verified.")}>
            {tText("Added by Tripile team")}
          </span>
        )}
      </div>
    </article>
  );
};

interface Props {
  variant?: "home" | "page";
}

const TravelerReviews = ({ variant = "home" }: Props) => {
  const { tText } = useLanguage();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<"recent" | "highest" | "lowest">("recent");
  const [category, setCategory] = useState<ReviewCategory | undefined>();
  const limit = variant === "home" ? 6 : 9;

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ["site-reviews", variant, page, filter, category],
    queryFn: () => fetchPublicReviews({ page, limit, filter, category }),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });

  const stats = data?.stats;
  const reviews = data?.data ?? [];
  const totalPages = data ? Math.max(1, Math.ceil(data.count / limit)) : 1;
  const hasAny = (stats?.total ?? 0) > 0;
  const HeadingTag = variant === "page" ? "h1" : "h2";

  if (variant === "home" && (isLoading || isError || !hasAny || reviews.length === 0)) return null;

  return (
    <section className="bg-background py-14 md:py-20" aria-labelledby="traveler-reviews-heading">
      <div className="container mx-auto px-4">
        <header className="mx-auto mb-10 max-w-2xl text-center">
          <HeadingTag id="traveler-reviews-heading" className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            {tText("What Our Travelers Say")}
          </HeadingTag>
          <p className="mt-3 text-muted-foreground">
            {tText("Honest feedback from people who booked flights, hotels and trips with Tripile. Every review is read by our team before it's published.")}
          </p>
        </header>

        {isLoading ? (
          <div className="flex justify-center py-12" aria-live="polite">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-hidden="true" />
            <span className="sr-only">{tText("Loading reviews")}</span>
          </div>
        ) : isError ? (
          <div className="mx-auto max-w-md rounded-2xl border border-border p-6 text-center">
            <p className="text-sm text-muted-foreground">{tText("Reviews couldn't be loaded right now.")}</p>
            <Button variant="outline" className="mt-3" onClick={() => refetch()}>
              {tText("Try again")}
            </Button>
          </div>
        ) : !hasAny ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-border bg-muted/30 p-8 text-center">
            <MessageSquareText className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 font-semibold text-foreground">{tText("No published reviews yet")}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {tText("Booked with Tripile? Be one of the first to share how it went — good or bad, it helps other travelers.")}
            </p>
            <Button className="mt-5" onClick={() => setOpen(true)}>
              <PenLine className="mr-2 h-4 w-4" aria-hidden="true" />
              {tText("Write a Review")}
            </Button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
            <aside className="h-fit rounded-2xl border border-border bg-card p-5" aria-label={tText("Rating summary")}>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-bold text-foreground">{stats!.average?.toFixed(1)}</span>
                <span className="pb-1 text-sm text-muted-foreground">/ 5</span>
              </div>
              <div className="mt-1">
                <Stars rating={stats!.average ?? 0} size="h-5 w-5" />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {tText(stats!.total === 1 ? "Based on 1 published review" : "Based on {count} published reviews").replace("{count}", String(stats!.total))}
              </p>
              <ul className="mt-4 space-y-1.5">
                {ratingBreakdown(stats!).map((row) => (
                  <li key={row.star} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="w-10 shrink-0">{row.star} ★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-amber-400" style={{ width: `${row.percent}%` }} />
                    </div>
                    <span className="w-14 shrink-0 text-right">
                      {row.percent}% ({row.count})
                    </span>
                  </li>
                ))}
              </ul>
              <Button className="mt-5 w-full" onClick={() => setOpen(true)}>
                <PenLine className="mr-2 h-4 w-4" aria-hidden="true" />
                {tText("Write a Review")}
              </Button>
            </aside>

            <div>
              {variant === "page" && (
                <div className="mb-5 flex flex-wrap items-center gap-2">
                  <label htmlFor="reviews-sort" className="text-sm text-muted-foreground">
                    {tText("Sort by")}
                  </label>
                  <select
                    id="reviews-sort"
                    value={filter}
                    onChange={(e) => {
                      setFilter(e.target.value as typeof filter);
                      setPage(1);
                    }}
                    className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                  >
                    <option value="recent">{tText("Most recent")}</option>
                    <option value="highest">{tText("Highest rated")}</option>
                    <option value="lowest">{tText("Lowest rated")}</option>
                  </select>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label={tText("Filter by category")}>
                    {[undefined, ...REVIEW_CATEGORIES].map((c) => (
                      <button
                        key={c ?? "all"}
                        type="button"
                        aria-pressed={category === c}
                        onClick={() => {
                          setCategory(c);
                          setPage(1);
                        }}
                        className={`rounded-full border px-3 py-1 text-xs ${category === c ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:bg-muted"}`}
                      >
                        {tText(c ? CATEGORY_LABELS[c] : "All")}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {reviews.length === 0 ? (
                <p className="rounded-2xl border border-border p-6 text-center text-sm text-muted-foreground">
                  {tText("No reviews in this category yet.")}
                </p>
              ) : (
                <div className={`grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 ${isFetching ? "opacity-70" : ""}`}>
                  {reviews.map((r) => (
                    <ReviewCard key={r.id} review={r} />
                  ))}
                </div>
              )}

              {variant === "page" && totalPages > 1 && (
                <nav className="mt-6 flex items-center justify-center gap-3" aria-label={tText("Review pages")}>
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    {tText("Previous")}
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {page} / {totalPages}
                  </span>
                  <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                    {tText("Next")}
                  </Button>
                </nav>
              )}

              {variant === "home" && (data?.count ?? 0) > limit && (
                <div className="mt-6 text-center">
                  <Button asChild variant="outline">
                    <Link to="/reviews">{tText("Read all reviews")}</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      <WriteReviewModal open={open} onOpenChange={setOpen} />
    </section>
  );
};

export default TravelerReviews;
