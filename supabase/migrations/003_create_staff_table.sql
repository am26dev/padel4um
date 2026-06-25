-- Migration: Criar tabela staff (ligação a auth.users para papéis)
-- Depende de: auth.users (gerido pelo Supabase)

CREATE TABLE IF NOT EXISTS public.staff (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'vendedor')),
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;

-- Staff logs: autenticados podem ver a própria role
CREATE POLICY "staff_read_own" ON public.staff
  FOR SELECT USING (auth.uid() = user_id);

-- service_role (admin do backend) ignora RLS, por isso não precisa de policy
-- de escrita. As chamadas do painel são mediadas pelo Route Handler que usa
-- o service_role e verifica o papel do utilizador antes de agir.
-- O acesso direto de authenticated a staff fica bloqueado por defeito (RLS
-- without a matching policy = deny).
