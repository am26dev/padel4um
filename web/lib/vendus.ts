type VendusResult = { status: number; data: unknown };

function config() {
  const base = process.env.VENDUS_BASE || "https://www.vendus.pt/ws/v1.1";
  const apiKey = process.env.VENDUS_API_KEY || "";
  const registerId = process.env.VENDUS_REGISTER_ID || null;
  const storeId = process.env.VENDUS_STORE_ID || null; // loja ONLINE (para stock); vazio = soma das lojas
  const documentType = process.env.VENDUS_DOCUMENT_TYPE || "FR";
  const allowOrigin = process.env.VENDUS_ALLOW_ORIGIN || "https://www.padel4um.ao";
  return { base, apiKey, registerId, storeId, documentType, allowOrigin };
}

export function vendusConfigured() {
  return Boolean(config().apiKey);
}

export function vendusCfg() {
  return config();
}

export async function vendusRequest(method: "GET" | "POST", endpoint: string, body?: unknown): Promise<VendusResult> {
  const cfg = config();
  const url = `${cfg.base.replace(/\/$/, "")}/${endpoint.replace(/^\//, "")}`;
  const auth = Buffer.from(`${cfg.apiKey}:`).toString("base64");

  try {
    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(25000),
    });
    const data = await res.json().catch(() => null);
    return { status: res.status, data };
  } catch (err) {
    return { status: 502, data: { error: "fetch_failed", detail: err instanceof Error ? err.message : String(err) } };
  }
}

// ===== Produtos =====

export type VendusRawProduct = {
  id?: string | number;
  reference?: string;
  title?: string;
  description?: string;
  gross_price?: number | string;
  type_id?: string;
  stock_control?: number | string;
  stock?: number | string;
  category_id?: number | string;
  stock_store?: { store?: string; store_id?: number | string; qty?: number | string }[];
};

export type VendusProduct = {
  reference: string;
  vendusId: string;
  name: string;
  price: number;
  stock: number;
  categoryId: string;
};

/** Stock disponível: se houver loja ONLINE configurada usa-a; senão soma as lojas (mín. 0). */
function availableStock(p: VendusRawProduct, storeId: string | null): number {
  const stores = Array.isArray(p.stock_store) ? p.stock_store : [];
  if (storeId) {
    const s = stores.find((x) => String(x.store_id) === String(storeId));
    return Math.max(0, Number(s?.qty ?? 0));
  }
  if (stores.length) {
    return Math.max(0, stores.reduce((sum, x) => sum + Number(x.qty ?? 0), 0));
  }
  return Math.max(0, Number(p.stock ?? 0));
}

function mapProduct(p: VendusRawProduct, storeId: string | null): VendusProduct {
  return {
    reference: (p.reference ?? "").trim(),
    vendusId: String(p.id ?? ""),
    name: (p.title ?? p.description ?? "").trim(),
    price: Number(p.gross_price ?? 0),
    stock: availableStock(p, storeId),
    categoryId: String(p.category_id ?? ""),
  };
}

/** Puxa TODOS os produtos de retalho (type=P) do Vendus, sem cache. Usado pelo sync. */
export async function vendusListAll(): Promise<VendusProduct[]> {
  const cfg = config();
  const all: VendusProduct[] = [];
  const perPage = 500;
  for (let page = 1; page <= 50; page++) {
    const { status, data } = await vendusRequest("GET", `products?per_page=${perPage}&page=${page}`);
    if (status >= 300 || !Array.isArray(data)) break;
    const rows = data as VendusRawProduct[];
    for (const raw of rows) {
      if (String(raw.type_id) !== "P") continue;
      all.push(mapProduct(raw, cfg.storeId));
    }
    if (rows.length < perPage) break;
  }
  return all;
}

// Cache curto em memória (por instância) para não martelar o Vendus a cada visita.
let _cache: { at: number; map: Map<string, VendusProduct> } | null = null;
const TTL_MS = 60_000;

/** Lista produtos de retalho (type=P) do Vendus, indexados por reference, com cache de 60s. */
export async function vendusProductsByRef(force = false): Promise<Map<string, VendusProduct>> {
  if (!force && _cache && Date.now() - _cache.at < TTL_MS) return _cache.map;

  const cfg = config();
  const map = new Map<string, VendusProduct>();
  // O Vendus não permite filtrar produto-vs-serviço na query (o campo `type` é estrutural).
  // Buscamos todos e ficamos só com os de retalho (type_id === "P").
  const perPage = 500;
  for (let page = 1; page <= 6; page++) {
    const { status, data } = await vendusRequest("GET", `products?per_page=${perPage}&page=${page}`);
    if (status >= 300 || !Array.isArray(data)) break;
    const rows = data as VendusRawProduct[];
    for (const raw of rows) {
      if (String(raw.type_id) !== "P") continue;
      const mapped = mapProduct(raw, cfg.storeId);
      if (mapped.reference) map.set(mapped.reference, mapped);
    }
    if (rows.length < perPage) break;
  }

  _cache = { at: Date.now(), map };
  return map;
}

/** Procura 1 produto por reference diretamente no Vendus (rápido, sem puxar o catálogo todo). */
export async function vendusProductByRef(reference: string): Promise<VendusProduct | null> {
  const cfg = config();
  const ref = reference.trim();
  const { status, data } = await vendusRequest("GET", `products?reference=${encodeURIComponent(ref)}&per_page=5`);
  if (status >= 300 || !Array.isArray(data)) return null;
  const rows = data as VendusRawProduct[];
  const match = rows.find((p) => (p.reference ?? "").trim() === ref) ?? rows[0];
  return match ? mapProduct(match, cfg.storeId) : null;
}

/** Busca direcionada de várias referências (só os produtos publicados). Muito mais rápido que o catálogo todo. */
export async function vendusProductsForRefs(refs: string[]): Promise<Map<string, VendusProduct>> {
  const cfg = config();
  const out = new Map<string, VendusProduct>();
  const unique = [...new Set(refs.map((r) => r.trim()).filter(Boolean))];
  const CONC = 6;
  for (let i = 0; i < unique.length; i += CONC) {
    const batch = unique.slice(i, i + CONC);
    const results = await Promise.all(
      batch.map(async (ref) => {
        const { status, data } = await vendusRequest("GET", `products?reference=${encodeURIComponent(ref)}&per_page=5`);
        if (status >= 300 || !Array.isArray(data)) return null;
        const rows = data as VendusRawProduct[];
        const match = rows.find((p) => (p.reference ?? "").trim() === ref) ?? rows[0];
        return match ? mapProduct(match, cfg.storeId) : null;
      })
    );
    for (const m of results) if (m && m.reference) out.set(m.reference, m);
  }
  return out;
}
