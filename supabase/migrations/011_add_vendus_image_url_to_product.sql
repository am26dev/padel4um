-- Migration: guardar a imagem do produto vinda da própria API da Vendus (campo `images.m`),
-- para usar como fallback quando não há foto carregada manualmente em product_image.
ALTER TABLE public.product ADD COLUMN IF NOT EXISTS vendus_image_url TEXT;
