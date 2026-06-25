-- Migration: Criar tabela vendus_category para mapear categorias do Vendus

CREATE TABLE IF NOT EXISTS public.vendus_category (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true
);

ALTER TABLE public.vendus_category ENABLE ROW LEVEL SECURITY;

CREATE POLICY "vendus_category_no_public_access" ON public.vendus_category
  FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
