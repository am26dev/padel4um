# Padel4um — Log de Desenvolvimento

> Última actualização: 25 Junho 2026  
> Repositório: `github.com/am26dev/padel4um`  
> Branch principal: `main`

---

## Estado geral

| Área | Estado |
|---|---|
| Loja (catálogo dinâmico) | FEITO |
| Autenticação de clientes | FEITO |
| Carrinho de compras | FEITO |
| Lista de desejos (favoritos) | FEITO |
| Checkout com auth obrigatória | FEITO |
| Histórico de pedidos (cliente) | FEITO |
| Painel admin — produtos | FEITO |
| Painel admin — encomendas | FEITO |
| Painel admin — staff | FEITO |
| Painel admin — reservas & aulas | FEITO |
| Pesquisa (overlay cmdk) | FEITO |
| CI/CD (GitHub Actions) | FEITO (deploy pendente) |
| Integração Pay4All | PENDENTE |
| Deploy em produção | PENDENTE |

---

## O que já está feito

### Loja & Catálogo

- **Produtos dinâmicos via Vendus + Supabase**  
  `GET /api/products` — paginação, filtros por categoria, género, pesquisa e saldos  
  Sync manual via `POST /api/admin/sync` (botão no admin)

- **Página de produto** (`/produto/[id]`)  
  Imagens, descrição, preço, botão adicionar ao carrinho

- **Filtros da sidebar**  
  Categorias, género, "Saldos" — todos ligados ao Vendus real  
  Contadores dinâmicos por filtro

- **Grid responsivo**  
  2 colunas em mobile, 3-4 no desktop  
  Animações de reveal ao carregar

- **Pesquisa global (cmdk overlay)**  
  Atalho `/` ou ícone na navbar  
  Debounce 280ms, mínimo 2 caracteres  
  Histórico recente em localStorage (máx. 5)  
  ESC fecha, scroll do body bloqueado enquanto aberto

---

### Autenticação de Clientes

- **Registo de conta** (`POST /api/auth/register`)  
  Usa `supabaseAdmin.auth.admin.createUser({ email_confirm: true })`  
  Email confirmado imediatamente — sem email de verificação  
  Rate-limit: 5 tentativas por IP por hora  
  Verificação de email duplicado antes de criar (mitiga account pre-emption)

- **Login / Logout**  
  Supabase Auth via `signInWithPassword`  
  Sessão gerida por cookies (SSR-safe)

- **Página `/conta`**  
  Tabs Login / Registar  
  Estado autenticado: avatar, nome, links para Pedidos e Favoritos  
  Botão de logout

- **Modal de Auth** (`AuthModal`)  
  Aparece no checkout quando utilizador não está autenticado  
  Tabs Login / Registar inline

---

### Carrinho de Compras

- Persistido em localStorage (`p4u_cart`)  
- Adicionar, remover, alterar quantidade  
- Página `/carrinho` com resumo e total  
- Abre automáticamente ao adicionar produto  
- Não requer login para adicionar

---

### Lista de Desejos (Favoritos)

- Persistida em localStorage (`p4u_favorites`, máx. 100)  
- `FavoritesProvider` com `toggle()`, `isFavorite()`, `count`  
- Ícone de coração em cada `ProductCard` (fica vermelho se favorito)  
- Página `/favoritos` com grid de favoritos, botão de remover e adicionar ao carrinho  
- Botão "Limpar tudo"  
- Não requer login

---

### Checkout & Pedidos

- **Checkout** (`/checkout`)  
  Auth obrigatória — se não autenticado, mostra modal de login/registo  
  Campos: morada, telefone, método de pagamento (Multicaixa / Transferência / Referência ATM)  
  `POST /api/orders` — cria pedido com status `pending`  
  Ecrã "Pedido recebido" após confirmação

- **Fluxo de pagamento manual (sem gateway)**  
  1. Cliente faz pedido → status `pending`  
  2. Cliente paga por fora (MCX / transferência)  
  3. Vendedor confirma no admin → status `paid`  
  4. Vendedor emite fatura Vendus → status `invoiced`

- **Histórico de pedidos do cliente** (`/conta/pedidos`)  
  Lista todos os pedidos do utilizador autenticado  
  Estados: Aguarda pagamento / Pagamento confirmado / Em preparação / A caminho / Entregue / Cancelado  
  Link para PDF da fatura (quando disponível)  
  Aviso amarelo nos pedidos pendentes com instruções de pagamento

---

### Painel Admin

**Acesso:** `/admin` — login separado por password (não usa Supabase Auth)

- **Produtos**  
  Lista com paginação e pesquisa  
  Editar nome, descrição, fotos, visibilidade  
  Upload de imagens  
  Criar produto (sincroniza com Vendus)  
  Eliminar produto

- **Encomendas** (fluxo 2 passos)  
  KPIs: Total / Aguarda pagamento / Pago—aguarda fatura / Faturadas  
  Botão "✓ Pago" (pending → paid)  
  Botão "Emitir fatura" (paid → invoiced, emite no Vendus)  
  Cancelar (pending ou paid)  
  Banner explicativo do fluxo

- **Staff / Utilizadores**  
  Lista de staff com papéis (admin / vendedor)  
  Criar / desactivar conta de staff  
  Cada staff tem conta Supabase Auth

