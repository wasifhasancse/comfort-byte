# AI Automotive — Auto Parts Storefront & Admin Console

Full-stack automotive parts e-commerce storefront, customer account portal, and admin console built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, and **Neon Postgres**.

Configured for the **UK storefront** (`GBP` / `£`, `en-GB` formatting, Manchester fulfillment hub).

---

## Key Features

### Storefront
- Responsive header with live search (`SearchInput`, with styled clear button and zero duplicate native browser clear icons), header **Wishlist** and **Cart** dropdown popups, custom keyboard-accessible **Select** dropdowns (`createPortal` with auto-flip and generous spacing), slim themed scrollbars across storefront and dashboard (`globals.css`), detached floating navigation menus (`NavBar`), and mobile navigation drawer.
- Multi-section homepage including hero carousel, trust strip, category grid, vehicle fitment finder, product carousels, system tabs, deals showcase, maintenance bundles, popular makes grid, quality comparison table, garage tips, FAQ accordion, workshop banner, and newsletter signup.
- Filterable and paginated catalog (`/shop`), category pages (`/categories/[slug]`), brand directory (`/brands/[slug]`), deals page (`/deals`), and detailed product pages (`/products/[slug]`) with variant swatches, specs, and compatible vehicle listings.
- **Public reviews with verified buyer-only posting:** everyone can read product reviews, rating breakdowns (5-to-1 star distribution), edited timestamps, and owner/store-admin reply threads, while only signed-in customers with a non-cancelled purchase of that product can post a review (one per user per product, author name locked to profile).

### Cart, Checkout & Receipts
- **Per-user data isolation:** signed-in user carts, wishlists, and saved garage vehicles are stored strictly per user in Postgres (`users.cart`, `users.wishlist`, `users.saved_vehicles`) and cleared from memory/local storage on sign-out or account switch. Guests use isolated guest-only `localStorage` keys.
- **Server-side pricing & promo validation** (`POST /api/cart/validate`, `POST /api/orders`): totals, discounts, shipping rates, and taxes are never trusted from the client.
- **Guided 3-step checkout** (`/checkout`):
  - **Step 1 — Shipping & Contact:** profile prefill support, required **global phone number validation** (`src/lib/validation.ts`), email validation, and UK postcode validation.
  - **Step 2 — Delivery Method:** dynamic free-shipping progress bar, Standard vs. Express options, and estimated arrival dates.
  - **Step 3 — Payment Details:**
    - Credit / Debit Card (simulated validation with formatting, card network detection, Luhn check, expiry check, and CVV check; raw card numbers and CVV are never stored).
    - Direct UK Bank Transfer (copyable bank details, required account holder name, optional validated transfer reference).
    - Cash on Delivery (required courier payment confirmation checkbox).
  - Inline promo code apply/remove inside the sticky Order Summary sidebar.
- **Printable order confirmation receipts** (`/order-confirmation/[orderId]`): business header, order/receipt timestamps, status strip, itemized table, financial breakdown, bank transfer instructions when pending, and ownership/email privacy verification.

### Customer Account & Support
- Authentication (`/auth/login`, `/auth/register`) with `scrypt` password hashing, HMAC-signed `httpOnly` session cookies, and optional quick-fill demo access cards on the sign-in screen for local testing.
- Account area sharing a unified icon tab bar (`AccountTabs`): overview (`/account`) with profile completeness checklist and loading-safe KPIs; decorative identity banner with independent **view-to-edit** toggle cards for personal details, default UK shipping address, and Change Password security panel plus a collapsible Saved Garage vehicle manager (`/account/profile`, `POST /api/account/password`); order history (`/account/orders`) with summary KPI strip, a highlighted **Current Order** section featuring a 4-stage shipment progress tracker for active orders (`Confirmed`, `Processing`, `Shipped`, `Delivered`), order/SKU/city search, status filter chips, and item thumbnails; and reviews manager (`/account/reviews`) with summary stats, pending purchases awaiting review, and published review management supporting **edit**, inline **reply** threads, and **remove** actions (`GET`/`PATCH`/`POST`/`DELETE /api/account/reviews`, backed by `reviews.updated_at` and `reviews.replies` JSONB).
- Support & order tracking center (`/support`), contact inquiry form (`/contact`), floating support chat widget, and static policy pages (`/about`, `/shipping-returns`, `/privacy`, `/terms`).

