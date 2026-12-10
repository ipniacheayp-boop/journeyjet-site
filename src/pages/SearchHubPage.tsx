import { useLanguage } from "@/hooks/useLanguage";
import IntentGuideSection from "@/components/seo/IntentGuideSection";
import { flightsHubGuide } from "@/data/flightIntentGuides";
import { Helmet } from "react-helmet";
import { Link, useLocation } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SearchWidget from "@/components/SearchWidget";
import { Plane, Hotel, Car, MapPin } from "lucide-react";
import { searchHubCanonical, searchHubPath } from "@/lib/searchHubSeo";
import {
  hotelCountryHubs,
  hotelDestinationPath,
  indexableHotelDestinations,
} from "@/data/hotelDestinations";

const HUB_CONFIG: Record<
  string,
  { defaultTab: "flights" | "hotels" | "cars"; title: string; description: string }
> = {
  "/flights": {
    defaultTab: "flights",
    title: "Search Cheap Flights & Airline Deals | Tripile",
    description:
      "Find and compare cheap flights, airline tickets, and travel offers from multiple providers using Tripile.",
  },
  "/hotels": {
    defaultTab: "hotels",
    title: "Find Cheap Hotels Worldwide | Tripile",
    description:
      "Discover affordable hotels, stays, and accommodation deals worldwide with Tripile hotel search.",
  },
  "/car-rentals": {
    defaultTab: "cars",
    title: "Cheap Car Rentals & Vehicle Deals | Tripile",
    description:
      "Compare rental car prices, vehicle options, and travel transportation deals easily with Tripile.",
  },
};

