-- product_image: a RLS anterior exigia product_web visible=true,
-- bloqueando imagens de 1880/1882 produtos que não têm entrada em product_web.
-- Correcto: imagens são públicas para qualquer produto activo (status='on').
DROP POLICY IF EXISTS "public read images of visible products" ON product_image;
CREATE POLICY "product_image_public_read" ON product_image
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM product p
      WHERE p.reference = product_image.vendus_reference
        AND p.status = 'on'
    )
  );

-- product_web: permitir leitura pública de todas as linhas
-- (a lógica visible=false é tratada no servidor, não em RLS)
DROP POLICY IF EXISTS "public read visible products" ON product_web;
CREATE POLICY "product_web_public_read" ON product_web
  FOR SELECT USING (true);
