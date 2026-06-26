# Plano completo — Padel4um: Loja 100% dinâmica + Admin/CRM (Vendus ⇄ Supabase)

> Documento de execução. Estado base: commit `5a01b09` (Vendus ligado, Supabase criado,
> admin com login simples, `/api/products` e `/api/admin/*` iniciais). Site live em
> `https://padel4um.ao` (ainda a servir o catálogo estático antigo).

---

## 1. Contexto e objetivo

A plataforma tem de deixar de depender de código para o dia-a-dia: vender produtos online
com **stock e faturação reais partilhados com as lojas físicas** (Vendus), e ser gerida por
um **painel próprio** onde administradores e vendedores cadastram produtos, tratam encomendas
e gerem a loja. O catálogo é **dinâmico a 100%** — vem do Vendus; as fotos e descrições são
acrescentadas no admin de forma gradual, com **conteúdo provisório** enquanto não existirem.


Pontos a resolver:
1. Lista de produtos do admin (~1882) sem **paginação/pesquisa/filtros**.
2. Não dá para **criar** produtos novos no admin; **editar/eliminar** não funcionam.
3. Falta **gestão de utilizadores e papéis**: além do admin, os **vendedores** das lojas
   acedem, cadastram produtos e **aceitam encomendas pendentes para concluir a venda**.
4. A **loja** ainda mostra 13 produtos estáticos — deve mostrar os do **Vendus**, com
   imagem/detalhe **provisórios** até a montra (Supabase) estar preenchida.
5. As **secções do admin removidas** (Resumo, Reservas, Aulas, Utilizadores) devem voltar.
6. Rever **fluxos não funcionais** (checkout demo, conta, contactos, favoritos).

---

## 2. Arquitetura

### 2.1 Quem é dono de quê
- **Vendus** — fonte de verdade comercial: existência do produto, `reference`, `gross_price`,
  stock por loja, `tax_id`, criação de **Fatura-Recibo (FR)**.
- **Supabase** — camada da plataforma: índice rápido de produtos, montra (fotos/descrições),
  encomendas, utilizadores/papéis, reservas/aulas.
- **Site/Admin (Next.js)** — consome o Supabase (rápido) e fala com o Vendus para
  escrever (criar/editar produto, emitir fatura) e ler stock ao vivo quando necessário.

### 2.2 Decisão-chave: índice de produtos no Supabase
Resolve velocidade + pesquisa/filtros/paginação. Criar a tabela **`product`** que **espelha**
os produtos de retalho do Vendus (`type_id="P"`), sincronizada por um endpoint. A loja e o
admin consultam o Supabase (instantâneo). O Vendus mantém-se a verdade de preço/stock —
refrescado por:
- **Sync** (`POST /api/admin/sync`): puxa os `type=P` do Vendus e faz upsert em `product`.
  Disparado por botão no admin e (opcional) por cron.
- **Stock ao vivo pontual**: a página de produto chama `vendusProductByRef()` para ter o
  stock exato no momento da compra.

```
Loja/Admin ──consulta──▶ Supabase(product ⨝ product_web ⨝ images)   ◀─sync─ Vendus(type=P)
Checkout ─cria─▶ online_order(pending) ─vendedor confirma─▶ Vendus(FR) ─▶ stock desce
```

---

## 3. Modelo de dados (Supabase, projeto `padel4um`)

### Novas tabelas
- **`product`** (espelho Vendus): `reference` (pk), `vendus_id`, `name`, `price`, `stock`,
  `category_id`, `type_id`, `stock_control`, `status`, `synced_at`.
- **`staff`** (liga a Supabase Auth): `user_id` (pk = `auth.users.id`), `name`,
  `role` (`admin`|`vendedor`), `active`, `created_at`.
- **`reservation`**: `id`, `nome`, `contacto`, `data`, `hora`, `campo`, `estado`, `created_at`.
- **`lesson`**: `id`, `aluno`, `contacto`, `professor`, `data`, `hora`, `estado`, `created_at`.
- **`contact_message`** (opcional): `id`, `nome`, `email`, `mensagem`, `tipo`, `created_at`.