/** Unique long-form copy per hub (300+ words) for indexing — not duplicated across routes. */
function HubSeoArticle({ tabKey }: { tabKey: "flights" | "hotels" | "cars" }) {
  const { tText } = useLanguage();
  if (tabKey === "flights") {
    return (
      <article
        className="mt-12 prose prose-sm md:prose-base dark:prose-invert max-w-none text-muted-foreground"
        aria-labelledby="hub-flights-guide"
      >
        <h2 id="hub-flights-guide" className="text-foreground font-display text-xl md:text-2xl font-bold not-prose">
          {tText("Book smarter flights on Tripile.com")}</h2>
        <p>
          Searching for airfare should feel straightforward—not like decoding a spreadsheet. Tripile’s flight hub is built
          for travelers who want to compare carriers, cabin classes, and schedules side by side, then move forward with
          confidence. Whether you are booking a quick domestic hop, a coast-to-coast itinerary, or an international
          departure from a major US gateway, you can start from this page with a clean URL that search engines can crawl:
          no fragile hash navigation, just a dedicated entry point for flight search.
        </p>
        <p>
          Flexibility matters. Midweek departures, alternate airports, and slightly shifted return dates can change the
          total price dramatically. Use Tripile to explore options transparently: we focus on surfacing fares clearly so
          you can weigh convenience versus cost. If your plans change, our support team is available around the clock to
          help you understand typical change rules and timelines—because real travel is rarely perfectly predictable.
        </p>
        <p>
          Beyond the booking moment, Tripile also helps you stay informed. Check{" "}
          <Link to="/flight-status" className="text-primary font-medium hover:underline">
            live flight status
          </Link>{" "}
          before you head to the airport, and browse{" "}
          <Link to="/deals" className="text-primary font-medium hover:underline">
            featured travel deals
          </Link>{" "}
          when you want inspiration or seasonal savings. Pair flights with{" "}
          <Link to="/hotels" className="text-primary font-medium hover:underline">
            hotel stays
          </Link>{" "}
          {tText("and")}{" "}
          <Link to="/car-rentals" className="text-primary font-medium hover:underline">
            car rentals
          </Link>{" "}
          when you need a complete trip—ground transportation and lodging are often where itineraries succeed or stumble,
          and Tripile is designed to keep those decisions in one workflow.
        </p>
        <p>
          Finally, remember that the best “deal” is the one that fits your schedule, baggage needs, and comfort
          preferences—not only the lowest number on the screen. Compare, shortlist, and book when you are ready. If you
          want human help choosing between close options, contact Tripile support and we will walk you through the
          trade-offs in plain language.
        </p>
      </article>
    );
  }
  if (tabKey === "hotels") {
    return (
      <article
        className="mt-12 prose prose-sm md:prose-base dark:prose-invert max-w-none text-muted-foreground"
        aria-labelledby="hub-hotels-guide"
      >
        <h2 id="hub-hotels-guide" className="text-foreground font-display text-xl md:text-2xl font-bold not-prose">
          {tText("Find the right hotel—not just the cheapest nightly rate")}</h2>
        <p>
          Hotels are more than a place to sleep: they anchor your daily routine on the road. Tripile’s hotel hub helps
          you compare properties using the factors travelers actually care about—neighborhood, distance to meetings or
          attractions, guest reviews, and total stay price. Start your search here with a stable, crawlable URL that
          points directly to hotel tools rather than a generic homepage with query parameters.
        </p>
        <p>
          Business travelers often optimize for airport access and reliable Wi‑Fi, while families may prioritize space,
          breakfast options, and flexible cancellation windows. Leisure travelers might care about walkability and local
          dining. Whatever your profile, the goal is the same: reduce surprises. Tripile focuses on clarity so you can
          compare apples-to-apples and pick a stay that matches how you actually travel.
        </p>
        <p>
          Pairing lodging with transportation is where trips get easier. After you choose dates, consider whether you need{" "}
          <Link to="/car-rentals" className="text-primary font-medium hover:underline">
            a rental car
          </Link>{" "}
          for suburban or scenic routes, or whether public transit fits better. If you are flying in, confirm timing with{" "}
          <Link to="/flight-status" className="text-primary font-medium hover:underline">
            flight status
          </Link>{" "}
          before you commit to tight connections. For package-style savings, browse{" "}
          <Link to="/deals" className="text-primary font-medium hover:underline">
            Tripile deals
          </Link>{" "}
          to spot seasonal promotions. You can always return to{" "}
          <Link to="/flights" className="text-primary font-medium hover:underline">
            flight search
          </Link>{" "}
          if you want to adjust arrival cities to unlock better hotel rates.
        </p>
        <p>
          When you need help interpreting policies—like resort fees, prepaid rates, or late check-in—Tripile support can
          explain what matters most for your itinerary. Our goal is simple: help you book a stay you will be happy to
          return to after a long day of meetings, theme parks, or sightseeing.
        </p>
      </article>
    );
  }
  return (
    <article
      className="mt-12 prose prose-sm md:prose-base dark:prose-invert max-w-none text-muted-foreground"
      aria-labelledby="hub-cars-guide"
    >
      <h2 id="hub-cars-guide" className="text-foreground font-display text-xl md:text-2xl font-bold not-prose">
        {tText("Compare car rentals for airport pickups and road trips")}</h2>
      <p>
        A rental car can be the most flexible part of your itinerary—if the pick-up and drop-off logistics are right.
        Tripile’s car rental hub helps you compare options across major brands while keeping dates, locations, and
        vehicle class in view. This page uses a dedicated route so search engines can index a clear “car rentals” entry
        point instead of relying on fragmented homepage parameters.
      </p>
      <p>
        Airport pickups are popular for a reason: you land, you grab keys, and you go. But city-center pick-ups can
        sometimes offer better rates for multi-day urban trips. Think about toll roads, parking costs, and total drive
        time—not only the daily rate. If you are unsure which structure fits your route, start with your flight arrival
        and work backward from real-world timing constraints.
      </p>
      <p>
        Tripile is built for multi-leg travel. Pair rentals with{" "}
        <Link to="/flights" className="text-primary font-medium hover:underline">
          flights
        </Link>{" "}
        {tText("and")}{" "}
        <Link to="/hotels" className="text-primary font-medium hover:underline">
          hotels
        </Link>{" "}
        when you want a coherent plan, and use{" "}
        <Link to="/flight-status" className="text-primary font-medium hover:underline">
          flight status
        </Link>{" "}
        to avoid unnecessary rental extensions caused by delays. Looking for inspiration or seasonal discounts? Visit{" "}
        <Link to="/deals" className="text-primary font-medium hover:underline">
          Tripile deals
        </Link>{" "}
        to explore timely offers that may align with your dates.
      </p>
      <p>
        Insurance coverage, fuel policies, and one-way fees vary by supplier and location. If you want a second opinion
        before you commit, Tripile’s support team can help you understand common scenarios in plain language—so you can
        drive away focused on the trip ahead, not the fine print you might have missed.
      </p>
    </article>
  );
}

/**
 * Crawlable hotel directory: /hotels → country hub → region hub → city landing page.
 * Rendered as plain HTML anchors so every hotel landing page is reachable by crawlers.
 */
