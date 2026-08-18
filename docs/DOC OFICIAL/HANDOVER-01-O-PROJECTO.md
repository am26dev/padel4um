# Handover Padel4um — 01 · O Projecto

> **Documento 1 de 3** (ver [HANDOVER-00-INDICE.md](HANDOVER-00-INDICE.md)).
> Foco deste documento: **o que é o produto, para quem, como ganha dinheiro e que decisões já foram tomadas** — o contexto de negócio que precisas antes de olhar para o código.

---

## 1. O que é

**Padel4um** é a plataforma online do **PADEL 4 ALL, Lda.** (Luanda, Angola) — um clube de padel com **loja online de equipamento** (raquetes, vestuário, acessórios, material) com **stock e faturação reais partilhados com as lojas físicas**, através do ERP **Vendus**.

É uma plataforma **híbrida**:
- **Loja online** (`padel4um.ao`) — catálogo dinâmico com stock real, carrinho, checkout com pagamento manual (Multicaixa/Transferência/Referência), conta de cliente com histórico de pedidos.
- **Painel de gestão** (`/admin`) — administradores e vendedores gerem produtos, confirmam pagamentos, emitem **fatura-recibo (FR) no Vendus** e tratam encomendas.
- **Reservas de campo e aulas de padel** — serviço do clube; actualmente geridas por **plataforma externa** (ver secção 4).

### O que a plataforma NÃO é
Não é um marketplace multi-vendedor (como o MeSafa-Shop): é a loja **própria de um clube**, com uma única entidade comercial e uma equipa interna (admin + vendedores) a operá-la.

### Fluxo principal de uma compra

```
Cliente navega na loja (catálogo dinâmico Vendus ⨝ montra Supabase)
   ↓
Adiciona ao carrinho → checkout (auth obrigatória)
   ↓
Encomenda criada como online_order(pending) — SEM fatura (por desenho)
   ↓
Cliente paga por Multicaixa / Transferência / Referência
   ↓
Vendedor confirma o pagamento no admin (pending → paid)
   ↓
Vendedor emite Fatura-Recibo no Vendus (paid → invoiced) — fatura real, fiscal
   ↓
PDF disponível no admin (pdf_url da Vendus) + WhatsApp para o cliente
```

---

## 2. Modelo de negócio

- **Retalho de equipamento de padel** com stock partilhado entre loja online e lojas físicas — o stock desce em tempo real quando a venda é faturada no Vendus.
- **Pagamento manual**: Multicaixa / Transferência / Referência (sem gateway online nesta fase — Pay4All é fase futura, sem credenciais).
- **Faturação real e imediata**: cada venda online confirmada gera uma **Fatura-Recibo (FR)** no Vendus com o regime fiscal angolano (país `AO`, moeda `Kz`) — a Vendus envia a fatura por email ao cliente quando há `billing_email`.
- **Aluguer de material** (`/servicos#aluguer`): catálogo de 33 itens reais (raquetes/equipamento) com pedido por WhatsApp pré-preenchido — sem backend de reservas nesta fase.
- **Reservas de campo**: preços configuráveis no admin (`settings` Supabase) — 10.000 Kz fora de ponta (06h–16h), 25.000 Kz em ponta (17h–05h) — actualmente cobradas/geridas pela plataforma externa do clube.
- **Serviços B2B** (construção/montagem/transporte de campos, presentes, torneios): **fora da área pública** — são faturados directamente na Vendus pela equipa a clientes B2B, nunca ao jogador do site.

---

## 3. Perfis de utilizador (roles)

| Role | Autenticação | Acesso |
|---|---|---|
| **Admin** | Supabase Auth (email+password) ou login bootstrap (password partilhada + cookie HMAC) | Painel `/admin` completo: Resumo, Produtos, Encomendas, Reservas, Aulas, Utilizadores, Configurações |
| **Vendedor** | Supabase Auth (email+password) | Painel `/admin`: Produtos (ver + montra) e Encomendas (confirmar pagamento, emitir fatura). Sem Utilizadores nem Configurações |
| **Cliente** | Supabase Auth separado (cookie, JWT Bearer) | Loja pública + área `/conta`: pedidos, reservas |

**Nota:** os dois sistemas de auth são separados e não comunicam — admin/vendedor vivem na tabela `staff` (cookie `ADMIN_SESSION_SECRET` + `requireRole()` server-side em todas as APIs `/api/admin/*`); clientes vivem no Supabase Auth. Um admin que acede a `/conta` é redireccionado para `/admin`.

---

## 4. Regras de negócio-chave (todas decididas e registadas)

