# Arquitetura do Frontend — Padel4um

## Princípio

Arquitetura em camadas orientada por domínios. Nenhuma parte do código sabe mais do que o necessário, facilitando manutenção, testes e evolução.

```
┌─────────────────────────────────────────────┐
│                  Pages                       │
│  (orquestração e roteamento)                │
├─────────────────────────────────────────────┤
│              Components/Domain               │
│  (UI específica, estado local, chama hooks) │
├─────────────────────────────────────────────┤
│              Hooks (TanStack Query)          │
│  (gestão de estado assíncrono e cache)      │
├─────────────────────────────────────────────┤
│              Services (HTTP Client)          │
│  (comunicação com a API Next.js)            │
├─────────────────────────────────────────────┤
│              Types (contratos)               │
│  (interfaces partilhadas Front/Back)        │
└─────────────────────────────────────────────┘
```

---

## Camadas

### 1. Types (`types.ts`)

**Responsabilidade**: Contrato de dados entre Frontend e Backend.

- Interfaces TypeScript que espelham as respostas da API
- Constantes partilhadas (ex: `CATEGORIES`)
- Se o backend mudar um campo, muda-se aqui e o TypeScript propaga o erro

```
web/lib/domain/products/types.ts   → ShopProduct, ProductsParams, FiltersResponse
web/lib/domain/admin/types.ts      → AdminProduct, Overlay, Order
```

### 2. Service (`service.ts`)

**Responsabilidade**: Comunicação bruta com a API Next.js.

- Apenas `fetch()` — sem estado, sem lógica de UI
- Funções que retornam `Promise<T>`
- Cada função mapeia a um endpoint REST

```
web/lib/domain/products/service.ts → fetchProducts(), fetchProduct(), fetchFilters()
web/lib/domain/admin/service.ts    → fetchAdminProducts(), createAdminProduct(), syncWithVendus()
```

### 3. Hooks (`hooks.ts`)

**Responsabilidade**: Gestão de estado assíncrono e cache via TanStack Query.

- Ponte entre Services e Components
- `useQuery()` para leituras, `useMutation()` para escritas
- Define `staleTime`, `gcTime`, `queryKey` por domínio
- `onSuccess` das mutations invalida o cache relevante

```
web/lib/domain/products/hooks.ts → useProducts(), useProduct(), useFilters()
web/lib/domain/admin/hooks.ts    → useAdminProducts(), useCreateProduct(), useSync()
```

### 4. Componentes de Domínio (`components/`)

**Responsabilidade**: UI específica de cada funcionalidade.

- Divididos por secção (admin/, product/, cart/)
- Recebem dados via props do hook ou do orquestrador
- Sem `fetch` direto — apenas reagem a `isLoading`, `isError`, `data`
- Usam Tailwind + CSS modules + Lucide Icons

```
components/admin/
  AdminLogin.tsx         → formulário de login
  AdminResumo.tsx        → KPIs + botão sync
  AdminProductFilters.tsx → barra pesquisa/filtros/criar
  AdminProductTable.tsx  → tabela paginada
  AdminProductCreate.tsx → modal criar produto
  AdminProductEdit.tsx   → painel editar montra + dados Vendus
  AdminEncomendas.tsx    → tabela de encomendas
  AdminApp.tsx           → orquestrador (~120 linhas)
```

### 5. Orquestrador (`AdminApp.tsx`, páginas)

**Responsabilidade**: Estado partilhado entre componentes e roteamento interno.

- Gerencia estado de navegação (section), filtros, paginação
- Passa props para os filhos
- Não contém lógica de API ou renderização complexa

---

## Fluxo de dados (exemplo: criar produto)

```
[AdminProductCreate]                     ← Componente
  → useCreateProduct()                   ← Hook (mutation)
    → createAdminProduct(input)          ← Service
      → POST /api/admin/products         ← API Next.js
        → vendusCreateProduct()          ← Backend: API Vendus
        → supabase.from("product")       ← Backend: Supabase
    → onSuccess: invalidate cache        ← Hook
      → AdminProductTable atualiza       ← UI reativa
```

## Fluxo de dados (exemplo: listar produtos)

```
[AdminApp]                               ← Orquestrador
  → useAdminProducts({page, q, cat})     ← Hook (query)
    → fetchAdminProducts(params)         ← Service
      → GET /api/admin/products?page=1   ← API Next.js
        → supabase.from("product")       ← Backend: Supabase (paginado)
    → { data, isLoading }               ← Hook
[AdminProductTable]                       ← Componente
  → products.map(p => <tr>)              ← UI
```

---

## Separação Frontend / Backend

```
web/
├── lib/domain/          ← FRONTEND (tipos, services, hooks)
│   ├── products/
│   └── admin/
├── components/          ← FRONTEND (UI)
├── app/(site)/          ← FRONTEND (páginas públicas)
│
├── app/api/             ← BACKEND (route handlers Next.js)
├── lib/vendus.ts        ← BACKEND (integração Vendus)
├── lib/supabase.ts      ← BACKEND (cliente Supabase server)
├── lib/admin-auth.ts    ← BACKEND (autenticação)
```

- O **frontend** nunca chama o Vendus ou o Supabase diretamente
- O **backend** nunca exporta tipos de UI
- A comunicação é sempre via `fetch()` para as rotas `/api/*`
- As rotas da API Next.js são o único ponto de contacto

## Vantagens

- **Separação total**: muda-se CSS sem tocar na lógica da API
- **Reutilização**: o mesmo hook `useAdminProducts` serve para Resumo e Produtos
- **Código limpo**: AdminApp.tsx baixou de 484 → 120 linhas
- **Segurança de tipos**: TypeScript em todas as camadas impede passar `string` onde se espera `AdminProduct`
- **Testabilidade**: services e hooks são testáveis isoladamente
