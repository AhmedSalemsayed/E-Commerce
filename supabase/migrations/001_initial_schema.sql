-- ============================================================
-- 001_initial_schema.sql
-- Full e-commerce database schema
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- PROFILES
-- ============================================================
CREATE TABLE public.profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email           TEXT NOT NULL,
  full_name       TEXT,
  avatar_url      TEXT,
  phone           TEXT,
  role            TEXT NOT NULL DEFAULT 'customer'
                  CHECK (role IN ('customer', 'admin')),
  preferred_locale TEXT DEFAULT 'en',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- CATEGORIES
-- ============================================================
CREATE TABLE public.categories (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en         TEXT NOT NULL,
  name_ar         TEXT NOT NULL,
  slug            TEXT NOT NULL UNIQUE,
  description_en  TEXT,
  description_ar  TEXT,
  image_url       TEXT,
  parent_id       UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  sort_order      INT NOT NULL DEFAULT 0,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_categories_parent ON public.categories(parent_id);
CREATE INDEX idx_categories_slug   ON public.categories(slug);
CREATE INDEX idx_categories_active ON public.categories(is_active);

-- ============================================================
-- PRODUCTS
-- ============================================================
CREATE TABLE public.products (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en           TEXT NOT NULL,
  name_ar           TEXT NOT NULL,
  slug              TEXT NOT NULL UNIQUE,
  description_en    TEXT,
  description_ar    TEXT,
  short_desc_en     TEXT,
  short_desc_ar     TEXT,
  category_id       UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  base_price        NUMERIC(10,2) NOT NULL,
  compare_at_price  NUMERIC(10,2),
  cost_per_item     NUMERIC(10,2),
  sku               TEXT UNIQUE,
  barcode           TEXT,
  track_inventory   BOOLEAN NOT NULL DEFAULT TRUE,
  weight            NUMERIC(8,3),
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured       BOOLEAN NOT NULL DEFAULT FALSE,
  meta_title_en     TEXT,
  meta_title_ar     TEXT,
  meta_desc_en      TEXT,
  meta_desc_ar      TEXT,
  tags              TEXT[],
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_category ON public.products(category_id);
CREATE INDEX idx_products_slug     ON public.products(slug);
CREATE INDEX idx_products_active   ON public.products(is_active);
CREATE INDEX idx_products_featured ON public.products(is_featured);
CREATE INDEX idx_products_tags     ON public.products USING GIN(tags);
CREATE INDEX idx_products_created  ON public.products(created_at DESC);
CREATE INDEX idx_products_price    ON public.products(base_price);
CREATE INDEX idx_products_active_created ON public.products(created_at DESC) WHERE is_active = TRUE;

-- Full-text search index (English)
CREATE INDEX idx_products_fts_en ON public.products
  USING GIN(
    to_tsvector('english', COALESCE(name_en, '') || ' ' || COALESCE(description_en, '') || ' ' || COALESCE(short_desc_en, ''))
  );

-- Full-text search index (simple, works for Arabic and general)
CREATE INDEX idx_products_fts_simple ON public.products
  USING GIN(
    to_tsvector('simple', COALESCE(name_en, '') || ' ' || COALESCE(name_ar, '') || ' ' || COALESCE(description_en, '') || ' ' || COALESCE(description_ar, ''))
  );

-- ============================================================
-- PRODUCT IMAGES
-- ============================================================
CREATE TABLE public.product_images (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  alt_en      TEXT,
  alt_ar      TEXT,
  sort_order  INT NOT NULL DEFAULT 0,
  is_primary  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_product_images_product ON public.product_images(product_id);
CREATE INDEX idx_product_images_primary ON public.product_images(product_id, is_primary);

-- ============================================================
-- PRODUCT VARIANTS
-- ============================================================
CREATE TABLE public.product_variants (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id        UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  option1_name      TEXT,
  option1_value     TEXT,
  option2_name      TEXT,
  option2_value     TEXT,
  option3_name      TEXT,
  option3_value     TEXT,
  sku               TEXT,
  price             NUMERIC(10,2),
  compare_at_price  NUMERIC(10,2),
  inventory_qty     INT NOT NULL DEFAULT 0,
  image_url         TEXT,
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_variants_product ON public.product_variants(product_id);
CREATE INDEX idx_variants_active  ON public.product_variants(product_id, is_active);

-- ============================================================
-- ADDRESSES
-- ============================================================
CREATE TABLE public.addresses (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  full_name     TEXT NOT NULL,
  phone         TEXT,
  line1         TEXT NOT NULL,
  line2         TEXT,
  city          TEXT NOT NULL,
  state         TEXT,
  postal_code   TEXT,
  country       TEXT NOT NULL DEFAULT 'SA',
  is_default    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_addresses_user ON public.addresses(user_id);

-- ============================================================
-- COUPONS
-- ============================================================
CREATE TABLE public.coupons (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code            TEXT NOT NULL UNIQUE,
  description_en  TEXT,
  description_ar  TEXT,
  discount_type   TEXT NOT NULL
                  CHECK (discount_type IN ('percentage', 'fixed_amount', 'free_shipping')),
  discount_value  NUMERIC(10,2) NOT NULL,
  minimum_amount  NUMERIC(10,2),
  maximum_uses    INT,
  used_count      INT NOT NULL DEFAULT 0,
  expires_at      TIMESTAMPTZ,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_coupons_code   ON public.coupons(code);
CREATE INDEX idx_coupons_active ON public.coupons(is_active);

-- ============================================================
-- ORDER NUMBER SEQUENCE
-- ============================================================
CREATE SEQUENCE IF NOT EXISTS order_number_seq START 1000;

-- ============================================================
-- ORDERS
-- ============================================================
CREATE TABLE public.orders (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number                TEXT NOT NULL UNIQUE DEFAULT ('ORD-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(nextval('order_number_seq')::TEXT, 5, '0')),
  user_id                     UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  guest_email                 TEXT,
  status                      TEXT NOT NULL DEFAULT 'pending'
                              CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  payment_status              TEXT NOT NULL DEFAULT 'unpaid'
                              CHECK (payment_status IN ('unpaid', 'paid', 'partially_refunded', 'fully_refunded')),
  stripe_payment_intent_id    TEXT UNIQUE,
  stripe_session_id           TEXT,
  subtotal                    NUMERIC(10,2) NOT NULL,
  discount_amount             NUMERIC(10,2) NOT NULL DEFAULT 0,
  shipping_amount             NUMERIC(10,2) NOT NULL DEFAULT 0,
  tax_amount                  NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_amount                NUMERIC(10,2) NOT NULL,
  currency                    TEXT NOT NULL DEFAULT 'SAR',
  coupon_id                   UUID REFERENCES public.coupons(id),
  coupon_code                 TEXT,
  shipping_name               TEXT NOT NULL,
  shipping_phone              TEXT,
  shipping_line1              TEXT NOT NULL,
  shipping_line2              TEXT,
  shipping_city               TEXT NOT NULL,
  shipping_state              TEXT,
  shipping_postal             TEXT,
  shipping_country            TEXT NOT NULL,
  tracking_number             TEXT,
  shipped_at                  TIMESTAMPTZ,
  delivered_at                TIMESTAMPTZ,
  notes                       TEXT,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_user           ON public.orders(user_id);
CREATE INDEX idx_orders_status         ON public.orders(status);
CREATE INDEX idx_orders_payment_status ON public.orders(payment_status);
CREATE INDEX idx_orders_payment_intent ON public.orders(stripe_payment_intent_id);
CREATE INDEX idx_orders_session        ON public.orders(stripe_session_id);
CREATE INDEX idx_orders_number         ON public.orders(order_number);
CREATE INDEX idx_orders_created        ON public.orders(created_at DESC);
CREATE INDEX idx_orders_coupon         ON public.orders(coupon_id);
CREATE INDEX idx_orders_paid_created   ON public.orders(created_at DESC) WHERE payment_status = 'paid';

-- ============================================================
-- ORDER ITEMS
-- ============================================================
CREATE TABLE public.order_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id          UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id        UUID REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id        UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  product_name_en   TEXT NOT NULL,
  product_name_ar   TEXT NOT NULL,
  variant_title     TEXT,
  sku               TEXT,
  image_url         TEXT,
  unit_price        NUMERIC(10,2) NOT NULL,
  quantity          INT NOT NULL,
  total_price       NUMERIC(10,2) NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_order_items_order   ON public.order_items(order_id);
CREATE INDEX idx_order_items_product ON public.order_items(product_id);
CREATE INDEX idx_order_items_variant ON public.order_items(variant_id);

-- ============================================================
-- ORDER STATUS HISTORY (Audit log)
-- ============================================================
CREATE TABLE public.order_status_history (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status   TEXT NOT NULL,
  note        TEXT,
  changed_by  UUID REFERENCES public.profiles(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_order_history_order ON public.order_status_history(order_id);
CREATE INDEX idx_order_history_changed_by ON public.order_status_history(changed_by);

-- ============================================================
-- REVIEWS
-- ============================================================
CREATE TABLE public.reviews (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  order_id    UUID REFERENCES public.orders(id),
  rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title       TEXT,
  body        TEXT,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_id, user_id)
);

CREATE INDEX idx_reviews_product  ON public.reviews(product_id);
CREATE INDEX idx_reviews_user     ON public.reviews(user_id);
CREATE INDEX idx_reviews_approved ON public.reviews(product_id, is_approved);
CREATE INDEX idx_reviews_order   ON public.reviews(order_id);

-- ============================================================
-- WISHLIST ITEMS
-- ============================================================
CREATE TABLE public.wishlist_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id  UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, product_id)
);

CREATE INDEX idx_wishlist_user    ON public.wishlist_items(user_id);
CREATE INDEX idx_wishlist_product ON public.wishlist_items(product_id);

-- ============================================================
-- SITE SETTINGS (Key-value store for store configuration)
-- ============================================================
CREATE TABLE public.site_settings (
  key         TEXT PRIMARY KEY,
  value       JSONB NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Default settings
INSERT INTO public.site_settings (key, value) VALUES
  ('store_name', '"My Store"'),
  ('store_name_ar', '"متجري"'),
  ('currency', '"SAR"'),
  ('tax_rate', '0.15'),
  ('logo_url', '"null"'),
  ('social_links', '{"instagram": "", "twitter": "", "facebook": "", "tiktok": ""}'),
  ('shipping_rates', '[{"name": "Standard", "name_ar": "شحن عادي", "price": 15, "free_above": 200}]'),
  ('contact_email', '"support@mystore.com"'),
  ('contact_phone', '""'),
  ('address', '""');
