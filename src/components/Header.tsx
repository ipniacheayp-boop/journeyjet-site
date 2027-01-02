import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Phone,
  User,
  Menu,
  X,
  LogOut,
  BookOpen,
  Globe,
  Moon,
  Sun,
  Plane,
  Hotel,
  Car,
  PlaneTakeoff,
  Tag,
  TrendingUp,
  Map as MapIcon,
  ChevronDown,
  ShieldCheck,
  Clock,
  BadgeDollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import tripileLogo from "@/assets/tripile-logo.svg";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/hooks/useLanguage";
import { useTheme } from "@/components/ThemeProvider";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Primary service links — these are the core user journeys
const serviceLinks = [
  {
    label: "Flights",
    href: "/flights",
    icon: Plane,
    linkTitle: "Search cheap flights — Tripile flight booking",
  },
  {
    label: "Hotels",
    href: "/hotels",
    icon: Hotel,
    linkTitle: "Find hotel deals — Tripile hotel search",
  },
  {
    label: "Cars",
    href: "/car-rentals",
    icon: Car,
    linkTitle: "Compare car rentals — Tripile",
  },
  { label: "Deals", href: "/deals", icon: Tag, linkTitle: "Today's travel deals on Tripile" },
  { label: "Explore", href: "/explore", icon: TrendingUp, linkTitle: "Explore travel destinations on Tripile" },
];

// Secondary utility links — lower priority, go in right area
const utilityLinks = [
  { label: "Trip Planner", href: "/trip-planner", icon: MapIcon, linkTitle: "Plan your trip with the Tripile AI trip planner" },
  { label: "Coupons", href: "/coupons", icon: BadgeDollarSign, linkTitle: "Tripile travel coupons and promo codes" },
  { label: "Flight Status", href: "/flight-status", icon: PlaneTakeoff, linkTitle: "Check flight status — Tripile" },
  { label: "Travel Guides", href: "/travel-guides", linkTitle: "Tripile travel guides" },
  { label: "Travel Blog", href: "/blog", linkTitle: "Tripile travel tips" },
  { label: "Cruises", href: "/cruise-deals", linkTitle: "Explore cruises" },
  { label: "Flight Tracker", href: "/flight-tracker", linkTitle: "Track flights" },
  { label: "Online Check-in", href: "/webcheck-in", linkTitle: "Airline check-in links" },
  { label: "Reviews", href: "/reviews", linkTitle: "Tripile customer reviews" },
  { label: "Support", href: "/support", linkTitle: "Tripile customer support — 24/7 help" },
  { label: "About", href: "/about", linkTitle: "About Tripile — US flights, hotels & car rentals" },
];