### Alterações
- **`online_order`**: acrescentar `seller_id`; `status` = `pending` → `confirmed`/`invoiced`
  → `cancelled`.

### Mantêm-se
- `product_web`, `product_image`, `web_category`, `web_setting`.

### RLS
- Leitura pública (anon): `product` (status on) + `product_web` (visible) + imagens + categorias
  + settings.
- Escrita/leitura completa: backend com `service_role`, após verificação de sessão + papel.
- `staff`, `online_order`, `reservation`, `lesson`: sem leitura pública.

---

## 4. Backend

### Vendus (`web/lib/vendus.ts`) — acrescentar
- `vendusListAll(type="P")` — paginação interna para o sync.
- `vendusCreateProduct({title, reference, gross_price, unit_id, tax_id, category_id})`.
- `vendusUpdateProduct(id, fields)` (preço/stock/nome/status).
- `vendusDefaultUnitId()` (`GET /units`).
- Já existem: `vendusProductByRef`, `vendusProductsForRefs`, `vendusRequest`, `availableStock`.

### Auth (`web/lib/admin-auth.ts` → Supabase Auth)
- `@supabase/ssr`; sessão por cookies; `getSessionUser()`, `requireRole(role)`, `currentStaff()`.

### Endpoints
**Loja (público)**
- `GET /api/products?page&per_page&cat&q&sort` — lista paginada `product`(on) ⨝ montra;
  `{items, total, page, per_page}`; placeholders quando sem montra.
- `GET /api/products/[ref]` — detalhe + stock ao vivo.
- `POST /api/orders` — cria `online_order` `pending` (sem fatura).

**Admin (protegido por papel)**
- `POST /api/admin/sync` — Vendus→`product` (admin).
- `GET /api/admin/products?page&q&cat&status` — gestão paginada.
- `POST /api/admin/products` — cria (Vendus + `product` + `product_web`).
- `PUT /api/admin/products/[ref]` — montra + opcional preço/stock/nome (escreve no Vendus).
- `DELETE /api/admin/products/[ref]` — **desativa** (Vendus `status=off` + esconder).
- `POST/DELETE /api/admin/upload` — imagens.
- `GET /api/admin/orders` + `POST /api/admin/orders/[id]/confirm` (emite FR) + `/cancel`.
- `GET/POST/DELETE /api/admin/staff` (só admin).
- `/api/admin/reservations` e `/api/admin/lessons` (CRUD).

---

## 5. Frontend

### 5.1 Loja dinâmica (remover estáticos)
- `web/lib/products.ts`: **remover** o array estático; manter `CATEGORIES`/helpers; novo tipo
  **`ShopProduct`** (reference, name, price, stock, category, images[], description, sizes,
  colors, badge, featured); `placeholderImg()`.
- `web/app/(site)/loja/page.tsx` — busca `/api/products` (paginado, filtros); mantém o layout.
- `web/app/(site)/produto/[id]/page.tsx` — busca `/api/products/[ref]`; galeria/descrição/specs
  provisórios quando faltam; stock ao vivo.
- `web/app/(site)/page.tsx` (home) — destaques de `product_web.featured`.
- `web/components/product/ProductCard.tsx` — aceita `ShopProduct`; placeholder; sem rating falso.
- Carrinho/checkout usam `reference`.

### 5.2 Placeholders provisórios
- Imagem neutra (logótipo) quando sem fotos; descrição genérica quando sem montra.

### 5.3 Admin (`web/components/admin/AdminApp.tsx`) — painel completo
- **Resumo**: KPIs reais (produtos, publicados, encomendas pendentes/faturadas, stock baixo).
- **Produtos**: tabela **paginada + pesquisa + filtros**; **"Novo produto"** (modal → cria no
  Vendus); **Editar** (montra + preço/stock/nome) e **Eliminar/Desativar** funcionais;
  **"Sincronizar com Vendus"**.
