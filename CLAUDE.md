# CLAUDE.md — Padel4um

Contexto e regras para trabalhar neste repositório. Lê isto antes de mexer no código.

## O que é

Loja online + clube de padel em **Angola** (Padel4um / PADEL 4 ALL, Lda, Luanda).
- **Frontend/app:** Next.js 15 (App Router, TypeScript) em `web/`.
- **ERP/faturação:** **Vendus** (fonte de verdade comercial: produtos, stock, preços, faturas).
- **Camada da plataforma:** **Supabase** (montra web, encomendas, utilizadores, reservas/aulas).
- **Produção:** Docker numa VPS Hostinger, atrás de um nginx partilhado; domínio `padel4um.ao`.

## Arquitetura (quem é dono de quê)

- **Vendus** decide o que existe (produtos `type_id="P"` = retalho), preço, stock por loja, imposto, e emite a **Fatura-Recibo (FR)**. Conta em **`https://www.vendus.pt/ws/v1.1`** (NÃO `.co.ao`), país `AO`, moeda `Kz`. Auth HTTP Basic (API key como utilizador, password vazia).
- **Supabase** guarda a apresentação (`product_web`, `product_image`), o índice rápido (`product`, espelho do Vendus, sincronizado), encomendas (`online_order`), equipa (`staff`), reservas/aulas. Projeto: `jvmvixconssfrmturtkn`.
- **Loja/Admin** consultam o Supabase (rápido, paginável) e falam com o Vendus para escrever (criar/editar produto, emitir fatura) e ler stock ao vivo.

Fluxo: `Loja/Admin → Supabase(product ⨝ product_web ⨝ images)` ← sync ← `Vendus`. Checkout cria `online_order(pending)`; o vendedor confirma → emite FR no Vendus.

## Estrutura do repo

```
/                      Dockerfile, docker-compose.yml, deploy/, .env (gitignored)
/web                   app Next.js
  app/(site)/...       loja pública (loja, produto, carrinho, checkout, conta, …)
  app/admin/...        painel admin (layout próprio, noindex)
  app/api/...          Route Handlers (loja: products/orders; admin: /api/admin/*)
  components/          layout, product, ui (shadcn), admin (painel)
  lib/                 vendus.ts, supabase.ts, admin-auth.ts, domain/*, money, icons
  app/globals.css      design system do site (hand-written) + Tailwind (só admin/shadcn)
  app/admin/admin.css  estilos do painel
  docs/DEV-LOG.md      registo de desenvolvimento
PLANO-PLATAFORMA.md    plano de execução completo (loja dinâmica + CRM)
EBOOK-VPS-DOMINIO.md   guia de VPS/Docker/DNS
```

## Comandos (correr dentro de `web/`)

```bash
npm run dev            # desenvolvimento (http://localhost:3000)
npx tsc --noEmit       # verificação de tipos (passo do CI)
npm run lint           # ESLint (passo do CI)
npm run build          # build de produção (passo do CI)
```
O CI (GitHub Actions, `.github/workflows/ci-cd.yml`) corre estes três passos. Mantém-nos verdes.

Para libertar a porta usa **`npx kill-port 3000`** — **nunca** `taskkill /IM node.exe` (mata todos os Node da máquina).

## Variáveis de ambiente

Vivem só em `web/.env.local` (dev) e `/.env` na VPS / GitHub Secrets (prod). **Nunca** no Git (`.env*` é gitignored). `.env.example` tem os nomes.
- Vendus: `VENDUS_API_KEY`, `VENDUS_BASE`, `VENDUS_REGISTER_ID` (POS ONLINE), `VENDUS_STORE_ID`, `VENDUS_DOCUMENT_TYPE=FR`, `VENDUS_ALLOW_ORIGIN`.
- Supabase: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (+ `NEXT_PUBLIC_*` para o cliente).
- Admin: `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`.

## Convenções e estilo

- **Preservar a UI do site público.** O design system está em `web/app/globals.css` (escrito à mão, por tokens). NÃO o substituir por Tailwind nem mudar o aspeto visual sem pedido explícito.
- **Tailwind/shadcn só no admin.** O Tailwind está configurado **sem** `@tailwind base` (preflight) para não resetar o CSS do site; por isso `globals.css` declara à mão as variáveis-base `--tw-*` (transform/filter/ring/shadow) — não as remover, senão a centragem dos modais e outras utilidades partem. Tokens shadcn: `:root` = tema claro (modais, montados no `<body>`), `.admin-cms` = tema escuro do painel.
- Imagens com `<img>` (eslint `@next/next/no-img-element` desligado onde preciso) — `next/image` está `unoptimized`.
- Route Handlers no runtime Node; proteger todos os `/api/admin/*` com `requireRole(...)` (server-side, nunca só no UI).