function HotelHubDirectory() {
  const { tText } = useLanguage();
  const hubs = hotelCountryHubs();
  const usHub = hubs.find((h) => h.countryCode === "US");
  const otherHubs = hubs.filter((h) => h !== usHub);
  const featuredCities = indexableHotelDestinations.slice(0, 24);

  return (
    <section className="mt-14" aria-labelledby="hotel-directory-heading">
      <h2
        id="hotel-directory-heading"
        className="text-foreground font-display text-xl md:text-2xl font-bold mb-3"
      >
        {tText("Browse hotel destinations")}</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Tripile covers {indexableHotelDestinations.length} hotel destinations. Start with a country or
        US state, then open a city to search live availability for your dates.
      </p>

      {usHub && (
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-foreground mb-3">
            <Link to={usHub.path} className="hover:text-primary">
              {tText("Hotels in the United States by state")}</Link>
          </h3>
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-1.5">
            {usHub.regions.map((r) => (
              <li key={r.slug}>
                <Link
                  to={r.path}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {r.region}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-8">
        <h3 className="text-sm font-semibold text-foreground mb-3">{tText("Hotels by country")}</h3>
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-1.5">
          {otherHubs.map((h) => (
            <li key={h.slug}>
              <Link
                to={h.path}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {h.country}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">{tText("Popular hotel cities")}</h3>
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-1.5">
          {featuredCities.map((d) => (
            <li key={d.slug}>
              <Link
                to={hotelDestinationPath(d.slug)}
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {tText("Cheap hotels in ")}{d.name}
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/hotel-destinations" className="inline-block mt-5 text-sm text-primary hover:underline">
          {tText("View the full hotel destination directory")}</Link>
      </div>
    </section>
  );
}

/**
 * SEO-friendly hubs for flight / hotel / car search (no hash-based URLs).
 */
const SearchHubPage = () => {
  const { tText } = useLanguage();
  const { pathname, search } = useLocation();
  const hubPath = searchHubPath(pathname);
  const config = HUB_CONFIG[hubPath];
  const canonical = searchHubCanonical(pathname);
  const tabKey = config.defaultTab;
  // Search/filter variants (?originLocationCode=…, ?dates=…, ?sort=…) must not be
  // indexed as separate pages — they all consolidate on the clean canonical.
  const hasQuery = search.length > 0;
  const labelMap: Record<string, string> = {
    flights: "Flights",
    hotels: "Hotels",
    cars: "Car rentals",
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://tripile.com/" },
      { "@type": "ListItem", position: 2, name: labelMap[tabKey], item: canonical },
    ],
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Helmet>
        <title>{config.title}</title>
        <meta name="description" content={config.description} />
        <link rel="canonical" href={canonical} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical} />
        <meta property="og:title" content={config.title} />
        <meta property="og:description" content={config.description} />
        <meta property="og:image" content="https://tripile.com/og-image.png" />
        <meta property="og:image:secure_url" content="https://tripile.com/og-image.png" />
        <meta property="og:site_name" content="Tripile.com" />
        <meta property="og:locale" content="en_US" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@tripile" />
        <meta name="twitter:creator" content="@tripile" />
        <meta name="twitter:title" content={config.title} />
        <meta name="twitter:description" content={config.description} />
        <meta name="twitter:image" content="https://tripile.com/og-image.png" />
        <meta
          name="robots"
          content={
            hasQuery
              ? "noindex, follow"
              : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
          }
        />
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <Header />

      <main id="main-content" className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <header className="text-center mb-10">
            {tabKey === "flights" && (
              <Plane className="w-10 h-10 text-primary mx-auto mb-3" aria-hidden />
            )}
            {tabKey === "hotels" && (
              <Hotel className="w-10 h-10 text-primary mx-auto mb-3" aria-hidden />
            )}
            {tabKey === "cars" && <Car className="w-10 h-10 text-primary mx-auto mb-3" aria-hidden />}
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
              {tabKey === "flights" && tText("Search cheap flights")}
              {tabKey === "hotels" && tText("Find hotel deals")}
              {tabKey === "cars" && tText("Compare car rentals")}
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto text-sm md:text-base">
              {tText("Book with Tripile — transparent pricing, 24/7 support, and deals across flights, hotels, and cars.")}</p>
          </header>

          <div
            id="search-widget"
            className="bg-card text-card-foreground rounded-2xl shadow-xl border border-border p-3 md:p-4 relative"
          >
            <SearchWidget key={pathname} defaultTab={tabKey} />
          </div>

          {tabKey === "flights" && (
            <p className="text-center text-sm text-muted-foreground mt-4">
              {tText("Prefer live airline availability?")}{" "}
              <Link
                to="/flights/search"
                className="text-primary font-medium hover:underline"
                title="Live flight search with real-time fares"
              >
                {tText("Try our live flight search")}</Link>{" "}
              {tText("for real-time fares, baggage and fare rules.")}</p>
          )}

          <HubSeoArticle tabKey={tabKey} />

          {tabKey === "hotels" && <HotelHubDirectory />}

          <nav className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm" aria-label={tText("Related search hubs")}>
            <Link to="/flights" className="text-primary font-medium hover:underline" title="Search flights on Tripile">
              {tText("Flights")}</Link>
            <Link to="/hotels" className="text-primary font-medium hover:underline" title="Search hotels on Tripile">
              {tText("Hotels")}</Link>
            <Link to="/car-rentals" className="text-primary font-medium hover:underline" title="Compare car rentals on Tripile">
              {tText("Car rentals")}</Link>
            <Link to="/deals" className="text-primary font-medium hover:underline" title="Travel deals on Tripile">
              {tText("Deals")}</Link>
            <Link to="/flight-status" className="text-primary font-medium hover:underline" title="Check flight status">
              {tText("Flight status")}</Link>
            <Link to="/privacy" className="text-primary font-medium hover:underline" title="Tripile privacy policy">
              {tText("Privacy policy")}</Link>
          </nav>
        </div>
        {hubPath === "/flights" && <IntentGuideSection guide={flightsHubGuide} />}
      </main>

      <Footer />
    </div>
  );
};

export default SearchHubPage;
