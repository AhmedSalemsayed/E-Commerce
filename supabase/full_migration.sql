-- ============================================================
-- FULL E-COMMERCE DATABASE MIGRATION
-- Run this entire script in the Supabase SQL Editor
-- Dashboard: https://supabase.com/dashboard → SQL Editor
-- ============================================================


-- ======================== FILE 1: SCHEMA ========================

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

CREATE INDEX idx_wishlist_user ON public.wishlist_items(user_id);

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


-- ======================== FILE 2: RLS POLICIES ========================

-- ============================================================
-- 002_rls_policies.sql
-- Row Level Security policies for all tables
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings    ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- Helper function: check if user is admin
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- PROFILES policies
-- ============================================================
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- ============================================================
-- CATEGORIES policies (public read, admin write)
-- ============================================================
CREATE POLICY "categories_select_all" ON public.categories
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "categories_insert_admin" ON public.categories
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "categories_update_admin" ON public.categories
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "categories_delete_admin" ON public.categories
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- PRODUCTS policies (public read active, admin full access)
-- ============================================================
CREATE POLICY "products_select_public" ON public.products
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "products_insert_admin" ON public.products
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "products_update_admin" ON public.products
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "products_delete_admin" ON public.products
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- PRODUCT IMAGES policies
-- ============================================================
CREATE POLICY "product_images_select_public" ON public.product_images
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_images.product_id AND (p.is_active = TRUE OR public.is_admin())
    )
  );

CREATE POLICY "product_images_write_admin" ON public.product_images
  FOR ALL USING (public.is_admin());

-- ============================================================
-- PRODUCT VARIANTS policies
-- ============================================================
CREATE POLICY "variants_select_public" ON public.product_variants
  FOR SELECT USING (
    is_active = TRUE OR public.is_admin()
  );

CREATE POLICY "variants_write_admin" ON public.product_variants
  FOR ALL USING (public.is_admin());

-- ============================================================
-- ADDRESSES policies (own rows only)
-- ============================================================
CREATE POLICY "addresses_select_own" ON public.addresses
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "addresses_insert_own" ON public.addresses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "addresses_update_own" ON public.addresses
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "addresses_delete_own" ON public.addresses
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================
-- COUPONS policies (admin manages, authenticated can read active)
-- ============================================================
CREATE POLICY "coupons_select_active" ON public.coupons
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "coupons_write_admin" ON public.coupons
  FOR ALL USING (public.is_admin());

-- ============================================================
-- ORDERS policies
-- ============================================================
CREATE POLICY "orders_select_own" ON public.orders
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- Orders are inserted via service-role (webhook) — anon/auth users cannot insert directly
-- This policy allows the service role to bypass RLS entirely

CREATE POLICY "orders_update_admin" ON public.orders
  FOR UPDATE USING (public.is_admin());

-- ============================================================
-- ORDER ITEMS policies
-- ============================================================
CREATE POLICY "order_items_select_own" ON public.order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND (o.user_id = auth.uid() OR public.is_admin())
    )
  );