## Decisões do produto (já acordadas)

1. Catálogo **dinâmico do Vendus**; a montra (fotos/descrições/categoria) é acrescentada no admin; mostrar **placeholder** enquanto não existe.
2. Papéis: **admin** (tudo) e **vendedor** (produtos + encomendas + reservas/aulas; sem Utilizadores).
3. **Eliminar = desativar** no Vendus (`status=off`) — nunca apagar (registos fiscais).
4. **Fatura emitida quando o vendedor confirma o pagamento**, não no checkout (pagamento manual: Multicaixa/Transferência/Referência).
5. Reservas/Aulas: gestão interna agora; pagamento/agenda online é fase futura.

## Segurança (API de PRODUÇÃO — crítico)

A API Vendus é de produção: **emite faturas fiscais reais**. Regras:
- **Nunca** emitir FR automaticamente; só por ação de vendedor autenticado. **Idempotência**: uma `online_order` → no máximo uma fatura (guardar `vendus_document_id`).
- Testes contra o Vendus são **só de leitura**; qualquer emissão de teste é uma só, autorizada, e identificada/anulada.
- Segredos só em `.env`/Secrets; `service_role` é server-only; **RLS** ativa em todas as tabelas (sem leitura pública de `online_order`/`staff`/`reservation`/`lesson`).
- **Rate limiting** em endpoints públicos (`/api/orders`, registo). Validar uploads (tipo/tamanho/magic bytes).
- **Rotacionar antes de produção**: `VENDUS_API_KEY` e `ADMIN_PASSWORD` (foram expostas em desenvolvimento). Mudar também a password de root da VPS.

## Infra / deploy

- VPS Hostinger `srv1696690` (IP `72.60.131.174`); o projeto vive em `/opt/padel4um`, container na **porta 3003**.
- **nginx partilhado** do sistema faz reverse proxy por `server_name` (ver `deploy/nginx-padel4um.conf`); **certbot** trata do TLS. Outros projetos coexistem (portas 3000/3001/3002/8001) — confirmar portas/hostnames livres antes de adicionar (`docker ps`, `grep -rn <host> /etc/nginx/`).
- DNS de `padel4um.ao`: nameservers na **Cloudflare** (registo em pleno.ao), `A @`/`A www` → IP da VPS, modo "DNS only".
- Deploy: `docker compose up -d --build` em `/opt/padel4um` (com `.env` presente).

## Git

- Não fazer commit/push sem ser pedido. Mensagens de commit terminam com:
  `Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>`
- Confirmar sempre que `.env`/`.env.local` **não** entram (`git check-ignore`).

## Documentação viva (obrigatório)

- Antes de mexer numa área do admin/loja, lê `web/docs/FEATURES.md` (o que está confirmado a
  funcionar) e `web/docs/PENDING.md` (em curso / por começar / bloqueios conhecidos).
- Depois de concluir e **verificar** uma funcionalidade (contra a base/produção real, não só
  "o código existe"), atualiza os dois: remove/mover de `PENDING.md` para `FEATURES.md`,
  com data. Isto é regra permanente, não um passo de uma tarefa específica — repete-se sempre.
- Nunca marcar algo como "FEITO" só por o código existir: já aconteceu o `DEV-LOG.md` listar
  Staff/Reservas/Aulas como prontos quando as tabelas nem existiam na Supabase de produção.
  Confirma sempre com leitura real (ex.: `list_tables`/`list_migrations`/`execute_sql`, ou um
  teste manual ponta-a-ponta) antes de atualizar `FEATURES.md`.

## Referências

- `PLANO-PLATAFORMA.md` — plano de execução (loja dinâmica + admin/CRM + segurança).
- `web/docs/FEATURES.md` / `web/docs/PENDING.md` — estado real verificado vs. pendências (ver "Documentação viva" acima).
- `web/docs/DEV-LOG.md` — estado detalhado por área.
- `EBOOK-VPS-DOMINIO.md` — como pôr no ar (VPS/Docker/DNS), com os erros reais já cometidos.
