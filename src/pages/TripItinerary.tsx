import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import TripMap, { dayColor } from "@/components/trip/TripMap";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/hooks/useLanguage";
import {
  DRAFT_KEY, Slot, TripActivity, TripItinerary as Trip, dayCost, generateItinerary, getTrip, lookupPlace,
  recomputeDistances, saveTrip, suggestReplacement, tripCost, updateTrip,
} from "@/lib/tripPlanner";
import { toast } from "sonner";
import {
  ArrowDown, ArrowUp, BedDouble, Car, CheckCircle2, ChevronDown, Circle, Clock, ExternalLink, Loader2, MapPin,
  Navigation, Plane, Plus, RefreshCw, Repeat, Save, Star, Tag, Trash2, Wallet, AlertTriangle, Lightbulb, Bus,
} from "lucide-react";

const SLOTS: Slot[] = ["morning", "afternoon", "evening"];
const SLOT_LABEL: Record<Slot, string> = { morning: "Morning", afternoon: "Afternoon", evening: "Evening" };

function addDays(n: number) { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }

export default function TripItineraryPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { tText } = useLanguage();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [savedId, setSavedId] = useState<string | null>(id ?? null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [busyActivity, setBusyActivity] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [open, setOpen] = useState<Record<number, boolean>>({ 1: true });

  useEffect(() => {
    if (id) {
      if (authLoading) return;
      if (!user) { navigate(`/auth/signin?next=${encodeURIComponent(`/trips/${id}`)}`, { replace: true }); return; }
      getTrip(id).then((t) => { if (t) { setTrip(t.itinerary); setStatus("ready"); } else setStatus("missing"); })
        .catch(() => setStatus("error"));
      return;
    }
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) { setTrip(JSON.parse(raw)); setStatus("ready"); } else setStatus("missing");
    } catch { setStatus("missing"); }
  }, [id, user, authLoading, navigate]);

  const commit = useCallback((next: Trip) => {
    setTrip(next); setDirty(true);
    if (!id) { try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next)); } catch { /* storage full or blocked */ } }
  }, [id]);

  const editDay = (dayNo: number, fn: (acts: TripActivity[]) => TripActivity[]) => {
    if (!trip) return;
    commit({ ...trip, itinerary_days: trip.itinerary_days.map((d) => d.day === dayNo ? { ...d, activities: recomputeDistances(fn(d.activities)) } : d) });
  };

  const handleSave = async () => {
    if (!trip) return;
    if (!user) { toast.info(tText("Sign in to save your trip.")); navigate(`/auth/signin?next=${encodeURIComponent("/trip-planner/itinerary")}`); return; }
    setSaving(true);
    try {
      if (savedId) await updateTrip(savedId, trip);
      else {
        const newId = await saveTrip(trip, user.id);
        setSavedId(newId); sessionStorage.removeItem(DRAFT_KEY);
        navigate(`/trips/${newId}`, { replace: true });
      }
      setDirty(false); toast.success(tText("Trip saved"));
    } catch (e) { toast.error(tText(e instanceof Error ? e.message : "We couldn't save your trip. Please try again.")); }
    finally { setSaving(false); }
  };

  const handleRegenerate = async () => {
    if (!trip) return;
    if (!window.confirm(tText("Replace this itinerary with new recommendations? Your edits will be lost."))) return;
    setRegenerating(true);
    try {
      const prev = trip.itinerary_days.flatMap((d) => d.activities.map((a) => a.name));
      const next = await generateItinerary(trip.destination.place_id ? `${trip.destination.name}${trip.destination.country ? ", " + trip.destination.country : ""}` : trip.destination.name, trip.days, prev);
      commit(next); setOpen({ 1: true }); toast.success(tText("New itinerary ready"));
    } catch (e) { toast.error(tText(e instanceof Error ? e.message : "We couldn't generate your itinerary. Please try again.")); }
    finally { setRegenerating(false); }
  };

  const handleReplace = async (dayNo: number, a: TripActivity) => {
    if (!trip) return;
    setBusyActivity(a.id);
    try {
      const avoid = trip.itinerary_days.flatMap((d) => d.activities.map((x) => x.name));
      const repl = await suggestReplacement(a, trip.destination, avoid);
      editDay(dayNo, (acts) => acts.map((x) => x.id === a.id ? { ...repl, id: a.id, slot: a.slot, completed: false } : x));
      toast.success(tText("Activity replaced"));
    } catch (e) { toast.error(tText(e instanceof Error ? e.message : "We couldn't find a verified alternative right now. Please try again.")); }
    finally { setBusyActivity(null); }
  };

  const allActs = useMemo(() => trip?.itinerary_days.flatMap((d) => d.activities) ?? [], [trip]);
  const total = trip ? tripCost(trip) : 0;
  const completedCount = allActs.filter((a) => a.completed).length;
  const onSelect = useCallback((actId: string) => {
    setSelected(actId);
    const day = trip?.itinerary_days.find((d) => d.activities.some((a) => a.id === actId))?.day;
    if (day) setOpen((o) => ({ ...o, [day]: true }));
    requestAnimationFrame(() => document.getElementById(`act-${actId}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }, [trip]);

  if (status === "loading") return <Shell><div className="flex justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-primary" aria-label={tText("Loading")} /></div></Shell>;
  if (status !== "ready" || !trip) {
    return (
      <Shell>
        <div className="mx-auto max-w-lg py-24 text-center px-4">
          <h1 className="text-2xl font-bold mb-3">{tText(status === "error" ? "We couldn't load this trip." : "No itinerary to show")}</h1>
          <p className="text-muted-foreground mb-6">{tText("Design a trip to see a day-by-day plan here.")}</p>
          <div className="flex justify-center gap-3">
            <Button asChild><Link to="/trip-planner">{tText("Plan a trip")}</Link></Button>
            {user && <Button asChild variant="outline"><Link to="/trips">{tText("My trips")}</Link></Button>}
          </div>
        </div>
      </Shell>
    );
  }

  const dest = trip.destination;
  const hotelLink = `/search-results?${new URLSearchParams({ type: "hotels", cityCode: dest.name, checkInDate: addDays(30), checkOutDate: addDays(30 + trip.days), adults: "2", roomQuantity: "1" })}`;
  const unverified = allActs.filter((a) => !a.verified).length;

  return (
    <Shell title={`${trip.days}-day ${dest.name} itinerary`}>
      <section className="relative h-72 md:h-96 overflow-hidden">
        {dest.cover_photo_url
          ? <img src={dest.cover_photo_url} alt={dest.name} className="absolute inset-0 h-full w-full object-cover" referrerPolicy="no-referrer" />
          : <div className="absolute inset-0 bg-gradient-to-br from-primary to-slate-800" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-end px-4 pb-8 text-white">
          <p className="text-sm uppercase tracking-wider text-white/80">{dest.country ?? dest.address}</p>
          <h1 className="text-3xl md:text-5xl font-extrabold !text-white drop-shadow">{tText("{days}-day trip to {name}", { days: trip.days, name: dest.name })}</h1>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <Badge className="bg-white/15 text-white border-white/20"><Clock className="mr-1 h-3.5 w-3.5" />{trip.days} {tText(trip.days === 1 ? "Day" : "Days")}</Badge>
            <Badge className="bg-white/15 text-white border-white/20"><Wallet className="mr-1 h-3.5 w-3.5" />{tText("Est. activities budget")}: ${total}</Badge>
            <Badge className="bg-white/15 text-white border-white/20"><CheckCircle2 className="mr-1 h-3.5 w-3.5" />{completedCount}/{allActs.length} {tText("done")}</Badge>
          </div>
        </div>
      </section>

      <div className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
          <Button onClick={handleSave} disabled={saving || (!!savedId && !dirty)}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            {tText(savedId ? (dirty ? "Save changes" : "Saved") : "Save trip")}
          </Button>
          <Button variant="outline" onClick={handleRegenerate} disabled={regenerating}>
            {regenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}{tText("Regenerate")}
          </Button>
          {user && <Button variant="ghost" asChild><Link to="/trips">{tText("My trips")}</Link></Button>}
          <Button variant="ghost" asChild><Link to="/trip-planner">{tText("New trip")}</Link></Button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 grid gap-8 lg:grid-cols-[1fr_420px]">
        <div className="space-y-4 min-w-0">
          <p className="text-foreground/80 leading-relaxed">{trip.overview}</p>
          {unverified > 0 && (
            <p className="flex gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden />
              {tText("{count} suggestion(s) couldn't be matched to a Google Maps place. Check them before visiting.", { count: unverified })}
            </p>
          )}
          {trip.itinerary_days.map((d) => (
            <Collapsible key={d.day} open={!!open[d.day]} onOpenChange={(v) => setOpen((o) => ({ ...o, [d.day]: v }))} className="rounded-2xl border border-border bg-card shadow-sm">
              <CollapsibleTrigger className="flex w-full items-center gap-3 p-4 text-left">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white font-bold" style={{ background: dayColor(d.day) }}>{d.day}</span>
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold">{tText("Day {day}", { day: d.day })}: {d.title}</span>
                  <span className="block text-sm text-muted-foreground">{d.area} · {d.activities.length} {tText("stops")} · {tText("est.")} ${dayCost(d)}</span>
                </span>
                <ChevronDown className={`h-5 w-5 transition-transform ${open[d.day] ? "rotate-180" : ""}`} aria-hidden />
              </CollapsibleTrigger>
              <CollapsibleContent className="px-4 pb-4 space-y-5">
                {SLOTS.map((slot) => {
                  const items = d.activities.map((a, idx) => ({ a, idx })).filter((x) => x.a.slot === slot);
                  return (
                    <div key={slot}>
                      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{tText(SLOT_LABEL[slot])}</h3>
                      {items.length === 0 && <p className="text-sm text-muted-foreground">{tText("Nothing planned yet.")}</p>}
                      <ol className="space-y-3">
                        {items.map(({ a, idx }) => (
                          <ActivityCard key={a.id} a={a} order={`${d.day}.${idx + 1}`} selected={selected === a.id} busy={busyActivity === a.id}
                            first={idx === 0} last={idx === d.activities.length - 1}
                            onSelect={() => setSelected(a.id)}
                            onToggle={() => editDay(d.day, (acts) => acts.map((x) => x.id === a.id ? { ...x, completed: !x.completed } : x))}
                            onRemove={() => editDay(d.day, (acts) => acts.filter((x) => x.id !== a.id))}
                            onMove={(dir) => editDay(d.day, (acts) => { const n = [...acts]; const j = idx + dir; [n[idx], n[j]] = [n[j], n[idx]]; if (n[idx].slot !== n[j].slot) { const s = n[idx].slot; n[idx] = { ...n[idx], slot: n[j].slot }; n[j] = { ...n[j], slot: s }; } return n; })}
                            onReplace={() => handleReplace(d.day, a)} />
                        ))}
                      </ol>
                    </div>
                  );
                })}
                <AddActivity onAdd={async (name, slot) => {
                  const place = await lookupPlace(name, trip.destination);
                  const act: TripActivity = { id: crypto.randomUUID(), slot, name: place.name, kind: "activity", description: place.address, estimated_cost_usd: 0,
                    duration_minutes: 60, transport: "", travel_time_from_previous: "", completed: false, verified: true, place, distance_from_previous_km: null };
                  editDay(d.day, (acts) => { const lastIdx = acts.map((x) => SLOTS.indexOf(x.slot) <= SLOTS.indexOf(slot)).lastIndexOf(true); const n = [...acts]; n.splice(lastIdx + 1, 0, act); return n; });
                }} />
                {d.tips.length > 0 && (
                  <ul className="rounded-xl bg-muted/50 p-3 text-sm space-y-1">
                    {d.tips.map((t, i) => <li key={i} className="flex gap-2"><Lightbulb className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" aria-hidden />{t}</li>)}
                  </ul>
                )}
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20 self-start">
          <TripMap destination={dest} days={trip.itinerary_days} selectedId={selected} onSelect={onSelect} />
          <p className="text-xs text-muted-foreground">{tText("Dashed lines show visit order; distances are straight-line estimates.")}</p>
          <div className="rounded-2xl border border-border bg-card p-4">
            <h2 className="!text-base font-semibold mb-3 flex items-center gap-2"><Wallet className="h-4 w-4 text-primary" />{tText("Estimated budget")}</h2>
            <ul className="text-sm space-y-1">
              {trip.itinerary_days.map((d) => <li key={d.day} className="flex justify-between"><span>{tText("Day {day}", { day: d.day })}</span><span>${dayCost(d)}</span></li>)}
            </ul>
            <div className="mt-2 flex justify-between border-t border-border pt-2 font-semibold"><span>{tText("Total per person")}</span><span>${total}</span></div>
            <p className="mt-2 text-xs text-muted-foreground">{tText("Rough AI estimates for activities and meals only — flights and hotels not included.")}</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
            <h2 className="!text-base font-semibold mb-1">{tText("Book your trip")}</h2>
            <Button asChild variant="outline" className="w-full justify-start"><Link to="/flights"><Plane className="mr-2 h-4 w-4" />{tText("Search flights to {name}", { name: dest.name })}</Link></Button>
            <Button asChild variant="outline" className="w-full justify-start"><Link to={hotelLink}><BedDouble className="mr-2 h-4 w-4" />{tText("Find hotels in {name}", { name: dest.name })}</Link></Button>
            <Button asChild variant="outline" className="w-full justify-start"><Link to="/car-rentals"><Car className="mr-2 h-4 w-4" />{tText("Explore car rentals")}</Link></Button>
            <Button asChild variant="outline" className="w-full justify-start"><Link to="/deals"><Tag className="mr-2 h-4 w-4" />{tText("Browse travel deals")}</Link></Button>
          </div>
          {(trip.transport_tips.length > 0 || trip.travel_tips.length > 0) && (
            <div className="rounded-2xl border border-border bg-card p-4">
              <h2 className="!text-base font-semibold mb-2">{tText("Travel tips")}</h2>
              <ul className="text-sm space-y-2">
                {trip.transport_tips.map((t, i) => <li key={`t${i}`} className="flex gap-2"><Bus className="h-4 w-4 shrink-0 text-primary mt-0.5" aria-hidden />{t}</li>)}
                {trip.travel_tips.map((t, i) => <li key={`g${i}`} className="flex gap-2"><Lightbulb className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" aria-hidden />{t}</li>)}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </Shell>
  );
}

function Shell({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead title={title ?? "Your trip itinerary"} description="Your personalized day-by-day Tripile itinerary." noIndex />
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}

interface CardProps { a: TripActivity; order: string; selected: boolean; busy: boolean; first: boolean; last: boolean;
  onSelect: () => void; onToggle: () => void; onRemove: () => void; onMove: (dir: -1 | 1) => void; onReplace: () => void }
function ActivityCard({ a, order, selected, busy, first, last, onSelect, onToggle, onRemove, onMove, onReplace }: CardProps) {
  const { tText } = useLanguage();
  const dirs = a.place ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(a.place.name)}&destination_place_id=${encodeURIComponent(a.place.place_id)}` : null;
  return (
    <li id={`act-${a.id}`} className={`rounded-xl border p-3 flex gap-3 transition-colors ${selected ? "border-primary ring-1 ring-primary/40" : "border-border"} ${a.completed ? "opacity-60" : ""}`}>
      <button type="button" onClick={onSelect} className="shrink-0" aria-label={tText("Show {name} on map", { name: a.name })}>
        {a.place?.photo_url
          ? <img src={a.place.photo_url} alt="" className="h-20 w-20 rounded-lg object-cover" loading="lazy" referrerPolicy="no-referrer" />
          : <span className="flex h-20 w-20 items-center justify-center rounded-lg bg-muted"><MapPin className="h-6 w-6 text-muted-foreground" aria-hidden /></span>}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground">{order}</span>
          <h4 className={`font-semibold ${a.completed ? "line-through" : ""}`}>{a.name}</h4>
          <Badge variant="secondary" className="capitalize">{tText(a.kind === "restaurant" ? "Restaurant" : a.kind === "attraction" ? "Attraction" : "Activity")}</Badge>
          {!a.verified && <Badge variant="outline" className="border-amber-400 text-amber-700">{tText("Not verified")}</Badge>}
          {a.place?.rating != null && <span className="flex items-center text-xs text-muted-foreground"><Star className="mr-0.5 h-3 w-3 fill-amber-400 text-amber-400" aria-hidden />{a.place.rating}</span>}
        </div>
        {a.place?.address && <p className="text-xs text-muted-foreground">{a.place.address}</p>}
        <p className="mt-1 text-sm text-foreground/80">{a.description}</p>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {a.travel_time_from_previous && <span><Navigation className="inline h-3 w-3 mr-0.5" aria-hidden />{a.travel_time_from_previous}{a.transport ? ` · ${a.transport}` : ""}</span>}
          {a.distance_from_previous_km != null && <span>~{a.distance_from_previous_km} km</span>}
          {a.duration_minutes > 0 && <span><Clock className="inline h-3 w-3 mr-0.5" aria-hidden />{Math.round(a.duration_minutes / 15) * 15} min</span>}
          <span>{a.estimated_cost_usd > 0 ? `${tText("est.")} $${a.estimated_cost_usd}` : tText("Free")}</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          <Button size="sm" variant="ghost" onClick={onToggle} aria-pressed={a.completed}>
            {a.completed ? <CheckCircle2 className="mr-1 h-4 w-4 text-emerald-600" /> : <Circle className="mr-1 h-4 w-4" />}{tText(a.completed ? "Completed" : "Mark done")}
          </Button>
          <Button size="icon" variant="ghost" onClick={() => onMove(-1)} disabled={first} aria-label={tText("Move up")}><ArrowUp className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" onClick={() => onMove(1)} disabled={last} aria-label={tText("Move down")}><ArrowDown className="h-4 w-4" /></Button>
          <Button size="sm" variant="ghost" onClick={onReplace} disabled={busy}>{busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Repeat className="mr-1 h-4 w-4" />}{tText("Replace")}</Button>
          <Button size="sm" variant="ghost" onClick={onRemove} className="text-destructive"><Trash2 className="mr-1 h-4 w-4" />{tText("Remove")}</Button>
          {dirs && <Button size="sm" variant="ghost" asChild><a href={dirs} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-1 h-4 w-4" />{tText("Directions")}</a></Button>}
        </div>
      </div>
    </li>
  );
}

function AddActivity({ onAdd }: { onAdd: (name: string, slot: Slot) => Promise<void> }) {
  const { tText } = useLanguage();
  const [name, setName] = useState("");
  const [slot, setSlot] = useState<Slot>("afternoon");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) { setErr("Enter a place name."); return; }
    setBusy(true); setErr(null);
    try { await onAdd(name.trim(), slot); setName(""); }
    catch (x) { setErr(x instanceof Error ? x.message : "We couldn't find that place."); }
    finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2" aria-label={tText("Add activity")}>
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={tText("Add a place (e.g. a museum or restaurant)")} aria-label={tText("Place name")} aria-invalid={!!err} className="bg-background" />
      <select value={slot} onChange={(e) => setSlot(e.target.value as Slot)} aria-label={tText("Time of day")} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
        {SLOTS.map((s) => <option key={s} value={s}>{tText(SLOT_LABEL[s])}</option>)}
      </select>
      <Button type="submit" variant="secondary" disabled={busy}>{busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Plus className="mr-1 h-4 w-4" />}{tText("Add")}</Button>
      {err && <p role="alert" className="text-sm text-destructive sm:basis-full">{tText(err)}</p>}
    </form>
  );
}
