import { useLanguage } from "@/hooks/useLanguage";
import { useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Lock, CreditCard, AlertCircle, ShieldCheck, CheckCircle2, ChevronDown, ChevronUp, Globe } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface StripePaymentFormProps {
  bookingId: string;
  amount: number;
  currency: string;
  onSuccess: (paymentIntentId: string) => void;
  onError: (error: string) => void;
  disabled?: boolean;
  termsAccepted?: boolean;
  /** Billing country — payments are only processed for "United States". */
  billingCountry?: string;
}

interface BillingDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
}

const AcceptedCards = () => {
  const { tText } = useLanguage();
  return (
  <div className="flex items-center gap-2">
    <span className="text-xs text-muted-foreground">{tText("We accept:")}</span>
    <div className="flex gap-1.5">
      {["Visa", "Mastercard", "Amex", "Discover"].map((card) => (
        <span
          key={card}
          className="text-[10px] font-semibold px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border"
        >
          {card}
        </span>
      ))}
    </div>
  </div>
);
};

const PaymentSuccess = ({ amount, currency }: { amount: number; currency: string }) => {
  const { tText } = useLanguage();
  return (
  <motion.div
    initial={{ scale: 0.8, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    className="flex flex-col items-center justify-center py-10 gap-4"
  >
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
    >
      <CheckCircle2 className="w-16 h-16 text-green-500" />
    </motion.div>
    <h3 className="text-xl font-bold text-foreground">{tText("Payment Successful!")}</h3>
    <p className="text-muted-foreground text-sm">
      {tText("{amount} {currency} has been charged successfully.", { amount: `$${amount.toFixed(2)}`, currency })}
    </p>
    <p className="text-xs text-muted-foreground">{tText("Redirecting to confirmation...")}</p>
  </motion.div>
);
};

const CheckoutForm = ({
  bookingId, onSuccess, onError, amount, currency, disabled, termsAccepted, billingDetails,
}: {
  bookingId: string;
  onSuccess: (id: string) => void;
  onError: (err: string) => void;
  amount: number;
  currency: string;
  disabled?: boolean;
  termsAccepted?: boolean;
  billingDetails: BillingDetails;
}) => {
  const { tText } = useLanguage();
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [ready, setReady] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements || processing || disabled) return;

    if (!termsAccepted) {
      toast.error(tText("Please accept the Terms & Conditions first."));
      return;
    }

    if (!billingDetails.name.trim() || !billingDetails.email.trim()) {
      toast.error(tText("Please fill in your billing name and email."));
      return;
    }

    setProcessing(true);
    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/payment-success?booking_id=${encodeURIComponent(bookingId)}`,
          payment_method_data: {
            billing_details: {
              name: billingDetails.name,
              email: billingDetails.email,
              phone: billingDetails.phone || undefined,
              address: billingDetails.address ? { line1: billingDetails.address } : undefined,
            },
          },
        },
        redirect: "if_required",
      });

      if (error) {
        onError(error.message || "Payment failed");
        toast.error(error.message || "Payment failed. Please try again.");
      } else if (paymentIntent && paymentIntent.status === "succeeded") {
        setSuccess(true);
        toast.success(tText("Payment successful!"));
        setTimeout(() => onSuccess(paymentIntent.id), 2000);
      } else if (paymentIntent && paymentIntent.status === "requires_action") {
        toast.info(tText("Additional verification required..."));
      } else {
        onError("Payment was not completed. Please try again.");
      }
    } catch (err: any) {
      onError(err.message || "Payment processing error");
    } finally {
      setProcessing(false);
    }
  };

  if (success) {
    return <PaymentSuccess amount={amount} currency={currency} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Card Details via Stripe Elements */}
      <div className="space-y-2">
        <Label className="text-sm font-medium text-foreground flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-primary" />
          {tText("Card Details")}</Label>
        <div className="border border-border rounded-lg p-4 bg-background">
          <PaymentElement
            onReady={() => setReady(true)}
            options={{ layout: "tabs" }}
          />
        </div>
      </div>

      {ready && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Accepted cards */}
            <AcceptedCards />

            {/* Pay button */}
            <Button
              type="submit"
              size="lg"
              className="w-full gap-2 text-base font-semibold h-12"
              disabled={!stripe || !elements || processing || disabled || !termsAccepted}
            >
              {processing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {tText("Processing Payment...")}</>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  {tText("Pay Now — {amount} {currency}", { amount: `$${amount.toFixed(2)}`, currency })}
                </>
              )}
            </Button>

            {!termsAccepted && (
              <p className="text-xs text-amber-600 text-center">
                {tText("Please accept the Terms & Conditions above to enable payment.")}</p>
            )}

            {/* Security footer */}
            <div className="flex flex-col items-center gap-2 pt-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="w-4 h-4 text-green-600" />
                <span>{tText("Secure Payment powered by ")}<strong>Stripe</strong></span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Lock className="w-3 h-3" />
                <span>{tText("256-bit SSL encryption • PCI DSS compliant")}</span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </form>
  );
};

const StripePaymentForm = ({
  bookingId, amount, currency, onSuccess, onError, disabled, termsAccepted = true, billingCountry = "United States",
}: StripePaymentFormProps) => {
  const { tText, language } = useLanguage();
  const [stripePromise, setStripePromise] = useState<ReturnType<typeof loadStripe> | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [billingDetails, setBillingDetails] = useState<BillingDetails>({
    name: "", email: "", phone: "", address: "",
  });

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data: keyData, error: keyErr } = await supabase.functions.invoke("payments-stripe-publishable-key");
        if (keyErr || !keyData?.publishableKey) throw new Error("Failed to load payment configuration");
        setStripePromise(loadStripe(keyData.publishableKey));

        // Block non-U.S. customers before initializing payment.
        if ((billingCountry || "").trim().toLowerCase() !== "united states") {
          throw new Error(
            "We are unable to process payments from your region. Tripile currently serves customers located in the United States only."
          );
        }

        const { data: intentData, error: intentErr } = await supabase.functions.invoke("payments-stripe-create-intent", {
          body: { bookingId, amount, billingCountry },
        });
        if (intentErr || !intentData?.clientSecret) throw new Error(intentData?.error || "Failed to initialize payment");
        setClientSecret(intentData.clientSecret);
      } catch (err: any) {
        const msg = err.message || "Payment setup failed";
        setError(msg);
        onError(msg);
      } finally {
        setLoading(false);
      }
    };
    if (bookingId && amount > 0) init();
  }, [bookingId, amount, billingCountry]);

  if (loading) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="p-6 flex flex-col items-center justify-center gap-3 min-h-[200px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{tText("Setting up secure payment...")}</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="w-5 h-5" />
            <p className="font-medium">{tText("Payment Setup Error")}</p>
          </div>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" onClick={() => window.location.reload()}>{tText("Retry")}</Button>
        </CardContent>
      </Card>
    );
  }

  if (!stripePromise || !clientSecret) return null;

  return (
    <Card className="bg-card border-border overflow-hidden">
      {/* Clickable header to expand */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full bg-primary/5 border-b border-border px-6 py-4 flex items-center justify-between hover:bg-primary/10 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <CreditCard className="w-4 h-4 text-primary" />
          </div>
          <div className="text-left">
            <span className="font-semibold text-sm text-foreground block">{tText("Secure Payment")}</span>
            <span className="text-xs text-muted-foreground">{tText("Credit / Debit Card via ")}<strong className="text-foreground">Stripe</strong></span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-primary">${amount.toFixed(2)}</span>
          {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <CardContent className="p-6 space-y-6">
              {/* Prominent Stripe processor notice */}
              <div className="flex items-center gap-3 p-4 rounded-lg border border-primary/30 bg-primary/10">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Globe className="w-5 h-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-bold text-foreground">
                    {tText("Payment processed securely via Stripe")}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {tText("United States customers only • USD currency • PCI-compliant card processing")}</p>
                </div>
              </div>

              {/* Billing Details */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  {tText("Billing Details")}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="billing-name" className="text-xs text-muted-foreground">{tText("Full Name *")}</Label>
                    <Input
                      id="billing-name"
                      placeholder="John Doe"
                      value={billingDetails.name}
                      onChange={(e) => setBillingDetails(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="billing-email" className="text-xs text-muted-foreground">{tText("Email Address *")}</Label>
                    <Input
                      id="billing-email"
                      type="email"
                      placeholder="john@example.com"
                      value={billingDetails.email}
                      onChange={(e) => setBillingDetails(prev => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="billing-phone" className="text-xs text-muted-foreground">Phone Number</Label>
                    <Input
                      id="billing-phone"
                      type="tel"
                      placeholder="+1 234 567 890"
                      value={billingDetails.phone}
                      onChange={(e) => setBillingDetails(prev => ({ ...prev, phone: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="billing-address" className="text-xs text-muted-foreground">{tText("Billing Address (Optional)")}</Label>
                    <Input
                      id="billing-address"
                      placeholder="123 Main St, City"
                      value={billingDetails.address}
                      onChange={(e) => setBillingDetails(prev => ({ ...prev, address: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {/* Stripe Elements */}
              <Elements
                stripe={stripePromise}
                options={{
                  clientSecret,
                  locale: language,
                  appearance: {
                    theme: "stripe",
                    variables: {
                      colorPrimary: "#2563eb",
                      borderRadius: "8px",
                      fontFamily: "inherit",
                    },
                    rules: {
                      ".Input": {
                        border: "1px solid hsl(var(--border))",
                        boxShadow: "none",
                      },
                      ".Input:focus": {
                        border: "1px solid hsl(var(--primary))",
                        boxShadow: "0 0 0 1px hsl(var(--primary))",
                      },
                    },
                  },
                }}
              >
                <CheckoutForm
                  bookingId={bookingId}
                  onSuccess={onSuccess}
                  onError={onError}
                  amount={amount}
                  currency={currency}
                  disabled={disabled}
                  termsAccepted={termsAccepted}
                  billingDetails={billingDetails}
                />
              </Elements>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};

export default StripePaymentForm;
