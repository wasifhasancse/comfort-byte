import React from "react";
import Link from "next/link";
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import { Logo } from "@/components/layout/Logo";
import { CATEGORIES, STORE_INFO } from "@/lib/catalog";

export function Footer() {
  return (
    <footer className="mt-16 bg-footer-bg text-footer-fg border-t border-footer-border no-print">
      <div className="site-container py-12 md:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo inverse />
            <p className="text-sm text-footer-muted leading-relaxed">
              Certified OEM-grade auto parts, lighting assemblies, braking hardware, and service fluids shipped nationwide from our Manchester distribution hub.
            </p>
            <div className="space-y-2 text-xs text-footer-muted">
              <p className="flex items-center gap-2">
                <FiMapPin aria-hidden="true" className="h-3.5 w-3.5 text-brand shrink-0" />
                <span>{STORE_INFO.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <FiPhone aria-hidden="true" className="h-3.5 w-3.5 text-brand shrink-0" />
                <span>{STORE_INFO.phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <FiMail aria-hidden="true" className="h-3.5 w-3.5 text-brand shrink-0" />
                <span>{STORE_INFO.email}</span>
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink-inverse mb-4">Categories</h3>
            <ul className="space-y-2 text-sm text-footer-muted">
              {CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="hover:text-ink-inverse transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink-inverse mb-4">Store</h3>
            <ul className="space-y-2 text-sm text-footer-muted">
              <li><Link href="/shop" className="hover:text-ink-inverse transition-colors">Shop All Parts</Link></li>
              <li><Link href="/brands" className="hover:text-ink-inverse transition-colors">Partner Brands</Link></li>
              <li><Link href="/deals" className="hover:text-ink-inverse transition-colors">Deals & Promo Codes</Link></li>
              <li><Link href="/wishlist" className="hover:text-ink-inverse transition-colors">Wishlist</Link></li>
              <li><Link href="/cart" className="hover:text-ink-inverse transition-colors">Shopping Cart</Link></li>
              <li><Link href="/account" className="hover:text-ink-inverse transition-colors">My Account</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink-inverse mb-4">Customer Care</h3>
            <ul className="space-y-2 text-sm text-footer-muted">
              <li><Link href="/about" className="hover:text-ink-inverse transition-colors">About Us</Link></li>
              <li><Link href="/support" className="hover:text-ink-inverse transition-colors">Support & Order Tracking</Link></li>
              <li><Link href="/contact" className="hover:text-ink-inverse transition-colors">Contact Us</Link></li>
              <li><Link href="/shipping-returns" className="hover:text-ink-inverse transition-colors">Shipping & Returns</Link></li>
              <li><Link href="/privacy" className="hover:text-ink-inverse transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-ink-inverse transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-footer-border pt-6 text-xs text-footer-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 AI Automotive. All rights reserved.</p>
          <p>Secure Payments · Visa · Mastercard · Bank Transfer · Cash on Delivery</p>
        </div>
      </div>
    </footer>
  );
}
