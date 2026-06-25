-- Migration: Criar tabela product (espelho Vendus)
-- Executar no SQL Editor do Supabase Dashboard

CREATE TABLE IF NOT EXISTS public.product (
  reference TEXT PRIMARY KEY,
  vendus_id TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL DEFAULT '',
  price DOUBLE PRECISION NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  category_id TEXT NOT NULL DEFAULT '',
  type_id TEXT NOT NULL DEFAULT 'P',
  stock_control INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'on',
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.product ENABLE ROW LEVEL SECURITY;

-- Leitores anónimos só veem produtos com status = 'on'
CREATE POLICY "product_select_public" ON public.product
  FOR SELECT USING (status = 'on');

-- Service role tem acesso total
CREATE POLICY "product_all_service" ON public.product
  FOR ALL USING (true);

-- Índice para pesquisa por nome
CREATE INDEX IF NOT EXISTS idx_product_name ON public.product USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_product_category ON public.product (category_id);
CREATE INDEX IF NOT EXISTS idx_product_status ON public.product (status);

-- Necessário extensão pg_trgm para o índice acima
CREATE EXTENSION IF NOT EXISTS pg_trgm;
