<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

# AI Automotive — Project Architecture & Engineering Rules

## 1. Project Overview
AI Automotive is a full-stack automotive parts e-commerce storefront built with **Next.js 16.5 (App Router)**, **React 19**, **Tailwind CSS v4**, **HeroUI Styles**, and **Next.js Route Handlers** (`src/app/api/**`).

## 2. Next.js 16 Cache Components Conventions
- `next.config.ts` enables `cacheComponents: true` and `partialPrefetching: true`.
- Do NOT export `dynamic = "force-dynamic"`, `dynamic = "force-static"`, `revalidate`, or `fetchCache` from routes or pages.
- Do NOT call `new Date()`, `Math.random()`, or `crypto.randomUUID()` during Server Component prerendering or in static `GET` Route Handlers unless gated behind dynamic request data (`cookies()`, `headers()`, `request.url`, or non-GET handlers) or Client Components.
- Always wrap components calling `useSearchParams()` inside a React `<Suspense>` boundary.
- Always `await params` and `await searchParams` in App Router pages, layouts, and route handlers.

## 3. Design System & Theme Tokens
- All color, typography, radius, container, header, spacing, and subtle elevation tokens live in `src/app/globals.css`.
- Update `:root` variables in `src/app/globals.css` to re-theme the entire website consistently.
- Flat, clean UI rules:
  - Hairline `1px` borders (`var(--color-border)`) instead of heavy shadows.
  - No `shadow-lg`, `shadow-xl`, `shadow-2xl`, or exaggerated hover lift/scale animations.
  - No emojis anywhere in UI, copy, badges, or code.
  - No icons or status dots inside badge pills; badges are plain text only.
  - Never use the banned word listed in `GEMINI.md` rule 9.

## 4. Component & Backend Architecture
- All UI and feature components reside under `src/components/`:
  - `src/components/ui/` — Atomic reusable primitives (`Button`, `Badge`, `Card`, `Input`, `Select`, `SectionHeading`, `Rating`, `QuantityStepper`, `Modal`, `Breadcrumb`, `EmptyState`, `Skeleton`)
  - `src/components/layout/` — `TopBar`, `Header`, `NavBar`, `Footer`, `Logo`, `MobileDrawer`
  - `src/components/home/` — `HeroCarousel`, `TrustStrip`, `CategoryGrid`, `FeatureFitmentRow`, `ProductCarousel`, `PromoBanners`, `BrandStrip`, `NewsletterBanner`
  - `src/components/product/` — `ProductCard`, `ProductGallery`, `ProductDetailView`, `ProductTabs`, `ShopCatalog`
  - `src/components/cart/` — `CartView`, `CheckoutView`, `WishlistView`, `OrderConfirmationView`
  - `src/components/account/` — `AuthForm`, `AccountDashboard`, `OrdersHistory`
  - `src/components/support/` — `SupportCenter`, `ContactForm`, `ChatWidget`
  - `src/components/providers/` — `StoreProvider` (cart, wishlist, auth session, toast state)
- Shared types live in `src/types/index.ts`.
- Data catalog and persistence helpers live in `src/lib/catalog.ts`, `src/lib/store.ts`, `src/lib/auth-session.ts`, and `src/lib/format.ts`.
- Existing `better-auth` integration files remain in `src/lib/auth.ts`, `src/lib/auth-client.ts`, and `src/app/api/auth/[...all]/route.ts`.

