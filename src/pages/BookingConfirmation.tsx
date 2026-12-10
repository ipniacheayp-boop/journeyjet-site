import { useLanguage } from "@/hooks/useLanguage";
import { useEffect, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, BookOpen, CheckCircle2, Home, Mail, Ticket, Plane, Hotel, Car } from "lucide-react";
import { formatAirportDateTime } from "@/lib/duffelUtils";

interface ConfirmationDetails {
  bookingId: string;
  bookingReference: string;
  bookingType: string;
  amount: string;
  currency: string;
  travelerInfo?: {
    firstName: string;
    lastName: string;
    email: string;
  };
  itinerary?: any;
  passengers?: number;
  hotelUpsell?: { name?: string; checkIn?: string; checkOut?: string } | null;
}

const BookingConfirmation = () => {
  const { tText } = useLanguage();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const bookingIdFromUrl = searchParams.get("booking_id");
  const [confirmationDetails, setConfirmationDetails] = useState<ConfirmationDetails | null>(null);

  useEffect(() => {
    // Browser storage is only a recovery aid; it must never assert confirmation.
    const pendingBooking = sessionStorage.getItem('pendingBooking');
    
    if (pendingBooking) {
      try {
        const parsed = JSON.parse(pendingBooking);
        if (parsed.paymentStatus === "confirmed") {
          setConfirmationDetails(parsed);
        } else if (parsed.bookingId) {
          navigate(`/payment-success?booking_id=${encodeURIComponent(parsed.bookingId)}`, { replace: true });
        }
      } catch (e) {
        console.error('[BookingConfirmation] Error parsing stored booking:', e);
      }
    } else if (bookingIdFromUrl) {
      navigate(`/payment-success?booking_id=${encodeURIComponent(bookingIdFromUrl)}`, { replace: true });
    }
  }, [bookingIdFromUrl]);

  const getBookingIcon = () => {
    switch (confirmationDetails?.bookingType) {
      case 'flights':
      case 'flight':
        return <Plane className="w-8 h-8 text-primary" />;
      case 'hotels':
      case 'hotel':
        return <Hotel className="w-8 h-8 text-primary" />;
      case 'cars':
      case 'car':
        return <Car className="w-8 h-8 text-primary" />;
      default:
        return <Ticket className="w-8 h-8 text-primary" />;
    }
  };

  if (!confirmationDetails) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 pt-24 pb-16 flex items-center justify-center">
          <Card className="max-w-md w-full mx-4">
            <CardContent className="py-12 text-center">
               <AlertCircle className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
               <h1 className="text-2xl font-semibold text-foreground mb-3">{tText("Confirmation not verified")}</h1>
               <p className="text-muted-foreground mb-4">{tText("Open My Bookings to check the authoritative booking status.")}</p>
              <Button onClick={() => navigate('/')}>
                <Home className="mr-2 h-4 w-4" />
                {tText("Return Home")}</Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 pt-24 pb-16 bg-secondary">
        <div className="container mx-auto px-4 max-w-2xl">
          <Card>
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400" />
              </div>
              <h1 className="text-3xl font-semibold text-green-700 dark:text-green-400 tracking-tight">
                {tText("Booking Confirmed!")}</h1>
              <p className="text-muted-foreground mt-2">
                {tText("Your booking has been successfully confirmed.")}</p>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Booking Reference */}
              <div className="bg-muted/50 rounded-lg p-6 text-center">
                <p className="text-sm text-muted-foreground mb-2">{tText("Booking Reference")}</p>
                <div className="flex items-center justify-center gap-3">
                  {getBookingIcon()}
                  <span className="text-3xl font-bold font-mono tracking-wider">
                    {confirmationDetails.bookingReference}
                  </span>
                </div>
              </div>

              {/* Itinerary details */}
              {confirmationDetails.itinerary?.flight && (() => {
                const f = confirmationDetails.itinerary.flight;
                 const fmtDT = formatAirportDateTime;
                return (
                  <div className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-foreground">
                        {f.origin} → {f.destination}
                      </p>
                      <span className="text-xs px-2 py-0.5 bg-muted rounded">{f.cabin}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {f.carrier} {f.flightNumber} • {f.stops === 0 ? tText("Non-stop") : `${f.stops} stop(s)`}
                    </p>
                    <p className="text-sm"><span className="text-muted-foreground">{tText("Departs:")}</span> {fmtDT(f.departAt)}</p>
                    <p className="text-sm"><span className="text-muted-foreground">{tText("Arrives:")}</span> {fmtDT(f.arriveAt)}</p>
                    {f.returnDepartAt && (
                      <p className="text-sm pt-2 border-t"><span className="text-muted-foreground">{tText("Return:")}</span> {fmtDT(f.returnDepartAt)} → {fmtDT(f.returnArriveAt)}</p>
                    )}
                  </div>
                );
              })()}

              {confirmationDetails.itinerary?.hotel && (() => {
                const h = confirmationDetails.itinerary.hotel;
                return (
                  <div className="border rounded-lg p-4 space-y-1">
                    <p className="font-semibold text-foreground">{h.name || "Hotel"}</p>
                    {h.address && <p className="text-sm text-muted-foreground">{h.address}</p>}
                    <p className="text-sm"><span className="text-muted-foreground">{tText("Check-in:")}</span> {h.checkIn}</p>
                    <p className="text-sm"><span className="text-muted-foreground">{tText("Check-out:")}</span> {h.checkOut}</p>
                  </div>
                );
              })()}

              {confirmationDetails.itinerary?.car && (() => {
                const c = confirmationDetails.itinerary.car;
                const fmt = (d?: string) => d ? new Date(d).toLocaleString("en-US", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
                return (
                  <div className="border rounded-lg p-4 space-y-1">
                    <p className="font-semibold text-foreground">{c.vehicle}</p>
                    {c.supplier && <p className="text-sm text-muted-foreground">{c.supplier}</p>}
                    {c.pickup && <p className="text-sm"><span className="text-muted-foreground">{tText("Pickup:")}</span> {c.pickup}</p>}
                    <p className="text-sm"><span className="text-muted-foreground">{tText("From:")}</span> {fmt(c.pickupAt)}</p>
                    <p className="text-sm"><span className="text-muted-foreground">{tText("To:")}</span> {fmt(c.dropoffAt)}</p>
                  </div>
                );
              })()}

              {confirmationDetails.hotelUpsell && (
                <div className="border rounded-lg p-4 space-y-1 bg-muted/30">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">{tText("Added hotel")}</p>
                  <p className="font-semibold text-foreground">{confirmationDetails.hotelUpsell.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {confirmationDetails.hotelUpsell.checkIn} → {confirmationDetails.hotelUpsell.checkOut}
                  </p>
                </div>
              )}

              {/* Booking Summary */}
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Booking Type</span>
                  <span className="font-medium capitalize">{confirmationDetails.bookingType}</span>
                </div>

                {confirmationDetails.passengers && confirmationDetails.passengers > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{tText("Travelers")}</span>
                    <span className="font-medium">{confirmationDetails.passengers}</span>
                  </div>
                )}

                {parseFloat(confirmationDetails.amount) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Paid</span>
                    <span className="font-bold text-lg">
                      ${parseFloat(confirmationDetails.amount).toFixed(2)} {confirmationDetails.currency}
                    </span>
                  </div>
                )}

                {confirmationDetails.travelerInfo && (
                  <div className="border-t pt-3 mt-3">
                    <p className="text-sm font-medium mb-2">Lead Traveler</p>
                    <p className="text-sm text-muted-foreground">
                      {confirmationDetails.travelerInfo.firstName} {confirmationDetails.travelerInfo.lastName}
                    </p>
                  </div>
                )}
              </div>

              {/* Email Confirmation Notice */}
              <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 flex items-start gap-3">
                <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                    Confirmation Email Sent
                  </p>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    {confirmationDetails.travelerInfo?.email 
                      ? `We've sent a confirmation email to ${confirmationDetails.travelerInfo.email}`
                      : "A confirmation email has been sent to your email address."}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 pt-4">
                <Link to="/my-bookings" className="w-full">
                  <Button className="w-full" size="lg">
                    <BookOpen className="mr-2 h-5 w-5" />
                    View My Bookings
                  </Button>
                </Link>
                <Link to="/" className="w-full">
                  <Button variant="outline" className="w-full" size="lg">
                    <Home className="mr-2 h-5 w-5" />
                    Return to Home
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BookingConfirmation;
