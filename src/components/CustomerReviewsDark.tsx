import { useLanguage } from "@/hooks/useLanguage";
import { useMemo, useState } from "react";
import { Star, ExternalLink, ChevronRight, ShieldCheck, Award, PlaneTakeoff, Lock, PenLine } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import WriteReviewModal from "@/components/WriteReviewModal";

interface TravelerReview {
  id: string;
  name: string;
  avatarUrl?: string;
  rating: number;
  route: string;
  bookingType: string;
  datePublished: string;
  text: string;
}

const renderStars = (rating: number) =>
  Array.from({ length: 5 }, (_, i) => (
    <Star
      key={i}
      className={`h-4 w-4 ${i < rating ? "fill-amber-400 text-amber-400" : "fill-transparent text-white/25"}`}
    />
  ));

const formatReviewDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const homepageReviews: TravelerReview[] = [
  {
    id: "demo-1",
    name: "Marcus T.",
    rating: 5,
    route: "Dallas, TX",
    bookingType: "Flight booking",
    datePublished: "2026-08-06",
    text: "Needed to get to Chicago for a work thing and the morning departure options here were way easier to sort through than jumping between airline sites. Picked a flight that actually fit my calendar.",
  },
  {
    id: "demo-2",
    name: "Jennifer R.",
    rating: 4,
    route: "Phoenix, AZ",
    bookingType: "Flight booking",
    datePublished: "2026-07-28",
    text: "Emailed about a fare rule before I booked and got a reply within a few minutes. Checkout was simple once I understood the baggage options.",
  },
  {
    id: "demo-3",
    name: "Daniel M.",
    rating: 5,
    route: "Atlanta, GA",
    bookingType: "Flight booking",
    datePublished: "2026-08-02",
    text: "Was booking flights for a family visit and liked having all the times and prices lined up together. Made it simple to pick something that worked for everyone.",
  },
  {
    id: "demo-4",
    name: "Lauren P.",
    rating: 5,
    route: "Seattle, WA",
    bookingType: "Flight booking",
    datePublished: "2026-07-19",
    text: "Usually I check three or four sites before booking. This time I found a flight that matched my schedule and finished the whole thing in one place.",
  },
  {
    id: "demo-5",
    name: "Kevin H.",
    rating: 4,
    route: "Denver, CO",
    bookingType: "Flight booking",
    datePublished: "2026-08-11",
    text: "Mostly used it to compare departure times and fares across a few carriers. Once I found the right combo, booking was quick.",
  },
  {
    id: "demo-6",
    name: "Amanda C.",
    rating: 5,
    route: "Charlotte, NC",
    bookingType: "Flight booking",
    datePublished: "2026-07-23",
    text: "Planned a short weekend trip and the filters helped me find a convenient connection. The whole process felt pretty smooth.",
  },
  {
    id: "demo-7",
    name: "Rachel K.",
    rating: 4,
    route: "Portland, OR",
    bookingType: "Flight booking",
    datePublished: "2026-08-14",
    text: "Search results loaded fast and I liked being able to narrow down by time of day. Took me a bit to choose between two close options, but that's expected.",
  },
];

interface ReviewCardProps {
  review: TravelerReview;
  expanded: boolean;
  onToggle: () => void;
}

const ReviewCard = ({ review, expanded, onToggle }: ReviewCardProps) => {
  const { tText, formatDate } = useLanguage();
  const text = tText(review.text);
  return (
  <motion.article
    whileHover={{ y: -6 }}
    className="h-full rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-xl"
  >
    <div className="mb-4 flex items-center gap-1">{renderStars(review.rating)}</div>

    <p className="text-sm leading-relaxed text-blue-50/90">
      {expanded ? text : `${text.slice(0, 145)}...`}
    </p>
    <button
      type="button"
      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-300 hover:text-blue-200"
      onClick={onToggle}
    >
      {tText(expanded ? "Show less" : "Read full review")}
      <ChevronRight className="h-3.5 w-3.5" />
    </button>

    <div className="mt-4 grid gap-1 border-t border-white/15 pt-4 text-xs text-blue-100/80">
      <p className="font-semibold text-white">{review.route}</p>
      <p>{tText(review.bookingType)}</p>
      <p>{formatDate(review.datePublished, { month: "short", day: "numeric", year: "numeric" })}</p>
    </div>

    <div className="mt-3 flex items-center gap-2">
      {review.avatarUrl ? (
        <img
          src={review.avatarUrl}
          alt={`${review.name} traveler profile`}
          loading="lazy"
          decoding="async"
          className="h-10 w-10 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/20 font-bold text-white">
          {review.name.charAt(0)}
        </div>
      )}
      <p className="text-sm font-semibold text-white">{review.name}</p>
    </div>
  </motion.article>
);
};