## 5. Bug Fixes & Preventative Rules
- **Rule**: Keep JSON persistence isolated in `src/lib/store.ts` with safe fallbacks so builds succeed even without an external database connection.
- **Rule**: Validate cart pricing, stock, discounts, and shipping strictly on the server in `POST /api/cart/validate` and `POST /api/orders`; never trust client-submitted totals.
- **Rule**: Keep `src/app/globals.css` free of hardcoded hex colors inside components; always reference Tailwind theme tokens mapped to CSS custom properties.
- **Rule**: Under Next.js 16.5 `cacheComponents: true`, wrap layout/shared Client Components that call `usePathname()` (such as `Header`/`MobileDrawer` and `NavBar`) in `<Suspense>` so dynamic routes without `generateStaticParams` prerender cleanly.
- **Rule**: Avoid synchronous `setState` calls inside `useEffect` bodies (`react-hooks/set-state-in-effect`), and avoid `Date.now()` inside render handlers (`react-hooks/purity`); prefer derived state, async callbacks, or `useRef` counters.
- **Rule**: Use a resilient system/CSS font stack for `Inter` in `src/app/globals.css` rather than build-time network fetches so offline/sandboxed `next build` stays reliable.
- **Rule**: Storefront pages reading live Neon Postgres data must call `await connection()` from `next/server` inside a `<Suspense>` boundary so `cacheComponents: true` serves fresh admin edits without rebuilds.
- **Rule**: Use pooled `DATABASE_URL` (falling back to `DB_URI`) inside `src/lib/db.ts` for Next.js runtime traffic, and prefer direct `DATABASE_URL_UNPOOLED` (falling back to `DATABASE_URL` / `DB_URI`) inside `scripts/migrate-seed.mjs` for schema migrations.
- **Rule**: Return explicit HTTP status codes (`503` for unconfigured DB / missing tables `42P01`, `409` for unique violation `23505`, `500` for unexpected errors) in auth route handlers instead of catching all exceptions as `400`.
- **Rule**: Protect every `/api/admin/**` route handler with `requireAdmin()` from `src/lib/auth-session.ts` verifying `role === "admin"` strictly on the server.
- **Rule**: Never trigger side effects such as `notify()` inside React `setState` updater callbacks (`StoreProvider.tsx`), as React 19 Strict Mode executes updaters twice and produces duplicate toasts.
- **Rule**: Apply `suppressHydrationWarning` on `<html>` and `<body>` in `src/app/layout.tsx` so browser extensions injecting attributes (such as `data-lt-installed`) do not trigger hydration warnings.
- **Rule**: Restrict global `:focus-visible` outlines in `src/app/globals.css` to buttons/links (`button`, `a`, `[role="button"]`, `summary`) and use `focus-within:border-brand` on compound inputs (such as the pill search bar) to avoid double focus borders.
- **Rule**: Keep heading wrappers in flex rows with `min-w-0 flex-1` and action controls with `shrink-0` (`ShopCatalog.tsx`) so long descriptions never push sort/filter controls past the container edge.
- **Rule**: Gate `localStorage`-backed header badge counts (`cartCount`, `wishlistCount`) on a component-local `useSyncExternalStore` client snapshot (`Header.tsx`) rather than a parent provider's `hydrated` state, so streamed `<Suspense>` boundaries always match SSR text (`0`) even if the parent loaded `localStorage` first.
- **Rule**: Define color, radius, and subtle elevation tokens directly inside Tailwind v4 `@theme { ... }` in `src/app/globals.css` rather than self-referencing `@theme inline { --color-border: var(--color-border); }` entries, which emit circular variable references in `@layer theme` and can fall back to `currentColor` (`#111318`) when competing with `@heroui/styles` border defaults.
- **Rule**: Keep `Header.tsx` borderless on desktop (`lg:border-b-0`) and `NavBar.tsx` free of bottom borders so no dark or doubled divider appears beneath the storefront navigation bar.
- **Rule**: Persist signed-in user carts and wishlists strictly per user in Postgres (`users.cart`, `users.wishlist`) via `/api/account/cart` and `/api/account/wishlist` keyed exclusively from the server session cookie; never share un-scoped `localStorage` keys across accounts, clear in-memory and guest storage on logout or account switch, and set `Cache-Control: no-store` on private `/api/account/**` and `/api/orders/**` responses.
- **Rule**: Gate `GET /api/orders/[id]` strictly on ownership (admin role, matching `user.id` / `user.email`, matching `?email=`, or HMAC-signed `ai_auto_guest_orders` receipt cookie), returning `404` otherwise, and strip internal `paymentNotes` for non-admin callers.
- **Rule**: Gate `POST /api/products/[slug]/reviews` strictly on authentication (`401`), verified non-cancelled purchase (`403`), and one review per user per product (`409`), deriving `author` exclusively from `sessionUser.name` on the server while keeping `GET` reviews public with `Cache-Control: no-store`.
- **Rule**: Reuse `src/lib/validation.ts` (`validatePhoneNumber`, `normalizePhoneNumber`, `validateEmail`, `validatePostalCode`, `validatePaymentSubmission`) on both client forms and server API routes; require a validated phone number in checkout (`POST /api/orders`), and never persist raw card numbers or CVV values (store only sanitized non-sensitive reference tags such as `CARD-VISA-4242-XXXXXX`).
- **Rule**: Keep `README.md` synchronized with the codebase — whenever any new feature, service, API route, database table/column, dependency, or system change is added or updated, update `README.md` in the same task without adding any private credentials, personal data, real database URLs, or secret values.
- **Rule**: Export `export const instant = false;` from each auth-guarded `src/app/admin/**/page.tsx` child segment when `AdminShell` in `src/app/admin/layout.tsx` intentionally omits `{children}` before admin authentication completes, so Next.js 16.5 instant-navigation validation does not emit dropped-segment insights (layout opt-out alone does not exempt child pages).
- **Rule**: Render fixed modal tab strips via `<Modal subheader={...} />` rather than `sticky top-0` inside the scrolling body, and override default `Modal` padding via `bodyClassName ?? "px-5 py-5 sm:px-6"` because `cn()` does not run `tailwind-merge` (combining `p-0` with `py-5`/`sm:px-6` leaves padding active and lets scrolled fields show above sticky tabs).
- **Rule**: Auto-generate strictly unique product URL slugs and SKUs via shared `src/lib/product-codes.ts` helpers (`generateUniqueSlug`, `generateUniqueSku`), validate collisions against the full product catalog client-side, and enforce uniqueness server-side (`findProductConflictDb`, `409 Conflict` including Postgres `23505`) in both `POST /api/admin/products` and `PATCH /api/admin/products/[id]`.
- **Rule**: Use `overflow-x: clip` (not `overflow-x: hidden`) and `scrollbar-gutter: stable` on `html`/`body` in `src/app/globals.css`, paired with global thin themed scrollbars and `.custom-scrollbar` + `overscroll-contain` on inner panes, so `position: sticky` headers/sidebars never break and opening modals never shifts page width.
- **Rule**: Reuse `src/components/ui/SearchInput.tsx` for search bars across storefront and admin pages (hiding native WebKit `::-webkit-search-cancel-button` in `globals.css` so only the single styled clear button renders) and render `src/components/ui/Select.tsx` dropdown menus via `createPortal` (`zIndex: 80`) with viewport auto-flip so menus are never clipped inside `Modal` or scrolling containers.
