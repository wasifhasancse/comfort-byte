"use client";

import React, { useState } from "react";
import { normalizePhoneNumber, validateEmail, validatePhoneNumber } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("Part Fitment Question");
  const [orderNumber, setOrderNumber] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailErr = validateEmail(email, true);
    if (emailErr) {
      setFeedback({ type: "error", text: emailErr });
      return;
    }
    const pErr = validatePhoneNumber(phone, { required: false });
    setPhoneError(pErr);
    if (pErr) {
      setFeedback({ type: "error", text: pErr });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone: phone ? normalizePhoneNumber(phone) : "",
          subject,
          orderNumber,
          message,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error ?? "Unable to send inquiry." });
      } else {
        setFeedback({
          type: "success",
          text: data.message ?? "Your message has been sent.",
        });
        setName("");
        setEmail("");
        setPhone("");
        setOrderNumber("");
        setMessage("");
      }
    } catch {
      setFeedback({ type: "error", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card padding="lg" className="space-y-5">
      <h2 className="text-xl font-bold text-ink">Send a Message</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Elena Bianchi"
          />
          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="elena@example.com"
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
          <Select
            label="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            <option>Part Fitment Question</option>
            <option>Order Status / Shipping</option>
            <option>Returns &amp; Warranty</option>
            <option>Wholesale / Workshop Inquiry</option>
            <option>Other</option>
          </Select>
        </div>

        <Input
          label="Order Number (Optional)"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="AI-2026-1001"
        />

        <Textarea
          label="Message"
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Include your vehicle make, model, year, or OEM part number if asking about fitment."
        />

        {feedback ? (
          <p
            className={
              feedback.type === "error"
                ? "rounded-btn border border-brand-border bg-brand-soft px-3 py-2 text-xs text-brand"
                : "rounded-btn border border-success/20 bg-success-soft px-3 py-2 text-xs text-success"
            }
          >
            {feedback.text}
          </p>
        ) : null}

        <Button type="submit" size="lg" disabled={submitting}>
          {submitting ? "Sending..." : "Submit Message"}
        </Button>
      </form>
    </Card>
  );
}
