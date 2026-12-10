import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, Loader2, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "@/hooks/useLanguage";
import {
  CATEGORY_LABELS,
  REVIEW_CATEGORIES,
  REVIEW_LIMITS,
  ReviewCategory,
  ReviewFormErrors,
  submitReview,
  validateReviewForm,
} from "@/lib/siteReviews";

interface WriteReviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReviewAdded?: (review: unknown) => void;
}

const WriteReviewModal = ({ open, onOpenChange, onReviewAdded }: WriteReviewModalProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { tText } = useLanguage();
  const [displayName, setDisplayName] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [category, setCategory] = useState<ReviewCategory | "">("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [bookingReference, setBookingReference] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<ReviewFormErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<null | { verified: boolean }>(null);
  const openedAt = useRef(Date.now());

  useEffect(() => {
    if (open) {
      openedAt.current = Date.now();
      setDone(null);
      setServerError("");
      setErrors({});
      if (!displayName && user) {
        const meta = user.user_metadata as { full_name?: string; name?: string } | undefined;
        setDisplayName((meta?.full_name || meta?.name || "").split(" ")[0] || "");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, user]);

  const reset = () => {
    setRating(0);
    setCategory("");
    setTitle("");
    setBody("");
    setBookingReference("");
    setWebsite("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    const found = validateReviewForm({ displayName, rating, category, title, body });
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`review-${first}`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitReview({
        displayName: displayName.trim(),
        rating,
        category: category as ReviewCategory,
        title: title.trim(),
        body: body.trim(),
        bookingReference: bookingReference.trim() || undefined,
        website,
        elapsedMs: Date.now() - openedAt.current,
      });
      setDone({ verified: res.data.verification_status === "verified" });
      onReviewAdded?.(res.data);
      reset();
    } catch (err) {
      setServerError(tText((err as Error).message));
    } finally {
      setSubmitting(false);
    }
  };

  const fieldError = (key: keyof ReviewFormErrors) =>
    errors[key] ? (
      <p id={`review-${key}-error`} className="mt-1 text-xs text-destructive">
        {tText(errors[key] as string)}
      </p>
    ) : null;

  const active = hover || rating;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{tText("Write a Review")}</DialogTitle>
          <DialogDescription>
            {tText("Tell other travelers how your booking went. Reviews are checked by our team before they appear.")}
          </DialogDescription>
        </DialogHeader>

        {!user ? (
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">{tText("Please sign in so we can link your review to your Tripile account.")}</p>
            <Button
              className="w-full"
              onClick={() => {
                onOpenChange(false);
                navigate(`/auth/signin?next=${encodeURIComponent(location.pathname)}`);
              }}
            >
              {tText("Sign in to write a review")}
            </Button>
          </div>
        ) : done ? (
          <div className="space-y-4 pt-2 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
            <p className="font-semibold">{tText("Thanks — your review was received.")}</p>
            <p className="text-sm text-muted-foreground">
              {tText("It will appear on Tripile once our team has reviewed it, usually within a few days.")}
              {done.verified ? ` ${tText("We matched it to your booking, so it will show a Verified booking label.")}` : ""}
            </p>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              {tText("Close")}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4 pt-2">
            <fieldset>
              <legend className="mb-1.5 text-sm font-medium">
                {tText("Your rating")} <span className="text-destructive">*</span>
              </legend>
              <div
                id="review-rating"
                tabIndex={-1}
                role="radiogroup"
                aria-describedby={errors.rating ? "review-rating-error" : undefined}
                className="flex items-center gap-1"
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={rating === star}
                    aria-label={tText(`${star} star${star > 1 ? "s" : ""}`)}
                    onMouseEnter={() => setHover(star)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => setRating(star)}
                    className="rounded p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Star className={`h-7 w-7 ${star <= active ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`} aria-hidden="true" />
                  </button>
                ))}
              </div>
              {fieldError("rating")}
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="review-displayName">
                  {tText("Name shown on review")} <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="review-displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={REVIEW_LIMITS.nameMax}
                  autoComplete="given-name"
                  aria-invalid={!!errors.displayName}
                  aria-describedby={errors.displayName ? "review-displayName-error" : undefined}
                  className="mt-1.5"
                />
                {fieldError("displayName")}
              </div>
              <div>
                <Label htmlFor="review-category">
                  {tText("What did you book?")} <span className="text-destructive">*</span>
                </Label>
                <Select value={category} onValueChange={(v) => setCategory(v as ReviewCategory)}>
                  <SelectTrigger
                    id="review-category"
                    className="mt-1.5"
                    aria-invalid={!!errors.category}
                    aria-describedby={errors.category ? "review-category-error" : undefined}
                  >
                    <SelectValue placeholder={tText("Choose one")} />
                  </SelectTrigger>
                  <SelectContent>
                    {REVIEW_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {tText(CATEGORY_LABELS[c])}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldError("category")}
              </div>
            </div>

            <div>
              <Label htmlFor="review-title">
                {tText("Review title")} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="review-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={REVIEW_LIMITS.titleMax}
                aria-invalid={!!errors.title}
                aria-describedby={errors.title ? "review-title-error" : undefined}
                className="mt-1.5"
              />
              {fieldError("title")}
            </div>

            <div>
              <Label htmlFor="review-body">
                {tText("Your experience")} <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="review-body"
                value={body}
                onChange={(e) => setBody(e.target.value.slice(0, REVIEW_LIMITS.bodyMax))}
                rows={5}
                aria-invalid={!!errors.body}
                aria-describedby={`review-body-count${errors.body ? " review-body-error" : ""}`}
                className="mt-1.5 resize-none"
              />
              <p id="review-body-count" className="mt-1 text-xs text-muted-foreground">
                {body.length}/{REVIEW_LIMITS.bodyMax}
              </p>
              {fieldError("body")}
            </div>

            <div>
              <Label htmlFor="review-booking">{tText("Booking reference (optional)")}</Label>
              <Input
                id="review-booking"
                value={bookingReference}
                onChange={(e) => setBookingReference(e.target.value)}
                maxLength={40}
                className="mt-1.5"
                aria-describedby="review-booking-help"
              />
              <p id="review-booking-help" className="mt-1 text-xs text-muted-foreground">
                {tText("Add the reference from your confirmation email to show a Verified booking label.")}
              </p>
            </div>

            {/* Honeypot for bots — hidden from people and assistive tech */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="review-website">Website</label>
              <input id="review-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>

            {serverError && (
              <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                {serverError}
              </p>
            )}

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  {tText("Submitting...")}
                </>
              ) : (
                tText("Submit review")
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default WriteReviewModal;
