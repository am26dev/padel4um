import { NextRequest, NextResponse } from "next/server";
import { vendusConfigured, vendusProductByRef } from "@/lib/vendus";
import { supabaseConfigured, supabasePublic } from "@/lib/supabase";
import { placeholderImg } from "@/lib/products";

export const dynamic = "force-dynamic";

type ProductRow = {
  reference: string;
  name: string;
  price: number;
  stock: number;
  category_id: string;
  status: string;
};

type WebRow = {
  vendus_reference: string;
  display_name: string | null;
  web_category: string | null;
  gender: string | null;
  sizes: unknown;
  colors: unknown;
  badge: string | null;
  description: string | null;
  specs: unknown;
  featured: boolean;
  is_new: boolean;
  sort_order: number;
};

export async function GET(req: NextRequest) {
  if (!vendusConfigured() || !supabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "vendus ou supabase não configurados" }, { status: 502 });
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const perPage = Math.min(50, Math.max(1, Number(searchParams.get("per_page")) || 24));
  const cat = searchParams.get("cat") || "";
  const q = searchParams.get("q") || "";
  const sort = searchParams.get("sort") || "name";
  const gender = searchParams.get("gender") || "";
  const sale = searchParams.get("sale") === "1";

  const sb = supabasePublic();

  // Build base query on product (only visible/on products)
  let base = sb.from("product").select("reference, name, price, stock, category_id, status", { count: "exact" }).eq("status", "on");

  if (cat) {
    base = base.eq("category_id", cat);
  }

  if (q) {
    base = base.ilike("name", `%${q}%`);
  }

  if (sort === "price-asc") base = base.order("price", { ascending: true });
  else if (sort === "price-desc") base = base.order("price", { ascending: false });
  else if (sort === "new") base = base.order("synced_at", { ascending: false });
  else base = base.order("name", { ascending: true });

  const from = (page - 1) * perPage;
  const to = from + perPage - 1;
  base = base.range(from, to);

  const { data: productData, error: productError, count: total } = await base;
  if (productError) {
    // If table doesn't exist, return helpful error
    if (productError.code === "42P01" || productError.message?.includes?.("relation") || productError.message?.includes?.("does not exist")) {
      return NextResponse.json({ ok: false, error: "Tabela product não encontrada. Executa a migração SQL primeiro.", code: "missing_table" }, { status: 500 });
    }
    return NextResponse.json({ ok: false, error: productError.message }, { status: 502 });
  }

  const products = productData as ProductRow[];

  // Get web overlays for these products
  const refs = products.map((p) => p.reference);
  const webMap = new Map<string, WebRow>();
  if (refs.length) {
    const { data: webData } = await sb.from("product_web").select("*").in("vendus_reference", refs).eq("visible", true);
    for (const w of (webData ?? []) as WebRow[]) {
      webMap.set(w.vendus_reference, w);
    }
  }

  // Get images for these products
  const imagesByRef = new Map<string, string[]>();
  if (refs.length) {
    const { data: imgData } = await sb.from("product_image").select("vendus_reference,url,position").in("vendus_reference", refs).order("position", { ascending: true });
    for (const row of (imgData ?? []) as { vendus_reference: string; url: string }[]) {
      const arr = imagesByRef.get(row.vendus_reference) ?? [];
      arr.push(row.url);
      imagesByRef.set(row.vendus_reference, arr);
    }
  }

  const fallbackImg = placeholderImg();

  const items = products.map((p) => {
    const w = webMap.get(p.reference);
    const images = imagesByRef.get(p.reference) ?? [];
    const img = images[0] || fallbackImg;
    return {
      id: p.reference,
      reference: p.reference,
      name: w?.display_name || p.name,
      price: p.price,
      oldPrice: null,
      stock: p.stock,
      category: w?.web_category || "",
      gender: w?.gender || "unisex",
      sizes: Array.isArray(w?.sizes) ? w.sizes : [],
      colors: Array.isArray(w?.colors) ? w.colors : [],
      badge: w?.badge || null,
      desc: w?.description || "",
      specs: w?.specs && typeof w.specs === "object" ? w.specs : {},
      featured: w?.featured || false,
      isNew: w?.is_new || false,
      brand: "Bullpadel",
      images,
      img,
    };
  });

  // Filter by gender (after join because gender is in product_web)
  let filtered = items;
  if (gender) {
    filtered = filtered.filter((i) => i.gender === gender);
  }
  // Sale filter
  if (sale) {
    filtered = filtered.filter((i) => i.oldPrice != null);
  }

  return NextResponse.json({
    ok: true,
    count: filtered.length,
    total: total ?? 0,
    page,
    per_page: perPage,
    products: filtered,
  });
}
