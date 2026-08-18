# Handover Padel4um — 02 · Constituição Técnica

> **Documento 2 de 3** (ver [HANDOVER-00-INDICE.md](HANDOVER-00-INDICE.md)).
> Foco deste documento: **como o código está organizado** — stack, pastas, arquitectura, padrões obrigatórios e como arrancar localmente.

---

## 1. Stack (versões fixadas — verificadas em `web/package.json` e `package-lock.json`)

### Aplicação — `web/`
| Componente | Versão |
|---|---|
| Next.js | ^15.3.9 → **15.5.19 instalado** (App Router, `output: "standalone"`, runtime Node) |
| React / React DOM | 18.3.1 |
| TypeScript | 5.5.4 (`strict: true`) |
| Supabase | `@supabase/ssr` ^0.12.0 · `@supabase/supabase-js` ^2.108.2 |
| Server state | TanStack Query ^5.101.1 |
| Email | `resend` ^6.16.0 |
| Validação | zod ^4.4.3 |
| UI (admin) | Tailwind CSS ^3.4.19 + shadcn/ui (Radix: checkbox, dialog, dropdown-menu, label, select, separator, slot) + cmdk + lucide-react |
| UI (site público) | CSS hand-written por tokens (`globals.css`) — Tailwind **não** aplicado |
| Lint | ESLint ^9.39.4 + eslint-config-next ^15.5.19 |

### Serviços externos
| Serviço | Papel |
|---|---|
| **Vendus** | ERP/facturação — fonte de verdade comercial; API `https://www.vendus.pt/ws/v1.1` (NÃO `.co.ao`), HTTP Basic (API key = user, password vazia), país `AO`, moeda `Kz`, documentos tipo `FR` |
| **Supabase** | Projeto `jvmvixconssfrmturtkn` — montra, encomendas, `staff`, reservas/aulas, storage (imagens) |
| **Resend** | Emails (confirmações, contacto) — `RESEND_API_KEY` + `RESEND_FROM_EMAIL` |
| **Cloudflare** | DNS de `padel4um.ao` (modo "DNS only"), registo via pleno.ao |

