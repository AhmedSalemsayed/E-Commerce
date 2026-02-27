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
-- SET search_path for SECURITY DEFINER hardening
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
$$ LANGUAGE plpgsql SECURITY DEFINER
   SET search_path = '';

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
-- SET search_path for SECURITY DEFINER hardening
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
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE
   SET search_path = '';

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
-- SET search_path for SECURITY DEFINER hardening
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
$$ LANGUAGE sql SECURITY DEFINER STABLE
   SET search_path = '';

-- ============================================================
-- Atomic coupon usage increment (avoids read-modify-write race)
-- ============================================================
CREATE OR REPLACE FUNCTION public.increment_coupon_usage(p_coupon_id UUID)
RETURNS VOID AS $$
  UPDATE public.coupons
  SET used_count = used_count + 1
  WHERE id = p_coupon_id;
$$ LANGUAGE sql SECURITY DEFINER
   SET search_path = '';
