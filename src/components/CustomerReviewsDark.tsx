import { useLanguage } from "@/hooks/useLanguage";
import { ShieldCheck, Award, PlaneTakeoff, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import TravelerReviews from "@/components/reviews/TravelerReviews";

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

const CustomerReviewsDark = () => {
  const { tText } = useLanguage();

  return (
    <>
      <TravelerReviews variant="home" />
      <section className="overflow-hidden bg-[#060B1A] py-14 md:py-20" aria-label={tText("Tripile traveler trust highlights")}>
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {travelTrustBlocks.map((item) => (
              <article key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <item.icon className="mb-3 h-5 w-5 text-blue-300" aria-hidden="true" />
                <h3 className="mb-2 text-lg font-semibold text-white">{tText(item.title)}</h3>
                <p className="text-sm leading-relaxed text-blue-100/80">{tText(item.copy)}</p>
              </article>
            ))}
          </div>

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

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link to="/booking">
              <Button className="rounded-xl bg-blue-600 px-6 hover:bg-blue-500">{tText("Book Your Next Trip")}</Button>
            </Link>
            <Link to="/flights">
              <Button variant="outline" className="rounded-xl border-blue-400/40 bg-transparent px-6 text-blue-100 hover:bg-blue-500/20">
                {tText("Compare Flight Prices")}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default CustomerReviewsDark;
