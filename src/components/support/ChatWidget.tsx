"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiHeadphones, FiMessageSquare, FiSend, FiX } from "react-icons/fi";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { cn } from "@/lib/format";

interface ChatMessage {
  id: string;
  role: "bot" | "user";
  text: string;
  links?: Array<{ label: string; href: string }>;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "welcome",
    role: "bot",
    text: "Hello. Ask about shipping, returns, promo codes, fitment, or search for any part.",
    links: [
      { label: "Track Order", href: "/support#track-order" },
      { label: "Active Deals", href: "/deals" },
    ],
  },
];

const QUICK_PROMPTS = ["Shipping info", "Promo codes", "Track order", "Brake pads"];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const msgCounterRef = useRef(0);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    msgCounterRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${msgCounterRef.current}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/support/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = (await res.json()) as {
        reply?: string;
        links?: Array<{ label: string; href: string }>;
      };
      msgCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${msgCounterRef.current}`,
          role: "bot",
          text: data.reply ?? "Sorry, please try again or contact support.",
          links: data.links,
        },
      ]);
    } catch {
      msgCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${msgCounterRef.current}`,
          role: "bot",
          text: "Unable to connect right now. Please visit the Contact page.",
          links: [{ label: "Contact Support", href: "/contact" }],
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-3 no-print">
      {open ? (
        <div
          role="dialog"
          aria-label="Customer support chat"
          className="flex w-[calc(100vw-2rem)] sm:w-[23rem] max-h-[72dvh] flex-col overflow-hidden rounded-panel border border-border bg-bg shadow-menu"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-surface-dark px-4 py-3.5 text-ink-inverse">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn bg-brand text-on-brand">
                <FiHeadphones aria-hidden="true" className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold leading-tight">
                  AI Automotive Support
                </p>
                <p className="truncate text-[11px] text-ink-inverse-muted mt-0.5">
                  Instant parts &amp; order help
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-btn text-ink-inverse-muted hover:bg-surface-dark-alt hover:text-ink-inverse transition-colors cursor-pointer"
            >
              <FiX aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>

          {/* Message Stream */}
          <div className="custom-scrollbar flex-1 min-h-[14rem] max-h-[21rem] overflow-y-auto overscroll-contain bg-surface px-4 py-4 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex flex-col gap-1",
                  msg.role === "user" ? "items-end" : "items-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[88%] rounded-card px-3.5 py-2.5 text-[13px] leading-relaxed",
                    msg.role === "user"
                      ? "bg-brand text-on-brand rounded-br-sm"
                      : "border border-border bg-bg text-ink rounded-bl-sm"
                  )}
                >
                  <p>{msg.text}</p>
                  {msg.links && msg.links.length > 0 ? (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-border pt-2">
                      {msg.links.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setOpen(false)}
                          className="rounded-full border border-brand-border bg-brand-soft px-2.5 py-1 text-[11px] font-semibold text-brand hover:bg-brand hover:text-on-brand transition-colors"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
            {sending ? (
              <div className="flex items-start">
                <div className="rounded-card border border-border bg-bg px-3.5 py-2 text-xs text-ink-muted">
                  Typing response...
                </div>
              </div>
            ) : null}
            <div ref={scrollEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar border-t border-border bg-bg px-3 py-2.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendMessage(prompt)}
                className="shrink-0 rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-medium text-ink-secondary hover:border-brand hover:text-brand transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Unified Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="border-t border-border bg-bg p-3 rounded-b-panel"
          >
            <div className="flex items-center rounded-full border border-border-strong bg-surface pl-4 pr-1.5 py-1 transition-colors focus-within:border-brand focus-within:bg-bg">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question..."
                aria-label="Chat message"
                className="h-8 flex-1 bg-transparent text-xs text-ink placeholder:text-ink-muted focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand hover:bg-brand-hover disabled:bg-surface-alt disabled:text-ink-muted disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <FiSend aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {!open ? <ScrollToTop inline /> : null}

      <div className="flex items-center gap-2.5">
        {!open ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="hidden sm:inline-flex items-center rounded-full border border-border bg-bg px-3.5 py-2 text-xs font-semibold text-ink shadow-subtle hover:border-border-strong transition-colors cursor-pointer"
          >
            Chat with us
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close support chat" : "Open support chat"}
          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand border border-brand shadow-subtle hover:bg-brand-hover transition-colors cursor-pointer"
        >
          {open ? (
            <FiX aria-hidden="true" className="h-5 w-5" />
          ) : (
            <FiMessageSquare aria-hidden="true" className="h-5 w-5" />
          )}
        </button>
      </div>
    </div>
  );
}
