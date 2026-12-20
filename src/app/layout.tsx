import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { StoreProvider } from "@/components/providers/StoreProvider";
import {
  StorefrontFooterChrome,
  StorefrontHeaderChrome,
} from "@/components/layout/StorefrontChrome";
import { ToastContainer } from "@/components/ui/ToastContainer";

export const metadata: Metadata = {
  title: {
    default: "AI Automotive — Certified Auto Parts & Performance Components",
    template: "%s | AI Automotive",
  },
  description:
    "Shop OEM-grade brakes, lighting, filters, suspension, batteries, engine oils, and performance auto parts with fast nationwide delivery and 2-year warranty.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <body suppressHydrationWarning className="min-h-full flex flex-col bg-bg text-ink">
        <StoreProvider>
          <Suspense fallback={<div className="h-[4.75rem] bg-bg" />}>
            <StorefrontHeaderChrome />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Suspense fallback={null}>
            <StorefrontFooterChrome />
          </Suspense>
          <ToastContainer />
        </StoreProvider>
      </body>
    </html>
  );
}
