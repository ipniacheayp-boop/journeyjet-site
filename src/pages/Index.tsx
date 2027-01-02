import { useEffect, lazy, Suspense } from "react";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Compass, Headphones, Plane, ShieldCheck } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SearchWidget from "@/components/SearchWidget";
import HeroBackground from "@/components/HeroBackground";
import DuffelDealCard from "@/components/deals/DuffelDealCard";
import TravelerReviews from "@/components/reviews/TravelerReviews";
import HomePageSchema from "@/components/seo/HomePageSchema";
import FAQSchema from "@/components/seo/FAQSchema";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/useLanguage";
import { useDuffelDeals } from "@/hooks/useDuffelDeals";
import { popularDestinations } from "@/data/destinationsData";
import { getDestinationImage } from "@/data/destinationImages";
import { HOME_CANONICAL, HOME_DESCRIPTION, HOME_H1, HOME_TITLE } from "@/data/homepageSeo";
import { usableDeal } from "@/services/duffelDeals";
const FlyBot = lazy(() => import("@/components/FlyBot"));

const faqs = [
  { question: "Can I search flights and hotels separately?", answer: "Yes. Choose Flights or Hotels in the search form, then enter your destination and travel dates. Each service has its own results and booking process." },
  { question: "What do the flight deal prices include?", answer: "Flight deals show the current fare per person for the displayed itinerary. Availability and prices can change. Review baggage, optional extras and the final total before paying." },
  { question: "Are hotel prices confirmed before payment?", answer: "Hotel search prices are estimates, not confirmed reservations. A hotel can only be booked when a confirmed rate is available. Review the hotel conditions and final charges before paying." },
  { question: "Can I cancel or change my booking?", answer: "Cancellation and change conditions depend on the airline, fare or hotel you choose. Review the rules before booking and contact support if you need help with an existing reservation." },
];
const benefits = [
  { icon: Plane, title: "Real flight offers", copy: "Compare available itineraries, airline details and current fares before choosing your flight.", to: "/flights" },
  { icon: ShieldCheck, title: "Know what you’re booking", copy: "Review fare conditions, baggage and itemized charges before you confirm payment.", to: "/taxes-fees" },
  { icon: Compass, title: "Plan your own way", copy: "Build an itinerary with the Trip Planner and explore travel guides for your next destination.", to: "/trip-planner" },
];
const destinations = popularDestinations.filter(d => ["new-york", "los-angeles", "miami", "las-vegas"].includes(d.slug));