### Admin Console (`/admin`)
- Protected server-side via `requireAdmin()` across every `/api/admin/**` endpoint, with grouped sidebar navigation (`Workspace`, `Catalog`, `Sales & Operations`) featuring live plain-text pending count badges (low-stock parts, pending payments, open inquiries).
- Auth-guarded admin pages export `instant = false` so Next.js 16.5 instant-navigation validation handles the gated layout cleanly while preserving persistent sidebar navigation.
- Dashboard overview with manual refresh + last-updated timestamp, actionable KPI cards, attention queue (`Pending Payments`, `Low Stock Parts` deep-linking to `/admin/products?stock=low`, `Open Inquiries`), dynamic **Recharts** visualizations (revenue trend, orders by status, products by category, payment breakdown), and clickable low-stock alerts linking directly to the SKU in the catalog table.
- Full CRUD management with pinned-subheader tabbed modals, live previews, and pagination for:
  - Products (auto-generated strictly unique **URL Slug** and **SKU** via `src/lib/product-codes.ts` with live duplicate checks and server-side `409` conflict protection, stock summary KPI strip, category/brand/stock/sort filters, one-click **Duplicate Product** with fresh unique slug/SKU, storefront preview links, CSV export, multi-image gallery, variants, specs, vehicle fitment)
  - Categories (featured flag, display order, preview card)
  - Brands (origin, founded year, specialty, preview card)
  - Orders & Payments (KPI summary strip, fulfillment status, payment status, references, estimated delivery, internal notes, CSV export)
  - Promo Codes & Deals (percent/fixed, min order, category restriction, active toggle, ticket preview)
  - Customers, Contact Inquiries/Reviews, and Store Settings.

---

## Technology Stack & Usage

| Technology | Version | How It Is Used in This Project |
| --- | --- | --- |
| **Next.js (App Router + Turbopack)** | `16.5.3` | Full-stack framework powering SSR/prerendered pages, streaming `<Suspense>` boundaries (`cacheComponents: true`, `partialPrefetching: true`), metadata, SVG favicon (`src/app/icon.svg`), and REST Route Handlers under `src/app/api/**`. |
| **React** | `19.3.1` | UI rendering, Client/Server Component composition, Context state (`StoreProvider`), `useSyncExternalStore` hydration-safe header badges, and hooks. |
| **TypeScript** | `5.x` | End-to-end static typing across UI components, API handlers, repository functions, and shared interfaces (`src/types/index.ts`). |
| **Tailwind CSS v4** (`@tailwindcss/turbopack`) | `4.3.3` | Utility styling mapped to centralized design tokens inside `@theme { ... }` and `:root` in `src/app/globals.css`. |
| **HeroUI** (`@heroui/react`, `@heroui/styles`) | `3.2.9` | Base styling layer and UI design foundations paired with custom flat, hairline-bordered primitives in `src/components/ui/`. |
| **Neon Postgres (`pg`)** | `8.23.1` | Primary relational database storing categories, brands, products, promo codes, users (including per-user cart/wishlist/vehicles), orders, reviews, inquiries, newsletter subscribers, and store settings. Uses pooled connections at runtime (`src/lib/db.ts`) and prefers direct connections for migrations (`scripts/migrate-seed.mjs`). Includes a JSON fallback helper (`src/lib/store.ts`). |
| **Neon Config / Env** (`@neon/config`, `@neon/env`) | `1.18.1` / `2.1.30` | Project-level Neon configuration (`neon.ts`) and environment integration. |
| **Better Auth** | `1.7.31` | Auth integration routes and client helpers (`src/lib/auth.ts`, `src/lib/auth-client.ts`, `src/app/api/auth/[...all]/route.ts`) alongside the app's custom `scrypt` + HMAC cookie session module (`src/lib/auth-session.ts`). |
| **Recharts** | `3.11.3` | Interactive Area, Pie, and Bar charts in the Admin Console overview (`src/components/admin/AdminCharts.tsx`). |
| **React Icons** (`react-icons`) | `5.7.0` | Consistent UI iconography (`fi` / `fa` icon sets) across navigation, forms, ratings, empty states, and controls. |
| **ESLint** (`eslint`, `eslint-config-next`) | `10.x` / `16.5.3` | Linting rules including Next.js and React 19 hook checks. |

---

## Project Structure

