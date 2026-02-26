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
