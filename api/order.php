<?php
/** POST /api/order.php — cria a fatura no Vendus quando há uma compra no site.
 *  Recebe os itens + cliente, emite o documento (FR) e devolve o nº da fatura.
 *  O Vendus desconta o stock automaticamente — sincronizado com a loja física. */
require __DIR__ . '/_vendus.php';
vendus_cors();

$cfg = vendus_config();
$in  = json_decode(file_get_contents('php://input'), true);
if (!$in || empty($in['items'])) {
  http_response_code(400);
  echo json_encode(['error' => 'payload', 'msg' => 'Itens em falta.']);
  exit;
}

$items = array_map(function ($it) {
  $row = [
    'qty'         => floatval($it['qty'] ?? 1),
    'gross_price' => floatval($it['price'] ?? 0),
    'title'       => $it['name'] ?? 'Produto',
  ];
  // Preferir referência/ID do Vendus para descontar o stock do produto certo
  if (!empty($it['reference'])) $row['reference'] = $it['reference'];
  if (!empty($it['id']))        $row['id'] = $it['id'];
  return $row;
}, $in['items']);

$doc = [
  'type'        => $in['type'] ?? $cfg['document_type'] ?? 'FR',
  'register_id' => $cfg['register_id'],
  'client'      => [
    'name'    => $in['client']['name']  ?? 'Consumidor Final',
    'email'   => $in['client']['email'] ?? '',
    'mobile'  => $in['client']['phone'] ?? '',
    'address' => $in['client']['address'] ?? '',
    'city'    => $in['client']['city'] ?? '',
    'country' => 'AO',
  ],
  'items'       => $items,
  'notes'       => 'Encomenda online · padel4um.ao' . (isset($in['ref']) ? ' · ' . $in['ref'] : ''),
];

list($code, $data) = vendus_request('POST', 'documents', $doc);
if ($code >= 300) {
  http_response_code(502);
  echo json_encode(['error' => 'vendus', 'code' => $code, 'detail' => $data]);
  exit;
}

echo json_encode([
  'ok'     => true,
  'number' => $data['number'] ?? ($data['id'] ?? null),
  'id'     => $data['id'] ?? null,
  'pdf'    => isset($data['id']) ? rtrim($cfg['base'], '/') . '/documents/' . $data['id'] . '.pdf' : null,
]);