export default function Index() {
  const { tText } = useLanguage();
  const navigate = useNavigate();
  const { deals } = useDuffelDeals();
  const available = deals.filter(usableDeal).slice(0, 4);
  useEffect(() => {
    const search = window.location.search;
    if (!search) return;
    const type = new URLSearchParams(search).get("type");
    const routes: Record<string, string> = { flights: "/flights", hotels: "/hotels", cars: "/car-rentals", "car-rentals": "/car-rentals" };
    if (type && routes[type]) { navigate(routes[type], { replace: true }); return; }
    window.history.replaceState(null, "", window.location.pathname + window.location.hash);
  }, [navigate]);
  return <div className="min-h-screen bg-background text-foreground">
    <Helmet>
      <title>{HOME_TITLE}</title><meta name="description" content={HOME_DESCRIPTION} />
      <link rel="canonical" href={HOME_CANONICAL} /><link rel="alternate" hrefLang="en-us" href={HOME_CANONICAL} /><link rel="alternate" hrefLang="x-default" href={HOME_CANONICAL} />
      <meta property="og:url" content={HOME_CANONICAL} /><meta property="og:title" content={HOME_TITLE} /><meta property="og:description" content={HOME_DESCRIPTION} /><meta property="og:locale" content="en_US" />
      <meta name="twitter:title" content={HOME_TITLE} /><meta name="twitter:description" content={HOME_DESCRIPTION} />
    </Helmet>
    <HomePageSchema /><Header />
    <main id="main-content">
      <section className="relative overflow-hidden bg-foreground text-primary-foreground" aria-label={tText("Search flights and hotels in the USA")}>
        <HeroBackground />
        <div className="container relative z-10 mx-auto px-4 pb-12 pt-28 md:pb-16 md:pt-36">
          <div className="mx-auto mb-8 max-w-3xl text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground/80">{tText("Your next journey starts here")}</p>
            <h1 className="!text-primary-foreground text-balance font-sans text-3xl font-semibold leading-tight tracking-tight md:text-5xl">{tText(HOME_H1)}</h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-primary-foreground/85 md:text-base">{tText("Search flights or hotels separately. Find the journey that fits your plans.")}</p>
          </div>
          <div id="search-widget" className="hero-search-widget mx-auto max-w-5xl rounded-2xl border border-border bg-background p-4 text-foreground shadow-xl md:p-6"><SearchWidget /></div>
        </div>
      </section>

      {available.length > 0 && <section className="py-14 md:py-20" aria-labelledby="current-deals-heading">
        <div className="container mx-auto px-4">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div><p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">{tText("Fresh from the airlines")}</p><h2 id="current-deals-heading" className="text-2xl font-semibold tracking-tight md:text-3xl">{tText("Best Deals Available Now")}</h2><p className="mt-2 text-sm text-muted-foreground">{tText("Current fares for real itineraries. Find one that works for you.")}</p></div>
            <Button asChild variant="outline" className="rounded-xl"><Link to="/deals">{tText("View all deals")}<ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></Link></Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{available.map((deal, index) => <DuffelDealCard key={deal.offerId} deal={deal} index={index} onSelect={d => navigate(`/flight/checkout?offer=${encodeURIComponent(d.offerId)}`)} />)}</div>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">{tText("Fares are per person and subject to availability. Baggage and optional extras may cost more. The final price is confirmed at checkout.")}</p>
        </div>
      </section>}

      <section className="bg-muted/40 py-14 md:py-20" aria-labelledby="popular-destinations-heading">
        <div className="container mx-auto px-4">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">{tText("A little inspiration")}</p><h2 id="popular-destinations-heading" className="text-2xl font-semibold tracking-tight md:text-3xl">{tText("Popular Destinations & Flight Deals")}</h2><p className="mt-2 text-sm text-muted-foreground">{tText("Explore a destination, then search your dates for available flights.")}</p></div><Link to="/explore" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">{tText("Explore destinations")}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{destinations.map(d => <Link key={d.slug} to={`/flights-to/${d.slug}`} className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"><img src={getDestinationImage(d.iataCode)} alt={d.city} width={480} height={360} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" /><div className="p-4"><h3 className="text-base font-semibold">{d.city}</h3><span className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-primary">{tText("Find flights")}<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span></div></Link>)}</div>
        </div>
      </section>
      <section className="py-14 md:py-20" aria-labelledby="benefits-heading"><div className="container mx-auto px-4"><h2 id="benefits-heading" className="mb-8 text-2xl font-semibold tracking-tight md:text-3xl">{tText("Travel with clarity")}</h2><div className="grid gap-6 md:grid-cols-3">{benefits.map(({icon: Icon, title, copy, to}) => <article key={title} className="rounded-2xl border border-border p-6"><span className="mb-5 inline-flex rounded-xl bg-primary/10 p-3 text-primary"><Icon className="h-5 w-5" aria-hidden="true" /></span><h3 className="mb-2 text-lg font-semibold">{tText(title)}</h3><p className="text-sm leading-relaxed text-muted-foreground">{tText(copy)}</p><Link to={to} className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">{tText("Learn more")}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></article>)}</div></div></section>
      <TravelerReviews variant="home" />
      <section className="border-y border-border bg-muted/40 py-10"><div className="container mx-auto flex flex-col items-start justify-between gap-5 px-4 sm:flex-row sm:items-center"><div className="flex items-center gap-4"><Headphones className="h-8 w-8 shrink-0 text-primary" aria-hidden="true" /><div><h2 className="text-xl font-semibold">{tText("A little help for your next trip")}</h2><p className="mt-1 text-sm text-muted-foreground">{tText("Questions about a reservation? Our support team can help.")}</p></div></div><Button asChild variant="outline" className="rounded-xl"><Link to="/support">{tText("Contact support")}<ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></Link></Button></div></section>
      <FAQSchema faqs={faqs} /><section className="py-14 md:py-20"><div className="container mx-auto max-w-3xl px-4"><h2 className="mb-7 text-2xl font-semibold tracking-tight md:text-3xl">{tText("Frequently Asked Questions")}</h2><Accordion type="single" collapsible>{faqs.map((f,i) => <AccordionItem key={f.question} value={`home-faq-${i}`}><AccordionTrigger className="text-left text-sm">{tText(f.question)}</AccordionTrigger><AccordionContent className="text-sm leading-relaxed text-muted-foreground">{tText(f.answer)}</AccordionContent></AccordionItem>)}</Accordion></div></section>
    </main><Footer /><Suspense fallback={null}><FlyBot /></Suspense>
  </div>;
}
