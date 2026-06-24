import { NextResponse } from "next/server";
import { vendusConfigured, vendusProductsForRefs } from "@/lib/vendus";
import { supabaseConfigured, supabasePublic } from "@/lib/supabase";
import { PRODUCTS } from "@/lib/products";

export const dynamic = "force-dynamic";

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

function demoCatalog() {
  const products = PRODUCTS.map((p) => ({
    id: p.id,
    reference: p.id,
    name: p.name,
    price: p.price,
    oldPrice: p.oldPrice,
    stock: p.stock,
    category: p.category,
    gender: p.gender,
    sizes: p.sizes,
    colors: p.colors,
    badge: p.badge,
    desc: p.desc ?? "",
    specs: p.specs ?? {},
    featured: false,
    isNew: p.isNew,
    brand: p.brand,
    images: [p.img],
    img: p.img,
  }));
  return NextResponse.json({ ok: true, demo: true, count: products.length, products });
}

export async function GET() {
  // Sem Vendus ou sem Supabase configurados → catálogo demo (catálogo local atual).
  if (!vendusConfigured() || !supabaseConfigured()) {
    return demoCatalog();
  }

  const sb = supabasePublic();
  const webRes = await sb
    .from("product_web")
    .select("*")
    .eq("visible", true)
    .order("sort_order", { ascending: true });

  if (webRes.error) {
    return NextResponse.json({ error: "supabase", detail: webRes.error.message }, { status: 502 });
  }

  const web = (webRes.data ?? []) as WebRow[];
  const refs = web.map((w) => w.vendus_reference);

  // Só busca ao Vendus os produtos publicados (rápido), não o catálogo inteiro.
  const vendusMap = await vendusProductsForRefs(refs);

  // Fotos de todos os produtos visíveis numa só query.
  const imgRes = refs.length
    ? await sb.from("product_image").select("vendus_reference,url,position").in("vendus_reference", refs)
    : { data: [], error: null };
  const imagesByRef = new Map<string, string[]>();
  for (const row of (imgRes.data ?? []) as { vendus_reference: string; url: string; position: number }[]) {
    const arr = imagesByRef.get(row.vendus_reference) ?? [];
    arr.push(row.url);
    imagesByRef.set(row.vendus_reference, arr);
  }

  const products = web
    .map((w) => {
      const v = vendusMap.get(w.vendus_reference);
      if (!v) return null; // publicado mas já não existe no Vendus → não mostrar
      const images = imagesByRef.get(w.vendus_reference) ?? [];
      return {
        id: w.vendus_reference,
        reference: w.vendus_reference,
        name: w.display_name || v.name,
        price: v.price,
        oldPrice: null as number | null,
        stock: v.stock,
        category: w.web_category || "",
        gender: w.gender || "unisex",
        sizes: Array.isArray(w.sizes) ? w.sizes : [],
        colors: Array.isArray(w.colors) ? w.colors : [],
        badge: w.badge,
        desc: w.description || "",
        specs: w.specs && typeof w.specs === "object" ? w.specs : {},
        featured: w.featured,
        isNew: w.is_new,
        brand: "Bullpadel",
        images: images.length ? images : ["/assets/img/products/01.jpg"],
        img: images[0] || "/assets/img/products/01.jpg",
      };
    })
    .filter(Boolean);

  return NextResponse.json({ ok: true, count: products.length, products });
}
