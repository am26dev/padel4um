# Padel4um — Funcionalidades (estado real, verificado em produção)

> Este ficheiro só lista o que foi **confirmado a funcionar** contra a base de dados e a VPS
> reais — não o que o código *parece* implementar. Ver `PENDING.md` para o resto.
> Regra de manutenção: ver `CLAUDE.md` ("Documentação viva").
>
> Última verificação: 29 Junho 2026.

## Loja pública

- Catálogo dinâmico (Vendus ⨝ Supabase `product_web`/`product_image`), filtros, pesquisa,
  carrinho, favoritos — em produção em `https://www.padel4um.ao`.
- Checkout cria `online_order` em `pending`, sem emitir fatura (correto, por desenho).
- Conta de cliente (Supabase Auth), histórico de pedidos.

## Infraestrutura / Deploy

- CI/CD único (`.github/workflows/deploy.yml`): typecheck + lint + build + deploy SSH
  automático para a VPS a cada push em `main`, com espera por healthcheck.
- VPS (Hostinger `srv1696690`, `72.60.131.174`) com container `padel4um-web-1` saudável.
- DNS (`padel4um.ao`/`www`) na Cloudflare → VPS, SSL válido (Let's Encrypt).

## Admin — Encomendas

- Listagem com KPIs e filtro por estado (estados reais: pending/paid/processing/invoiced/
  shipped/delivered/cancelled — filtro corrigido, já não usa estados obsoletos).
- Confirmar pagamento (`pending → paid`): testado contra a base — coluna `seller_id` (FK a
  `staff`) já existe e aceita `null` em sessão bootstrap; deixou de falhar.
- Emitir fatura Vendus FR (`paid → invoiced`) com lock atómico (idempotência: uma encomenda
  → no máximo uma fatura). Pedido a `output:"pdf_url"` (link real, sem precisar de Basic auth)
  e `send_email`/`billing_email` (Vendus envia a fatura por email ao cliente automaticamente
  quando há email). *Fluxo de emissão real ainda por confirmar com uma fatura autorizada por
  um vendedor (ver PENDING.md — regra do CLAUDE.md de só emitir por ação humana).*
- Vista de detalhe da encomenda (modal): cliente, itens, totais, estado, e ações — marcar
  pago, emitir fatura, descarregar/imprimir PDF (com *fallback* via proxy
  `GET /api/admin/orders/[id]/invoice` se o `pdf_url` não vier), abrir WhatsApp pré-preenchido.
- Tabelas `staff`, `reservation`, `lesson` aplicadas à Supabase de produção (migrações 003/
  004/005) — confirmado com `list_tables` e inserts/deletes de teste.

## Admin — Tema

- Conteúdo do painel (`.admin-cms`, cards/tabelas/diálogos shadcn) em tema claro — já não
  parece "modo escuro". A sidebar (`.admin-cms-side`) mantém-se escura de propósito (padrão
  sidebar-escura + conteúdo-claro). Site público inalterado (tokens `--navy-*`/`--blue-*`
  são independentes).

## Loja pública — Imagens

- Fotos reais por produto: a API da Vendus devolve um campo `images` (URLs `xs`/`m`) para os
  produtos que têm foto carregada na própria Vendus. Passou a ser sincronizado para
  `product.vendus_image_url` (coluna nova, migração 011) a cada "Sync" no admin, e usado como
  *fallback* na loja (lista e detalhe): prioridade é foto carregada manualmente
  (`product_image`) → foto da Vendus → placeholder genérico (só quando nenhuma das duas
  existe). Confirmado com sync real contra a Vendus: 855 de 1887 produtos ativos têm foto da
  Vendus; testado em `/api/products` e `/api/products/[ref]` a devolver os URLs reais
  (`vendus.pt/foto/...`). O admin (lista de produtos e modal de edição) também mostra a foto
  da Vendus em vez do ícone genérico quando não há upload manual.

## Admin — Produtos

- Primeiro carregamento (sessão fria) corrigido: a query de produtos/categorias só dispara
  depois de a sessão estar confirmada (antes dava 401 silencioso e a tabela ficava vazia até
  à primeira pesquisa). Erros de carregamento agora aparecem na UI com botão "Tentar
  novamente", em vez de tabela vazia silenciosa.
- Upload de imagem: feedback de carregamento (input desativado + "A enviar imagem…" durante
  o upload). Validação de upload (tipo/tamanho/magic bytes) e bucket público já confirmados
  a funcionar em ronda anterior.
- Escopo do vendedor restringido: criar/desativar produto no Vendus e editar campos
  comerciais (nome/preço/stock/categoria) passou a ser **admin-only**; vendedor mantém edição
  da montra (overlay: nome de apresentação, descrição, imagens, categorias web).

## Admin — Autenticação e vendedores

- Login por email+password (Supabase Auth) com papel lido da tabela `staff`
  (`admin` | `vendedor`), e login alternativo por password partilhada (bootstrap, sempre
  `admin`) via cookie HMAC.
- Secção "Utilizadores" agora visível também em sessão bootstrap (bug de visibilidade
  corrigido); permite criar o primeiro admin real e vendedores.
- Reservas e Aulas passaram a **admin-only** (API + navegação) — vendedor fica com
  Produtos (ver + imagens) e Encomendas, conforme decidido.
