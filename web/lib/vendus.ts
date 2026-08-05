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

export async function vendusRequest(method: "GET" | "POST" | "PUT", endpoint: string, body?: unknown): Promise<VendusResult> {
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
  images?: { xs?: string; m?: string };
};

export type VendusProduct = {
  reference: string;
  vendusId: string;
  name: string;
  price: number;
  stock: number;
  categoryId: string;
  image: string | null;
  /** "P" = produto de retalho, "S" = serviço (aluguer de campo, aulas, …). */
  typeId: string;
  description: string;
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
    image: p.images?.m || p.images?.xs || null,
    typeId: String(p.type_id ?? "P").trim() || "P",
    description: (p.description ?? "").trim(),
  };
}

/** Puxa TODOS os produtos (retalho "P" + serviços "S") do Vendus, sem cache. Usado pelo sync. */
export async function vendusListAll(): Promise<VendusProduct[]> {
  const cfg = config();
  const all: VendusProduct[] = [];
  const perPage = 500;
  for (let page = 1; page <= 50; page++) {
    const { status, data } = await vendusRequest("GET", `products?per_page=${perPage}&page=${page}`);
    if (status >= 300 || !Array.isArray(data)) break;
    const rows = data as VendusRawProduct[];
    for (const raw of rows) {
      const t = String(raw.type_id ?? "");
      if (t !== "P" && t !== "S") continue;
      all.push(mapProduct(raw, cfg.storeId));
    }
    if (rows.length < perPage) break;
  }
  return all;
}

// Cache curto em memória (por instância) para não martelar o Vendus a cada visita.
let _cache: { at: number; map: Map<string, VendusProduct> } | null = null;
const TTL_MS = 60_000;

/** Lista produtos (retalho "P" + serviços "S") do Vendus, indexados por reference, com cache de 60s. */
export async function vendusProductsByRef(force = false): Promise<Map<string, VendusProduct>> {
  if (!force && _cache && Date.now() - _cache.at < TTL_MS) return _cache.map;

  const cfg = config();
  const map = new Map<string, VendusProduct>();
  const perPage = 500;
  for (let page = 1; page <= 6; page++) {
    const { status, data } = await vendusRequest("GET", `products?per_page=${perPage}&page=${page}`);
    if (status >= 300 || !Array.isArray(data)) break;
    const rows = data as VendusRawProduct[];
    for (const raw of rows) {
      const t = String(raw.type_id ?? "");
      if (t !== "P" && t !== "S") continue;
      const mapped = mapProduct(raw, cfg.storeId);
      if (mapped.reference) map.set(mapped.reference, mapped);
    }
    if (rows.length < perPage) break;
  }

  _cache = { at: Date.now(), map };
  return map;
}

// ===== Criação / Atualização de Produtos =====

/** Obtém o ID da unidade padrão no Vendus (ex: "unidade"). */
let _defaultUnitId: number | null = null;
export async function vendusDefaultUnitId(): Promise<number> {
  if (_defaultUnitId) return _defaultUnitId;
  const { status, data } = await vendusRequest("GET", "units");
  if (status >= 300 || !Array.isArray(data) || data.length === 0) {
    _defaultUnitId = 1;
    return 1;
  }
  const unit = data.find((u: Record<string, unknown>) => {
    const name = String(u.name ?? "").toLowerCase();
    return name.includes("unidad") || name === "unit" || name === "each" || name.includes("peça");
  }) ?? data[0];
  _defaultUnitId = Number(unit?.id ?? 1);
  return _defaultUnitId;
}

export type VendusCreateInput = {
  title: string;
  reference: string;
  gross_price: number;
  unit_id: number;
  category_id?: string | number;
  stock_control?: 0 | 1;
};

/** Cria um produto no Vendus. */
export async function vendusCreateProduct(input: VendusCreateInput): Promise<{ id: string; reference: string } | null> {
  const body: Record<string, unknown> = {
    title: input.title,
    reference: input.reference,
    type_id: "P",
    gross_price: input.gross_price,
    unit_id: input.unit_id,
    stock_control: input.stock_control ?? 1,
    status: "on",
  };
  if (input.category_id) body.category_id = Number(input.category_id);

  const { status, data } = await vendusRequest("POST", "products", body);
  if (status >= 300) return null;
  const d = data as Record<string, unknown> | null;
  if (!d) return null;
  return { id: String(d.id ?? ""), reference: String(d.reference ?? input.reference) };
}

export type VendusUpdateInput = {
  title?: string;
  gross_price?: number;
  stock?: number;
  status?: "on" | "off";
  category_id?: number;
};

/** Atualiza um produto no Vendus. Devolve true se OK. */
export async function vendusUpdateProduct(vendusId: string, input: VendusUpdateInput): Promise<boolean> {
  const body: Record<string, unknown> = {};
  if (input.title !== undefined) body.title = input.title;
  if (input.gross_price !== undefined) body.gross_price = input.gross_price;
  if (input.stock !== undefined) body.stock = input.stock;
  if (input.status !== undefined) body.status = input.status;
  if (input.category_id !== undefined) body.category_id = input.category_id;
  if (Object.keys(body).length === 0) return true;

  const { status } = await vendusRequest("PUT", `products/${vendusId}`, body);
  return status < 300;
}

// ===== Categorias =====

export type VendusCategory = {
  id: number;
  title: string;
  status: string;
  order: number;
};

/** Lista todas as categorias de produtos do Vendus. */
export async function vendusCategoryList(): Promise<VendusCategory[]> {
  const { status, data } = await vendusRequest("GET", "products/categories?per_page=200");
  if (status >= 300 || !Array.isArray(data)) return [];
  return data as VendusCategory[];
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