- **Encomendas**: por estado; **Confirmar pagamento → emite FR**; cancelar; PDF.
- **Reservas** e **Aulas**: CRUD básico.
- **Utilizadores** (só admin): criar/remover, papel, ativar/desativar.
- CSS: estender `web/app/admin/admin.css` (modal, paginação, filtros).

---

## 6. Papéis e permissões
- **admin**: tudo, incluindo Utilizadores e Sync.
- **vendedor**: Resumo, Produtos (criar/editar/desativar), Encomendas (confirmar/cancelar),
  Reservas/Aulas. **Sem** Utilizadores.
- Backend valida o papel em cada endpoint; o frontend esconde o que o papel não permite.

---

## 7. Fluxo de venda (encomendas)
1. Cliente finaliza → escolhe método (Multicaixa Express / Transferência / Referência).
2. `POST /api/orders` cria `online_order` **pending** (sem fatura) + instruções de pagamento.
3. Vendedor confirma o pagamento → emite **FR no Vendus** (register ONLINE) → `invoiced`,
   stock desce, PDF disponível. (Ou **cancelar**.)

---

## 8. Fases de execução
- **A. Loja dinâmica** — `product` + sync; `/api/products` paginado; loja dinâmica; placeholders.
- **B. Produtos no admin** — paginação/pesquisa/filtros; criar/editar/desativar (Vendus); sync.
- **C. Utilizadores e papéis** — Supabase Auth; `staff`; secção Utilizadores; proteção por papel.
- **D. Encomendas** — checkout cria pendente; confirmação do vendedor emite a fatura.
- **E. Secções restauradas** — Resumo, Reservas, Aulas.
- **F. Deploy + fatura real** — POS ONLINE + `register_id`; deploy VPS; 1 teste.

---

## 9. Pré-requisitos do utilizador
- Criar no Vendus o **POS "ONLINE"** e indicar o `register_id` (confirmar **FR** ativo).
- Definir as **contas** dos primeiros utilizadores (ou eu crio e envio credenciais).

## 10. Pressupostos (confirmar ao rever)
1. Loja mostra por omissão `type=P` com `stock_control=1` (esgotados marcados); admin esconde
   o que não quer — não é preciso publicar primeiro.
2. **Eliminar = desativar** no Vendus (nunca apagar — registos fiscais).
3. **Fatura na confirmação do vendedor**, não no checkout (pagamento manual em Angola).
4. **Reservas/Aulas**: gestão interna agora; pagamento/agenda online só na Fase 4.
5. Papéis **admin** e **vendedor** (sem separação por loja física nesta ronda).

---

## 11. Verificação (end-to-end)
- **Sync**: botão → `product` preenchida; contagem coerente com Vendus (`type=P`).
- **Loja**: `/loja` pagina e filtra; produtos do Vendus com placeholder; preço/stock corretos.
- **Admin Produtos**: criar (aparece no Vendus e na loja), editar preço/stock (reflete no
  Vendus), desativar (sai da loja); paginação/pesquisa rápidas.
- **Utilizadores**: criar vendedor; login com papel limitado.
- **Encomendas**: checkout cria pendente; vendedor confirma → **FR emitida** → stock desce → PDF.
- **Build** limpo + **deploy** VPS; `https://padel4um.ao` operacional.

---

## 12. Normas de segurança (API de produção)

Estamos a operar contra a **API de produção do Vendus** (emite faturas fiscais reais e
movimenta stock real) e a guardar **dados pessoais de clientes**. Regras obrigatórias:

### 12.1 Segredos e credenciais
- Todas as chaves (`VENDUS_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_*`) vivem **só** em
  `.env`/`.env.local` (gitignored) e nas variáveis do Docker na VPS. **Nunca** no Git, no
  bundle do browser, nem em logs.
- **Rotação imediata** do que ficou exposto durante o desenvolvimento: **regenerar a API Key
  do Vendus** e **mudar a password de root da VPS** (foram partilhadas em chat).