```text
src/
  app/
    page.tsx                          # Homepage
    shop/, categories/, brands/       # Catalog browsing & filters
    products/[slug]/                  # Product detail & buyer-only reviews
    deals/, cart/, wishlist/          # Promotions, cart, saved items
    checkout/                         # Guided 3-step checkout
    order-confirmation/[orderId]/     # Printable order receipt
    auth/login/, auth/register/       # Sign-in & registration
    account/                          # Dashboard, profile, orders, reviews
    admin/                            # Protected Admin Console pages
    about/, contact/, support/        # Info, inquiry & tracking pages
    shipping-returns/, privacy/, terms/
    icon.svg                          # Brand vector favicon
    globals.css                       # Centralized theme tokens & base styles
    api/
      account/                        # session, login, logout, register, profile, password, cart, wishlist, reviews
      admin/                          # stats, settings, products, categories, brands, orders, promos, users, inquiries
      auth/[...all]/                  # Better Auth handler
      products/, categories/, brands/, deals/, vehicles/
      cart/validate/, orders/, orders/[id]/
      contact/, newsletter/, support/chat/
  components/
    ui/                               # Reusable primitives (Button, Badge, Card, Input, SearchInput, Select, Modal, RatingPicker, Pagination, EmptyState, Skeleton, Tooltip, ScrollToTop, ToastContainer)
    layout/                           # TopBar, Header, HeaderPopups, NavBar, MobileDrawer, Footer, Logo, StorefrontChrome
    home/                             # Homepage storefront sections
    product/                          # ProductCard, ProductGallery, ProductDetailView, ProductTabs, ShopCatalog, PromoCodeCard
    cart/                             # CartView, WishlistView, CheckoutView, OrderConfirmationView
    account/                          # AuthForm, AccountDashboard, AccountProfileForm, OrdersHistory, AccountReviewsView
    support/                          # SupportCenter, ContactForm, ChatWidget
    admin/                            # AdminShell, AdminOverview, AdminCharts, CRUD managers & modals
    providers/                        # StoreProvider (isolated per-user cart, wishlist, vehicle, auth, toasts)
  lib/
    db.ts, db-schema.sql, db-repo.ts  # Neon Postgres client, schema, repository queries
    auth-session.ts                   # scrypt password hashing & HMAC cookies (session + guest receipt)
    auth.ts, auth-client.ts           # Better Auth setup
    validation.ts                     # Reusable global phone, email, postcode & payment validators
    product-codes.ts                  # Unique SKU/slug generators & CSV cell escaping
    catalog.ts                        # Seed catalog, UK store info & fitment options
    format.ts                         # GBP currency, date & class helpers
    store.ts                          # JSON persistence fallback
  types/index.ts                      # Shared TypeScript interfaces
scripts/
  migrate-seed.mjs                    # Idempotent schema migration & seed script
public/images/                        # Studio product & banner assets
```

---

## Environment Variables

Create a local `.env` file (never commit it) using placeholders like the following:

```env
# Pooled Postgres URL used by the Next.js app at runtime
DATABASE_URL=postgresql://<user>:<password>@<pooled-host>/<db>?sslmode=require

# Optional direct/unpooled URL preferred by scripts/migrate-seed.mjs
DATABASE_URL_UNPOOLED=postgresql://<user>:<password>@<direct-host>/<db>?sslmode=require

# Secret used to sign session and guest receipt cookies
BETTER_AUTH_SECRET=<long-random-secret>

# Optional base URL for auth client configuration
BASE_URL=http://localhost:3000

# Optional seed credentials used only by scripts/migrate-seed.mjs
SEED_ADMIN_EMAIL=<admin-email>
SEED_ADMIN_PASSWORD=<strong-password>
```

---

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure `.env`** using the placeholder template above.

3. **Run database migration & idempotent seed**
   ```bash
   node scripts/migrate-seed.mjs
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

### Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server with Turbopack. |
| `npm run build` | Run production compilation and TypeScript validation. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint across the repository. |
| `npx tsc --noEmit` | Run standalone TypeScript typechecking. |
| `node scripts/migrate-seed.mjs` | Apply schema tables/columns and idempotently seed initial data. |

---

## Security & Architecture Notes

- **Never commit secrets:** `.env*` and local tooling directories are excluded in `.gitignore`.
- **Server-side authorization:** Admin endpoints require `requireAdmin()` (`role === "admin"`). Private `/api/account/**` and `/api/orders/**` responses set `Cache-Control: no-store`.
- **Order privacy:** `GET /api/orders/[id]` only returns an order to its owner, an admin, a caller providing the matching `?email=`, or a caller holding the HMAC-signed `httpOnly` guest receipt cookie for that order (`404` otherwise). Internal `paymentNotes` are stripped for non-admin callers.
- **Payment safety:** Checkout card inputs are validated client- and server-side with `src/lib/validation.ts` for simulated checkout; raw card numbers and CVV values are never written to the database or logs.
- **Next.js 16 Cache Components:** Dynamic storefront pages reading live database updates call `await connection()` inside `<Suspense>`, and hooks like `usePathname()` / `useSearchParams()` are wrapped in `<Suspense>` boundaries.

---

## Documentation Maintenance

Whenever a new feature, service, API route, database table/column, dependency, or system behavior is added or changed, update this `README.md` in the same task so it always reflects the current project state without including private credentials, personal data, or secret values.
