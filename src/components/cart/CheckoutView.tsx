"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiCheckCircle,
  FiCopy,
  FiCreditCard,
  FiEdit2,
  FiLock,
  FiMapPin,
  FiRefreshCw,
  FiShield,
  FiShoppingBag,
  FiTag,
  FiTruck,
  FiX,
} from "react-icons/fi";
import type { OrderRecord, ValidatedCart } from "@/types";
import {
  EXPRESS_SHIPPING_COST,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
} from "@/lib/catalog";
import { cn, formatCurrency } from "@/lib/format";
import {
  detectCardBrand,
  formatCardExpiry,
  formatCardNumber,
  normalizePhoneNumber,
  STORE_BANK_DETAILS,
  validateEmail,
  validatePaymentSubmission,
  validatePhoneNumber,
  validatePostalCode,
  type PaymentMethod,
} from "@/lib/validation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useStore } from "@/components/providers/StoreProvider";

type StepId = 1 | 2 | 3;

function formatEstimate(daysAhead: number): string {
  const target = new Date();
  target.setDate(target.getDate() + daysAhead);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(target);
}

export function CheckoutView() {
  const router = useRouter();
  const sp = useSearchParams();
  const { cart, user, clearCart, notify } = useStore();
  const topRef = useRef<HTMLDivElement>(null);

  const initialPromo = (sp.get("promo") ?? "").trim().toUpperCase();
  const [activeStep, setActiveStep] = useState<StepId>(1);
  const [maxReachedStep, setMaxReachedStep] = useState<StepId>(1);

  const [promoInput, setPromoInput] = useState(initialPromo);
  const [appliedPromoCode, setAppliedPromoCode] = useState(initialPromo);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [summary, setSummary] = useState<ValidatedCart | null>(null);

  // Client-only delivery estimate labels to stay Next.js 16 cacheComponents safe
  const [deliveryDates, setDeliveryDates] = useState<{
    standardRange: string;
    expressRange: string;
  }>({ standardRange: "", expressRange: "" });

  // Nullable overrides allow users to clear prefilled profile values without snapping back
  const [fullNameInput, setFullNameInput] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const [streetInput, setStreetInput] = useState<string | null>(null);
  const [cityInput, setCityInput] = useState<string | null>(null);
  const [postalInput, setPostalInput] = useState<string | null>(null);
  const [countryInput, setCountryInput] = useState<string | null>(null);

  // Payment details state
  const [cardholderName, setCardholderName] = useState<string | null>(null);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [bankAccountName, setBankAccountName] = useState<string | null>(null);
  const [bankReference, setBankReference] = useState("");
  const [codConfirmed, setCodConfirmed] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fullName = fullNameInput ?? user?.name ?? "";
  const email = emailInput ?? user?.email ?? "";
  const phone = phoneInput ?? user?.phone ?? "";
  const street = streetInput ?? user?.street ?? "";
  const city = cityInput ?? user?.defaultCity ?? "Manchester";
  const postalCode = postalInput ?? user?.postalCode ?? "";
  const country = countryInput ?? user?.country ?? "United Kingdom";
  const effectiveCardholder = cardholderName ?? fullName;
  const effectiveBankAccount = bankAccountName ?? fullName;

  const detectedBrand = useMemo(() => detectCardBrand(cardNumber), [cardNumber]);
  const cardDigits = cardNumber.replace(/\D/g, "");
  const maskedCardDisplay = useMemo(() => {
    if (!cardDigits) return "••••  ••••  ••••  ••••";
    const padded = cardDigits.padEnd(16, "•").slice(0, 16);
    return `${padded.slice(0, 4)}  ${padded.slice(4, 8)}  ${padded.slice(8, 12)}  ${padded.slice(12, 16)}`;
  }, [cardDigits]);

  const hasProfilePrefill = Boolean(
    user && (user.phone || user.street || user.defaultCity || user.postalCode)
  );

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDeliveryDates({
        standardRange: `${formatEstimate(2)} – ${formatEstimate(4)}`,
        expressRange: `${formatEstimate(1)} – ${formatEstimate(2)}`,
      });
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (cart.length === 0) return;
    let cancelled = false;
    const validate = async () => {
      try {
        const res = await fetch("/api/cart/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: cart.map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
              variantLabel: i.variantLabel,
              variantHex: i.variantHex,
            })),
            promoCode: appliedPromoCode || undefined,
            shippingMethod,
          }),
        });
        if (res.ok && !cancelled) {
          const data = (await res.json()) as ValidatedCart;
          setSummary(data);
          if (appliedPromoCode && data.promoError) {
            setPromoFeedback(data.promoError);
          } else {
            setPromoFeedback(null);
          }
        }
      } catch {
        // ignore transient error
      }
    };
    void validate();
    return () => {
      cancelled = true;
    };
  }, [cart, appliedPromoCode, shippingMethod]);

  const shippingErrors = useMemo(() => {
    const errs: Record<string, string> = {};
    if (fullName.trim().length < 2) errs.fullName = "Full name is required.";
    const emailErr = validateEmail(email, true);
    if (emailErr) errs.email = emailErr;
    const phoneErr = validatePhoneNumber(phone, { required: true });
    if (phoneErr) errs.phone = phoneErr;
    if (!street.trim()) errs.street = "Street address is required.";
    if (!city.trim()) errs.city = "City is required.";
    if (!country.trim()) errs.country = "Country is required.";
    const postalErr = validatePostalCode(postalCode, country);
    if (postalErr) errs.postalCode = postalErr;
    return errs;
  }, [fullName, email, phone, street, city, country, postalCode]);

  const shippingComplete = Object.keys(shippingErrors).length === 0;

  const paymentCheckResult = useMemo(
    () =>
      validatePaymentSubmission(paymentMethod, {
        card: {
          cardholderName: effectiveCardholder,
          cardNumber,
          expiry: cardExpiry,
          cvv: cardCvv,
        },
        bankTransfer: {
          accountName: effectiveBankAccount,
          transferReference: bankReference,
        },
        cod: {
          confirmed: codConfirmed,
        },
      }),
    [
      paymentMethod,
      effectiveCardholder,
      cardNumber,
      cardExpiry,
      cardCvv,
      effectiveBankAccount,
      bankReference,
      codConfirmed,
    ]
  );

  const paymentComplete = Object.keys(paymentCheckResult.errors).length === 0;

  if (cart.length === 0) {
    return (
      <EmptyState
        icon={<FiShoppingBag className="h-6 w-6" />}
        title="Nothing to check out yet"
        description="Add parts to your shopping cart before proceeding to shipping and payment."
        actionLabel="Shop Auto Parts"
        actionHref="/shop"
      />
    );
  }

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const setFieldError = (key: string, msg: string | null) => {
    setFieldErrors((prev) => {
      if (!msg && !prev[key]) return prev;
      const next = { ...prev };
      if (msg) next[key] = msg;
      else delete next[key];
      return next;
    });
  };

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const focusFirstError = (errs: Record<string, string>) => {
    const firstKey = Object.keys(errs)[0];
    if (!firstKey) return;
    setError(errs[firstKey]);
    window.setTimeout(() => {
      const el = document.getElementById(`checkout-${firstKey}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        if (typeof (el as HTMLElement).focus === "function") {
          (el as HTMLElement).focus();
        }
      }
    }, 30);
  };

  const goToStep = (target: StepId) => {
    setError(null);
    if (target <= activeStep) {
      setActiveStep(target);
      scrollToTop();
      return;
    }
    if (target >= 2 && !shippingComplete) {
      setFieldErrors((prev) => ({ ...prev, ...shippingErrors }));
      setActiveStep(1);
      focusFirstError(shippingErrors);
      return;
    }
    setActiveStep(target);
    setMaxReachedStep((prev) => (target > prev ? target : prev));
    scrollToTop();
  };

  const handleContinueFromShipping = () => {
    setError(null);
    if (!shippingComplete) {
      setFieldErrors((prev) => ({ ...prev, ...shippingErrors }));
      focusFirstError(shippingErrors);
      return;
    }
    setActiveStep(2);
    setMaxReachedStep((prev) => (prev < 2 ? 2 : prev));
    scrollToTop();
  };

  const handleContinueFromDelivery = () => {
    setError(null);
    setActiveStep(3);
    setMaxReachedStep(3);
    scrollToTop();
  };

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(label);
      notify(`${label} copied.`, "info");
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      notify("Unable to copy to clipboard.", "error");
    }
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setAppliedPromoCode("");
      setPromoFeedback(null);
      return;
    }
    setAppliedPromoCode(code);
  };

  const fillDemoCard = () => {
    if (!effectiveCardholder.trim()) setCardholderName("Oliver Bennett");
    setCardNumber("4242 4242 4242 4242");
    setCardExpiry("12/29");
    setCardCvv("123");
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.cardholderName;
      delete next.cardNumber;
      delete next.expiry;
      delete next.cvv;
      return next;
    });
  };

  const handlePlaceOrder = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    if (!shippingComplete) {
      setFieldErrors(shippingErrors);
      setActiveStep(1);
      focusFirstError(shippingErrors);
      return;
    }

    if (activeStep !== 3) {
      goToStep(activeStep === 1 ? 2 : 3);
      return;
    }

    const payErrors = paymentCheckResult.errors;
    if (Object.keys(payErrors).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...payErrors }));
      focusFirstError(payErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            variantLabel: i.variantLabel,
            variantHex: i.variantHex,
          })),
          promoCode: appliedPromoCode || undefined,
          shippingMethod,
          paymentMethod,
          paymentDetails:
            paymentMethod === "card"
              ? {
                  card: {
                    cardholderName: effectiveCardholder.trim(),
                    cardNumber,
                    expiry: cardExpiry,
                    cvv: cardCvv,
                  },
                }
              : paymentMethod === "bank_transfer"
                ? {
                    bankTransfer: {
                      accountName: effectiveBankAccount.trim(),
                      transferReference: bankReference.trim() || undefined,
                    },
                  }
                : { cod: { confirmed: codConfirmed } },
          address: {
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            phone: normalizePhoneNumber(phone),
            street: street.trim(),
            city: city.trim(),
            postalCode: postalCode.trim().toUpperCase(),
            country: country.trim(),
          },
        }),
      });
      const data = (await res.json()) as {
        order?: OrderRecord;
        error?: string;
        fieldErrors?: Record<string, string>;
      };
      if (!res.ok || !data.order) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setError(data.error ?? "Unable to place order.");
        return;
      }
      clearCart();
      notify(`Order ${data.order.orderNumber} confirmed.`);
      router.push(`/order-confirmation/${encodeURIComponent(data.order.orderNumber)}`);
    } catch {
      setError("Network error while placing your order.");
    } finally {
      setSubmitting(false);
    }
  };

  const subtotalFallback = cart.reduce((a, i) => a + i.price * i.quantity, 0);
  const freeThreshold = summary?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD;
  const amountToFree = summary?.amountToFreeShipping ?? Math.max(0, freeThreshold - subtotalFallback);
  const afterDiscount = (summary?.subtotal ?? subtotalFallback) - (summary?.discount ?? 0);
  const freeProgressPct = Math.min(100, Math.round((Math.max(0, afterDiscount) / freeThreshold) * 100));
  const totalDisplay = summary ? summary.total : subtotalFallback;
  const standardIsFree = afterDiscount >= freeThreshold;
  const itemCount = cart.reduce((a, i) => a + i.quantity, 0);

  const steps: Array<{
    id: StepId;
    title: string;
    subtitle: string;
    done: boolean;
  }> = [
    {
      id: 1,
      title: "Shipping & Contact",
      subtitle: shippingComplete
        ? `${city.trim()} · ${postalCode.trim().toUpperCase()}`
        : "Address & required phone",
      done: shippingComplete && maxReachedStep > 1,
    },
    {
      id: 2,
      title: "Delivery Method",
      subtitle:
        maxReachedStep >= 2
          ? `${shippingMethod === "express" ? "Express" : "Standard"} · ${
              shippingMethod === "express"
                ? formatCurrency(EXPRESS_SHIPPING_COST)
                : standardIsFree
                  ? "Free"
                  : formatCurrency(STANDARD_SHIPPING_COST)
            }`
          : "Choose shipping speed",
      done: maxReachedStep > 2,
    },
    {
      id: 3,
      title: "Payment Details",
      subtitle:
        paymentMethod === "card"
          ? cardDigits.length >= 4
            ? `${detectedBrand} ···· ${cardDigits.slice(-4)}`
            : "Debit or credit card"
          : paymentMethod === "bank_transfer"
            ? "Direct UK bank transfer"
            : "Cash on delivery",
      done: paymentComplete && activeStep === 3,
    },
  ];

  const activeProgressPct = activeStep === 1 ? 0 : activeStep === 2 ? 50 : 100;

  return (
    <div ref={topRef} className="scroll-mt-24 space-y-6">
      {/* Interactive Connected Stepper */}
      <nav
        aria-label="Checkout steps"
        className="rounded-panel border border-border bg-bg p-4 sm:p-5"
      >
        <div className="relative">
          {/* Desktop connector rail */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute left-[16.66%] right-[16.66%] top-[1.125rem] h-0.5 bg-border"
          >
            <div
              className="h-full bg-brand transition-all duration-300"
              style={{ width: `${activeProgressPct}%` }}
            />
          </div>

          <ol className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4">
            {steps.map((step) => {
              const isCurrent = activeStep === step.id;
              const isDone = step.done && !isCurrent;
              const isClickable = step.id <= activeStep || (step.id === 2 && shippingComplete) || (step.id === 3 && shippingComplete && maxReachedStep >= 2);
              return (
                <li key={step.id} className="relative">
                  <button
                    type="button"
                    onClick={() => goToStep(step.id)}
                    aria-current={isCurrent ? "step" : undefined}
                    className={cn(
                      "group flex w-full items-center gap-3 rounded-card border px-3 py-2.5 text-left transition-colors sm:flex-col sm:items-center sm:gap-2 sm:border-transparent sm:bg-transparent sm:px-2 sm:py-0 sm:text-center",
                      isCurrent
                        ? "border-brand bg-brand-soft/40 sm:bg-transparent"
                        : isDone
                          ? "border-success/30 bg-bg sm:bg-transparent cursor-pointer"
                          : "border-border bg-surface/50 sm:bg-transparent",
                      isClickable ? "cursor-pointer" : "cursor-default"
                    )}
                  >
                    <span
                      className={cn(
                        "relative z-10 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-xs font-extrabold transition-colors",
                        isCurrent
                          ? "border-brand bg-brand text-on-brand"
                          : isDone
                            ? "border-success bg-success text-ink-inverse"
                            : "border-border-strong bg-bg text-ink-muted"
                      )}
                    >
                      {isDone ? <FiCheck aria-hidden="true" className="h-4 w-4" /> : step.id}
                    </span>
                    <span className="min-w-0 space-y-0.5">
                      <span
                        className={cn(
                          "block text-xs font-bold leading-tight sm:text-sm",
                          isCurrent
                            ? "text-ink"
                            : isDone
                              ? "text-ink group-hover:text-brand"
                              : "text-ink-muted"
                        )}
                      >
                        {step.title}
                      </span>
                      <span className="block truncate text-[11px] text-ink-muted">
                        {step.subtitle}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </nav>

      <form onSubmit={handlePlaceOrder} noValidate className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left Guided Column */}
        <div className="lg:col-span-7 space-y-4">
          {/* Completed Summary: Step 1 (visible on Steps 2 & 3) */}
          {activeStep > 1 ? (
            <div className="flex items-start justify-between gap-4 rounded-card border border-border bg-surface/60 px-5 py-4">
              <div className="flex items-start gap-3 min-w-0">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-success text-ink-inverse mt-0.5">
                  <FiCheck aria-hidden="true" className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 text-xs space-y-0.5">
                  <p className="font-bold text-ink">1. Shipping &amp; Contact</p>
                  <p className="truncate text-ink-secondary">
                    {fullName} · {normalizePhoneNumber(phone)}
                  </p>
                  <p className="truncate text-ink-muted">
                    {street}, {city}, {postalCode.toUpperCase()}, {country}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => goToStep(1)}
                className="inline-flex shrink-0 items-center gap-1 rounded-btn border border-border bg-bg px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand hover:text-brand transition-colors cursor-pointer"
              >
                <FiEdit2 aria-hidden="true" className="h-3 w-3" />
                <span>Edit</span>
              </button>
            </div>
          ) : null}

          {/* Completed Summary: Step 2 (visible on Step 3) */}
          {activeStep > 2 ? (
            <div className="flex items-start justify-between gap-4 rounded-card border border-border bg-surface/60 px-5 py-4">
              <div className="flex items-start gap-3 min-w-0">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-success text-ink-inverse mt-0.5">
                  <FiCheck aria-hidden="true" className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 text-xs space-y-0.5">
                  <p className="font-bold text-ink">2. Delivery Method</p>
                  <p className="text-ink-secondary">
                    {shippingMethod === "express" ? "Express Delivery (1–2 days)" : "Standard Delivery (2–4 days)"}
                    {" · "}
                    <strong className="text-ink">
                      {shippingMethod === "express"
                        ? formatCurrency(EXPRESS_SHIPPING_COST)
                        : standardIsFree
                          ? "Free"
                          : formatCurrency(STANDARD_SHIPPING_COST)}
                    </strong>
                  </p>
                  {deliveryDates.standardRange ? (
                    <p className="text-ink-muted">
                      Estimated arrival:{" "}
                      {shippingMethod === "express"
                        ? deliveryDates.expressRange
                        : deliveryDates.standardRange}
                    </p>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="inline-flex shrink-0 items-center gap-1 rounded-btn border border-border bg-bg px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand hover:text-brand transition-colors cursor-pointer"
              >
                <FiEdit2 aria-hidden="true" className="h-3 w-3" />
                <span>Edit</span>
              </button>
            </div>
          ) : null}

          {/* ACTIVE STEP 1: Shipping Address */}
          {activeStep === 1 ? (
            <Card padding="lg" className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-4">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                    <FiMapPin aria-hidden="true" className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-ink">Shipping &amp; Contact Details</h2>
                    <p className="text-xs text-ink-muted mt-0.5">
                      A valid phone number is required for courier delivery updates.
                    </p>
                  </div>
                </div>
                {hasProfilePrefill ? <Badge tone="neutral">Prefilled</Badge> : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="checkout-fullName"
                  label="Full Name"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => {
                    setFullNameInput(e.target.value);
                    clearFieldError("fullName");
                  }}
                  onBlur={() =>
                    setFieldError(
                      "fullName",
                      fullName.trim().length < 2 ? "Full name is required." : null
                    )
                  }
                  error={fieldErrors.fullName}
                  placeholder="Oliver Bennett"
                />
                <Input
                  id="checkout-email"
                  label="Email Address"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    clearFieldError("email");
                  }}
                  onBlur={() => setFieldError("email", validateEmail(email, true))}
                  error={fieldErrors.email}
                  placeholder="oliver@example.com"
                />
                <Input
                  id="checkout-phone"
                  label="Phone Number"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhoneInput(e.target.value);
                    clearFieldError("phone");
                  }}
                  onBlur={() =>
                    setFieldError("phone", validatePhoneNumber(phone, { required: true }))
                  }
                  error={fieldErrors.phone}
                  hint="Required for SMS & courier updates (e.g. +44 7700 900123)."
                  placeholder="+44 7700 900123"
                />
                <Select
                  id="checkout-country"
                  label="Country"
                  required
                  autoComplete="country-name"
                  value={country}
                  onChange={(e) => {
                    const nextCountry = e.target.value;
                    setCountryInput(nextCountry);
                    clearFieldError("country");
                    if (postalCode.trim()) {
                      setFieldError("postalCode", validatePostalCode(postalCode, nextCountry));
                    }
                  }}
                  error={fieldErrors.country}
                >
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Ireland">Ireland</option>
                  <option value="Germany">Germany</option>
                  <option value="France">France</option>
                  <option value="Spain">Spain</option>
                  <option value="Austria">Austria</option>
                  <option value="Netherlands">Netherlands</option>
                </Select>
              </div>

              <Input
                id="checkout-street"
                label="Street Address"
                required
                autoComplete="street-address"
                value={street}
                onChange={(e) => {
                  setStreetInput(e.target.value);
                  clearFieldError("street");
                }}
                onBlur={() =>
                  setFieldError("street", !street.trim() ? "Street address is required." : null)
                }
                error={fieldErrors.street}
                placeholder="Unit 14, Trafford Park Way"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="checkout-city"
                  label="City / Town"
                  required
                  autoComplete="address-level2"
                  value={city}
                  onChange={(e) => {
                    setCityInput(e.target.value);
                    clearFieldError("city");
                  }}
                  onBlur={() => setFieldError("city", !city.trim() ? "City is required." : null)}
                  error={fieldErrors.city}
                  placeholder="Manchester"
                />
                <Input
                  id="checkout-postalCode"
                  label={country === "United Kingdom" ? "UK Postcode" : "Postal Code"}
                  required
                  autoComplete="postal-code"
                  value={postalCode}
                  onChange={(e) => {
                    setPostalInput(e.target.value);
                    clearFieldError("postalCode");
                  }}
                  onBlur={() =>
                    setFieldError("postalCode", validatePostalCode(postalCode, country))
                  }
                  error={fieldErrors.postalCode}
                  placeholder={country === "United Kingdom" ? "M17 1EX" : "Enter postal code"}
                />
              </div>

              {error ? (
                <div className="rounded-input border border-brand-border bg-brand-soft px-3.5 py-2.5 text-xs font-medium text-brand">
                  {error}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <Link
                  href="/cart"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-ink transition-colors"
                >
                  <FiArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Return to Cart</span>
                </Link>
                <Button type="button" size="lg" pill onClick={handleContinueFromShipping}>
                  <span>Continue to Delivery</span>
                  <FiArrowRight aria-hidden="true" className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ) : null}

          {/* ACTIVE STEP 2: Delivery Method */}
          {activeStep === 2 ? (
            <Card padding="lg" className="space-y-5">
              <div className="flex items-start gap-3 border-b border-border pb-4">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                  <FiTruck aria-hidden="true" className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-ink">Choose Delivery Speed</h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Orders placed before 14:00 GMT dispatch same business day from our Manchester hub.
                  </p>
                </div>
              </div>

              {amountToFree > 0 ? (
                <div className="rounded-card border border-border bg-surface p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-secondary">
                      Add <strong className="text-ink">{formatCurrency(amountToFree)}</strong> more for
                      free standard delivery
                    </span>
                    <span className="font-bold text-ink">{freeProgressPct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                    <div
                      className="h-full rounded-full bg-brand transition-all"
                      style={{ width: `${freeProgressPct}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-card border border-success/25 bg-success-soft/60 px-3.5 py-2.5 text-xs font-medium text-success">
                  <FiCheckCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>Your order qualifies for free Standard Delivery.</span>
                </div>
              )}

              <div className="space-y-3">
                <label
                  className={cn(
                    "flex cursor-pointer items-start justify-between gap-4 rounded-card border p-4 sm:p-5 transition-colors",
                    shippingMethod === "standard"
                      ? "border-brand bg-brand-soft/35"
                      : "border-border bg-bg hover:border-border-strong"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="shippingMethod"
                      checked={shippingMethod === "standard"}
                      onChange={() => setShippingMethod("standard")}
                      className="mt-1 accent-brand"
                    />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-ink">Standard Tracked Delivery</p>
                        {standardIsFree ? <Badge tone="success">Free</Badge> : null}
                      </div>
                      <p className="text-xs text-ink-secondary">2–4 business days · Full parcel tracking</p>
                      {deliveryDates.standardRange ? (
                        <p className="text-[11px] font-medium text-ink-muted">
                          Est. arrival: {deliveryDates.standardRange}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-extrabold text-ink">
                    {standardIsFree ? "Free" : formatCurrency(STANDARD_SHIPPING_COST)}
                  </span>
                </label>

                <label
                  className={cn(
                    "flex cursor-pointer items-start justify-between gap-4 rounded-card border p-4 sm:p-5 transition-colors",
                    shippingMethod === "express"
                      ? "border-brand bg-brand-soft/35"
                      : "border-border bg-bg hover:border-border-strong"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="shippingMethod"
                      checked={shippingMethod === "express"}
                      onChange={() => setShippingMethod("express")}
                      className="mt-1 accent-brand"
                    />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-ink">Express Priority Delivery</p>
                        <Badge tone="neutral">Fastest</Badge>
                      </div>
                      <p className="text-xs text-ink-secondary">1–2 business days · Priority dispatch &amp; SMS alerts</p>
                      {deliveryDates.expressRange ? (
                        <p className="text-[11px] font-medium text-ink-muted">
                          Est. arrival: {deliveryDates.expressRange}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-extrabold text-ink">
                    {formatCurrency(EXPRESS_SHIPPING_COST)}
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <Button type="button" variant="outline" pill onClick={() => goToStep(1)}>
                  <FiArrowLeft aria-hidden="true" className="h-4 w-4" />
                  <span>Back to Shipping</span>
                </Button>
                <Button type="button" size="lg" pill onClick={handleContinueFromDelivery}>
                  <span>Continue to Payment</span>
                  <FiArrowRight aria-hidden="true" className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ) : null}

          {/* ACTIVE STEP 3: Payment Method Details & Validation */}
          {activeStep === 3 ? (
            <Card padding="lg" className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-4">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                    <FiCreditCard aria-hidden="true" className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-ink">Payment Method</h2>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Select how you want to pay and complete the verification fields.
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                  <FiLock aria-hidden="true" className="h-3.5 w-3.5 text-success" />
                  <span>Encrypted</span>
                </span>
              </div>

              {/* Payment Method Selector Tabs */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {[
                  { id: "card" as const, title: "Card Payment", hint: "Instant approval" },
                  { id: "bank_transfer" as const, title: "Bank Transfer", hint: "UK Sort / IBAN" },
                  { id: "cod" as const, title: "Cash on Delivery", hint: "Pay courier" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(opt.id);
                      setError(null);
                    }}
                    aria-pressed={paymentMethod === opt.id}
                    className={cn(
                      "rounded-card border px-3.5 py-3 text-left transition-colors cursor-pointer",
                      paymentMethod === opt.id
                        ? "border-brand bg-brand-soft/45 text-ink"
                        : "border-border bg-bg text-ink-secondary hover:border-border-strong hover:text-ink"
                    )}
                  >
                    <p className="text-xs font-bold text-ink">{opt.title}</p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">{opt.hint}</p>
                  </button>
                ))}
              </div>

              {/* Card Form + Live Minimal Preview */}
              {paymentMethod === "card" ? (
                <div className="space-y-4 rounded-card border border-border bg-surface/40 p-4 sm:p-5">
                  {/* Flat Card Preview */}
                  <div className="flex flex-col justify-between gap-5 rounded-card border border-surface-dark bg-surface-dark p-5 text-ink-inverse sm:max-w-sm">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="uppercase tracking-widest text-ink-inverse-muted">
                        AI Automotive Checkout
                      </span>
                      <span className="font-bold tracking-wide text-ink-inverse">
                        {cardDigits.length >= 2 ? detectedBrand : "CARD"}
                      </span>
                    </div>
                    <p className="font-mono text-base font-semibold tracking-wider text-ink-inverse">
                      {maskedCardDisplay}
                    </p>
                    <div className="flex items-end justify-between gap-4 text-[11px]">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wide text-ink-inverse-muted">
                          Cardholder
                        </p>
                        <p className="truncate font-semibold uppercase text-ink-inverse">
                          {effectiveCardholder.trim() || "YOUR NAME"}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-[10px] uppercase tracking-wide text-ink-inverse-muted">
                          Expires
                        </p>
                        <p className="font-mono font-semibold text-ink-inverse">
                          {cardExpiry || "MM/YY"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                    <span>Simulated validation only — full card numbers and CVV are never stored.</span>
                    <button
                      type="button"
                      onClick={fillDemoCard}
                      className="inline-flex items-center gap-1 font-semibold text-brand hover:underline cursor-pointer"
                    >
                      <FiCreditCard aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>Fill Demo Card</span>
                    </button>
                  </div>

                  <Input
                    id="checkout-cardholderName"
                    label="Cardholder Name"
                    required
                    autoComplete="cc-name"
                    value={effectiveCardholder}
                    onChange={(e) => {
                      setCardholderName(e.target.value);
                      clearFieldError("cardholderName");
                    }}
                    error={fieldErrors.cardholderName}
                    placeholder="Oliver Bennett"
                  />

                  <Input
                    id="checkout-cardNumber"
                    label="Card Number"
                    required
                    inputMode="numeric"
                    autoComplete="cc-number"
                    value={cardNumber}
                    onChange={(e) => {
                      setCardNumber(formatCardNumber(e.target.value));
                      clearFieldError("cardNumber");
                    }}
                    error={fieldErrors.cardNumber}
                    placeholder="4242 4242 4242 4242"
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      id="checkout-expiry"
                      label="Expiry Date (MM/YY)"
                      required
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => {
                        setCardExpiry(formatCardExpiry(e.target.value));
                        clearFieldError("expiry");
                      }}
                      error={fieldErrors.expiry}
                      placeholder="12/29"
                    />
                    <Input
                      id="checkout-cvv"
                      label={detectedBrand === "Amex" ? "Security Code (4 digits)" : "Security Code (CVV)"}
                      required
                      type="password"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      maxLength={detectedBrand === "Amex" ? 4 : 3}
                      value={cardCvv}
                      onChange={(e) => {
                        setCardCvv(
                          e.target.value
                            .replace(/\D/g, "")
                            .slice(0, detectedBrand === "Amex" ? 4 : 3)
                        );
                        clearFieldError("cvv");
                      }}
                      error={fieldErrors.cvv}
                      placeholder={detectedBrand === "Amex" ? "1234" : "123"}
                    />
                  </div>
                </div>
              ) : null}

              {/* Bank Transfer Details */}
              {paymentMethod === "bank_transfer" ? (
                <div className="space-y-4 rounded-card border border-border bg-surface/40 p-4 sm:p-5">
                  <div className="grid gap-3 rounded-card border border-border bg-bg p-4 text-xs sm:grid-cols-2">
                    {[
                      { label: "Account Name", value: STORE_BANK_DETAILS.accountName },
                      { label: "Bank", value: STORE_BANK_DETAILS.bankName },
                      { label: "Sort Code", value: STORE_BANK_DETAILS.sortCode },
                      { label: "Account Number", value: STORE_BANK_DETAILS.accountNumber },
                      { label: "IBAN", value: STORE_BANK_DETAILS.iban },
                      { label: "BIC / SWIFT", value: STORE_BANK_DETAILS.bic },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] text-ink-muted">{row.label}</p>
                          <p className="truncate font-mono font-semibold text-ink">{row.value}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleCopy(row.label, row.value)}
                          aria-label={`Copy ${row.label}`}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-btn border border-border text-ink-muted hover:text-ink cursor-pointer"
                        >
                          {copiedKey === row.label ? (
                            <FiCheck aria-hidden="true" className="h-3.5 w-3.5 text-success" />
                          ) : (
                            <FiCopy aria-hidden="true" className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      id="checkout-bankAccountName"
                      label="Sender / Account Holder Name"
                      required
                      value={effectiveBankAccount}
                      onChange={(e) => {
                        setBankAccountName(e.target.value);
                        clearFieldError("bankAccountName");
                      }}
                      error={fieldErrors.bankAccountName}
                      placeholder="Name on the sending account"
                    />
                    <Input
                      id="checkout-bankReference"
                      label="Transfer Reference (Optional)"
                      value={bankReference}
                      onChange={(e) => {
                        setBankReference(e.target.value.toUpperCase());
                        clearFieldError("bankReference");
                      }}
                      error={fieldErrors.bankReference}
                      hint="Add if you already initiated the transfer."
                      placeholder="e.g. OLIVER-PARTS"
                    />
                  </div>
                </div>
              ) : null}

              {/* Cash on Delivery */}
              {paymentMethod === "cod" ? (
                <div className="space-y-3 rounded-card border border-border bg-surface/40 p-4 sm:p-5">
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    Pay the courier directly by cash or mobile card reader upon arrival. Please make
                    sure your phone number (<strong className="text-ink">{normalizePhoneNumber(phone)}</strong>) is reachable before dispatch.
                  </p>
                  <label
                    htmlFor="checkout-codConfirmed"
                    className="flex items-start gap-2.5 rounded-card border border-border bg-bg p-3.5 text-xs text-ink cursor-pointer"
                  >
                    <input
                      id="checkout-codConfirmed"
                      type="checkbox"
                      checked={codConfirmed}
                      onChange={(e) => {
                        setCodConfirmed(e.target.checked);
                        clearFieldError("codConfirmed");
                      }}
                      className="mt-0.5 h-4 w-4 accent-brand"
                    />
                    <span>
                      I confirm payment of <strong>{formatCurrency(totalDisplay)}</strong> will be
                      ready for the courier upon delivery.
                    </span>
                  </label>
                  {fieldErrors.codConfirmed ? (
                    <p className="text-xs text-brand">{fieldErrors.codConfirmed}</p>
                  ) : null}
                </div>
              ) : null}

              {error ? (
                <div className="rounded-input border border-brand-border bg-brand-soft px-3.5 py-2.5 text-xs font-medium text-brand">
                  {error}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <Button type="button" variant="outline" pill onClick={() => goToStep(2)}>
                  <FiArrowLeft aria-hidden="true" className="h-4 w-4" />
                  <span>Back to Delivery</span>
                </Button>
                <Button type="submit" size="lg" pill disabled={submitting}>
                  <FiLock aria-hidden="true" className="h-4 w-4" />
                  <span>
                    {submitting
                      ? "Placing Order..."
                      : `Place Order · ${formatCurrency(totalDisplay)}`}
                  </span>
                </Button>
              </div>
            </Card>
          ) : null}
        </div>

        {/* Right Sticky Order Summary */}
        <aside className="lg:col-span-5">
          <Card padding="lg" className="sticky top-24 space-y-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-ink">Order Summary</h2>
              <Badge tone="neutral">{itemCount} {itemCount === 1 ? "item" : "items"}</Badge>
            </div>

            <ul className="divide-y divide-border max-h-60 overflow-y-auto pr-1">
              {cart.map((item) => (
                <li
                  key={`${item.productId}-${item.variantLabel ?? "default"}`}
                  className="flex items-center gap-3 py-3"
                >
                  <div className="relative h-13 w-15 shrink-0 overflow-hidden rounded-btn border border-border bg-surface">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="60px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-ink truncate">{item.name}</p>
                    <p className="text-[11px] text-ink-muted">
                      Qty {item.quantity}{item.variantLabel ? ` · ${item.variantLabel}` : ""}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-ink">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Promo Code Box */}
            <div className="space-y-2 border-t border-border pt-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <FiTag aria-hidden="true" className="h-3.5 w-3.5 text-brand" />
                <span>Promo Code</span>
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="e.g. DRIVE10"
                  aria-label="Promo code"
                  className="h-9.5 flex-1 rounded-input border border-border-strong bg-bg px-3 text-xs font-mono uppercase text-ink placeholder:font-sans placeholder:normal-case placeholder:text-ink-muted focus:border-brand focus:outline-none"
                />
                <Button type="button" variant="outline" size="sm" onClick={handleApplyPromo}>
                  Apply
                </Button>
              </div>
              {summary?.appliedPromo ? (
                <div className="flex items-center justify-between rounded-btn border border-success/25 bg-success-soft/60 px-2.5 py-1.5 text-[11px] text-success">
                  <span>
                    Applied <strong>{summary.appliedPromo.code}</strong> (-
                    {formatCurrency(summary.appliedPromo.discount)})
                  </span>
                  <button
                    type="button"
                    aria-label="Remove promo code"
                    onClick={() => {
                      setPromoInput("");
                      setAppliedPromoCode("");
                      setPromoFeedback(null);
                    }}
                    className="p-0.5 hover:text-ink cursor-pointer"
                  >
                    <FiX aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : promoFeedback ? (
                <p className="text-[11px] text-brand">{promoFeedback}</p>
              ) : null}
            </div>

            <dl className="space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <dt>Subtotal</dt>
                <dd className="text-ink font-medium">
                  {formatCurrency(summary?.subtotal ?? subtotalFallback)}
                </dd>
              </div>
              {summary?.discount ? (
                <div className="flex justify-between text-success">
                  <dt>Discount ({summary.appliedPromo?.code})</dt>
                  <dd className="font-medium">-{formatCurrency(summary.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between text-ink-secondary">
                <dt>Shipping ({shippingMethod})</dt>
                <dd className="text-ink font-medium">
                  {summary
                    ? summary.shipping === 0
                      ? "Free"
                      : formatCurrency(summary.shipping)
                    : "..."}
                </dd>
              </div>
              {summary && summary.tax > 0 ? (
                <div className="flex justify-between text-ink-secondary">
                  <dt>VAT / Tax</dt>
                  <dd className="text-ink font-medium">{formatCurrency(summary.tax)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-border pt-3 text-base font-extrabold text-ink">
                <dt>Total (VAT incl.)</dt>
                <dd className="text-brand">{summary ? formatCurrency(summary.total) : "..."}</dd>
              </div>
            </dl>

            {activeStep === 3 ? (
              <Button type="submit" size="lg" pill fullWidth disabled={submitting}>
                <FiLock aria-hidden="true" className="h-4 w-4" />
                <span>
                  {submitting
                    ? "Placing Order..."
                    : `Place Order · ${formatCurrency(totalDisplay)}`}
                </span>
              </Button>
            ) : (
              <Button
                type="button"
                variant="secondary"
                size="md"
                pill
                fullWidth
                onClick={activeStep === 1 ? handleContinueFromShipping : handleContinueFromDelivery}
              >
                <span>
                  {activeStep === 1 ? "Continue to Delivery" : "Continue to Payment"}
                </span>
                <FiArrowRight aria-hidden="true" className="h-4 w-4" />
              </Button>
            )}

            <div className="grid grid-cols-3 gap-2 border-t border-border pt-4 text-center text-[10px] text-ink-muted">
              <div className="space-y-1">
                <FiShield aria-hidden="true" className="mx-auto h-4 w-4 text-ink-secondary" />
                <p>2-Year Warranty</p>
              </div>
              <div className="space-y-1">
                <FiTruck aria-hidden="true" className="mx-auto h-4 w-4 text-ink-secondary" />
                <p>Tracked Courier</p>
              </div>
              <div className="space-y-1">
                <FiRefreshCw aria-hidden="true" className="mx-auto h-4 w-4 text-ink-secondary" />
                <p>30-Day Returns</p>
              </div>
            </div>
          </Card>
        </aside>
      </form>
    </div>
  );
}