const Header = () => {
  const { user, signOut, isAdmin, userRole } = useAuth();
  const location = useLocation();
  const { t, language, toggleLanguage , tText} = useLanguage();
  const { theme, setTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    toast.success(tText("Signed out successfully"));
  };

  const isActive = (href: string) => {
    const pathOnly = href.split("?")[0].split("#")[0];
    if (pathOnly === "/flights") return location.pathname === "/flights";
    if (pathOnly === "/hotels") return location.pathname === "/hotels";
    if (pathOnly === "/car-rentals") return location.pathname === "/car-rentals";
    if (pathOnly === "/deals") return location.pathname === "/deals" || location.pathname.startsWith("/deals/");
    if (pathOnly === "/coupons") return location.pathname === "/coupons";
    if (pathOnly === "/explore") return location.pathname === "/explore";
    if (pathOnly === "/flight-status") return location.pathname === "/flight-status";
    if (pathOnly === "/flight-tracker") return location.pathname === "/flight-tracker";
    if (pathOnly === "/") return location.pathname === "/";

    const url = new URL(href, window.location.origin);
    return location.pathname === url.pathname;
  };
  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 ${isMobileMenuOpen ? "z-[120]" : "z-50"} border-b border-border bg-background/95 backdrop-blur-md ${isScrolled ? "shadow-sm" : ""}`}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-[68px] gap-4">
            {/* ── Logo ── */}
            <Link
              to="/"
              className="flex items-center shrink-0 "
              title="Tripile — home | cheap flights, hotels & car rentals in the USA"
            >
              <div className="h-9 md:h-11 w-auto flex items-center transition-opacity hover:opacity-80">
                <img
                  src={tripileLogo}
                  alt="Tripile Logo"
                  title="Tripile — cheap flights, hotels and car rentals USA"
                  className="h-full w-auto object-contain" loading="eager" decoding="async"
          />
              </div>
            </Link>

            {/* ── Primary Service Navigation (Desktop) ── */}
            <nav className="hidden xl:flex items-center gap-0.5" aria-label={tText("Primary navigation")}>
              {serviceLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    title={link.linkTitle}
                    className={`group flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-semibold transition-all duration-150 ${
                      active
                        ? "text-primary bg-primary/8"
                        : "text-muted-foreground hover:text-primary hover:bg-primary/6 dark:hover:bg-primary/10"
                    }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 transition-colors ${active ? "text-primary" : "text-muted-foreground group-hover:text-primary"}`}
                    />
                    {tText(link.label)}
                  </Link>
                );
              })}
            </nav>

            {/* ── Right Side: Utility Links + Actions ── */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Secondary links — desktop only, smaller weight */}
              {/* Company Dropdown */}
              <div className="hidden xl:flex items-center">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="h-9 px-3 rounded-xl text-xs font-medium text-muted-foreground dark:text-muted-foreground hover:text-foreground dark:hover:text-foreground hover:bg-muted flex items-center gap-1.5"
                    >
                      {tText("More")}<ChevronDown className="w-3.5 h-3.5 opacity-60" />
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    align="end"
                    className="w-44 rounded-xl border border-border bg-popover shadow-lg p-1"
                  >
                    {utilityLinks.map((link) => (
                      <DropdownMenuItem asChild key={link.href}>
                        <Link
                          to={link.href}
                          title={link.linkTitle}
                          className="rounded-lg px-3 py-2 text-sm font-medium text-foreground cursor-pointer hover:bg-muted"
                        >
                          {tText(link.label)}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Divider */}
              <div className="hidden 2xl:block w-px h-5 bg-border mx-1" />

              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="rounded-full w-8 h-8 hover:bg-muted"
                aria-label={tText("Toggle theme")}
              >
                <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-muted-foreground" />
                <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-muted-foreground" />
              </Button>

              {/* Language Switcher */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="hidden xl:flex items-center gap-0.5 h-8 px-2 rounded-full text-xs font-medium text-muted-foreground hover:bg-muted"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    {language === "en" ? "EN" : "ES"}
                    <ChevronDown className="w-3 h-3 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="bg-popover border-border z-[60] rounded-xl shadow-lg min-w-[120px]"
                >
                  <DropdownMenuItem onClick={() => toggleLanguage("en")} className="cursor-pointer text-sm">
                    🇺🇸 English
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => toggleLanguage("es")} className="cursor-pointer text-sm">
                    🇪🇸 Español
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Sign In / Account */}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 rounded-full border-border text-foreground hover:bg-muted h-8 px-3 text-xs font-medium"
                    >
                      <User className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">
                        {userRole === "admin"
                          ? t("navigation.admin")
                          : userRole === "agent"
                            ? t("navigation.agent")
                            : t("navigation.account")}
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="z-[60] bg-popover border-border rounded-xl shadow-lg"
                  >
                    {userRole === "admin" && (
                      <>
                        <DropdownMenuItem asChild>
                          <Link
                            to="/admin"
                            title="Tripile admin dashboard"
                            className="flex items-center gap-2 w-full cursor-pointer"
                          >
                            <BookOpen className="w-4 h-4" />
                            {t("navigation.admin")}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-muted" />
                      </>
                    )}
                    {userRole === "agent" && (
                      <>
                        <DropdownMenuItem asChild>
                          <Link
                            to="/agent/dashboard"
                            title="Tripile travel agent dashboard"
                            className="flex items-center gap-2 w-full cursor-pointer"
                          >
                            <BookOpen className="w-4 h-4" />
                            {t("navigation.agent")}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-muted" />
                      </>
                    )}
                    <DropdownMenuItem asChild>
                      <Link
                        to="/account"
                        title="Your Tripile account"
                        className="flex items-center gap-2 w-full cursor-pointer"
                      >
                        <User className="w-4 h-4" />
                        {t("navigation.account")}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        to="/my-bookings"
                        title="View my Tripile bookings"
                        className="flex items-center gap-2 w-full cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4" />
                        {t("navigation.myBookings")}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-muted" />
                    <DropdownMenuItem
                      onSelect={(event) => {
                        event.preventDefault();
                        void handleSignOut();
                      }}
                      className="flex items-center gap-2 text-destructive cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      {t("navigation.signOut")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="hidden xl:flex items-center gap-2">
                  <Button
                    size="sm"
                    asChild
                    variant="outline"
                    className="rounded-full border-border h-8 px-4 text-xs font-semibold"
                  >
                    <Link to="/auth/signup" title="Create your Tripile account">
                      {tText("Sign Up")}</Link>
                  </Button>
                  <Button
                    size="sm"
                    asChild
                    className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold h-8 px-4 text-xs shadow-none"
                  >
                    <Link to="/auth/signin" title="Sign in to Tripile">
                      {t("navigation.signIn")}
                    </Link>
                  </Button>
                </div>
              )}

              {/* Mobile Hamburger */}
              <Button
                variant="ghost"
                size="icon"
                className="xl:hidden rounded-full h-9 w-9 text-foreground ml-1"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-navigation"
                aria-label={isMobileMenuOpen ? tText("Close menu") : tText("Open menu")}
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>

          {/* ── Mobile Menu ── */}
          {isMobileMenuOpen && (
            <div id="mobile-navigation" className="xl:hidden absolute left-0 right-0 top-16 md:top-[68px] max-h-[calc(100dvh-68px)] overflow-y-auto bg-popover border-t border-border shadow-xl pb-6 px-4 z-50">
              {/* Services group */}
              <div className="pt-4 pb-2">
                <p className="px-2 mb-2 text-[11px] font-semibold text-muted-foreground dark:text-muted-foreground uppercase tracking-widest">
                  {tText("Travel")}</p>
                <nav className="grid grid-cols-2 gap-1">
                  {serviceLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.href}
                        to={link.href}
                        title={link.linkTitle}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-3 text-sm font-semibold text-foreground hover:bg-muted rounded-xl transition-colors"
                      >
                        <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Icon className="w-4 h-4 text-primary" />
                        </span>
                        {tText(link.label)}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Company links */}
              <div className="pt-1 pb-2 border-t border-border mt-2">
                <p className="px-2 mb-2 mt-3 text-[11px] font-semibold text-muted-foreground dark:text-muted-foreground uppercase tracking-widest">
                  {tText("Travel Resources")}</p>
                <nav className="flex flex-col gap-0.5">
                  {utilityLinks.map((link) => (
                    <Link
                      key={link.href}
                      to={link.href}
                      title={link.linkTitle}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted rounded-lg transition-colors"
                    >
                      {tText(link.label)}
                    </Link>
                  ))}
                </nav>
              </div>

              {/* Language */}
              <div className="pt-3 border-t border-border mt-2">
                <p className="px-2 mb-2 text-[11px] font-semibold text-muted-foreground dark:text-muted-foreground uppercase tracking-widest">
                  {tText("Language")}</p>
                <div className="flex gap-2 px-1">
                  <Button
                    variant={language === "en" ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      toggleLanguage("en");
                      setIsMobileMenuOpen(false);
                    }}
                    className="rounded-lg flex-1 border-border text-sm"
                  >
                    🇺🇸 EN
                  </Button>
                  <Button
                    variant={language === "es" ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      toggleLanguage("es");
                      setIsMobileMenuOpen(false);
                    }}
                    className="rounded-lg flex-1 border-border text-sm"
                  >
                    🇪🇸 ES
                  </Button>
                </div>
              </div>

              {!user && (
                <div className="pt-3 border-t border-border mt-2 grid grid-cols-2 gap-2 px-1">
                  <Button asChild variant="outline" className="rounded-lg">
                    <Link to="/auth/signup" onClick={() => setIsMobileMenuOpen(false)}>
                      {tText("Sign Up")}</Link>
                  </Button>
                  <Button asChild className="rounded-lg">
                    <Link to="/auth/signin" onClick={() => setIsMobileMenuOpen(false)}>
                      {t("navigation.signIn")}
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

    </>
  );
};

export default Header;
