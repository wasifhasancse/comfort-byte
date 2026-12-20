"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { FiArrowRight, FiPlayCircle } from "react-icons/fi";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/format";

interface HeroSlide {
  id: string;
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  description: string;
  image: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href?: string; opensModal?: boolean };
}

const SLIDES: HeroSlide[] = [
  {
    id: "slide-1",
    eyebrow: "CERTIFIED AUTO PARTS",
    titleLine1: "Quality Parts for",
    titleLine2: "Every Drive",
    description:
      "Find the right car parts for your vehicle. Reliable quality, exact fit, and built to last across every make and model.",
    image: "/images/hero-auto-parts.jpg",
    primaryCta: { label: "Shop Parts", href: "/shop" },
    secondaryCta: { label: "How It Works", opensModal: true },
  },
  {
    id: "slide-2",
    eyebrow: "DIRECT-FIT HARDWARE",
    titleLine1: "Engineered for",
    titleLine2: "Daily Performance",
    description:
      "Upgrade lighting, braking rotors, coilover suspension, and filtration components backed by a 2-year warranty.",
    image: "/images/hero-parts-pedestal.jpg",
    primaryCta: { label: "Browse Catalog", href: "/categories" },
    secondaryCta: { label: "View Deals", href: "/deals" },
  },
  {
    id: "slide-3",
    eyebrow: "TRACK & STREET READY",
    titleLine1: "Braking Power",
    titleLine2: "Built to Perform",
    description:
      "Shop cross-drilled rotors, low-dust ceramic brake pads, and suspension kits shipped free on orders over £50.",
    image: "/images/banner-performance.jpg",
    primaryCta: { label: "Explore Performance", href: "/shop?collection=performance" },
    secondaryCta: { label: "Support Guide", href: "/support" },
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[active];
  const isDark = slide.id === "slide-3";

  return (
    <section className="relative overflow-hidden border-b border-border bg-surface">
      <div className="relative h-[400px] sm:h-[460px] lg:h-[500px] w-full">
        <Image
          src={slide.image}
          alt={`${slide.titleLine1} ${slide.titleLine2}`}
          fill
          priority
          sizes="100vw"
          className="object-cover object-right"
        />

        {/* Subtle legibility backdrop on smaller viewports */}
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 md:w-3/5",
            isDark
              ? "bg-surface-dark/75 md:bg-surface-dark/45"
              : "bg-bg/85 md:bg-transparent"
          )}
        />

        <div className="site-container relative z-10 flex h-full flex-col justify-center pb-10 sm:pb-0">
          <div className="max-w-lg space-y-4 sm:space-y-5">
            <Badge tone={isDark ? "brand" : "neutral"} className="uppercase tracking-wider">
              {slide.eyebrow}
            </Badge>

            <h1
              className={cn(
                "hero-heading font-extrabold",
                isDark ? "text-ink-inverse" : "text-ink"
              )}
            >
              <span className="block">{slide.titleLine1}</span>
              <span className="block text-brand">{slide.titleLine2}</span>
            </h1>

            <p
              className={cn(
                "max-w-md text-sm sm:text-base leading-relaxed",
                isDark ? "text-ink-inverse-muted" : "text-ink-secondary"
              )}
            >
              {slide.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <ButtonLink href={slide.primaryCta.href} variant="primary" size="lg" pill>
                <span>{slide.primaryCta.label}</span>
                <FiArrowRight aria-hidden="true" className="h-4 w-4" />
              </ButtonLink>

              {slide.secondaryCta.opensModal ? (
                <Button
                  variant={isDark ? "outline" : "secondary"}
                  size="lg"
                  pill
                  onClick={() => setGuideOpen(true)}
                  className={isDark ? "bg-bg/95 text-ink border-bg" : "bg-bg"}
                >
                  <FiPlayCircle aria-hidden="true" className="h-4 w-4" />
                  <span>{slide.secondaryCta.label}</span>
                </Button>
              ) : (
                <ButtonLink
                  href={slide.secondaryCta.href ?? "/about"}
                  variant="secondary"
                  size="lg"
                  pill
                  className="bg-bg"
                >
                  <span>{slide.secondaryCta.label}</span>
                </ButtonLink>
              )}
            </div>
          </div>

          {/* Pagination dots */}
          <div className="absolute bottom-4 sm:bottom-6 left-5 md:left-6 flex items-center gap-2">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Show slide ${idx + 1}`}
                aria-current={idx === active ? "true" : undefined}
                onClick={() => setActive(idx)}
                className={cn(
                  "h-2 rounded-full transition-all duration-200 cursor-pointer",
                  idx === active ? "w-7 bg-brand" : "w-2 bg-border-strong hover:bg-ink-muted"
                )}
              />
            ))}
          </div>
        </div>
      </div>

      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="How AI Automotive Works"
        maxWidth="lg"
      >
        <div className="space-y-5">
          <div className="relative aspect-video w-full overflow-hidden rounded-card bg-surface">
            <Image
              src="/images/part-headlight-installed.jpg"
              alt="OEM part fitment showcase"
              fill
              className="object-cover"
            />
          </div>
          <ol className="grid gap-4 sm:grid-cols-3 text-sm">
            <li className="rounded-card border border-border bg-surface p-4">
              <p className="text-xs font-bold text-brand uppercase">Step 1</p>
              <p className="mt-1 font-bold text-ink">Select Your Vehicle</p>
              <p className="mt-1 text-xs text-ink-secondary">
                Choose make, model, and year or enter an OEM number directly.
              </p>
            </li>
            <li className="rounded-card border border-border bg-surface p-4">
              <p className="text-xs font-bold text-brand uppercase">Step 2</p>
              <p className="mt-1 font-bold text-ink">Compare Verified Parts</p>
              <p className="mt-1 text-xs text-ink-secondary">
                Review specs, warranty terms, stock status, and verified owner feedback.
              </p>
            </li>
            <li className="rounded-card border border-border bg-surface p-4">
              <p className="text-xs font-bold text-brand uppercase">Step 3</p>
              <p className="mt-1 font-bold text-ink">Fast Delivery</p>
              <p className="mt-1 text-xs text-ink-secondary">
                Orders over £50 ship free with 30-day hassle-free returns.
              </p>
            </li>
          </ol>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setGuideOpen(false)}>
              Close
            </Button>
            <ButtonLink href="/about#how-it-works" onClick={() => setGuideOpen(false)}>
              Learn More
            </ButtonLink>
          </div>
        </div>
      </Modal>
    </section>
  );
}
