-- Migration: Criar tabela product (espelho Vendus)
-- ATENÇÃO: DROP + RECREATE para limpar execuções anteriores

DROP TABLE IF EXISTS public.product CASCADE;

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE public.product (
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

CREATE POLICY "product_select_public" ON public.product
  FOR SELECT USING (status = 'on');

-- Sem policy de escrita: o service_role (admin) ignora RLS por defeito,
-- e o anon não deve ter acesso de escrita a esta tabela.

CREATE INDEX idx_product_name ON public.product USING gin (name gin_trgm_ops);
CREATE INDEX idx_product_category ON public.product (category_id);
CREATE INDEX idx_product_status ON public.product (status);
