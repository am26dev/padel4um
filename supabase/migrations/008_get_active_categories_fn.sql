CREATE OR REPLACE FUNCTION get_active_categories()
RETURNS TABLE(id text, label text)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT vc.id, vc.label
  FROM vendus_category vc
  WHERE vc.active = true
    AND vc.id IN (
      SELECT DISTINCT p.category_id
      FROM product p
      WHERE p.status = 'on'
        AND p.category_id IS NOT NULL
        AND p.category_id != '0'
    )
  ORDER BY vc.sort_order;
$$;
