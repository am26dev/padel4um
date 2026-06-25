# Checkout Auth Wall + Pay4All Scaffold

**Date:** 2026-06-25  
**Status:** Approved

## Problem

Customers can currently bypass checkout without an account. The order record has no customer identity attached, preventing order history, re-order, and future loyalty features. Pay4All payment gateway integration needs to be scaffolded so that plugging in credentials requires minimal changes.

## Goals

1. Guest can browse store and add items to cart freely.
2. Clicking "Finalizar compra" in cart requires a customer account.
3. Auth happens in a modal — cart stays visible in background.
4. After login/register the user is sent to `/checkout` automatically.
5. Checkout page is protected — unauthenticated users are bounced back to cart.
6. All "Encomenda" wording replaced with "Pedido".
7. Success screen shows "Pedido recebido!".
8. `/api/orders` records the authenticated customer's `user_id`.
9. Order table has payment columns ready for Pay4All.
10. A `/api/orders/callback` stub is in place for Pay4All webhook.

## Non-Goals

- Pay4All live redirect (no credentials yet).
- Customer order history UI.
- Social login (Google/Apple).
- Admin management of customer accounts.

---

## Architecture

### 1. Supabase Browser Client

**File:** `web/lib/supabase-browser.ts`

Singleton Supabase client for browser-side use. Uses the anon key from `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Only instantiated once (module-level singleton).

```ts
// Pseudo-code
const supabaseBrowser = createBrowserClient(url, anon);
export { supabaseBrowser };
```

New env vars needed: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (public — safe to expose).

### 2. CustomerAuthContext

**File:** `web/components/auth/CustomerAuthProvider.tsx`

- Wraps `(site)/layout.tsx` children.
- Maintains `session: Session | null` via `supabase.auth.onAuthStateChange`.
- Exposes `{ session, openAuthModal, closeAuthModal, modalOpen }`.
- `AuthModal` is rendered here (single instance, never remounted).

### 3. AuthModal Component

**File:** `web/components/auth/AuthModal.tsx`

- Full-screen backdrop + centred card.
- Two tabs: **Entrar** | **Criar conta**.
- Entrar: email + password → `supabase.auth.signInWithPassword()`
- Criar conta: nome + email + password → `supabase.auth.signUp()` with `{ data: { name } }`
- Inline error display (not toast).
- On success: `closeAuthModal()` + `router.push('/checkout')`.
- Closes on backdrop click or ESC key.

### 4. Cart Page — Auth Gate

**File:** `web/app/(site)/carrinho/page.tsx`

Replace `<Link href="/checkout">` with a `<button>` that calls:

```ts
function handleCheckout() {
  if (session) router.push('/checkout');
  else openAuthModal();
}
```

### 5. Checkout Page — Session Guard

**File:** `web/app/(site)/checkout/page.tsx`

On mount: call `supabase.auth.getSession()`. If no session → `router.replace('/carrinho')`.  
Pre-fill email field from `session.user.email`.  
Pre-fill name from `session.user.user_metadata.name` if available.

Replace all "Encomenda" → "Pedido" in labels, headings, and body text:
- `h3`: "A tua encomenda" → "O teu pedido"
- `textarea` label: "Notas da encomenda" → "Notas do pedido"
- Success heading: "Encomenda recebida!" → "Pedido recebido!"
- Success body text updated accordingly.

### 6. `/api/orders` Update

**File:** `web/app/api/orders/route.ts`

- Extract customer identity from Supabase session cookie (`supabaseServer().auth.getUser()`).
- Add `customer_id: user.id` and `payment_method: payload.payment_method` to the `online_order` insert.
- Response includes `pay4all_redirect: null` (future hook point).
- `ref` is still generated server-side (already done).

### 7. Database Migration

**File:** `supabase/migrations/006_add_payment_to_orders.sql`

```sql
ALTER TABLE online_order
  ADD COLUMN IF NOT EXISTS customer_id UUID REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS payment_method TEXT,
  ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS payment_ref TEXT;
```

### 8. Pay4All Callback Stub

**File:** `web/app/api/orders/callback/route.ts`

- Accepts `POST` from Pay4All webhook.
- Reads `x-pay4all-signature` header (HMAC-SHA256 of body + secret).
- When `PAY4ALL_WEBHOOK_SECRET` env var is not set → returns `200 OK` immediately (dev/stub mode).
- When set → validates HMAC, then updates `online_order.payment_status` and `payment_ref` based on payload.
- Always returns `200` to Pay4All even on validation errors (to prevent retries flooding logs); errors are logged server-side.

---

## Data Flow

```
User clicks "Finalizar compra"
  └─ session? YES → router.push('/checkout')
  └─ session? NO  → openAuthModal()
                      └─ Login/Register
                          └─ onAuthStateChange fires → session set
                          └─ router.push('/checkout')
                              └─ Checkout mounts → getSession() → OK
                              └─ Fills form (email pre-filled)
                              └─ placeOrder() → POST /api/orders
                                  └─ Server: getUser() from cookie
                                  └─ Insert order { customer_id, payment_method, ... }
                                  └─ Returns { ok, ref, pay4all_redirect: null }
                              └─ Success → "Pedido recebido!"
```

---

## Error Handling

| Scenario | Behaviour |
|---|---|
| Auth modal: wrong password | Inline error below button |
| Auth modal: email already exists | "Email já registado. Usa o separador Entrar." |
| Checkout: session expires mid-fill | On `placeOrder()` call, server returns 401 → show "Sessão expirada, inicia sessão novamente" |
| Checkout: cart empty on mount | Redirect `/carrinho` (existing behaviour) |
| Callback: missing Pay4All secret | Log warning, return 200 (stub mode) |
| Callback: invalid HMAC | Log error, return 200 (avoid retry storms) |

---

## Files Changed / Created

| File | Action |
|---|---|
| `web/lib/supabase-browser.ts` | Create |
| `web/components/auth/CustomerAuthProvider.tsx` | Create |
| `web/components/auth/AuthModal.tsx` | Create |
| `web/app/(site)/layout.tsx` | Edit — wrap with `CustomerAuthProvider` |
| `web/app/(site)/carrinho/page.tsx` | Edit — auth gate on checkout button |
| `web/app/(site)/checkout/page.tsx` | Edit — session guard, pre-fill, wording |
| `web/app/api/orders/route.ts` | Edit — attach customer_id + payment_method |
| `web/app/api/orders/callback/route.ts` | Create — Pay4All webhook stub |
| `supabase/migrations/006_add_payment_to_orders.sql` | Create |
| `web/next.config.js` | Comment noting Pay4All domain for CSP |

---

## Environment Variables

| Variable | Visibility | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Browser Supabase client |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Browser Supabase client |
| `PAY4ALL_WEBHOOK_SECRET` | Server-only | HMAC validation in callback (add when Pay4All provides it) |

Note: `SUPABASE_URL` and `SUPABASE_ANON_KEY` (without `NEXT_PUBLIC_`) already exist for server-side use. The public variants are aliases pointing to the same values but exposed to the browser bundle.

---

## Pay4All Plug-in Checklist (for when credentials arrive)

1. Set `PAY4ALL_WEBHOOK_SECRET` in production env.
2. Add Pay4All domain to `connect-src` and `form-action` in `next.config.js`.
3. In `/api/orders`, replace `pay4all_redirect: null` with real redirect URL from Pay4All initiation API call.
4. In `checkout/page.tsx`, if `pay4all_redirect` is non-null → `window.location.href = pay4all_redirect` instead of showing the success screen.
5. Success screen shown only after Pay4All callback confirms payment.
