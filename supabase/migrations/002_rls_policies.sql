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
-- Uses SET search_path for SECURITY DEFINER hardening
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = (SELECT auth.uid()) AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE
   SET search_path = '';

-- ============================================================
-- PROFILES policies
-- (SELECT auth.uid()) wraps auth.uid() so it evaluates once per query
-- ============================================================
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING ((SELECT auth.uid()) = id OR public.is_admin());

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING ((SELECT auth.uid()) = id OR public.is_admin());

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
  FOR SELECT USING ((SELECT auth.uid()) = user_id OR public.is_admin());

CREATE POLICY "addresses_insert_own" ON public.addresses
  FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "addresses_update_own" ON public.addresses
  FOR UPDATE USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "addresses_delete_own" ON public.addresses
  FOR DELETE USING ((SELECT auth.uid()) = user_id);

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
  FOR SELECT USING ((SELECT auth.uid()) = user_id OR public.is_admin());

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
      WHERE o.id = order_items.order_id AND (o.user_id = (SELECT auth.uid()) OR public.is_admin())
    )
  );

-- ============================================================
-- ORDER STATUS HISTORY policies
-- ============================================================
CREATE POLICY "order_history_select_own" ON public.order_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_status_history.order_id AND (o.user_id = (SELECT auth.uid()) OR public.is_admin())
    )
  );

CREATE POLICY "order_history_insert_admin" ON public.order_status_history
  FOR INSERT WITH CHECK (public.is_admin());

-- ============================================================
-- REVIEWS policies
-- ============================================================
CREATE POLICY "reviews_select_approved" ON public.reviews
  FOR SELECT USING (is_approved = TRUE OR (SELECT auth.uid()) = user_id OR public.is_admin());

CREATE POLICY "reviews_insert_auth" ON public.reviews
  FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "reviews_update_admin" ON public.reviews
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "reviews_delete_admin" ON public.reviews
  FOR DELETE USING (public.is_admin() OR (SELECT auth.uid()) = user_id);

-- ============================================================
-- WISHLIST ITEMS policies
-- ============================================================
CREATE POLICY "wishlist_all_own" ON public.wishlist_items
  FOR ALL USING ((SELECT auth.uid()) = user_id);

-- ============================================================
-- SITE SETTINGS policies (public read, admin write)
-- ============================================================
CREATE POLICY "settings_select_all" ON public.site_settings
  FOR SELECT USING (TRUE);

CREATE POLICY "settings_write_admin" ON public.site_settings
  FOR ALL USING (public.is_admin());