### Infraestrutura (produção)
- VPS Hostinger `srv1696690` (`72.60.131.174`), projecto em `/opt/padel4um`, container na **porta 3003**.
- **nginx partilhado** do sistema (reverse proxy por `server_name`) + **certbot** (Let's Encrypt). Outros projectos coexistem (3000/3001/3002/8001).
- Docker: `node:20-alpine` multi-stage, `output: standalone`.

---

## 2. Estrutura do repositório

```
padel4um/
├── web/                        # Aplicação completa (site + admin + API)
│   ├── app/
│   │   ├── (site)/             # Rotas públicas: loja, produto, carrinho, checkout, conta,
│   │   │                       #   reservas, aulas, servicos, clube, sobre, parceiros,
│   │   │                       #   contactos, favoritos, not-found (+ home)
│   │   ├── admin/              # Painel SPA (AdminApp.tsx) + layout próprio + admin.css
│   │   ├── api/                # 31 route handlers (19 de /api/admin/*)
│   │   ├── globals.css         # ⚠️ Design system do site (hand-written) — NÃO substituir
│   │   └── layout.tsx
│   ├── components/             # 10 áreas: admin (13), auth, cart, favorites, layout,
│   │                           #   product, providers, search, services, ui (shadcn)
│   ├── hooks/                  # Hooks React
│   ├── lib/                    # vendus.ts, supabase*.ts, admin-auth.ts, domain/{admin,
│   │                           #   products, services}, money.ts, products.ts, services.ts,
│   │                           #   site-config.ts, cart-types.ts, image-compress.ts
│   ├── docs/                   # FEATURES.md, PENDING.md, DEV-LOG.md, ARQUITETURA-FRONTEND.md
│   ├── public/
│   ├── next.config.js          # standalone + headers de segurança (CSP, HSTS, XFO, ...)
│   └── package.json
├── supabase/migrations/        # 13 ficheiros SQL (001–011, com 006/007 duplicados)
├── deploy/                     # nginx-padel4um.conf (reverse proxy + certbot)
├── scripts/                    # run-migration.mjs + MIGRATE.md (aplicar SQL manualmente)
├── .github/workflows/deploy.yml # CI/CD (typecheck + lint + build + deploy SSH)
├── docker-compose.yml          # Serviço web → porta 3003:3000 + healthcheck
├── Dockerfile                  # Multi-stage node:20-alpine (deps → builder → runner)
├── CLAUDE.md                   # ⚠️ Regras obrigatórias do projecto
├── PLANO-PLATAFORMA.md         # Plano de execução original
├── .env.example                # Nomes das variáveis (valores reais só em .env/.env.local)
└── docs/                       # Este pack HANDOVER-* (DOC OFICIAL)
```

**Nota verificada:** `EBOOK-VPS-DOMINIO.md` é referenciado no `CLAUDE.md` mas **não existe** no repo — a referência é órfã.

---

## 3. Arquitectura

### 3.1 Princípio geral
Monolito Next.js (App Router) que faz de **site público + painel admin + API (route handlers)**. Os dados vivos vivem em dois lugares:

```
Loja/Admin → Supabase (product ⨝ product_web ⨝ product_image)   ←sync manual (botão no admin)←
                                                                                      Vendus
Checkout → online_order(pending) → vendedor confirma → FR no Vendus (stock desce)
```

- **Vendus** decide o que existe (produto, preço, stock, imposto) e emite a fatura.
- **Supabase** guarda a apresentação, o índice rápido sincronizado, encomendas, equipa e reservas/aulas.
- O frontend lê stock ao vivo pontual (`vendusProductByRef()`) na página de produto.

### 3.2 Camadas do frontend (ver `web/docs/ARQUITETURA-FRONTEND.md`)
`Pages (app/)` → `Components/Domain` → `Hooks (TanStack Query)` → `Services (HTTP client)` → `Types` — separação por camadas, sem que nenhuma parte saiba mais do que o necessário.

### 3.3 Padrões obrigatórios
1. **Design do site público intocável**: `globals.css` hand-written por tokens (navy/blue); **não** substituir por Tailwind.
2. **Tailwind/shadcn só no admin** — configurado **sem** `@tailwind base` (preflight desligado) para não resetar o CSS do site; `globals.css` declara à mão as variáveis `--tw-*` (transform/filter/ring/shadow) — **não remover** (parte a centragem dos modais). Tokens shadcn: `:root` = claro (modais no `<body>`), `.admin-cms` = escuro do painel.
3. **Imagens com `<img>`** (não `next/image`) — `images.unoptimized: true`.
4. **Todas as APIs `/api/admin/*` protegidas com `requireRole(...)`** server-side (nunca só no UI).
5. **Route handlers no runtime Node**; **rate limiting** em endpoints públicos (`/api/orders`, registo).
6. **Auth separada em dois sistemas**: admin/vendedor = tabela `staff` + cookie HMAC (`admin-auth.ts`); cliente = Supabase Auth (cookie) + JWT Bearer.
7. **Segurança**: RLS activa em todas as tabelas (sem leitura pública de `online_order`/`staff`/`reservation`/`lesson`); `service_role` server-only; headers de segurança no `next.config.js` (CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy) e também no nginx.

### 3.4 Modelo de dados (Supabase — 13 migrações em `supabase/migrations/`)
| Área | Tabelas principais |
|---|---|
| Catálogo | `product` (espelho Vendus, pk `reference`), `product_web` (montra), `product_image`, `vendus_category` |
| Comercial | `online_order` (+ `seller_id` FK para `staff`), `staff` |
| Clube | `reservation` (campo: `hora` é TEXT `HH:MM` — migração aplicada; `user_id` → auth.users ON DELETE SET NULL), `lesson` |
| Config | `settings` (`court_price_offpeak`, `court_price_peak`, ...) |

**Gotchas de schema (já vividos):**
- `reservation.hora` é **TEXT** no formato `HH:MM` (era TIME — migração 2026-06-30).
- Migrações 006 e 007 têm **nomes duplicados** (006_create_payment + 006_create_vendus_category; 007_create_vendus_category + 007_enable_rls) — histórico, não re-aplicar às cegas.

### 3.5 Migrações — processo (ver `scripts/MIGRATE.md`)
As migrações são aplicadas **manualmente** no SQL Editor do Supabase Dashboard (projeto `jvmvixconssfrmturtkn`) — não há ferramenta automática de migração ligada ao repo. `scripts/run-migration.mjs` é o helper disponível. **Confirmar sempre com `list_tables`/`list_migrations` o que já está aplicado antes de executar SQL.**

### 3.6 Segurança implementada (verificada)
CSP/HSTS/XFO/nosniff no Next e no nginx · RLS em todas as tabelas · rate limiting em endpoints públicos · uploads validados (tipo/tamanho/magic bytes) · bucket público para imagens · `requireRole()` em todas as APIs admin · vendus API key em Secrets/`.env` (nunca no Git — `.env*` gitignored).

---

## 4. Como arrancar localmente

### Requisitos
Node 20+ (CI usa Node 22; Docker usa node:20-alpine). Localmente já foi visto com Node 24.

### Aplicação (`web/`)
```bash
npm install
npm run dev                    # http://localhost:3000
npx tsc --noEmit               # typecheck (passo do CI)
npm run lint                   # ESLint (passo do CI)
npm run build                  # build de produção (passo do CI)
```

`web/.env.local` precisa das variáveis (nomes em `.env.example`): `VENDUS_API_KEY`, `VENDUS_BASE`, `VENDUS_REGISTER_ID`, `VENDUS_STORE_ID`, `VENDUS_DOCUMENT_TYPE=FR`, `VENDUS_ALLOW_ORIGIN`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`.

> ⚠️ **NUNCA** usar `taskkill /IM node.exe` para libertar a porta 3000 — mata todos os Node da máquina. Usar `npx kill-port 3000`.

### Testes
**Este projecto não tem suite de testes automatizados** (zero ficheiros `*.test.*`/`*.spec.*` — verificado). O controlo de qualidade é:
1. `npx tsc --noEmit` + `npm run lint` + `npm run build` verdes (os três passos do CI).
2. **Verificação manual contra a produção real** — regra do CLAUDE.md ("documentação viva"): nada é marcado como FEITO sem confirmar contra a BD/VPS reais (`list_tables`/`execute_sql`/teste manual ponta-a-ponta).

---

## 5. Produção

### Deploy (CI/CD — `.github/workflows/deploy.yml`)
Push → `main` dispara:
1. **CI**: `npm ci` + `npx tsc --noEmit` + `npm run lint` + `npm run build` (com as `NEXT_PUBLIC_*` dos Secrets).
2. **CD**: SSH para a VPS (72.60.131.174) → regenera `/opt/padel4um/.env` a partir dos Secrets → `git pull origin main` → `docker compose up -d --build` → aguarda healthcheck (`docker inspect` do `padel4um-web-1`, 12 tentativas × 5 s).

### Topologia de produção
| Componente | Detalhe |
|---|---|
| Container | `padel4um-web-1`, porta publicada **3003:3000**, `restart: unless-stopped`, healthcheck `wget /api/health` |
| Reverse proxy | nginx partilhado do sistema (`deploy/nginx-padel4um.conf`): `server_name padel4um.ao www.padel4um.ao` → `127.0.0.1:3003`; headers de segurança |
| TLS | certbot / Let's Encrypt (HTTP → HTTPS 301) |
| DNS | Cloudflare (DNS only), `A @`/`A www` → `72.60.131.174`; registo do domínio em pleno.ao |
| Emails | Resend (verificar domínio — ver ANDAMENTO) |

### ⚠️ Gotchas de produção (já vividos — não repetir)
1. **Firewall hPanel da Hostinger bloqueava IPs do GitHub Actions** — foi preciso regra TCP 22 para o deploy SSH funcionar.
2. **`tailwind.config.ts` com `require()` partia o dev no Node 24** — usar `import tailwindcssAnimate from "tailwindcss-animate"` (ESM).
3. **Conflito de portas**: confirmar portas/hostnames livres antes de adicionar serviços à VPS (`docker ps`, `grep -rn <host> /etc/nginx/`).
4. **Histórico Git sanitizado**: o repo local tem **1 commit** (2026-08-05, `de1b503`) — o histórico anterior foi reescrito (segredos já estiveram expostos em dev). Não assumir que o histórico antigo existe no clone.
5. **`RESEND_FROM_EMAIL`**: enquanto o domínio `padel4um.ao` não for verificado no Resend, os emails saem de `onboarding@resend.dev` (não é o remetente desejado).
6. **Migrations aplicadas à mão** no SQL Editor — nunca assumir que um ficheiro novo de `supabase/migrations/` já está aplicado em produção sem verificar.