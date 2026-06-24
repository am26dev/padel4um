import { NextResponse } from "next/server";
import { vendusConfigured, vendusProductByRef } from "@/lib/vendus";
import { supabaseConfigured, supabasePublic } from "@/lib/supabase";
import { byId } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const { ref } = await ctx.params;
  const reference = decodeURIComponent(ref);

  if (!vendusConfigured() || !supabaseConfigured()) {
    const p = byId(reference);
    if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json({
      ok: true,
      demo: true,
      product: {
        id: p.id, reference: p.id, name: p.name, price: p.price, oldPrice: p.oldPrice,
        stock: p.stock, category: p.category, gender: p.gender, sizes: p.sizes, colors: p.colors,
        badge: p.badge, desc: p.desc ?? "", specs: p.specs ?? {}, isNew: p.isNew, brand: p.brand,
        images: [p.img], img: p.img,
      },
    });
  }

  const sb = supabasePublic();
  const [v, webRes] = await Promise.all([
    vendusProductByRef(reference),
    sb.from("product_web").select("*").eq("vendus_reference", reference).eq("visible", true).maybeSingle(),
  ]);

  const w = webRes.data as Record<string, unknown> | null;
  if (!v || !w) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const imgRes = await sb
    .from("product_image")
    .select("url,position")
    .eq("vendus_reference", reference)
    .order("position", { ascending: true });
  const images = (imgRes.data ?? []).map((r: { url: string }) => r.url);

  return NextResponse.json({
    ok: true,
    product: {
      id: reference,
      reference,
      name: (w.display_name as string) || v.name,
      price: v.price,
      oldPrice: null,
      stock: v.stock,
      category: (w.web_category as string) || "",
      gender: (w.gender as string) || "unisex",
      sizes: Array.isArray(w.sizes) ? w.sizes : [],
      colors: Array.isArray(w.colors) ? w.colors : [],
      badge: (w.badge as string) || null,
      desc: (w.description as string) || "",
      specs: w.specs && typeof w.specs === "object" ? w.specs : {},
      isNew: Boolean(w.is_new),
      brand: "Bullpadel",
      images: images.length ? images : ["/assets/img/products/01.jpg"],
      img: images[0] || "/assets/img/products/01.jpg",
    },
  });
}
