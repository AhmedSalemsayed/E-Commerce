# E-Commerce Store

A full-featured, bilingual (English/Arabic) e-commerce web application built with Next.js 14, Supabase, and Stripe. Supports RTL layout, product management, checkout, order tracking, and a complete admin dashboard.

---

## Features

### Storefront
- **Product Catalog** — Browse, filter by category/price/sale, and sort products
- **Product Search** — Full-text search across product names, descriptions, and tags
- **Product Variants** — Size, color, and other options with separate pricing and inventory
- **Shopping Cart** — Persistent client-side cart with quantity management
- **Wishlist** — Save favorite products for later
- **Reviews & Ratings** — Customers can rate and review purchased products
- **Coupon Codes** — Percentage, fixed-amount, and free-shipping discounts

### Checkout & Payments
- **Stripe Integration** — Secure payment processing via Stripe Checkout
- **Guest Checkout** — Purchase without creating an account
- **Order Confirmation** — Success and cancellation pages with order summary
- **Webhook Handling** — Automatic order/payment status updates via Stripe webhooks

### User Accounts
- **Registration & Login** — Email/password authentication via Supabase Auth
- **Password Recovery** — Forgot/reset password flow with email verification
- **Profile Management** — Update name, phone, avatar, and preferred locale
- **Address Book** — Save and manage multiple shipping addresses
- **Order History** — View past orders with detailed status tracking

### Admin Dashboard
- **Analytics** — Revenue, order count, average order value, and customer stats
- **Sales Chart** — Visual revenue chart (Recharts)
- **Product Management** — Create, edit, and deactivate products with images and variants
- **Category Management** — Hierarchical categories with parent/child relationships
- **Order Management** — View orders, update status, add tracking numbers
- **Coupon Management** — Create and manage discount codes
- **User Management** — View customers, assign admin roles
- **Site Settings** — Store name, currency, shipping rates, tax, contact info

### Internationalization
- **Bilingual** — Full English and Arabic support
- **RTL Layout** — Automatic right-to-left layout for Arabic
- **Localized Content** — Product names, descriptions, and categories in both languages
- **Translated UI** — All interface strings available in both locales

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 14 (App Router, React 18, TypeScript) |
| **Database** | Supabase (PostgreSQL + Auth + Storage + RLS) |
| **Payments** | Stripe (Checkout Sessions, Webhooks) |
| **Styling** | Tailwind CSS 3, Radix UI primitives, Lucide icons |
| **State** | Zustand (cart, wishlist, UI), TanStack React Query |
| **Forms** | React Hook Form + Zod validation |
| **i18n** | next-intl (locale routing, translations, RTL) |
| **Charts** | Recharts |
| **Tables** | TanStack React Table |
| **Notifications** | Sonner (toast) |

---

## Project Structure

```
src/
├── app/                        # Next.js App Router
│   ├── [locale]/               # Locale-prefixed routes (en, ar)
│   │   ├── (shop)/             # Storefront pages
│   │   ├── (auth)/             # Login, register, password reset
│   │   ├── (account)/          # User account pages
│   │   └── (admin)/            # Admin dashboard pages
│   └── api/webhooks/stripe/    # Stripe webhook endpoint
├── actions/                    # Server Actions
│   ├── admin/                  # Admin-specific actions
│   ├── products.ts             # Product queries
│   ├── checkout.ts             # Checkout & payment
│   ├── orders.ts               # Order operations
│   └── ...
├── components/                 # React components
│   ├── admin/                  # Admin panel components
│   ├── auth/                   # Auth form components
│   ├── cart/                   # Cart components
│   ├── checkout/               # Checkout components
│   ├── product/                # Product card, sort, add-to-cart
│   ├── layout/                 # Header, Footer
│   └── ui/                     # Radix-based UI primitives
├── store/                      # Zustand stores
├── lib/                        # Utilities & service clients
│   ├── supabase/               # Supabase client/server/admin
│   └── stripe/                 # Stripe server setup
├── types/                      # TypeScript types (database.ts)
├── i18n/                       # i18n config, routing, request
└── messages/                   # en.json, ar.json translations
```

---

## Page Routes

### Shop
| Route | Description |
|-------|-------------|
| `/[locale]` | Homepage — featured products and categories |
| `/[locale]/products` | Product listing with filters and sorting |
| `/[locale]/products/[slug]` | Product detail page |
| `/[locale]/categories/[slug]` | Products by category |
| `/[locale]/search` | Search results |
| `/[locale]/cart` | Shopping cart |
| `/[locale]/checkout` | Checkout page |
| `/[locale]/checkout/success` | Order confirmation |
| `/[locale]/checkout/cancel` | Checkout cancelled |

### Authentication
| Route | Description |
|-------|-------------|
| `/[locale]/login` | Sign in |
| `/[locale]/register` | Create account |
| `/[locale]/forgot-password` | Request password reset |
| `/[locale]/reset-password` | Set new password |

### Account
| Route | Description |
|-------|-------------|
| `/[locale]/account` | Account dashboard |
| `/[locale]/profile` | Edit profile |
| `/[locale]/addresses` | Manage addresses |
| `/[locale]/orders` | Order history |
| `/[locale]/orders/[id]` | Order details |
| `/[locale]/wishlist` | Saved items |

