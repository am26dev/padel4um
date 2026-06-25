-- Migration: Adicionar seller_id a online_order para registar quem confirmou
-- Depende de: online_order (já existe), staff (003_create_staff_table)

ALTER TABLE public.online_order ADD COLUMN IF NOT EXISTS seller_id UUID REFERENCES public.staff(user_id);
ALTER TABLE public.online_order ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMPTZ;
