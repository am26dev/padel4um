-- Migration: Ativar RLS nas tabelas públicas que estavam sem proteção

DO $$ BEGIN
  -- product_web
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'product_web') THEN
    CREATE TABLE IF NOT EXISTS public.product_web (
      vendus_reference TEXT PRIMARY KEY,
      display_name TEXT,
      web_category TEXT,
      gender TEXT DEFAULT 'unisex',
      sizes JSONB DEFAULT '[]',
      colors JSONB DEFAULT '[]',
      badge TEXT,
      description TEXT,
      specs JSONB DEFAULT '{}',
      featured BOOLEAN DEFAULT false,
      is_new BOOLEAN DEFAULT false,
      visible BOOLEAN DEFAULT false,
      sort_order INTEGER DEFAULT 0
    );
  END IF;
END $$;

ALTER TABLE public.product_web ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'product_web' AND policyname = 'product_web_select_public') THEN
    CREATE POLICY "product_web_select_public" ON public.product_web
      FOR SELECT USING (visible = true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'product_web' AND policyname = 'product_web_all_service') THEN
    CREATE POLICY "product_web_all_service" ON public.product_web
      FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
END $$;

-- product_image
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'product_image') THEN
    CREATE TABLE IF NOT EXISTS public.product_image (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      vendus_reference TEXT NOT NULL,
      url TEXT NOT NULL,
      position INTEGER DEFAULT 0
    );
  END IF;
END $$;

ALTER TABLE public.product_image ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'product_image' AND policyname = 'product_image_select_public') THEN
    CREATE POLICY "product_image_select_public" ON public.product_image
      FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'product_image' AND policyname = 'product_image_all_service') THEN
    CREATE POLICY "product_image_all_service" ON public.product_image
      FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
END $$;

-- web_category
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'web_category') THEN
    CREATE TABLE IF NOT EXISTS public.web_category (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0
    );
  END IF;
END $$;

ALTER TABLE public.web_category ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'web_category' AND policyname = 'web_category_select_public') THEN
    CREATE POLICY "web_category_select_public" ON public.web_category
      FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'web_category' AND policyname = 'web_category_all_service') THEN
    CREATE POLICY "web_category_all_service" ON public.web_category
      FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
END $$;

-- vendus_category
ALTER TABLE public.vendus_category ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'vendus_category' AND policyname = 'vendus_category_select_public') THEN
    CREATE POLICY "vendus_category_select_public" ON public.vendus_category
      FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'vendus_category' AND policyname = 'vendus_category_all_service') THEN
    CREATE POLICY "vendus_category_all_service" ON public.vendus_category
      FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
END $$;
