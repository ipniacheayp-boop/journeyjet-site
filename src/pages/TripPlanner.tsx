import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { DRAFT_KEY, MAX_DAYS, generateItinerary, validateTripInput } from "@/lib/tripPlanner";
import PlacesLocationInput from "@/components/PlacesLocationInput";
import { useLanguage } from "@/hooks/useLanguage";
import { MapPin, Calendar, Wallet, ThermometerSun, Info, Globe2, Users, Coins, Clock, Sparkles, Loader2, ArrowRight, Lightbulb, Compass, ChevronRight } from "lucide-react";
import { toast } from "sonner";

const TripPlanner = () => {
  const [searchParams] = useSearchParams();
  const initDest = searchParams.get("dest") || "";
  
  const [destination, setDestination] = useState(initDest);
  const [days, setDays] = useState(3);
  const [loading, setLoading] = useState(false);
  
  const [errors, setErrors] = useState<{ destination?: string; days?: string; general?: string }>({});
  const navigate = useNavigate();
  const { tText } = useLanguage();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleGeneratePlan = async () => {
    const v = validateTripInput(destination, days);
    setErrors(v);
    if (v.destination || v.days) {
      document.getElementById(v.destination ? "trip-destination" : "trip-days")?.focus();
      return;
    }
    setLoading(true);
    try {
      const itinerary = await generateItinerary(destination.trim(), days);
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(itinerary));
      navigate("/trip-planner/itinerary");
    } catch (error) {
      const message = error instanceof Error ? error.message : "We couldn't generate your itinerary. Please try again.";
      setErrors({ general: message });
      toast.error(tText(message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background selection:bg-primary/20 selection:text-primary overflow-x-hidden">
      <SEOHead
        title="AI Trip Planner & Travel Itinerary Generator"
        description="Create customized travel plans and itineraries with Tripile's smart trip planning tools."
      />
      <Header />

      <main className="pb-24">
        {/* Cinematic Hero Section */}
        <section className="relative min-h-[85vh] lg:min-h-[75vh] flex items-center justify-center pt-20 px-4">
          <div className="absolute inset-0 z-0">
            <img 
              src="https://images.unsplash.com/photo-1663427929868-3941f957bb36?q=80&w=1332&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
              alt="Travel background" 
              className="w-full h-full object-cover object-center animate-slow-zoom" loading="lazy" decoding="async"
          />
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/50 to-background" />
          </div>

          <div className="relative z-10 w-full max-w-4xl mx-auto text-center mt-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              <Badge className="mb-6 py-2 px-5 bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20 rounded-full font-medium tracking-wide">
                <Sparkles className="w-4 h-4 mr-2 text-primary" />
                {tText("AI-powered trip planning")}
              </Badge>
              <h1 className="text-5xl md:text-7xl font-extrabold mb-6 text-white tracking-tight drop-shadow-lg">
                Where to next?
              </h1>
              <p className="text-xl md:text-2xl text-white/80 mb-12 max-w-2xl mx-auto font-light leading-relaxed">
                Experience global travel planning redesigned. Personalized day-by-day itineraries mapped out in seconds.
              </p>
            </motion.div>

            {/* Floating Search Interface */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
              className="relative p-[1px] rounded-[2rem] bg-gradient-to-r mb-32 from-primary/50 via-white/20 to-primary/50 shadow-2xl"
            >
              <div className="bg-background/95 backdrop-blur-xl rounded-[2rem] p-3 md:p-4">
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="relative flex-1 group">
                    <PlacesLocationInput
                      id="trip-destination"
                      value={destination}
                      onChange={(v) => { setDestination(v); if (errors.destination) setErrors((e) => ({ ...e, destination: undefined })); }}
                      placeholder={tText("Destination (e.g. London, Japan)")}
                      required
                      aria-invalid={!!errors.destination}
                      aria-describedby={errors.destination ? "trip-destination-error" : undefined}
                      className="pl-10 h-16 text-lg font-medium border-none bg-muted/30 focus-visible:bg-transparent rounded-2xl focus-visible:ring-1 focus-visible:ring-primary/50 transition-all placeholder:text-muted-foreground/70 w-full outline-none"
                    />
                    {errors.destination && <p id="trip-destination-error" className="mt-1 text-left text-sm text-destructive">{tText(errors.destination)}</p>}
                  </div>
                  
                  <div className="relative w-full md:w-48 group">
                    <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
                      <Calendar className="w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    </div>
<label htmlFor="trip-days" className="sr-only">{tText("Number of days")}</label>
                    <select
                      id="trip-days"
                      value={days}
                      onChange={(e) => { setDays(Number(e.target.value)); setErrors((x) => ({ ...x, days: undefined })); }}
                      aria-invalid={!!errors.days}
                      className="w-full appearance-none pl-14 pr-5 h-16 text-lg font-medium border-none bg-muted/30 rounded-2xl focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/50 text-foreground"
                    >
                      {Array.from({ length: MAX_DAYS }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n} {tText(n === 1 ? "Day" : "Days")}</option>
                      ))}
                    </select>
                    {errors.days && <p className="mt-1 text-left text-sm text-destructive">{tText(errors.days)}</p>}
                  </div>

                  <Button 
                    onClick={handleGeneratePlan} 
                    disabled={loading}
                    className="h-16 px-8 rounded-2xl w-full md:w-auto text-lg font-bold shadow-lg shadow-primary/25 hover:scale-[1.02] active:scale-[0.98] transition-all bg-gradient-to-r from-primary to-primary/80"
                  >
                    {loading ? (
                      <><Loader2 className="w-6 h-6 animate-spin mr-2" />{tText("Designing…")}</>
                    ) : (
                      <>
                        {tText("Design Trip")}
                        <ArrowRight className="ml-2 w-5 h-5" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {loading && (
          <section className="py-24 px-4 bg-background z-10 relative">
            <div className="flex flex-col items-center justify-center space-y-6 max-w-sm mx-auto text-center">
              <div className="relative w-24 h-24">
                <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                <Compass className="absolute inset-0 m-auto w-8 h-8 text-primary animate-pulse" />
              </div>
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="space-y-2"
              >
                <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">
                  {tText("Designing your {days}-day trip to {destination}…", { days, destination })}
                </h3>
                <p className="text-muted-foreground">{tText("Planning each day and checking every place against Google Maps. This can take up to a minute.")}</p>
              </motion.div>
            </div>
          </section>
        )}

      </main>

      <Footer />
    </div>
  );
};

export default TripPlanner;
