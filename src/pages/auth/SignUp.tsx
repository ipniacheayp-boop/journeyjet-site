import { useLanguage } from "@/hooks/useLanguage";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  PHONE_COUNTRIES,
  DEFAULT_PHONE_COUNTRY,
  findPhoneCountryByIso,
  isValidNationalNumber,
} from "@/data/phoneCountryCodes";

import SEOHead from "@/components/SEOHead";
import AuthLayout from "@/components/auth/AuthLayout";
import GoogleButton from "@/components/auth/GoogleButton";
import { useAuth } from "@/contexts/AuthContext";
import PasswordInput from "@/components/auth/PasswordInput";
import { safeAuthNext } from "@/lib/authSession";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const passwordRules = [
  { test: (value: string) => value.length >= 8, label: "At least 8 characters" },
  { test: (value: string) => /[A-Z]/.test(value), label: "One uppercase letter" },
  { test: (value: string) => /[0-9]/.test(value), label: "One number" },
];

const friendlyError = (message?: string) => {
  if (!message) return "Something went wrong. Please try again.";
  if (/already registered/i.test(message)) return "This email is already registered. Try signing in instead.";
  if (/rate limit/i.test(message)) return "Too many attempts. Please wait a moment and try again.";
  return message;
};

const SignUp = () => {
  const { tText } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading, signUp, signInWithGoogle } = useAuth();

  const next = safeAuthNext(searchParams.get("next"));
  const requestPending = useRef(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneIso, setPhoneIso] = useState(DEFAULT_PHONE_COUNTRY.iso);
  const [countryCode, setCountryCode] = useState(DEFAULT_PHONE_COUNTRY.dial);
  const selectedPhoneCountry = findPhoneCountryByIso(phoneIso) ?? DEFAULT_PHONE_COUNTRY;
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [marketingSmsOptIn, setMarketingSmsOptIn] = useState(false);
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; phone?: string; password?: string; confirmPassword?: string }>({});

  useEffect(() => {
    if (!authLoading && user && !submitting) {
      navigate(next, { replace: true });
    }
  }, [authLoading, user, next, navigate, submitting]);

  const validate = () => {
    const nextErrors: typeof errors = {};
    if (!fullName.trim()) nextErrors.fullName = "Please enter your name.";
    if (!email) nextErrors.email = "Email is required.";
    else if (!EMAIL_REGEX.test(email.trim())) nextErrors.email = "Please enter a valid email.";
    if (!phoneNumber.trim()) nextErrors.phone = "Mobile number is required.";
    else if (!isValidNationalNumber(selectedPhoneCountry, phoneNumber))
      nextErrors.phone = `Enter a valid ${selectedPhoneCountry.name} mobile number (${selectedPhoneCountry.min}${
        selectedPhoneCountry.max !== selectedPhoneCountry.min ? `-${selectedPhoneCountry.max}` : ""
      } digits).`;

    if (!password) nextErrors.password = "Password is required.";
    else if (!passwordRules.every((rule) => rule.test(password))) nextErrors.password = "Password does not meet requirements.";
    if (confirmPassword !== password) nextErrors.confirmPassword = "Passwords do not match.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (requestPending.current || googleLoading || !validate()) return;
    requestPending.current = true;
    setSubmitting(true);
    try {
      const { requiresEmailConfirmation } = await signUp({
        email,
        password,
        fullName,
        phoneNumber: phoneNumber.replace(/\D/g, ""),
        countryCode,
        marketingSmsOptIn,
      });
      if (requiresEmailConfirmation) {
        setConfirmationSent(true);
        toast.success(tText("Check your email to confirm your account before signing in."));
      } else {
        toast.success(tText("Account created! Verify your email to continue."));
        navigate(`/auth/verify-email?next=${encodeURIComponent(next)}`, { replace: true });
      }
    } catch (error: any) {
      toast.error(tText(friendlyError(error?.message)));
    } finally {
      requestPending.current = false;
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    if (requestPending.current || googleLoading) return;
    setGoogleLoading(true);
    try {
      await signInWithGoogle(`/auth/callback?next=${encodeURIComponent(next)}`);
    } catch (error: any) {
      toast.error(tText(friendlyError(error?.message)));
      setGoogleLoading(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Create Account | Tripile.com"
        description="Create a Tripile account to manage bookings and unlock member fares."
        canonicalUrl="https://tripile.com/auth/signup"
        noIndex
      />
      <AuthLayout
        title={tText("Create your account")}
        subtitle="Join Tripile to unlock member fares and personalized travel deals."
        footer={
          <>
            {tText("Already have an account?")}{" "}
            <Link
              to={`/auth/signin${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`}
              className="font-semibold text-primary hover:underline"
            >
              {tText("Sign in")}</Link>
          </>
        }
      >
        {confirmationSent ? (
          <div className="space-y-4 text-center">
            <p className="text-sm text-muted-foreground">{tText("Check your inbox for your confirmation link. Confirm your email before signing in. If you already have an account, sign in or reset your password.")}</p>
            <Button asChild className="w-full"><Link to={`/auth/signin?next=${encodeURIComponent(next)}`}>{tText("Back to sign in")}</Link></Button>
          </div>
        ) : <div className="space-y-5">
          <GoogleButton onClick={handleGoogle} loading={googleLoading} disabled={submitting} label="Sign up with Google" />

          <div className="relative">
            <Separator />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-xs uppercase tracking-widest text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              {tText("or sign up with email")}</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="signup-name">{tText("Full name")}</Label>
              <Input
                id="signup-name"
                autoComplete="name"
                placeholder="Jane Doe"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                disabled={submitting}
                aria-invalid={!!errors.fullName}
              />
              {errors.fullName ? (
                <p className="text-xs text-destructive">{tText(errors.fullName)}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signup-email">{tText("Email")}</Label>
              <Input
                id="signup-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={submitting}
                aria-invalid={!!errors.email}
              />
              {errors.email ? (
                <p className="text-xs text-destructive">{tText(errors.email)}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signup-phone">{tText("Mobile number")}</Label>
              <div className="flex gap-2">
                <Select
                  value={phoneIso}
                  onValueChange={(iso) => {
                    setPhoneIso(iso);
                    setCountryCode(findPhoneCountryByIso(iso)?.dial ?? "+1");
                  }}
                  disabled={submitting}
                >
                  <SelectTrigger className="w-[140px] bg-background" aria-label={tText("Country code")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {PHONE_COUNTRIES.map((c) => (
                      <SelectItem key={c.iso} value={c.iso}>
                        {c.dial} {c.iso}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  id="signup-phone"
                  type="tel"
                  autoComplete="tel-national"
                  placeholder={selectedPhoneCountry.iso === "IN" ? "98765 43210" : "555 123 4567"}
                  value={phoneNumber}
                  onChange={(event) => setPhoneNumber(event.target.value)}
                  disabled={submitting}
                  aria-invalid={!!errors.phone}
                />
              </div>
              {errors.phone ? (
                <p className="text-xs text-destructive">{tText(errors.phone)}</p>
              ) : null}
            </div>


            <div className="space-y-1.5">
              <Label htmlFor="signup-password">{tText("Password")}</Label>
              <PasswordInput
                id="signup-password"
                type="password"
                autoComplete="new-password"
                placeholder={tText("Create a strong password")}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={submitting}
                aria-invalid={!!errors.password}
              />
              <ul className="mt-1 space-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                {passwordRules.map((rule) => {
                  const passed = rule.test(password);
                  return (
                    <li
                      key={rule.label}
                      className={passed ? "text-emerald-600 dark:text-emerald-400" : undefined}
                    >
                      {passed ? "✓" : "•"} {tText(rule.label)}
                    </li>
                  );
                })}
              </ul>
              {errors.password ? (
                <p className="text-xs text-destructive">{tText(errors.password)}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signup-confirm">{tText("Confirm password")}</Label>
              <PasswordInput
                id="signup-confirm"
                type="password"
                autoComplete="new-password"
                placeholder={tText("Re-enter your password")}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                disabled={submitting}
                aria-invalid={!!errors.confirmPassword}
              />
              {errors.confirmPassword ? (
                <p className="text-xs text-destructive">{tText(errors.confirmPassword)}</p>
              ) : null}
            </div>

            <div className="flex items-start gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/40">
              <Checkbox
                id="signup-marketing-sms"
                checked={marketingSmsOptIn}
                onCheckedChange={(checked) => setMarketingSmsOptIn(checked === true)}
                disabled={submitting}
                className="mt-0.5"
              />
              <Label
                htmlFor="signup-marketing-sms"
                className="text-xs font-normal leading-relaxed text-slate-600 dark:text-slate-300"
              >
                {tText("I agree to receive marketing text messages from Tripile about travel deals and offers. Msg & data rates may apply. Msg frequency varies. Reply STOP to unsubscribe, HELP for help.")}</Label>
            </div>

            <Button type="submit" className="w-full" disabled={submitting || googleLoading || authLoading}>
              {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {tText("Create account")}</Button>

            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
              {tText("By creating an account you agree to our ")}{" "}
              <Link to="/terms" className="underline hover:text-primary">{tText("Terms")}</Link> {tText(" and ")}{" "}
              <Link to="/privacy" className="underline hover:text-primary">{tText("Privacy Policy")}</Link>.
            </p>
          </form>
        </div>}
      </AuthLayout>
    </>
  );
};

export default SignUp;
