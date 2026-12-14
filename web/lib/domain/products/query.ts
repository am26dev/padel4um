import { supabaseAdmin, supabaseConfigured, supabasePublic } from "@/lib/supabase";
import { placeholderImg } from "./types";
import type { ShopProduct } from "./types";

export function retailProducts<Columns extends string>(columns: Columns, count = false) {
  return supabasePublic().from("product")
    .select(columns, count ? { count: "exact" } : undefined)
    .eq("status", "on")
    .eq("type_id", "P")
    .gt("stock", 0);
}

export async function getStockedCategoryIds(categoryIds: string[]) {
  const stocked = new Set<string>();
  if (!categoryIds.length) return stocked;

  const batchSize = 250;
  const admin = supabaseAdmin();
  for (let start = 0; stocked.size < categoryIds.length; start += batchSize) {
    const { data, error } = await retailProducts("reference, category_id")
      .in("category_id", categoryIds)
      .order("reference")
      .range(start, start + batchSize - 1);
    if (error) throw error;
    if (!data?.length) break;

    const candidates = data.filter(({ category_id }) => !stocked.has(category_id));
    if (candidates.length) {
      const { data: hidden, error: hiddenError } = await admin.from("product_web")
        .select("vendus_reference")
        .eq("visible", false)
        .in("vendus_reference", candidates.map(({ reference }) => reference));
      if (hiddenError) throw hiddenError;
      const hiddenRefs = new Set(hidden?.map(({ vendus_reference }) => vendus_reference));
      for (const { reference, category_id } of candidates) {
        if (!hiddenRefs.has(reference)) stocked.add(category_id);
      }
    }
    if (data.length < batchSize) break;
  }
  return stocked;
}

export type ProductRow = {
  reference: string;
  name: string;
  price: number;
  category_id: string;
  vendus_image_url: string | null;
  stock: number;
  type_id: string;
};

/**
 * Junta linhas cruas de `product` com o overlay de apresentação (`product_web` +
 * `product_image`) e devolve resumos prontos para listagem. Filtra os que estão
 * explicitamente escondidos (`product_web.visible === false`). Partilhado entre
 * `/api/products` e a homepage para não duplicar a lógica de junção.
 */
export async function attachProductOverlay(rows: ProductRow[]): Promise<ShopProduct[]> {
  if (rows.length === 0) return [];

  const adm = supabaseAdmin();
  const refs = rows.map((r) => r.reference);

  const [webData, imgData] = await Promise.all([
    adm.from("product_web")
      .select("vendus_reference, display_name, web_category, badge, is_new, visible")
      .in("vendus_reference", refs),
    adm.from("product_image")
      .select("vendus_reference, url")
      .in("vendus_reference", refs)
      .eq("position", 0),
  ]);

  const webMap = new Map<string, Record<string, unknown>>();
  const hiddenSet = new Set<string>();
  for (const w of ((webData.data ?? []) as Record<string, unknown>[])) {
    const ref = w.vendus_reference as string;
    if (w.visible === false) hiddenSet.add(ref);
    else webMap.set(ref, w);
  }

  const imgMap = new Map<string, string>();
  for (const r of ((imgData.data ?? []) as { vendus_reference: string; url: string }[])) {
    imgMap.set(r.vendus_reference, r.url);
  }

  const fallback = placeholderImg();
  return rows
    .filter((r) => !hiddenSet.has(r.reference))
    .map((p) => {
      const w = webMap.get(p.reference);
      return {
        id: p.reference,
        reference: p.reference,
        name: (w?.display_name as string) || p.name,
        price: p.price,
        oldPrice: null,
        category: (w?.web_category as string) || p.category_id,
        badge: (w?.badge as string) || null,
        isNew: Boolean(w?.is_new),
        isService: p.type_id === "S",
        brand: "Bullpadel",
        // Prioridade: foto carregada manualmente (product_image) > foto da própria Vendus > placeholder.
        img: imgMap.get(p.reference) || p.vendus_image_url || fallback,
        // Campos de detalhe — omitidos na lista para não inflar o payload
        stock: 0, gender: "unisex", sizes: [], colors: [],
        desc: "", specs: {}, featured: false, images: [],
      };
    });
}

/**
 * Produto da semana: product_web com featured=true e visible=true.
 * Devolve no máximo 1 produto com overlay, ou null se não houver nenhum.
 */
export async function getFeaturedProduct(): Promise<ShopProduct | null> {
  if (!supabaseConfigured()) return null;
  const sb = supabasePublic();
  const adm = supabaseAdmin();

  const { data: webRow } = await adm
    .from("product_web")
    .select("vendus_reference, display_name, web_category, badge, is_new, visible")
    .eq("featured", true)
    .eq("visible", true)
    .limit(1)
    .maybeSingle();

  if (!webRow) return null;

  const ref = webRow.vendus_reference as string;

  const { data: prod } = await sb
    .from("product")
    .select("reference, name, price, category_id, vendus_image_url, stock, type_id")
    .eq("reference", ref)
    .eq("status", "on")
    .maybeSingle();

  if (!prod) return null;

  const rows = await attachProductOverlay([prod as ProductRow]);
  return rows[0] ?? null;
}

/**
 * Novidades: 4 produtos activos mais recentemente sincronizados.
 * Usa o helper partilhado para overlay/imagem.
 */
export async function getNewestProducts(limit = 4): Promise<ShopProduct[]> {
  if (!supabaseConfigured()) return [];
  const sb = supabasePublic();

  const { data } = await sb
    .from("product")
    .select("reference, name, price, category_id, vendus_image_url, stock, type_id")
    .eq("status", "on")
    .eq("type_id", "P")
    .gt("stock", 0)
    .order("synced_at", { ascending: false })
    .limit(limit);

  return attachProductOverlay((data as ProductRow[]) ?? []);
}
