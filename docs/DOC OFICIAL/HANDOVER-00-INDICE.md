# Handover Padel4um — Índice de Leitura

> **Para:** novo programador da equipa.
> **De:** equipa de desenvolvimento (docs geradas a partir do estado real do repositório e da produção).
> **Data:** 2026-08-18 · **Veredicto actual:** 🟢 **EM PRODUÇÃO** (ver [03-ANDAMENTO](HANDOVER-03-ANDAMENTO.md)).

Este é o ponto de entrada das pastas do projecto. Os documentos com prefixo `HANDOVER-` foram criados para te dar o contexto completo de forma autónoma, sem depender de nenhum outro programador. Os documentos canónicos do projecto continuam a existir e são a fonte de verdade de detalhe.

## Onde estão as pastas

```
/home/jairo-buto/EMPRESA/padel4um/
├── web/        → Aplicação completa (Next.js 15: site público + admin + API)
│   ├── app/    → Rotas (site público, admin, API route handlers)
│   ├── components/  → UI (layout, produto, carrinho, admin, shadcn/ui)
│   ├── lib/    → vendus.ts, supabase.ts, admin-auth.ts, domain/*, money, site-config
│   ├── hooks/  → Hooks React (TanStack Query)
│   └── docs/   → FEATURES.md, PENDING.md, DEV-LOG.md, ARQUITETURA-FRONTEND.md
├── supabase/migrations/ → 13 migrações SQL (aplicadas manualmente no SQL Editor)
├── deploy/     → nginx-padel4um.conf (reverse proxy + certbot)
├── scripts/    → run-migration.mjs + MIGRATE.md (processo de migração)
├── docker-compose.yml  → Orquestração de produção (serviço web, porta 3003)
├── Dockerfile  → Build multi-stage Next.js standalone (node:20-alpine)
├── .github/workflows/deploy.yml → CI/CD (typecheck + lint + build + deploy SSH)
├── CLAUDE.md   → Regras de trabalho do projecto (para agentes de IA e devs)
└── PLANO-PLATAFORMA.md → Plano de execução original (loja dinâmica + admin/CRM)
```

## Ordem de leitura recomendada

| # | Documento | O que responde |
|---|---|---|
| 1 | [HANDOVER-01-O-PROJECTO.md](HANDOVER-01-O-PROJECTO.md) | O que é este produto, quem o usa, como ganha dinheiro, que decisões já foram tomadas |
| 2 | [HANDOVER-02-CONSTITUICAO.md](HANDOVER-02-CONSTITUICAO.md) | Como o código está organizado: stack, pastas, arquitectura, padrões obrigatórios, como arrancar |
| 3 | [HANDOVER-03-ANDAMENTO.md](HANDOVER-03-ANDAMENTO.md) | Onde o projecto está: fases feitas, métricas, estado da produção, bloqueadores e próximas acções |

## Documentos canónicos do projecto (fonte de verdade de detalhe)

| Ficheiro | Conteúdo | Quando ler |
|---|---|---|
| `web/docs/FEATURES.md` | Funcionalidades **verificadas a funcionar contra a produção real** | Antes de mexer em qualquer área |
| `web/docs/PENDING.md` | Pendências, decisões em espera, riscos conhecidos | Para saber o que falta |
| `web/docs/DEV-LOG.md` | Registo de desenvolvimento por área | Para contexto histórico |
| `web/docs/ARQUITETURA-FRONTEND.md` | Camadas do frontend (pages → components → hooks → services → types) | **Antes de mexer em `web/`** |
| `PLANO-PLATAFORMA.md` | Plano de execução original (loja dinâmica + admin/CRM + segurança) | Para o desenho inicial |
| `CLAUDE.md` | Regras obrigatórias do projecto (convenções, segurança, git) | **Sempre** |
| `deploy/nginx-padel4um.conf` | Reverse proxy + SSL do domínio | Quando mexeres em infra |

## Regras de ouro antes de tocar em código

1. Lê o `CLAUDE.md` na raiz (regras obrigatórias: preservar UI pública, Tailwind só no admin, segurança da API Vendus).
2. **A API Vendus é de produção real — emite faturas fiscais.** Nunca emitir FR automaticamente; só por acção de vendedor autenticado. Uma `online_order` → no máximo uma fatura (idempotência via `vendus_document_id`).
3. **Nunca substituir `globals.css`** por Tailwind: o design system do site é hand-written por tokens; Tailwind/shadcn são só para o admin (sem `@tailwind base`).
4. Não marcar nada como FEITO sem verificar contra a produção real (`list_tables`/`execute_sql`/teste manual) — o `DEV-LOG.md` já enganou a equipa uma vez (Staff/Reservas/Aulas "FEITOS" sem tabelas na BD).
5. `.env`/`.env.local` nunca entram no Git; `service_role` é server-only; RLS activa em todas as tabelas.
6. Não fazer `push` sem o Jairo pedir.