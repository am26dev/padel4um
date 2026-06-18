<?php
/** GET /api/products.php — devolve produtos + stock do Vendus para a loja online.
 *  Assim, vendas feitas na loja física (POS Vendus) refletem-se no stock do site. */
require __DIR__ . '/_vendus.php';
vendus_cors();

list($code, $data) = vendus_request('GET', 'products?per_page=500');
if ($code >= 300 || !is_array($data)) {
  http_response_code(502);
  echo json_encode(['error' => 'vendus', 'code' => $code, 'detail' => $data]);
  exit;
}

$out = array_map(function ($p) {
  return [
    'id'        => $p['id'] ?? null,
    'reference' => $p['reference'] ?? '',
    'name'      => $p['title'] ?? ($p['description'] ?? ''),
    'price'     => isset($p['gross_price']) ? floatval($p['gross_price']) : floatval($p['price'] ?? 0),
    'stock'     => isset($p['stock']) ? floatval($p['stock']) : null,
    'category'  => $p['category_name'] ?? '',
    'img'       => $p['image_url'] ?? null,
  ];
}, $data);

echo json_encode(['ok' => true, 'count' => count($out), 'products' => $out]);
