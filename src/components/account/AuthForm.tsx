"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { PublicUser } from "@/types";
import { normalizePhoneNumber, validateEmail, validatePhoneNumber } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useStore } from "@/components/providers/StoreProvider";

interface AuthFormProps {
  mode: "login" | "register";
}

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

  const isRegister = mode === "register";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailErr = validateEmail(email, true);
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
            email,
            phone: phone ? normalizePhoneNumber(phone) : "",
            password,
          }
        : { email, password };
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
      router.push("/account");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card padding="lg" className="mx-auto max-w-md space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">
          {isRegister ? "Create Account" : "Sign In"}
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          {isRegister
            ? "Track orders, save your vehicle fitment, and manage your garage."
            : "Access your AI Automotive orders, saved parts, and vehicle profile."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegister ? (
          <>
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
          </>
        ) : null}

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
          {submitting
            ? isRegister
              ? "Creating..."
              : "Signing in..."
            : isRegister
              ? "Create Account"
              : "Sign In"}
        </Button>
      </form>

      <p className="border-t border-border pt-4 text-center text-xs text-ink-secondary">
        {isRegister ? (
          <>
            Already have an account?{" "}
            <Link href="/auth/login" className="font-semibold text-brand hover:underline">
              Sign in
            </Link>
          </>
        ) : (
          <>
            New to AI Automotive?{" "}
            <Link href="/auth/register" className="font-semibold text-brand hover:underline">
              Create an account
            </Link>
          </>
        )}
      </p>
    </Card>
  );
}
