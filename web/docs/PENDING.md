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

## Em espera (decisão do negócio — plataforma externa, 2026-08-05)

> Reservas de campo e marcações de aula passaram a ser geridas por outra plataforma (fora do
> nosso acesso) — ver "Reservas e Aulas — formulários desativados" em `FEATURES.md`. Os itens
> abaixo ficam **em espera**, não cancelados: o backend (tabelas, APIs, admin) continua
> intacto, só o formulário público foi desativado. Retomar se a decisão for revertida.

- [ ] **Reservas de campo (admin)** — tabela `reservation` criada e validada na BD (insert/
  select/delete de teste OK); secção passou a admin-only (API + nav). Falta um admin testar a
  criação real pelo formulário do painel (browser) — eu só confirmei ao nível da BD.
- [ ] **Aulas (admin)** — idem (tabela `lesson`), também admin-only agora.
- [ ] deixar a reservas/marcação de campos por parte do cliente dinâmica(os campos disponiveis que deverão aparecer é ALUGUER CAMPO 2 AZUL ou 1 *checa na vendus ) e permitir a visualizacao correta de quais campos disponivei sendo que são 2(ALGUEL DE CAMPO AZUL 1 E 2 na vendus)(e esses itens serão os usados para faturar com o preço de acordo ao horario de marcacao, ENTAO VAMOS DEIXAR AS INFORMACOES completas para que o vendedor possa faturar rapido na vendus) , deixar configuravel na área do admin a definição dos preços por horários sendo que das 6h-16h = 10.000kz e das 17h-5h = 25.000 mais esses preços podem mudar por isso é que tem que ser configuravel no admin...e o cliente ao reservar o campo deve aparecer o preco por horario. e se ja existir uma marcacao para um intervalo existente mostrar um alerta que esta ocupado e para escolher outro horario. e no proprio horario deve permitir selecionar ou 1h ou um intervalo especifico.
- [ ] deixar a reservar/marcacao de aulas pela área do sirte dinamica tambem e ligar a gestão existente na area do vendedor e admin

## Por começar / sem data

- [ ] **Integração Pay4All** — scaffold existe (`/api/orders/callback`), sem credenciais nem
  lógica real. Pagamento/agenda online é fase futura (decisão já tomada em CLAUDE.md).
- [ ] **Sincronização automática Vendus→Supabase** — hoje só manual (botão "Sync" no admin).
- [ ] **Rotação de segredos**: `VENDUS_API_KEY` ainda por rotacionar (painel Vendus); ver
  CLAUDE.md secção Segurança.
- [ ] deixar o formulario de contacto dinâmico enviando uma mensagem pelo email corretamente
- [ ] **Aluguer de material (`/servicos#aluguer`) sem backend próprio** — hoje é só catálogo +
  WhatsApp pré-preenchido (sem agenda/disponibilidade nem registo em BD). Se o volume de
  pedidos justificar, criar fluxo tipo `/aulas` (formulário → tabela → admin) ou ligar aos
  33 SKUs reais da Vendus (`type_id='S'`, categorias `175355397`/`139361345`) para faturação
  rápida — decisão pendente do Jairo, sem ser bloqueio.

## Risco identificado (a vigiar)

- `web/docs/DEV-LOG.md` descreve Staff/Reservas/Aulas como "FEITO" — isso refletia o código,
  não a base de dados real. Lição: confirmar sempre contra produção (`list_tables`/
  `list_migrations`) antes de marcar algo como `FEATURES.md`.
- **Qualidade de dados em `product_web.description`**: confirmado por `SELECT ... WHERE
  description LIKE '%�%'` — só 1 registo afetado, `VAGU579-24011089` (ÁGUA CHELA 1.5L), com
  encoding corrompido (mojibake, ex: `hidrata��o` em vez de `hidratação`). Dado pré-existente,
  não introduzido agora. Como o overlay manual tem prioridade sobre a descrição da Vendus, isto
  continua a aparecer errado na loja até alguém reescrever esse campo no admin.
