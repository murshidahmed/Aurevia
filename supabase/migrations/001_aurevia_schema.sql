-- AUREVIA Non-Destructive Supabase Schema & Migration Script
-- Safe to run on an existing project without dropping or destroying product data.

-- 1. Products Table (Create if missing)
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  notes TEXT,
  product_type TEXT NOT NULL DEFAULT 'full_bottle',
  category TEXT NOT NULL DEFAULT 'Unisex',
  image_url TEXT NOT NULL DEFAULT '',
  bottle_size TEXT,
  price NUMERIC NOT NULL DEFAULT 0,
  offer_price NUMERIC,
  offer_label TEXT,
  decant_sizes JSONB NOT NULL DEFAULT '[]'::jsonb,
  included_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_quantity TEXT,
  original_combined_price NUMERIC,
  in_stock BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Non-destructive column additions for existing tables
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS product_type TEXT NOT NULL DEFAULT 'full_bottle';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS bottle_size TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS offer_price NUMERIC;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS offer_label TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS decant_sizes JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS included_items JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS total_quantity TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS original_combined_price NUMERIC;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS in_stock BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- Ensure constraints match the three formats and four categories cleanly
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_product_type_check;
ALTER TABLE public.products
  ADD CONSTRAINT products_product_type_check
  CHECK (product_type IN ('decant', 'full_bottle', 'combo'));

ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_category_check;
ALTER TABLE public.products
  ADD CONSTRAINT products_category_check
  CHECK (category IN ('Men', 'Women', 'Unisex', 'Combo Packs'));

-- 3. Store Settings Table
CREATE TABLE IF NOT EXISTS public.store_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  whatsapp_number TEXT NOT NULL DEFAULT '94770000000',
  announcement_enabled BOOLEAN NOT NULL DEFAULT true,
  announcement_text TEXT NOT NULL DEFAULT 'Complimentary gift wrapping on all Combo Packs · Direct WhatsApp Fragrance Concierge',
  promotional_message TEXT NOT NULL DEFAULT 'Explore 5ml, 8ml & 10ml original glass decants alongside signature full bottles.',
  contact_email TEXT,
  store_location TEXT,
  instagram_url TEXT,
  facebook_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.store_settings (id)
VALUES ('default')
ON CONFLICT (id) DO NOTHING;

-- 4. Row Level Security (RLS)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

-- Public read access for storefront visitors
DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read store settings" ON public.store_settings;
CREATE POLICY "Public read store settings"
  ON public.store_settings FOR SELECT
  TO anon, authenticated
  USING (true);

-- Authenticated admin write access
DROP POLICY IF EXISTS "Authenticated insert products" ON public.products;
CREATE POLICY "Authenticated insert products"
  ON public.products FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated update products" ON public.products;
CREATE POLICY "Authenticated update products"
  ON public.products FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated delete products" ON public.products;
CREATE POLICY "Authenticated delete products"
  ON public.products FOR DELETE
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated manage store settings" ON public.store_settings;
CREATE POLICY "Authenticated manage store settings"
  ON public.store_settings FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 5. Storage Bucket for Product Images
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read product images" ON storage.objects;
CREATE POLICY "Public read product images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Authenticated upload product images" ON storage.objects;
CREATE POLICY "Authenticated upload product images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Authenticated delete product images" ON storage.objects;
CREATE POLICY "Authenticated delete product images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'product-images');
