<?php
/**
 * Configuração da integração Vendus — Padel4um
 * 1. Copia este ficheiro para "config.php" (no servidor, NUNCA no Git).
 * 2. Preenche a tua API KEY (Vendus → Definições → Integrações → API).
 * O config.php está no .gitignore para a chave nunca ser exposta.
 */
return [
  // Angola: www.vendus.co.ao | Portugal: www.vendus.pt
  'base'         => 'https://www.vendus.co.ao/ws/v1.1',
  'api_key'      => 'COLOCA_AQUI_A_TUA_API_KEY_VENDUS',
  'register_id'  => null,          // ID da caixa/POS (opcional, p/ separar online da loja física)
  'document_type'=> 'FR',          // FR = Fatura-Recibo (venda paga online)
  'allow_origin' => 'https://www.padel4um.ao',
];
