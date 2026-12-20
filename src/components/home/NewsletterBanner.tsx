"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";

export function NewsletterBanner() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus({ type: "error", message: data.error ?? "Unable to subscribe." });
      } else {
        setStatus({ type: "success", message: data.message ?? "Subscribed." });
        setEmail("");
      }
    } catch {
      setStatus({ type: "error", message: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="site-container section-spacing">
      <div className="flex flex-col gap-6 rounded-panel border border-border bg-surface px-6 py-8 md:flex-row md:items-center md:justify-between md:px-10">
        <div className="max-w-lg">
          <h2 className="text-xl md:text-2xl font-bold text-ink">
            Get Service Offers &amp; Part Alerts
          </h2>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Subscribe for seasonal promo codes, maintenance checklists, and new fitment arrivals.
          </p>
        </div>

        <div className="w-full max-w-md space-y-2">
          <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address for newsletter"
              className="h-11 flex-1 rounded-input border border-border-strong bg-bg px-4 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
            />
            <Button type="submit" disabled={submitting} size="md" className="h-11">
              {submitting ? "Saving..." : "Subscribe"}
            </Button>
          </form>
          {status ? (
            <p
              className={
                status.type === "error"
                  ? "text-xs font-medium text-brand"
                  : "text-xs font-medium text-success"
              }
            >
              {status.message}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
