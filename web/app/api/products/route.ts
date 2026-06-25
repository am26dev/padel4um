import { NextRequest, NextResponse } from "next/server";
import { vendusConfigured } from "@/lib/vendus";
import { supabaseConfigured, supabasePublic } from "@/lib/supabase";
import { placeholderImg } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!vendusConfigured() || !supabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "Vendus ou Supabase não configurados" }, { status: 502 });
  }

  const { searchParams } = new URL(req.url);
  const page    = Math.max(1, Number(searchParams.get("page")) || 1);
  const perPage = Math.min(50, Math.max(1, Number(searchParams.get("per_page")) || 24));
  const cat     = searchParams.get("cat") || "";
  const q       = searchParams.get("q") || "";
  const sort    = searchParams.get("sort") || "name";

  const sb = supabasePublic();

  let query = sb
    .from("product")
    .select("reference, name, price, category_id", { count: "exact" })
    .eq("status", "on");

  if (cat) query = query.eq("category_id", cat);
  if (q) {
    const safe = q.replace(/[%_]/g, "");
    if (safe) query = query.ilike("name", `%${safe}%`);
  }

  if (sort === "price-asc")  query = query.order("price",     { ascending: true  });
  else if (sort === "price-desc") query = query.order("price", { ascending: false });
  else if (sort === "new")   query = query.order("synced_at", { ascending: false });
  else                       query = query.order("name",      { ascending: true  });

  query = query.range((page - 1) * perPage, page * perPage - 1);

  const { data: productData, error: productError, count: total } = await query;

  if (productError) {
    const msg = productError.message || "";
    if (msg.includes("42P01") || msg.includes("does not exist")) {
      return NextResponse.json({ ok: false, error: "Tabela product não encontrada.", code: "missing_table" }, { status: 500 });
    }
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }

  const refs = (productData ?? []).map((p: { reference: string }) => p.reference);
  if (refs.length === 0) {
    return ok({ count: 0, total: total ?? 0, page, per_page: perPage, products: [] });
  }

  // 2 queries em paralelo (antes eram 3):
  // product_web: overlays + flag visible — numa só passagem
  // product_image: só o thumbnail (position=0) por produto
  const [webData, imgData] = await Promise.all([
    sb.from("product_web")
      .select("vendus_reference, display_name, web_category, badge, is_new, visible")
      .in("vendus_reference", refs),
    sb.from("product_image")
      .select("vendus_reference, url")
      .in("vendus_reference", refs)
      .eq("position", 0),
  ]);

  // Separar overlays e refs ocultos numa só iteração
  const webMap    = new Map<string, Record<string, unknown>>();
  const hiddenSet = new Set<string>();
  for (const w of ((webData.data ?? []) as Record<string, unknown>[])) {
    const ref = w.vendus_reference as string;
    if (w.visible === false) hiddenSet.add(ref);
    else if (w.visible === true) webMap.set(ref, w);
  }

  const imgMap = new Map<string, string>();
  for (const r of ((imgData.data ?? []) as { vendus_reference: string; url: string }[])) {
    imgMap.set(r.vendus_reference, r.url);
  }

  const fallback = placeholderImg();
  const products = (productData ?? [])
    .filter((p: { reference: string }) => !hiddenSet.has(p.reference))
    .map((p: { reference: string; name: string; price: number; category_id: string }) => {
      const w = webMap.get(p.reference);
      return {
        id:       p.reference,
        reference: p.reference,
        name:     (w?.display_name as string) || p.name,
        price:    p.price,
        oldPrice: null,
        category: (w?.web_category as string) || p.category_id,
        badge:    (w?.badge as string) || null,
        isNew:    Boolean(w?.is_new),
        brand:    "Bullpadel",
        img:      imgMap.get(p.reference) || fallback,
        // Campos de detalhe — vazios na lista para não inflar o payload
        stock: 0, gender: "unisex", sizes: [], colors: [],
        desc: "", specs: {}, featured: false, images: [],
      };
    });

  return ok({ count: products.length, total: total ?? 0, page, per_page: perPage, products });
}

function ok(body: object) {
  const res = NextResponse.json({ ok: true, ...body });
  // Browser e CDN/proxy: serve cached por 30 s, stale+revalidate em background por 5 min
  res.headers.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=300");
  return res;
}
