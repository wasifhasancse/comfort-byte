"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiCheck, FiCopy, FiKey, FiShield, FiUser } from "react-icons/fi";
import type { PublicUser } from "@/types";
import { normalizePhoneNumber, validateEmail, validatePhoneNumber } from "@/lib/validation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useStore } from "@/components/providers/StoreProvider";

interface AuthFormProps {
  mode: "login" | "register";
}

const DEMO_ACCOUNTS = [
  {
    id: "customer",
    roleLabel: "Customer",
    badgeTone: "neutral" as const,
    title: "Demo Customer Account",
    description: "Browse orders, manage saved garage vehicles, edit profile, and write verified reviews.",
    email: "demo@aiautomotive.example",
    password: "Driver@2026!",
    icon: FiUser,
  },
  {
    id: "admin",
    roleLabel: "Admin",
    badgeTone: "brand" as const,
    title: "Demo Admin Account",
    description: "Access the Admin Console to manage products, categories, orders, promos, and analytics.",
    email: "admin@aiautomotive.example",
    password: "Admin@2026!",
    icon: FiShield,
  },
];

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { setUser, notify } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const isRegister = mode === "register";

  const authenticate = async (targetEmail: string, targetPassword: string) => {
    const emailErr = validateEmail(targetEmail, true);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    if (isRegister) {
      const pErr = validatePhoneNumber(phone, { required: false });
      setPhoneError(pErr);
      if (pErr) {
        setError(pErr);
        return;
      }
    }

    setSubmitting(true);
    setError(null);
    try {
      const endpoint = isRegister ? "/api/account/register" : "/api/account/login";
      const payload = isRegister
        ? {
            name,
            email: targetEmail,
            phone: phone ? normalizePhoneNumber(phone) : "",
            password: targetPassword,
          }
        : { email: targetEmail, password: targetPassword };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error ?? "Authentication failed.");
        return;
      }
      setUser(data.user);
      notify(isRegister ? "Account created." : "Signed in.");
      router.push(data.user.role === "admin" ? "/admin" : "/account");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await authenticate(email, password);
  };

  const handleFillDemo = (demoEmail: string, demoPassword: string, label: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
    notify(`${label} credentials filled.`, "info");
  };

  const handleCopy = async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      notify(`${label} copied.`, "info");
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      notify("Unable to copy to clipboard.", "error");
    }
  };

  if (isRegister) {
    return (
      <Card padding="lg" className="mx-auto max-w-md space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Create Account</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Track orders, save your vehicle fitment, and manage your garage.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Oliver Bennett"
          />
          <Input
            label="Phone (Optional)"
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setPhoneError(null);
            }}
            onBlur={() =>
              setPhoneError(validatePhoneNumber(phone, { required: false }))
            }
            error={phoneError ?? undefined}
            placeholder="+44 7700 900123"
          />
          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <Input
            label="Password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
          />

          {error ? (
            <p className="rounded-btn border border-brand-border bg-brand-soft px-3 py-2 text-xs text-brand">
              {error}
            </p>
          ) : null}

          <Button type="submit" fullWidth size="lg" disabled={submitting}>
            {submitting ? "Creating..." : "Create Account"}
          </Button>
        </form>

        <p className="border-t border-border pt-4 text-center text-xs text-ink-secondary">
          Already have an account?{" "}
          <Link href="/auth/login" className="font-semibold text-brand hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    );
  }

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Sign In Card */}
      <Card padding="lg" className="space-y-6 lg:col-span-6">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Sign In</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Access your AI Automotive orders, saved parts, and vehicle profile.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />

          <Input
            label="Password"
            type="password"
            required
            minLength={6}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
          />

          {error ? (
            <p className="rounded-btn border border-brand-border bg-brand-soft px-3 py-2 text-xs text-brand">
              {error}
            </p>
          ) : null}

          <Button type="submit" fullWidth size="lg" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <p className="border-t border-border pt-4 text-center text-xs text-ink-secondary">
          New to AI Automotive?{" "}
          <Link href="/auth/register" className="font-semibold text-brand hover:underline">
            Create an account
          </Link>
        </p>
      </Card>

      {/* Demo Credentials Panel */}
      <Card surface="surface" padding="lg" className="space-y-4 lg:col-span-6">
        <div className="flex items-start gap-3 border-b border-border pb-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-bg text-brand">
            <FiKey aria-hidden="true" className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-bold text-ink">Demo Access Credentials</h2>
            <p className="mt-0.5 text-xs text-ink-secondary">
              Use either seeded demo account below to test the storefront or Admin Console.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {DEMO_ACCOUNTS.map((acct) => {
            const Icon = acct.icon;
            return (
              <div
                key={acct.id}
                className="rounded-card border border-border bg-bg p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-ink">
                      <Icon aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink">{acct.title}</p>
                      <p className="text-[11px] text-ink-muted">{acct.description}</p>
                    </div>
                  </div>
                  <Badge tone={acct.badgeTone}>{acct.roleLabel}</Badge>
                </div>

                <div className="space-y-1.5 rounded-input border border-border bg-surface px-3 py-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate">
                      <span className="text-ink-muted">Email: </span>
                      <span className="font-mono font-semibold text-ink">{acct.email}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopy(`${acct.id}-email`, acct.email, "Email")}
                      aria-label={`Copy ${acct.roleLabel} email`}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-btn text-ink-muted hover:bg-bg hover:text-ink cursor-pointer"
                    >
                      {copiedKey === `${acct.id}-email` ? (
                        <FiCheck aria-hidden="true" className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <FiCopy aria-hidden="true" className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate">
                      <span className="text-ink-muted">Password: </span>
                      <span className="font-mono font-semibold text-ink">{acct.password}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy(`${acct.id}-pw`, acct.password, "Password")
                      }
                      aria-label={`Copy ${acct.roleLabel} password`}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-btn text-ink-muted hover:bg-bg hover:text-ink cursor-pointer"
                    >
                      {copiedKey === `${acct.id}-pw` ? (
                        <FiCheck aria-hidden="true" className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <FiCopy aria-hidden="true" className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={submitting}
                    onClick={() =>
                      handleFillDemo(acct.email, acct.password, acct.roleLabel)
                    }
                  >
                    Fill Form
                  </Button>
                  <Button
                    type="button"
                    variant={acct.id === "admin" ? "secondary" : "primary"}
                    size="sm"
                    disabled={submitting}
                    onClick={() => {
                      setEmail(acct.email);
                      setPassword(acct.password);
                      void authenticate(acct.email, acct.password);
                    }}
                  >
                    Sign In as {acct.roleLabel}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
