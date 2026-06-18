<?php
/** Helper de comunicação com a API Vendus (autenticação HTTP Basic com a API KEY). */

function vendus_config() {
  $path = __DIR__ . '/config.php';
  if (!file_exists($path)) { http_response_code(500); echo json_encode(['error' => 'config_missing']); exit; }
  return require $path;
}

function vendus_request($method, $endpoint, $body = null) {
  $cfg = vendus_config();
  $url = rtrim($cfg['base'], '/') . '/' . ltrim($endpoint, '/');
  $ch = curl_init($url);
  curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_USERPWD        => $cfg['api_key'] . ':',     // API KEY como utilizador (Basic Auth)
    CURLOPT_HTTPHEADER     => ['Content-Type: application/json', 'Accept: application/json'],
    CURLOPT_CUSTOMREQUEST  => $method,
    CURLOPT_TIMEOUT        => 25,
  ]);
  if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
  $res  = curl_exec($ch);
  $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  $err  = curl_error($ch);
  curl_close($ch);
  if ($res === false) return [502, ['error' => 'curl', 'detail' => $err]];
  return [$code, json_decode($res, true)];
}

/** CORS + JSON, restrito ao domínio do site. */
function vendus_cors() {
  $cfg = vendus_config();
  header('Access-Control-Allow-Origin: ' . $cfg['allow_origin']);
  header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
  header('Access-Control-Allow-Headers: Content-Type');
  header('Content-Type: application/json; charset=utf-8');
  if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }
}