-- ============================================================
-- ORDER STATUS HISTORY policies
-- ============================================================
CREATE POLICY "order_history_select_own" ON public.order_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_status_history.order_id AND (o.user_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "order_history_insert_admin" ON public.order_status_history
  FOR INSERT WITH CHECK (public.is_admin());

-- ============================================================
-- REVIEWS policies
-- ============================================================
CREATE POLICY "reviews_select_approved" ON public.reviews
  FOR SELECT USING (is_approved = TRUE OR auth.uid() = user_id OR public.is_admin());

CREATE POLICY "reviews_insert_auth" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "reviews_update_admin" ON public.reviews
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "reviews_delete_admin" ON public.reviews
  FOR DELETE USING (public.is_admin() OR auth.uid() = user_id);

-- ============================================================
-- WISHLIST ITEMS policies
-- ============================================================
CREATE POLICY "wishlist_all_own" ON public.wishlist_items
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- SITE SETTINGS policies (public read, admin write)
-- ============================================================
CREATE POLICY "settings_select_all" ON public.site_settings
  FOR SELECT USING (TRUE);

CREATE POLICY "settings_write_admin" ON public.site_settings
  FOR ALL USING (public.is_admin());


-- ======================== FILE 3: FUNCTIONS & TRIGGERS ========================

-- ============================================================
-- 003_functions_triggers.sql
-- Database functions and triggers
-- ============================================================

-- ============================================================
-- updated_at trigger function
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_categories
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_products
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_variants
  BEFORE UPDATE ON public.product_variants
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_addresses
  BEFORE UPDATE ON public.addresses
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_orders
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- Auto-create profile on auth.users insert
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- Ensure only one default address per user
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_default_address()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_default = TRUE THEN
    UPDATE public.addresses
    SET is_default = FALSE
    WHERE user_id = NEW.user_id AND id != NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER ensure_single_default_address
  AFTER INSERT OR UPDATE OF is_default ON public.addresses
  FOR EACH ROW
  WHEN (NEW.is_default = TRUE)
  EXECUTE FUNCTION public.handle_default_address();

-- ============================================================
-- Inventory check before order item insert
-- (Soft check — actual decrement happens in webhook handler)
-- ============================================================
CREATE OR REPLACE FUNCTION public.check_variant_inventory(
  p_variant_id UUID,
  p_quantity INT
)
RETURNS BOOLEAN AS $$
DECLARE
  v_qty INT;
  v_track BOOLEAN;
BEGIN
  SELECT pv.inventory_qty, p.track_inventory
  INTO v_qty, v_track
  FROM public.product_variants pv
  JOIN public.products p ON p.id = pv.product_id
  WHERE pv.id = p_variant_id;

  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  IF NOT v_track THEN
    RETURN TRUE;
  END IF;

  RETURN v_qty >= p_quantity;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ============================================================
-- Get product rating summary
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_product_rating(p_product_id UUID)
RETURNS TABLE(avg_rating NUMERIC, review_count BIGINT) AS $$
  SELECT
    ROUND(AVG(rating)::NUMERIC, 1) AS avg_rating,
    COUNT(*) AS review_count
  FROM public.reviews
  WHERE product_id = p_product_id AND is_approved = TRUE;
$$ LANGUAGE sql STABLE;

-- ============================================================
-- Search products with full-text and partial match
-- ============================================================
CREATE OR REPLACE FUNCTION public.search_products(
  search_query TEXT,
  p_locale TEXT DEFAULT 'en',
  p_limit INT DEFAULT 20,
  p_offset INT DEFAULT 0
)
RETURNS TABLE(
  id UUID,
  name_en TEXT,
  name_ar TEXT,
  slug TEXT,
  base_price NUMERIC,
  compare_at_price NUMERIC,
  is_active BOOLEAN,
  is_featured BOOLEAN,
  rank REAL
) AS $$
DECLARE
  ts_query tsquery;
BEGIN
  -- Build tsquery from search string
  ts_query := plainto_tsquery('simple', search_query);

  RETURN QUERY
  SELECT
    p.id,
    p.name_en,
    p.name_ar,
    p.slug,
    p.base_price,
    p.compare_at_price,
    p.is_active,
    p.is_featured,
    ts_rank(
      to_tsvector('simple', COALESCE(p.name_en, '') || ' ' || COALESCE(p.name_ar, '') || ' ' || COALESCE(p.description_en, '') || ' ' || COALESCE(p.description_ar, '')),
      ts_query
    ) AS rank
  FROM public.products p
  WHERE
    p.is_active = TRUE
    AND (
      to_tsvector('simple', COALESCE(p.name_en, '') || ' ' || COALESCE(p.name_ar, '') || ' ' || COALESCE(p.description_en, '') || ' ' || COALESCE(p.description_ar, '')) @@ ts_query
      OR p.name_en ILIKE '%' || search_query || '%'
      OR p.name_ar LIKE '%' || search_query || '%'
      OR p.tags @> ARRAY[search_query]
    )
  ORDER BY rank DESC, p.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================
-- Admin: Get dashboard stats
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_dashboard_stats()
RETURNS TABLE(
  revenue_today     NUMERIC,
  orders_30d        BIGINT,
  new_customers_30d BIGINT,
  avg_order_value   NUMERIC
) AS $$
  SELECT
    COALESCE(SUM(total_amount) FILTER (WHERE created_at >= CURRENT_DATE), 0) AS revenue_today,
    COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') AS orders_30d,
    (
      SELECT COUNT(DISTINCT user_id)
      FROM public.orders
      WHERE created_at >= NOW() - INTERVAL '30 days'
        AND user_id IS NOT NULL
    ) AS new_customers_30d,
    COALESCE(AVG(total_amount) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days'), 0) AS avg_order_value
  FROM public.orders
  WHERE payment_status = 'paid';
$$ LANGUAGE sql SECURITY DEFINER STABLE;


-- ======================== FILE 4: SEED DATA ========================

-- ============================================================
-- 004_seed_data.sql
-- Sample categories, products, and admin user setup
-- Run this after creating your first user in Auth
-- ============================================================

-- ============================================================
-- Sample Categories
-- ============================================================
INSERT INTO public.categories (id, name_en, name_ar, slug, description_en, description_ar, sort_order, is_active) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Men', 'رجال', 'men', 'Men''s clothing and accessories', 'ملابس وإكسسوارات الرجال', 1, TRUE),
  ('a1000000-0000-0000-0000-000000000002', 'Women', 'نساء', 'women', 'Women''s clothing and accessories', 'ملابس وإكسسوارات النساء', 2, TRUE),
  ('a1000000-0000-0000-0000-000000000003', 'Kids', 'أطفال', 'kids', 'Children''s clothing', 'ملابس الأطفال', 3, TRUE),
  ('a1000000-0000-0000-0000-000000000004', 'Sale', 'تخفيضات', 'sale', 'Sale items', 'عروض وتخفيضات', 4, TRUE);

-- Subcategories for Men
INSERT INTO public.categories (name_en, name_ar, slug, parent_id, sort_order, is_active) VALUES
  ('T-Shirts', 'تيشيرتات', 'men-t-shirts', 'a1000000-0000-0000-0000-000000000001', 1, TRUE),
  ('Pants', 'بنطلونات', 'men-pants', 'a1000000-0000-0000-0000-000000000001', 2, TRUE),
  ('Shoes', 'أحذية', 'men-shoes', 'a1000000-0000-0000-0000-000000000001', 3, TRUE);

-- Subcategories for Women
INSERT INTO public.categories (name_en, name_ar, slug, parent_id, sort_order, is_active) VALUES
  ('Dresses', 'فساتين', 'women-dresses', 'a1000000-0000-0000-0000-000000000002', 1, TRUE),
  ('Tops', 'بلوزات', 'women-tops', 'a1000000-0000-0000-0000-000000000002', 2, TRUE),
  ('Shoes', 'أحذية', 'women-shoes', 'a1000000-0000-0000-0000-000000000002', 3, TRUE);

-- ============================================================
-- Sample Products
-- ============================================================
INSERT INTO public.products (name_en, name_ar, slug, description_en, description_ar, short_desc_en, short_desc_ar, category_id, base_price, compare_at_price, sku, is_active, is_featured, tags) VALUES
  (
    'Classic White T-Shirt',
    'تيشيرت أبيض كلاسيكي',
    'classic-white-t-shirt',
    'A timeless classic white t-shirt made from 100% premium cotton. Perfect for any casual occasion.',
    'تيشيرت أبيض كلاسيكي مصنوع من قطن ممتاز 100٪. مثالي لأي مناسبة غير رسمية.',
    'Premium 100% cotton classic tee',
    'قطن ممتاز 100٪',
    (SELECT id FROM public.categories WHERE slug = 'men-t-shirts'),
    89.00, 120.00, 'TS-WHT-001', TRUE, TRUE,
    ARRAY['t-shirt', 'men', 'classic', 'cotton']
  ),
  (
    'Black Slim Fit Pants',
    'بنطلون أسود سليم فيت',
    'black-slim-fit-pants',
    'Stylish black slim fit pants crafted from high-quality fabric. Versatile for both casual and semi-formal wear.',
    'بنطلون أسود سليم فيت مصنوع من قماش عالي الجودة. متعدد الاستخدامات للارتداء غير الرسمي وشبه الرسمي.',
    'High-quality slim fit black pants',
    'بنطلون أسود سليم فيت عالي الجودة',
    (SELECT id FROM public.categories WHERE slug = 'men-pants'),
    189.00, NULL, 'PT-BLK-001', TRUE, FALSE,
    ARRAY['pants', 'men', 'slim-fit', 'black']
  ),
  (
    'Floral Summer Dress',
    'فستان صيفي زهري',
    'floral-summer-dress',
    'A beautiful floral summer dress perfect for warm days. Lightweight and breathable fabric.',
    'فستان صيفي جميل بنقشة زهرية مثالي للأيام الدافئة. قماش خفيف وقابل للتنفس.',
    'Beautiful lightweight floral dress',
    'فستان زهري خفيف وجميل',
    (SELECT id FROM public.categories WHERE slug = 'women-dresses'),
    249.00, 320.00, 'DR-FLR-001', TRUE, TRUE,
    ARRAY['dress', 'women', 'summer', 'floral']
  ),
  (
    'White Sneakers',
    'حذاء رياضي أبيض',
    'white-sneakers',
    'Clean and versatile white sneakers that pair well with any outfit. Comfortable all-day wear.',
    'حذاء رياضي أبيض نظيف ومتعدد الاستخدامات يتناسب مع أي ملبس. مريح للارتداء طوال اليوم.',
    'Versatile everyday white sneakers',
    'حذاء رياضي أبيض للاستخدام اليومي',
    (SELECT id FROM public.categories WHERE slug = 'men-shoes'),
    299.00, NULL, 'SH-WHT-001', TRUE, TRUE,
    ARRAY['shoes', 'men', 'sneakers', 'white']
  );

-- ============================================================
-- Sample Product Variants (for Classic White T-Shirt)
-- ============================================================
INSERT INTO public.product_variants (product_id, title, option1_name, option1_value, sku, inventory_qty, is_active)
SELECT
  p.id,
  'Size: S',
  'Size', 'S',
  'TS-WHT-001-S',
  15,
  TRUE
FROM public.products p WHERE p.slug = 'classic-white-t-shirt'
UNION ALL
SELECT p.id, 'Size: M', 'Size', 'M', 'TS-WHT-001-M', 25, TRUE FROM public.products p WHERE p.slug = 'classic-white-t-shirt'
UNION ALL
SELECT p.id, 'Size: L', 'Size', 'L', 'TS-WHT-001-L', 20, TRUE FROM public.products p WHERE p.slug = 'classic-white-t-shirt'
UNION ALL
SELECT p.id, 'Size: XL', 'Size', 'XL', 'TS-WHT-001-XL', 10, TRUE FROM public.products p WHERE p.slug = 'classic-white-t-shirt';

-- Variants for Black Slim Fit Pants
INSERT INTO public.product_variants (product_id, title, option1_name, option1_value, sku, inventory_qty, is_active)
SELECT p.id, 'Size: 30', 'Size', '30', 'PT-BLK-001-30', 8, TRUE FROM public.products p WHERE p.slug = 'black-slim-fit-pants'
UNION ALL
SELECT p.id, 'Size: 32', 'Size', '32', 'PT-BLK-001-32', 12, TRUE FROM public.products p WHERE p.slug = 'black-slim-fit-pants'
UNION ALL
SELECT p.id, 'Size: 34', 'Size', '34', 'PT-BLK-001-34', 10, TRUE FROM public.products p WHERE p.slug = 'black-slim-fit-pants'
UNION ALL
SELECT p.id, 'Size: 36', 'Size', '36', 'PT-BLK-001-36', 6, TRUE FROM public.products p WHERE p.slug = 'black-slim-fit-pants';

-- Variants for Floral Summer Dress
INSERT INTO public.product_variants (product_id, title, option1_name, option1_value, sku, inventory_qty, is_active)
SELECT p.id, 'Size: XS', 'Size', 'XS', 'DR-FLR-001-XS', 5, TRUE FROM public.products p WHERE p.slug = 'floral-summer-dress'
UNION ALL
SELECT p.id, 'Size: S', 'Size', 'S', 'DR-FLR-001-S', 10, TRUE FROM public.products p WHERE p.slug = 'floral-summer-dress'
UNION ALL
SELECT p.id, 'Size: M', 'Size', 'M', 'DR-FLR-001-M', 12, TRUE FROM public.products p WHERE p.slug = 'floral-summer-dress'
UNION ALL
SELECT p.id, 'Size: L', 'Size', 'L', 'DR-FLR-001-L', 8, TRUE FROM public.products p WHERE p.slug = 'floral-summer-dress';

-- Variants for White Sneakers
INSERT INTO public.product_variants (product_id, title, option1_name, option1_value, sku, inventory_qty, is_active)
SELECT p.id, 'Size: 40', 'Size', '40', 'SH-WHT-001-40', 5, TRUE FROM public.products p WHERE p.slug = 'white-sneakers'
UNION ALL
SELECT p.id, 'Size: 41', 'Size', '41', 'SH-WHT-001-41', 8, TRUE FROM public.products p WHERE p.slug = 'white-sneakers'
UNION ALL
SELECT p.id, 'Size: 42', 'Size', '42', 'SH-WHT-001-42', 10, TRUE FROM public.products p WHERE p.slug = 'white-sneakers'
UNION ALL
SELECT p.id, 'Size: 43', 'Size', '43', 'SH-WHT-001-43', 7, TRUE FROM public.products p WHERE p.slug = 'white-sneakers'
UNION ALL
SELECT p.id, 'Size: 44', 'Size', '44', 'SH-WHT-001-44', 4, TRUE FROM public.products p WHERE p.slug = 'white-sneakers';

-- ============================================================
-- Sample Coupon
-- ============================================================
INSERT INTO public.coupons (code, description_en, description_ar, discount_type, discount_value, minimum_amount, maximum_uses, is_active) VALUES
  ('WELCOME10', '10% off your first order', 'خصم 10٪ على طلبك الأول', 'percentage', 10, 100, 1000, TRUE),
  ('SAVE50', 'SAR 50 off orders above SAR 300', 'خصم 50 ريال على الطلبات فوق 300 ريال', 'fixed_amount', 50, 300, 500, TRUE),
  ('FREESHIP', 'Free shipping on your order', 'شحن مجاني على طلبك', 'free_shipping', 0, 0, NULL, TRUE);

-- ============================================================
-- NOTE: To make a user an admin, run:
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'your-email@example.com';
-- ============================================================
