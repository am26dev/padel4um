# Handover Padel4um — 03 · Nível de Andamento

> **Documento 3 de 3** (ver [HANDOVER-00-INDICE.md](HANDOVER-00-INDICE.md)).
> Foco deste documento: **onde o projecto está hoje** — fases concluídas, métricas reais, estado da produção, bloqueadores e exactamente as próximas acções.

---

## 1. Resumo executivo (2026-08-18)

| Indicador | Valor |
|---|---|
| Estado | 🟢 **EM PRODUÇÃO** — `https://padel4um.ao` responde 200 (verificado hoje) |
| Healthcheck | `/api/health` → `{"status":"ok"}` (verificado hoje) |
| Plataforma | Loja online + admin/CRM + clube; reservas/aulas movidas para plataforma externa (2026-08-05) |
| Qualidade | `tsc` + `lint` + `build` verdes (passos do CI) · **sem suite de testes automatizados** |
| CI/CD | Automático: push → `main` → CI (typecheck+lint+build) → deploy SSH → docker compose → healthcheck |
| Facturação | Vendus FR funcional e idempotente; **2 encomendas reais por faturar** |
| Bloqueadores | Domínio Resend por verificar · Pay4All sem credenciais · plataforma externa de reservas sem acesso |

---

## 2. Andamento por fase (plano original — `PLANO-PLATAFORMA.md` e `web/docs/DEV-LOG.md`)

| Área | Estado | Observação |
|---|---|---|
| **Loja dinâmica (catálogo Vendus ⨝ Supabase)** | ✅ | Filtros, pesquisa, paginação, carrinho, favoritos — em produção |
| **Checkout + encomendas** | ✅ | `online_order(pending)` → confirmação vendedor → fatura FR |
| **Conta de cliente** | ✅ | Supabase Auth, histórico de pedidos, reservas |
| **Painel admin** | ✅ | Login (Supabase Auth + bootstrap), Produtos, Encomendas, Reservas, Aulas, Utilizadores, Configurações |
| **Facturação Vendus (FR)** | 🔶 | Fluxo implementado e idempotente; emissão real autorizada **por fazer** (2 encomendas) |
| **Reservas/aulas públicas** | 🔶 | Desactivadas (2026-08-05) — plataforma externa; backend intacto, reversível |
| **Área de Serviços** | ✅ | `/servicos` com aluguer de material (33 itens, WhatsApp) — 2026-08-05 |
| **Pay4All (gateway)** | ⛔ | Scaffold `/api/orders/callback`; sem credenciais — fase futura |
| **Sync automático Vendus→Supabase** | ⛔ | Hoje manual (botão "Sync" no admin) — fase futura |
| **CI/CD + infra** | ✅ | Automático e operacional (firewall fix aplicado) |

---

## 3. Inventário real do código (valores verificados no repo em 2026-08-18)

### Aplicação `web/`
| Item | Contagem |
|---|---|
| Ficheiros `page.tsx` | 17 (15 áreas públicas + home + not-found; admin é SPA com 1 página) |
| Route handlers (`app/api/**/route.ts`) | 31 |
| Endpoints `/api/admin/*` | 19 (orders, products, staff, reservations, lessons, settings, sync, upload, categories, login, me + `[id]`/`[ref]`/`[key]`/`invoice`) |
| Endpoints públicos | 12 (products, products/filters, products/[ref], orders, orders/callback, services, reservations, lessons, court-settings, contact, health, auth/register, customer/reservations) |
| Componentes do admin | 13 (AdminApp, AdminResumo, AdminEncomendas, AdminEncomendaDetalhe, AdminProductTable/Edit/Create/Filters, AdminReservas, AdminAulas, AdminStaff, AdminSettings, AdminLogin) |
| Componentes (total) | 10 pastas: admin, auth, cart, favorites, layout, product, providers, search, services, ui |
| Ficheiros `lib/` | 15 (incl. `vendus.ts`, `supabase.ts`, `admin-auth.ts`, `domain/{admin,products,services}`, `money.ts`, `site-config.ts`) |
| Migrações Supabase | 13 ficheiros SQL (001–011; 006/007 com nomes duplicados) |
| Testes automatizados | **0** (nenhum ficheiro `*.test.*`/`*.spec.*`) |
| Commits no repo local | **1** (`de1b503`, 2026-08-05 — histórico anterior sanitizado) |
| Remote | `git@github.com:am26dev/padel4um.git` (branch `main`) |

### Dados reais (última verificação documentada — `web/docs/FEATURES.md`, 2026-08-05)
| Dado | Valor |
|---|---|
| Produtos activos no sync Vendus | ~1.887 (855 com foto da Vendus) |
| Serviços `type_id='S'` | 33 no catálogo de aluguer de material (categorias `175355397`/`139361345`) |
| Itens B2B fora do público | 14 (categoria "Serviço": construção/montagem/transporte de campos, etc.) |
| Registo mojibake em `product_web.description` | 1 (`VAGU579-24011089` — ÁGUA CHELA 1.5L, ex.: `hidrata��o`) |
| Encomendas reais em `pending` por faturar | 2 (`P4U-1W3CM`, `P4U-HTVKG`) |

---

## 4. Cronologia recente (o que aconteceu)

