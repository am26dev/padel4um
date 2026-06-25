-- Migration: Criar tabelas reservation e lesson

CREATE TABLE IF NOT EXISTS public.reservation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  contacto TEXT NOT NULL DEFAULT '',
  data DATE NOT NULL,
  hora TIME NOT NULL,
  campo TEXT NOT NULL DEFAULT '',
  estado TEXT NOT NULL DEFAULT 'pending' CHECK (estado IN ('pending', 'confirmed', 'cancelled')),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.lesson (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno TEXT NOT NULL,
  contacto TEXT NOT NULL DEFAULT '',
  professor TEXT NOT NULL DEFAULT '',
  data DATE NOT NULL,
  hora TIME NOT NULL,
  estado TEXT NOT NULL DEFAULT 'pending' CHECK (estado IN ('pending', 'confirmed', 'done', 'cancelled')),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.reservation ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson ENABLE ROW LEVEL SECURITY;

-- service_role ignora RLS; anon/authenticated bloqueados por omissão
CREATE POLICY "reservation_no_public_access" ON public.reservation FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "lesson_no_public_access" ON public.lesson FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
