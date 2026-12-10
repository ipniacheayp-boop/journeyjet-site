import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/hooks/useLanguage";
import { deleteTrip, listTrips } from "@/lib/tripPlanner";
import { Loader2, MapPin, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function MyTrips() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { tText, formatDate } = useLanguage();
  const qc = useQueryClient();
  useEffect(() => { if (!loading && !user) navigate(`/auth/signin?next=${encodeURIComponent("/trips")}`, { replace: true }); }, [loading, user, navigate]);
  const trips = useQuery({ queryKey: ["saved-trips", user?.id], queryFn: listTrips, enabled: !!user });
  const del = useMutation({
    mutationFn: deleteTrip,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["saved-trips"] }); toast.success(tText("Trip deleted")); },
    onError: (e) => toast.error(tText(e instanceof Error ? e.message : "We couldn't delete this trip.")),
  });

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="My saved trips" description="Your saved Tripile itineraries." noIndex />
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-12">
        <div className="mb-8 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold">{tText("My trips")}</h1>
          <Button asChild><Link to="/trip-planner">{tText("Plan a trip")}</Link></Button>
        </div>
        {(loading || trips.isLoading) && <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" aria-label={tText("Loading")} /></div>}
        {trips.isError && <p role="alert" className="text-destructive">{tText("We couldn't load your trips.")} <button className="underline" onClick={() => trips.refetch()}>{tText("Try again")}</button></p>}
        {trips.data?.length === 0 && <p className="text-muted-foreground">{tText("You haven't saved any trips yet.")}</p>}
        <ul className="grid gap-4 sm:grid-cols-2">
          {trips.data?.map((t) => (
            <li key={t.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <Link to={`/trips/${t.id}`} className="block">
                {t.itinerary?.destination?.cover_photo_url
                  ? <img src={t.itinerary.destination.cover_photo_url} alt="" className="h-36 w-full object-cover" referrerPolicy="no-referrer" loading="lazy" />
                  : <div className="h-36 bg-gradient-to-br from-primary to-slate-700" />}
                <div className="p-4">
                  <h2 className="font-semibold flex items-center gap-1"><MapPin className="h-4 w-4 text-primary" aria-hidden />{t.destination}{t.country ? `, ${t.country}` : ""}</h2>
                  <p className="text-sm text-muted-foreground">{t.days} {tText(t.days === 1 ? "Day" : "Days")} · {tText("est.")} ${Math.ceil(Number(t.estimated_budget_usd ?? 0))} · {tText("Updated")} {formatDate(t.updated_at, { month: "short", day: "numeric", year: "numeric" })}</p>
                </div>
              </Link>
              <div className="px-4 pb-4">
                <Button variant="ghost" size="sm" className="text-destructive" disabled={del.isPending}
                  onClick={() => { if (window.confirm(tText("Delete this trip?"))) del.mutate(t.id); }}>
                  <Trash2 className="mr-1 h-4 w-4" />{tText("Delete")}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </div>
  );
}