| Data | Acontecimento |
|---|---|
| ~2026-06 | Loja dinâmica, auth de clientes, carrinho, checkout, admin base; deploy inicial em `padel4um.ao` |
| 2026-06-25 | DEV-LOG com o estado por área; lição "confirmar contra produção" registada (tabelas que não existiam) |
| 2026-06-29/30 | Ronda de verificação contra BD real: lazy-login reservas/aulas, `reservation.user_id`, fix `hora` HH:MM, fix rollback da fatura (→ `paid`), vendedores em reservas/aulas, segurança (email spoof, auth em `/api/lessons`); migrações 003–005 aplicadas; mojibake identificado |
| 2026-07-16 | Arquitectura documentada (quem é dono de quê) |
| 2026-08-05 | **Ronda grande**: loja restrita a retalho com stock; `/servicos` novo (33 itens, WhatsApp); descrição da Vendus como fallback; fix dedup no sync; fix `tailwind.config.ts` (ESM/Node 24); **decisão do Jairo: reservas/aulas → plataforma externa** (formulários desactivados); **histórico Git sanitizado (1 commit)** |
| 2026-08-18 (hoje) | Verificação: `padel4um.ao` + `www` → **200**; `/api/health` → `ok`; produção estável |

---

## 5. Estado de produção — detalhe

| Componente | Estado real | Observação |
|---|---|---|
| DNS + SSL | ✅ | Cloudflare (DNS only) → VPS; certbot/Let's Encrypt válidos; HTTP→HTTPS 301 |
| Site | ✅ **200** | `https://padel4um.ao` e `https://www.padel4um.ao` verificados hoje (≈1,1 s) |
| Healthcheck | ✅ | `/api/health` → `{"status":"ok"}` |
| Container | ✅ | `padel4um-web-1` na porta 3003, `restart: unless-stopped`, healthcheck activo |
| CI/CD | ✅ | Deploy automático push→main com espera por healthcheck |
| Facturação Vendus | 🔶 | Fluxo testado estruturalmente; **2 encomendas reais (`P4U-1W3CM`, `P4U-HTVKG`) à espera de um vendedor autenticado emitir a FR** — acção humana obrigatória (regra de segurança) |
| Emails | 🔶 | Resend ligado e a funcionar, mas o domínio `padel4um.ao` **por verificar** — os emails saem de `onboarding@resend.dev`; depende de acesso DNS (Cloudflare/pleno.ao) |
| Reservas/Aulas | 🔶 | Geridas por plataforma externa sem acesso nosso; formulários próprios desactivados (backend intacto) |
| Dados `product_web.description` | 🔶 | 1 mojibake visível na loja (`ÁGUA CHELA 1.5L`) — reescrever o campo no admin |
| Rotação de segredos | 🔶 | `VENDUS_API_KEY` e `ADMIN_PASSWORD` ainda por rotacionar (expostas em desenvolvimento) |

**Leitura correcta do estado:** o produto está **no ar e funcional** — loja, admin, facturação e CI/CD operacionais. O que falta é maioritariamente **operações** (2 facturas reais, domínio Resend, mojibake, rotação de segredos) e **decisões de negócio** (Pay4All, reservas externas). Nada disto bloqueia a loja actual.

---

## 6. Bloqueadores e pendências (fonte: `web/docs/PENDING.md` + wiki, verificados no repo)

### Próxima acção concreta
**Emitir as facturas reais nas encomendas `P4U-1W3CM` e `P4U-HTVKG`** — um vendedor autenticado abre cada encomenda no admin, confirma o pagamento (`pending → paid`) e emite a FR no Vendus (`paid → invoiced`), confirmando depois download/impressão/WhatsApp/email. Isto valida o fluxo real de facturação de ponta a ponta.

### Bloqueadores externos (não dependem do código)
- **Domínio Resend**: verificar `padel4um.ao` em resend.com (requer acesso DNS Cloudflare/pleno.ao) — sem isto, emails saem de `onboarding@resend.dev`.
- **Pay4All**: sem credenciais — gateway online fica em fase futura.
- **Reservas/aulas**: plataforma externa sem acesso; decidir com o Jairo se o backend próprio deve ser reactivado.

### Pendências técnicas registadas
- Mojibake em `product_web.description` (`VAGU579-24011089`, ÁGUA CHELA 1.5L) — reescrever no admin.
- Rotação de `VENDUS_API_KEY` (painel Vendus) e `ADMIN_PASSWORD`; mudar password root da VPS.
- Sync automático Vendus→Supabase (hoje manual).
- `user_id` em `lesson` e reservas antigas sem `user_id` (perfil do cliente incompleto) — relevante só se o fluxo de reservas for reactivado.
- Aluguer de material sem backend (só WhatsApp) — decisão do Jairo se vale a pena fluxo completo.

---

## 7. Sugestão de próxima acção para ti (novo programador)

1. **Ler** este pack na ordem do índice; depois `web/docs/ARQUITETURA-FRONTEND.md` antes de tocar em `web/` e `web/docs/FEATURES.md`/`PENDING.md` (estado verificado).
2. **Arrancar localmente** (secção 4 do HANDOVER-02) e correr `npx tsc --noEmit` + `npm run lint` + `npm run build` para veres o verde por ti próprio.
3. **Verificar produção antes de marcar algo como feito** — regra do CLAUDE.md ("documentação viva"): confirmar contra a BD/VPS reais, nunca só pelo código.
4. **Nunca emitir facturas automaticamente** — a API Vendus é de produção; a emissão de FR é sempre por acção humana autenticada e idempotente.
5. Contexto de negócio: `CLAUDE.md` + `PLANO-PLATAFORMA.md` respondem quase tudo; o que não responder, perguntar ao Jairo — **nunca inventar decisões de negócio**.