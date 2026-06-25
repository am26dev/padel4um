-- Migration: corrigir avisos de segurança do advisor do Supabase

-- 1) pg_trgm estava no schema public; mover para extensions (boa prática Supabase)
CREATE SCHEMA IF NOT EXISTS extensions;
ALTER EXTENSION pg_trgm SET SCHEMA extensions;

-- 2) online_order tinha RLS ativo mas sem policy nenhuma (acesso já bloqueado por
-- defeito para anon/authenticated, só o service_role lê/escreve). Policy explícita
-- documenta a intenção e silencia o advisor.
CREATE POLICY "online_order_no_public_access" ON public.online_order
  FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