const CustomerReviewsDark = () => {
  const { tText } = useLanguage();
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [expandedReviewIds, setExpandedReviewIds] = useState<Record<string, boolean>>({});
  const [reviews, setReviews] = useState<TravelerReview[]>(homepageReviews);
  const [showAllReviews, setShowAllReviews] = useState(false);

  const displayedReviews = useMemo(() => {
    return showAllReviews ? reviews : reviews.slice(0, 5);
  }, [reviews, showAllReviews]);

  const travelTrustBlocks = [
    {
      title: "Why travelers trust Tripile",
      copy: "Verified booking data, transparent pricing, and responsive support build confidence from search to checkout.",
      icon: ShieldCheck,
    },
    {
      title: "Compare airfare prices from top airlines",
      copy: "Our flight comparison engine helps you evaluate routes, layovers, and fare rules to secure best airfare prices.",
      icon: PlaneTakeoff,
    },
    {
      title: "Best flight and hotel booking experience",
      copy: "Book flights, hotels, and add-ons in one place for a smoother trip planning workflow with fewer booking errors.",
      icon: Award,
    },
    {
      title: "Secure and transparent travel booking platform",
      copy: "Tripile protects your payments and clearly displays all major fare terms before you confirm your reservation.",
      icon: Lock,
    },
  ] as const;

  const toggleExpanded = (id: string) => {
    setExpandedReviewIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleReviewAdded = (review: {
    id: string;
    name: string;
    rating: number;
    location?: string;
    text: string;
    platform?: string;
  }) => {
    setReviews((prev) => [
      {
        id: review.id,
        name: review.name,
        rating: review.rating,
        route: review.location ? `${review.location} trip` : "Flight booking",
        bookingType: review.platform || "Flight booking",
        datePublished: new Date().toISOString(),
        text: review.text,
      },
      ...prev,
    ]);
  };

  return (
    <section className="overflow-hidden bg-[#060B1A] py-16 md:py-24" aria-labelledby="tripile-reviews-heading">
      <article className="container mx-auto px-4">
        <header className="mx-auto mb-12 max-w-4xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">{tText("Traveler feedback")}</p>
          <h2
            id="tripile-reviews-heading"
            className="font-display text-balance text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl"
          >
            {tText("What travelers are saying")}</h2>
          <p className="mx-auto mt-5 max-w-3xl text-sm leading-relaxed text-blue-100/75 md:text-base">
            {tText("Travelers use Tripile to compare flights, find better departure times, and book trips with fewer hassles. Below is recent feedback from people planning their next journey.")}</p>
        </header>

        <div
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          aria-label={showAllReviews ? tText("All traveler feedback") : tText("Featured traveler feedback")}
        >
          {displayedReviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              expanded={!!expandedReviewIds[review.id]}
              onToggle={() => toggleExpanded(review.id)}
            />
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          {showAllReviews ? (
            <Button
              onClick={() => setShowAllReviews(false)}
              variant="outline"
              className="rounded-xl border-blue-400/40 bg-transparent px-6 text-blue-100 hover:bg-blue-500/20"
            >
              {tText("Show Less")}</Button>
          ) : (
            <Button
              onClick={() => setShowAllReviews(true)}
              className="rounded-xl bg-blue-600 px-6 hover:bg-blue-500"
            >
              {tText("Show All Reviews")}</Button>
          )}
        </div>

        <section aria-label={tText("Tripile traveler trust highlights")} className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
          {travelTrustBlocks.map((item) => (
            <article key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
              <item.icon className="mb-3 h-5 w-5 text-blue-300" />
              <h3 className="mb-2 text-lg font-semibold text-white">{tText(item.title)}</h3>
              <p className="text-sm leading-relaxed text-blue-100/80">{tText(item.copy)}</p>
            </article>
          ))}
        </section>

        <nav aria-label={tText("Popular Tripile internal links")} className="mt-10 flex flex-wrap items-center gap-3 text-sm">
          {[
            { label: "Flights", to: "/flights" },
            { label: "Hotels", to: "/hotels" },
            { label: "Car Rentals", to: "/car-rentals" },
            { label: "Flight Tracker", to: "/flight-tracker" },
            { label: "Deals", to: "/deals" },
          ].map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded-full border border-blue-300/30 bg-blue-500/10 px-4 py-2 text-blue-100 hover:bg-blue-500/20"
            >
              {tText(link.label)}
            </Link>
          ))}
        </nav>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Button onClick={() => setShowReviewModal(true)} className="rounded-xl bg-blue-600 px-6 hover:bg-blue-500">
            <PenLine className="mr-2 h-4 w-4" />
            {tText("Write Review")}</Button>
          <Link to="/reviews">
            <Button className="rounded-xl bg-blue-600 px-6 hover:bg-blue-500">{tText("Read More Reviews")}</Button>
          </Link>
          <Link to="/booking">
            <Button className="rounded-xl bg-blue-600 px-6 hover:bg-blue-500">{tText("Book Your Next Trip")}</Button>
          </Link>
          <Link to="/flights">
            <Button variant="outline" className="rounded-xl border-blue-400/40 bg-transparent px-6 text-blue-100 hover:bg-blue-500/20">
              {tText("Compare Flight Prices")}</Button>
          </Link>
          <Link to="/reviews" className="inline-flex items-center gap-1 text-sm font-medium text-blue-200 hover:text-white">
            {tText("See traveler feedback ")}<ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </article>
      <WriteReviewModal open={showReviewModal} onOpenChange={setShowReviewModal} onReviewAdded={handleReviewAdded} />
    </section>
  );
};

export default CustomerReviewsDark;
