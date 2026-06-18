# Integração Padel4um ↔ Vendus (faturação + stock cruzado)

Liga a loja online ao **Vendus** para que **loja física (POS) e site partilhem o mesmo stock e faturação**. O Vendus passa a ser o "cérebro" central.

## Como funciona

```
   Loja física (POS Vendus) ─┐
                             ├──►  VENDUS  ◄──  Backend (api/*.php)  ◄──  Site padel4um.ao
   Venda online (site) ──────┘     (stock +        (chave da API,            (catálogo + checkout)
                                     faturas)        seguro no servidor)
```

- **Venda no site** → `api/order.php` cria a **Fatura-Recibo (FR)** no Vendus → o stock desce automaticamente.
- **Venda na loja física** → desce o stock no Vendus → o site lê o stock atualizado via `api/products.php`.
- **Catálogo** → pode vir do Vendus (`products.php`), ficando os produtos/preços/stock geridos num só lado.

> A chave da API fica **só no servidor** (`api/config.php`), nunca no navegador.

## O que está incluído neste repositório

| Ficheiro | Função |
|---|---|
| `api/products.php` | Devolve produtos + stock do Vendus para o site |
| `api/order.php` | Cria a fatura no Vendus quando há uma compra online |
| `api/_vendus.php` | Comunicação com a API Vendus (Basic Auth) |
| `api/config.sample.php` | Modelo de configuração (copiar para `config.php`) |
| `assets/js/config.js` | `window.P4UM_API` — endereço do backend (vazio = modo demo) |

## Pôr a funcionar (requer alojamento com PHP, ex.: Hostinger)

1. **Obter a API KEY** no Vendus: *Definições → Integrações → API* (ativar um utilizador).
2. No servidor PHP, dentro de `api/`, copiar `config.sample.php` → `config.php` e preencher a `api_key` (e `register_id` se quiseres separar o canal online).
3. Carregar a pasta `api/` para o alojamento PHP (ex.: `public_html/api/` na Hostinger).
4. No site, definir o endereço em `assets/js/config.js`:
   ```js
   window.P4UM_API = "https://www.padel4um.ao/api";
   ```
5. Testar: `GET https://www.padel4um.ao/api/products.php` deve devolver os produtos do Vendus.

## Sincronização em tempo real (opcional, recomendado)

- **Webhooks do Vendus**: configurar para notificar o backend quando há vendas/alterações de stock na loja física, atualizando uma cache do catálogo (mais rápido que pedir ao Vendus a cada visita).
- Alternativa simples: o site pede o stock ao Vendus na página de produto/checkout (cache curta de 1–2 min).

## Notas

- Os nomes de campos (`gross_price`, `title`, `reference`, `stock`) seguem a doc Vendus v1.1 e podem precisar de pequeno ajuste à tua conta — testável assim que houver a API KEY.
- Tipos de documento Angola (AGT): **FR** (Fatura-Recibo) para venda paga online; configurável em `config.php`.
- O backend PHP **não corre no GitHub Pages** (que é estático). Tem de estar num alojamento PHP (Hostinger) ou equivalente serverless (Node/Cloudflare/Vercel) — a lógica é a mesma.