### Admin
| Route | Description |
|-------|-------------|
| `/[locale]/admin` | Dashboard with analytics |
| `/[locale]/admin/products` | Manage products |
| `/[locale]/admin/products/new` | Add product |
| `/[locale]/admin/products/[id]` | Edit product |
| `/[locale]/admin/categories` | Manage categories |
| `/[locale]/admin/coupons` | Manage coupons |
| `/[locale]/admin/orders` | Manage orders |
| `/[locale]/admin/orders/[id]` | Order detail and status update |
| `/[locale]/admin/users` | Manage users |
| `/[locale]/admin/settings` | Site settings |

---

## Database Schema

13 tables managed via Supabase with Row-Level Security:

| Table | Purpose |
|-------|---------|
| `profiles` | User accounts linked to Supabase Auth |
| `categories` | Hierarchical product categories (EN/AR) |
| `products` | Product catalog with bilingual content |
| `product_images` | Product photos with sort order |
| `product_variants` | Size/color variants with inventory |
| `addresses` | Customer shipping addresses |
| `coupons` | Discount codes |
| `orders` | Order records with shipping and payment info |
| `order_items` | Line items per order |
| `order_status_history` | Order status change audit log |
| `reviews` | Product reviews and ratings |
| `wishlist_items` | User wishlists |
| `site_settings` | Key-value store configuration |

---

## Getting Started

### Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project
- A [Stripe](https://stripe.com) account

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env.local` file in the project root:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Email (Resend)
RESEND_API_KEY=re_...
EMAIL_FROM=noreply@yourdomain.com
```

### 3. Set up the database

Run the SQL migration files in your Supabase SQL Editor in order:

1. `supabase/migrations/001_initial_schema.sql` — Tables and indexes
2. `supabase/migrations/002_rls_policies.sql` — Row-Level Security
3. `supabase/migrations/003_functions_triggers.sql` — Functions and triggers
4. `supabase/migrations/004_seed_data.sql` — Sample data

Or run the combined file: `supabase/full_migration.sql`

### 4. Create an admin user

1. Register a new account through the app
2. In Supabase SQL Editor, run:

```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'your-email@example.com';
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/en`.

### 6. Set up Stripe webhooks (for payment processing)

```bash
# Install Stripe CLI, then:
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copy the webhook signing secret into `STRIPE_WEBHOOK_SECRET`.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

---

## Audit & Fixes (Phase 6 — Polish)

A comprehensive audit was performed against Supabase/Postgres best practices, React/Next.js performance guidelines, and web accessibility standards. All findings were resolved:

### Supabase / PostgreSQL

- **RLS policy optimization** — Wrapped all `auth.uid()` calls in `(SELECT auth.uid())` across every RLS policy to ensure per-query (not per-row) evaluation, improving query performance 5–100x on large tables
- **SECURITY DEFINER hardening** — Added `SET search_path = ''` to all `SECURITY DEFINER` functions (`handle_new_user`, `check_variant_inventory`, `get_dashboard_stats`, `increment_coupon_usage`) to prevent search-path manipulation attacks
- **Missing indexes** — Added 6 indexes for FK columns and common query patterns:
  - `idx_order_history_changed_by`, `idx_orders_coupon`, `idx_reviews_order`, `idx_wishlist_product`
  - Partial indexes: `idx_orders_paid_created` (paid orders by date), `idx_products_active_created` (active products by date)
- **Atomic coupon increment** — Created `increment_coupon_usage()` SQL function to atomically increment `used_count` via `SET used_count = used_count + 1`, eliminating the read-modify-write race condition

### React / Next.js Performance

- **Stripe webhook N+1 fix** — Replaced per-item variant queries with a single batch fetch using `.in("id", variantIds)` and a `Map` for O(1) lookups; batch insert for order items
- **`optimizePackageImports`** — Added `lucide-react` to `next.config.js` experimental config to tree-shake barrel imports
- **Dynamic import for SalesChart** — Admin dashboard chart (Recharts) loaded via `next/dynamic` with `ssr: false` to reduce main bundle size
- **`React.cache()` deduplication** — Wrapped `getProductBySlug` with `cache()` to deduplicate calls between `generateMetadata` and page component
- **`next/image` migration** — Replaced all raw `<img>` tags with `<Image>` (with `fill`, `sizes`, `priority` where appropriate) across product detail, cart, checkout, product cards, and homepage

### Web Accessibility (WCAG 2.1)

- **Skip navigation** — Added a visible-on-focus "Skip to content" link in root layout with locale-aware text (English/Arabic)
- **ARIA attributes on forms** — All form inputs across Login, Register, and Checkout now include `aria-invalid`, `aria-describedby`, and `aria-required` attributes; error messages use `role="alert"`
- **Keyboard-accessible variant selector** — Replaced `<div>` variant options with a new `VariantSelector` client component using `<button>` elements with `role="radiogroup"` and `role="radio"`
- **Nested interactive elements** — Fixed all `<Link>` wrapping `<Button>` patterns across cart, products, homepage, and checkout using Radix `asChild` composition
- **Landmark and heading structure** — Added `<h1>` to products page, `<aside aria-label>` for filters, `<nav aria-label>` for pagination and footer, `aria-current="page"` on active nav links
- **Motion sensitivity** — Added global `prefers-reduced-motion: reduce` CSS rule and `motion-reduce:` Tailwind classes on all animated elements
- **Focus indicators** — Added `focus-visible:ring-2 focus-visible:ring-ring` to all interactive elements (links, cards, buttons) across all pages
- **Touch targets** — Increased cart quantity and remove button sizes to minimum 36px (`h-9 w-9`)
- **Internationalized ARIA labels** — All `aria-label` attributes on icon buttons (password toggle, menu, wishlist, quantity controls) provide Arabic translations when `locale === "ar"`

---

## License

MIT