- A `SUPABASE_SERVICE_ROLE_KEY` é **server-only** (ignora RLS) — usada apenas em Route
  Handlers/módulos de servidor; o browser só pode ver a `anon`.
- Rever segredos pelo menos a cada rotação de pessoal com acesso.

### 12.2 Proteger a faturação (o ponto mais crítico)
- A FR **nunca** é emitida automaticamente por uma visita ou pedido anónimo — só por **ação
  explícita de um vendedor autenticado** (confirmar pagamento).
- **Idempotência**: cada `online_order` só pode gerar **uma** fatura; guardar
  `vendus_document_id` e recusar reemissão (evita faturas duplicadas).
- Os testes contra produção fazem **apenas leitura**; qualquer emissão de teste é **uma**, com
  autorização expressa, e o documento de teste é anulado/identificado no Vendus.
- Registar **quem** confirmou cada venda (`seller_id`) e quando (trilho de auditoria).

### 12.3 Autenticação e papéis
- Sessões por **cookies HttpOnly + Secure + SameSite**, com expiração; password mínima forte;
  contas individuais (sem password partilhada) via Supabase Auth.
- **Autorização verificada no servidor em todos os endpoints** (`requireRole`), nunca só no UI.
  Esconder botões no frontend não é segurança.
- Princípio do **menor privilégio**: vendedor não acede a Utilizadores nem ao Sync; só admin.
- Bloqueio/expiração de sessão ao desativar um funcionário (`staff.active = false`).

### 12.4 Dados e base de dados
- **RLS ativa em todas as tabelas**; leitura pública só do estritamente necessário à loja.
  `online_order`, `staff`, `reservation`, `lesson` **sem leitura pública**.
- Consultas sempre parametrizadas (cliente Supabase) — nada de SQL concatenado com input.
- **Minimizar PII**: guardar só o necessário do cliente; não expor email/telefone/morada em
  endpoints públicos; HTTPS sempre.
- Backups: confiar nos backups do Supabase + o Vendus como fonte de verdade fiscal.

### 12.5 Endpoints públicos (anti-abuso)
- **Rate limiting** em `/api/orders` e formulários (contactos/newsletter) para travar spam e
  criação massiva de encomendas.
- **Validação e limites** de input (tamanhos, formatos, quantidades plausíveis).
- **Uploads de imagem**: validar tipo (só imagens) e tamanho máximo, nome aleatório (uuid),
  bucket dedicado; nunca executar/servir conteúdo arbitrário.
- CORS restrito a `padel4um.ao` (`VENDUS_ALLOW_ORIGIN`).

### 12.6 Infraestrutura
- Firewall da VPS só com **22/80/443**; SSH idealmente por **chave** (desativar password).
- TLS/HTTPS forçado (HSTS já ativo); certificados Let's Encrypt com renovação automática.
- `npm audit` periódico; manter dependências e a imagem base do Docker atualizadas.
- Logs sem segredos nem PII desnecessária.

### 12.7 Checklist antes de produção
- [ ] API Key Vendus regenerada; password root da VPS alterada.
- [ ] `.env` só na VPS; nada sensível no Git (confirmar `git check-ignore`).
- [ ] RLS revista em todas as tabelas; sem leitura pública de pedidos/clientes.
- [ ] Todos os `/api/admin/*` exigem sessão + papel (testado com utilizador não-admin).
- [ ] Idempotência da emissão de fatura testada (não duplica).
- [ ] Rate limiting ativo em `/api/orders` e formulários.
- [ ] 1 fatura de teste real autorizada → validada e anulada/identificada.

---

## 13. Riscos / notas
- **Sync** puxa ~1882 itens — corre por botão/cron, não por visita.
- **Stock multi-loja**: o canal ONLINE desconta da loja ONLINE; definir abastecimento.
- **Área de cliente** (conta) e **favoritos persistentes**: fase futura.
- **Chave API Vendus** exposta no chat — regenerar antes de produção (ver 12.1).
