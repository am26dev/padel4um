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
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const perPage = Math.min(50, Math.max(1, Number(searchParams.get("per_page")) || 24));
  const cat = searchParams.get("cat") || "";
  const q = searchParams.get("q") || "";
  const sort = searchParams.get("sort") || "name";

  const sb = supabasePublic();

  let query = sb
    .from("product")
    .select("reference, name, price, stock, category_id", { count: "exact" })
    .eq("status", "on");

  if (cat) query = query.eq("category_id", cat);
  if (q) {
    const safe = q.replace(/[%_]/g, "");
    if (safe) query = query.ilike("name", `%${safe}%`);
  }

  if (sort === "price-asc") query = query.order("price", { ascending: true });
  else if (sort === "price-desc") query = query.order("price", { ascending: false });
  else if (sort === "new") query = query.order("synced_at", { ascending: false });
  else query = query.order("name", { ascending: true });

  const from = (page - 1) * perPage;
  query = query.range(from, from + perPage - 1);

  const { data: productData, error: productError, count: total } = await query;

  if (productError) {
    const msg = productError.message || "";
    if (msg.includes("relation") || msg.includes("does not exist") || msg.includes("42P01")) {
      return NextResponse.json({
        ok: false,
        error: "Tabela product não encontrada. Executa o SQL de migração primeiro.",
        code: "missing_table",
      }, { status: 500 });
    }
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }

  const refs = (productData ?? []).map((p: { reference: string }) => p.reference);

  // Buscar overlays, imagens e referências explicitamente ocultas em paralelo
  const [webData, imgData, hiddenData] = await Promise.all([
    refs.length
      ? sb.from("product_web").select("vendus_reference, display_name, web_category, gender, sizes, colors, badge, description, specs, featured, is_new").in("vendus_reference", refs).eq("visible", true)
      : { data: [] },
    refs.length
      ? sb.from("product_image").select("vendus_reference, url, position").in("vendus_reference", refs).order("position", { ascending: true })
      : { data: [] },
    // Produtos explicitamente marcados como invisible pelo admin (visible=false)
    refs.length
      ? sb.from("product_web").select("vendus_reference").in("vendus_reference", refs).eq("visible", false)
      : { data: [] },
  ]);

  // Conjunto de referências que o admin ocultou explicitamente
  const hiddenRefs = new Set<string>(
    ((hiddenData as { data?: { vendus_reference: string }[] }).data ?? []).map((r) => r.vendus_reference)
  );

  const webMap = new Map<string, Record<string, unknown>>();
  for (const w of ((webData as { data?: Record<string, unknown>[] }).data ?? []) as Record<string, unknown>[]) {
    webMap.set(w.vendus_reference as string, w);
  }

  const imagesByRef = new Map<string, string[]>();
  for (const row of ((imgData as { data?: { vendus_reference: string; url: string }[] }).data ?? []) as { vendus_reference: string; url: string }[]) {
    const arr = imagesByRef.get(row.vendus_reference) ?? [];
    arr.push(row.url);
    imagesByRef.set(row.vendus_reference, arr);
  }

  const fallbackImg = placeholderImg();

  const items = (productData ?? [])
    .filter((p: { reference: string }) => !hiddenRefs.has(p.reference))
    .map((p: { reference: string; name: string; price: number; stock: number; category_id: string }) => {
    const w = webMap.get(p.reference);
    const images = imagesByRef.get(p.reference) ?? [];
    const img = images[0] || fallbackImg;
    return {
      id: p.reference,
      reference: p.reference,
      name: (w?.display_name as string) || p.name,
      price: p.price,
      oldPrice: null,
      stock: p.stock,
      category: (w?.web_category as string) || "",
      gender: (w?.gender as string) || "unisex",
      sizes: Array.isArray(w?.sizes) ? w.sizes : [],
      colors: Array.isArray(w?.colors) ? w.colors : [],
      badge: (w?.badge as string) || null,
      desc: (w?.description as string) || "",
      specs: w?.specs && typeof w.specs === "object" ? w.specs : {},
      featured: Boolean(w?.featured),
      isNew: Boolean(w?.is_new),
      brand: "Bullpadel",
      images,
      img,
    };
  });

  return NextResponse.json({
    ok: true,
    count: items.length,
    total: total ?? 0,
    page,
    per_page: perPage,
    products: items,
  });
}
