# Padel4um — Pendências (em curso / por começar / bloqueios conhecidos)

> Regra de manutenção: ver `CLAUDE.md` ("Documentação viva"). Mover para `FEATURES.md` só
> depois de verificado a funcionar contra a base/produção real — não basta o código existir.
>
> Última atualização: 29 Junho 2026.

## Em curso (esta ronda)

- [ ] **Verificação humana do fluxo "Pago → Emitir fatura"** — código corrigido e testado
  estruturalmente (migrações aplicadas, `seller_id` null-safe, payload `pdf_url`/`send_email`),
  mas ainda falta um vendedor autenticado emitir **uma** fatura real autorizada (regra do
  CLAUDE.md: nunca emitir FR automaticamente/por mim) nas 2 encomendas `pending` reais
  (`P4U-1W3CM`, `P4U-HTVKG`) e confirmar download/impressão/WhatsApp/email Vendus.
- [x] Faturação: deixar a informação toda pronta no admin (cliente/itens/totais/ref) e manter
  a emissão automática via API só para encomendas/reservas feitas no próprio site; presencial
  na loja continua a ser faturado diretamente na Vendus pelo vendedor (decisão do utilizador —
  evita reimplementar o que a Vendus já faz).

## Por começar / sem data

- [ ] **Reservas de campo (admin)** — tabela `reservation` criada e validada na BD (insert/
  select/delete de teste OK); secção passou a admin-only (API + nav). Falta um admin testar a
  criação real pelo formulário do painel (browser) — eu só confirmei ao nível da BD.
- [ ] **Aulas (admin)** — idem (tabela `lesson`), também admin-only agora.
- [ ] **Integração Pay4All** — scaffold existe (`/api/orders/callback`), sem credenciais nem
  lógica real. Pagamento/agenda online é fase futura (decisão já tomada em CLAUDE.md).
- [ ] **Sincronização automática Vendus→Supabase** — hoje só manual (botão "Sync" no admin).
- [ ] **Rotação de segredos**: `VENDUS_API_KEY` ainda por rotacionar (painel Vendus); ver
  CLAUDE.md secção Segurança.
- [ ] deixar a reservas/marcação de campos por parte do cliente dinâmica(os campos disponiveis que deverão aparecer é ALUGUER CAMPO 2 AZUL ou 1 *checa na vendus ) e permitir a visualizacao correta de quais campos disponivei sendo que são 2(ALGUEL DE CAMPO AZUL 1 E 2 na vendus)(e esses itens serão os usados para faturar com o preço de acordo ao horario de marcacao, ENTAO VAMOS DEIXAR AS INFORMACOES completas para que o vendedor possa faturar rapido na vendus) , deixar configuravel na área do admin a definição dos preços por horários sendo que das 6h-16h = 10.000kz e das 17h-5h = 25.000 mais esses preços podem mudar por isso é que tem que ser configuravel no admin...e o cliente ao reservar o campo deve aparecer o preco por horario. e se ja existir uma marcacao para um intervalo existente mostrar um alerta que esta ocupado e para escolher outro horario. e no proprio horario deve permitir selecionar ou 1h ou um intervalo especifico.
- [ ] deixar a reservar/marcacao de aulas pela área do sirte dinamica tambem e ligar a gestão existente na area do vendedor e admin
- [ ] deixar o formulario de contacto dinâmico enviando uma mensagem pelo email corretamente

## Risco identificado (a vigiar)

- `web/docs/DEV-LOG.md` descreve Staff/Reservas/Aulas como "FEITO" — isso refletia o código,
  não a base de dados real. Lição: confirmar sempre contra produção (`list_tables`/
  `list_migrations`) antes de marcar algo como `FEATURES.md`.