### Catálogo e produtos
- **Vendus é a fonte de verdade comercial** (existência, preço, stock por loja, impostos); o Supabase é o índice rápido (`product`) + montra (`product_web`, `product_image`).
- **A loja mostra só retalho com stock**: `/api/products` filtra `type_id='P'` + `stock > 0`; `/api/products/[ref]` devolve 404 para serviços (`type_id='S'`) — o fluxo carrinho/checkout nunca serve um serviço, mesmo por link directo.
- **Eliminar = desactivar** no Vendus (`status=off`), nunca apagar (registos fiscais).
- **Descrição na página de detalhe**: prioridade overlay do admin (`product_web.description`) > descrição da Vendus (`product.description`, sincronizada) > vazio.
- **Imagens**: prioridade foto carregada no admin (`product_image`) > foto da Vendus (`vendus_image_url`) > placeholder.
- **Escopo do vendedor**: criar/desactivar produto no Vendus e editar campos comerciais é **admin-only**; o vendedor edita a montra (nome de apresentação, descrição, imagens, categorias web).

### Encomendas e facturação
- Checkout cria `online_order` em **`pending`** — **nunca** emite fatura no checkout.
- Estados da encomenda: `pending → paid → invoiced → shipped → delivered | cancelled` (mais `processing` no histórico; o filtro do admin usa só os estados reais).
- **Fatura FR emitida só por acção de vendedor autenticado** (regra de segurança crítica — API de produção).
- **Idempotência**: uma `online_order` → no máximo uma fatura (`vendus_document_id` guardado; lock atómico).
- Falha do Vendus ao emitir faz **rollback para `paid`** (nunca para `pending` — bug antigo corrigido).
- Pedido com `output:"pdf_url"` (link real) e `send_email`/`billing_email` (a Vendus envia a fatura por email).

### Reservas e aulas (decisão de 2026-08-05)
- **Geridas por plataforma externa, fora do nosso acesso.** Os formulários interactivos de `/reservas` e `/aulas` foram **desactivados** (as páginas mostram informação + CTA WhatsApp `wa.me/244933233556` e telefone `tel:+244933233556`).
- O backend (tabelas `reservation`/`lesson`, APIs, gestão no admin) **ficou intacto** — reversível revertendo duas páginas, se a decisão mudar.
- No admin, Reservas e Aulas são **admin-only** (vendedor não vê).

### Pagamentos electrónicos (estado)
- **Pay4All**: scaffold existe (`/api/orders/callback`) mas **sem credenciais nem lógica real** — fase futura.
- Pagamento/agenda online das reservas: fase futura.

### Outros domínios
- **Contactos**: formulário envia email real via **Resend** para `padel4um@padel4all.ao`.
- **Preços de campo**: configuráveis no admin (tabela `settings`): `court_price_offpeak` (10.000 Kz), `court_price_peak` (25.000 Kz) — sem deploy para mudar.
- **Sync Vendus→Supabase**: manual (botão "Sync" no admin) — automático é fase futura.

---

## 5. Decisões importantes já tomadas (resumo — ver `CLAUDE.md` e `PLANO-PLATAFORMA.md` para o detalhe)

| Decisão | Valor |
|---|---|
| Fonte de verdade comercial | Vendus (produtos, preços, stock, faturação) |
| Camada da plataforma | Supabase (montra, encomendas, utilizadores, reservas/aulas) |
| Catálogo | Dinâmico do Vendus; montra acrescentada no admin |
| Pagamento | Manual: Multicaixa / Transferência / Referência; gateway online é fase futura |
| Faturação | FR emitida só quando o vendedor confirma o pagamento (nunca no checkout) |
| Eliminação de produtos | Desactivar no Vendus (`status=off`), nunca apagar |
| Loja pública | Só retalho (`type_id='P'`) com stock > 0; serviços B2B fora do público |
| Reservas/Aulas | Plataforma externa (2026-08-05); backend próprio intacto e reversível |
| Aluguer de material | Catálogo + WhatsApp pré-preenchido, sem backend de reservas |
| Design | Site público hand-written (`globals.css`); Tailwind/shadcn só no admin |
| Admin | Login Supabase Auth + bootstrap; `requireRole()` em todas as APIs `/api/admin/*` |

---

## 6. Fora de âmbito desta versão (fase futura)

Integração Pay4All com lógica real (quando houver credenciais) · pagamento/agenda online de reservas · sync automático Vendus→Supabase (hoje manual) · fluxo de reservas de aluguer de material com backend · formulários interactivos de reservas/aulas (desactivados por decisão de 2026-08-05).