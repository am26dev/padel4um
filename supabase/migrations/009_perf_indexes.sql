-- Índice composto para queries filtradas por categoria (evita seq scan em status+category)
CREATE INDEX IF NOT EXISTS idx_product_status_cat
  ON product (status, category_id);

-- Índice para busca de thumbnail (só position=0 por produto)
CREATE INDEX IF NOT EXISTS idx_product_image_ref_pos
  ON product_image (vendus_reference, position);
