import { useLanguage } from "@/hooks/useLanguage";
import { Link } from "react-router-dom";
import tripileLogo from "@/assets/tripile-logo.svg";

const sections = [
  { title: "Explore", links: [["Flights", "/flights"], ["Hotels", "/hotels"], ["Cars", "/car-rentals"], ["Deals", "/deals"]] },
  { title: "Travel Resources", links: [["Travel Guides", "/travel-guides"], ["Destinations", "/explore"], ["Travel Tips", "/blog"], ["Trip Planner", "/trip-planner"]] },
  { title: "Company", links: [["About Us", "/about"], ["Contact", "/support#contact"], ["Support", "/support"], ["Careers", "/careers"]] },
  { title: "Legal", links: [["Privacy Policy", "/privacy"], ["Terms", "/terms"], ["Refund Policy", "/refund-policy"], ["Taxes & Fees", "/taxes-fees"]] },
];
export default function Footer() {
  const { tText } = useLanguage();
  return <footer className="border-t border-border bg-background" role="contentinfo">
    <div className="container mx-auto px-4 py-10 md:py-14">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-5"><Link to="/" aria-label="Tripile home"><img src={tripileLogo} alt="Tripile" className="h-10 w-auto" width={120} height={40} loading="lazy" /></Link><div className="flex flex-col gap-1 text-sm text-muted-foreground sm:text-right"><a href="tel:+18009634330" className="hover:text-primary">1-800-963-4330</a><a href="mailto:Support@Tripile.com" className="hover:text-primary">Support@Tripile.com</a></div></div>
      <nav className="grid grid-cols-2 gap-8 md:grid-cols-4" aria-label={tText("Footer navigation")}>{sections.map(section => <div key={section.title}><h2 className="mb-4 !text-sm font-semibold text-foreground">{tText(section.title)}</h2><ul className="space-y-3">{section.links.map(([label,href]) => <li key={href}><Link to={href} className="text-sm text-muted-foreground transition-colors hover:text-primary hover:underline">{tText(label)}</Link></li>)}</ul></div>)}</nav>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground"><p>© {new Date().getFullYear()} Tripile. {tText("All rights reserved.")}</p><Link to="/sitemap" className="hover:text-primary hover:underline">{tText("Site Map")}</Link></div>
    </div>
  </footer>;
}