- **Reservas de campos**  
  Lista de pedidos de reserva  
  Estados: pendente / confirmado / cancelado  
  Criadas pela página pública `/reservas`

- **Aulas**  
  Lista de inscrições em aulas  
  Estados: pendente / confirmado / cancelado  
  Criadas pela página pública `/aulas`

---

### Segurança

- **Rate-limiting** em `/api/orders` e `/api/auth/register`  
- **RLS (Row Level Security)** no Supabase — leitura pública só em tabelas públicas  
- **Validação de roles** em todas as rotas admin (`requireRole()`)  
- **Content Security Policy** nos headers HTTP  
- **Variáveis de ambiente** separadas por contexto (público / privado)  
- VENDUS_API_KEY e ADMIN_PASSWORD **devem ser regeneradas** antes de produção

---

### CI/CD (GitHub Actions)

Ficheiro: `.github/workflows/ci-cd.yml`

**Job `ci`** (corre em cada push/PR para `main`):
1. TypeScript — `tsc --noEmit`
2. ESLint — `npm run lint`
3. Build de produção — `npm run build`

**Job `deploy`** (corre após `ci` passar, só em push para `main`):
- Placeholder activo — imprime mensagem de confirmação  
- Pronto para SSH+PM2 ou Vercel quando o servidor estiver configurado

**GitHub Secrets necessários** (configurar em Settings → Secrets → Actions):
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
VENDUS_API_KEY
ADMIN_PASSWORD
ADMIN_SESSION_SECRET
```

---

## O que ainda falta fazer

### Integração Pay4All (prioritário)

**Status:** Scaffold criado, gateway não integrado

O que falta:
- [ ] Receber credenciais Pay4All (merchant ID, secret)
- [ ] Implementar lógica real em `POST /api/orders/callback/route.ts`  
  Verificar `PAY4ALL_WEBHOOK_SECRET`, confirmar pagamento, actualizar status para `paid`
- [ ] Adicionar domínio Pay4All à Content Security Policy (CSP)
- [ ] Adicionar `PAY4ALL_WEBHOOK_SECRET` aos GitHub Secrets
- [ ] Testar fluxo completo: pedido → redirect → callback → status atualizado

Ficheiros a completar:
- `web/app/api/orders/callback/route.ts` — webhook de confirmação
- `web/app/(site)/checkout/page.tsx` — substituir `pay4all_redirect: null` pelo URL real

---

### Deploy em Produção

**Status:** CI passa, deploy é placeholder

O que falta:
- [ ] Escolher infraestrutura: VPS (PM2) ou Vercel
- [ ] Configurar servidor (se VPS): instalar Node, PM2, Nginx, SSL
- [ ] Adicionar secrets de deploy ao GitHub (`DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`)
- [ ] Substituir placeholder no `ci-cd.yml` pelo bloco de deploy real
- [ ] Apontar DNS `padel4um.ao` para o servidor
- [ ] Testar deploy end-to-end

---

### Pequenas melhorias pendentes

| Item | Ficheiro | Nota |
|---|---|---|
| Regenerar VENDUS_API_KEY | `.env.local` + Vendus backoffice | Antes de produção |
| Regenerar ADMIN_PASSWORD | `.env.local` | Antes de produção |
| Página de produto — stock ao vivo | `/produto/[id]` | Chamar Vendus em tempo real |
| Email de confirmação de pedido | Novo serviço / Supabase Edge Fn | Nice-to-have |
| Página `/contactos` — formulário ligado | `contact_message` table | Tabela criada, front estático |
| Sincronização automática (cron) | `/api/admin/sync` | Actualmente só manual |
| Tracking de envio | `online_order.tracking_url` | Após acordar com transportador |

---

## Arquitectura resumida

```
Browser
  └── Next.js 15 App Router (web/)
        ├── /loja, /produto, /carrinho, /checkout  ← público
        ├── /conta, /favoritos, /conta/pedidos      ← cliente autenticado
        └── /admin/*                                ← admin/staff

API Routes (web/app/api/)
  ├── /products, /products/[ref], /products/filters  ← loja
  ├── /orders, /orders/callback                      ← pedidos
  ├── /auth/register                                 ← registo de clientes
  └── /admin/*                                       ← painel admin

Supabase (base de dados + auth)
  ├── product, product_web, product_image            ← catálogo
  ├── online_order                                   ← encomendas
  ├── staff                                          ← equipa
  ├── reservation, lesson                            ← serviços presenciais
  └── web_category, web_setting                      ← configuração

Vendus (ERP externo)
  ├── Fonte de verdade: produtos, stock, preços
  └── Faturação: emite Fatura-Recibo ao confirmar pedido
```

---

## Commits recentes

| Commit | Descrição |
|---|---|
| `11e51d8` | Fix hydration error (Badge fora de DialogDescription) |
| `1535a9c` | Admin com shadcn/ui |
| `45c6fd9` | Aulas, reservas e orders com requireRole() |
| `f533106` | Fix ESLint + segurança register route |
| `c0212eb` | CI/CD + favoritos + pedidos cliente + fluxo pagamento |
| `ccfc750` | Grid de produtos 2 colunas mobile |
| `831bd38` | Categorias da sidebar ligadas ao Vendus |
| `e1e350d` | Segurança crítica (roles, RLS, rate-limit, CSP) |
