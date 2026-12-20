"use client";

import React from "react";
import { FiCheckCircle, FiShoppingCart } from "react-icons/fi";
import type { Product } from "@/types";
import { formatCurrency } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useStore } from "@/components/providers/StoreProvider";

interface KitDef {
  id: string;
  interval: string;
  title: string;
  subtitle: string;
  productIds: string[];
  badge: string;
}

const SERVICE_KITS: KitDef[] = [
  {
    id: "kit-oil",
    interval: "10,000 km",
    title: "Routine Oil Service Kit",
    subtitle: "Fresh lubrication and filtration for daily commuter engines.",
    productIds: ["prod-engine-oil", "prod-oil-filter"],
    badge: "Most Booked",
  },
  {
    id: "kit-brake",
    interval: "30,000 km",
    title: "Front Axle Brake Overhaul",
    subtitle: "Matched drilled rotor and low-dust ceramic pad replacement.",
    productIds: ["prod-brake-disc", "prod-brake-pad-set"],
    badge: "Direct Fit",
  },
  {
    id: "kit-tune",
    interval: "60,000 km",
    title: "Ignition & Airflow Tune-Up",
    subtitle: "Restore crisp throttle response and clean combustion efficiency.",
    productIds: ["prod-air-filter", "prod-spark-plugs", "prod-serpentine-belt"],
    badge: "Complete Set",
  },
];

export function MaintenanceBundles({ products }: { products: Product[] }) {
  const { addToCart, notify } = useStore();

  const resolveKitProducts = (ids: string[]) =>
    ids
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));

  const handleAddKit = (kit: KitDef, items: Product[]) => {
    items.forEach((product) => {
      addToCart(
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          variantLabel: product.variants[0]?.label,
          variantHex: product.variants[0]?.hex,
          image: product.images[0] ?? "/images/part-brakes.jpg",
          sku: product.sku,
        },
        1
      );
    });
    notify(`Added ${kit.title} (${items.length} parts) to cart.`);
  };

  return (
    <section className="site-container section-spacing">
      <SectionHeading
        title="Service Interval Bundles"
        actionLabel="Browse Maintenance Parts"
        actionHref="/shop?collection=maintenance"
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {SERVICE_KITS.map((kit) => {
          const items = resolveKitProducts(kit.productIds);
          if (items.length === 0) return null;
          const total = items.reduce((sum, item) => sum + item.price, 0);

          return (
            <div
              key={kit.id}
              className="flex flex-col rounded-panel border border-border bg-bg p-6 transition-colors hover:border-border-strong"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand">
                  Every {kit.interval}
                </span>
                <Badge tone="neutral">{kit.badge}</Badge>
              </div>

              <h3 className="mt-3 text-lg font-extrabold text-ink">{kit.title}</h3>
              <p className="mt-1.5 text-xs text-ink-secondary leading-relaxed">
                {kit.subtitle}
              </p>

              <ul className="mt-5 flex-1 space-y-2.5 border-t border-border pt-4">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="flex items-center gap-2 text-ink min-w-0">
                      <FiCheckCircle aria-hidden="true" className="h-3.5 w-3.5 text-brand shrink-0" />
                      <span className="truncate font-medium">{item.name}</span>
                    </span>
                    <span className="font-semibold text-ink-secondary shrink-0">
                      {formatCurrency(item.price)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <div>
                  <p className="text-[11px] text-ink-muted">Bundle Subtotal</p>
                  <p className="text-xl font-extrabold text-ink">{formatCurrency(total)}</p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  pill
                  onClick={() => handleAddKit(kit, items)}
                >
                  <FiShoppingCart aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Add Kit</span>
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
