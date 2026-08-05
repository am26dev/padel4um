import { NextResponse } from "next/server";
import { vendusConfigured, vendusProductByRef } from "@/lib/vendus";
import { supabaseConfigured, supabasePublic } from "@/lib/supabase";
import { placeholderImg } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const { ref } = await ctx.params;
  const reference = decodeURIComponent(ref);

  if (!vendusConfigured() || !supabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "vendus ou supabase não configurados" }, { status: 502 });
  }

  const sb = supabasePublic();

  // Get from product table + live stock from Vendus
  const [productRes, v] = await Promise.all([
    sb.from("product").select("*").eq("reference", reference).eq("status", "on").maybeSingle(),
    vendusProductByRef(reference),
  ]);

  if (!productRes.data && !v) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const p = productRes.data as Record<string, unknown> | null;
  const typeId = v?.typeId || (p?.type_id as string) || "P";
  // Serviços não são "comprar-e-levar" — vivem em /servicos, não no fluxo de carrinho/checkout.
  if (typeId === "S") {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  // Get web overlay
  const webRes = await sb.from("product_web").select("*").eq("vendus_reference", reference).eq("visible", true).maybeSingle();
  const w = webRes.data as Record<string, unknown> | null;

  // Get images
  const imgRes = await sb.from("product_image").select("url,position").eq("vendus_reference", reference).order("position", { ascending: true });
  const images = (imgRes.data ?? []).map((r: { url: string }) => r.url);

  const fallbackImg = placeholderImg();
  const name = (w?.display_name as string) || (p?.name as string) || v?.name || "";
  const price = v?.price ?? Number(p?.price ?? 0);
  const stock = v?.stock ?? Number(p?.stock ?? 0);
  // Prioridade: fotos carregadas manualmente (product_image) > foto da própria Vendus > placeholder.
  const vendusImg = v?.image || (p?.vendus_image_url as string | null) || null;
  const galleryImages = images.length ? images : (vendusImg ? [vendusImg] : [fallbackImg]);

  return NextResponse.json({
    ok: true,
    product: {
      id: reference,
      reference,
      name,
      price,
      stock: stock,
      category: (w?.web_category as string) || String(p?.category_id ?? ""),
      gender: (w?.gender as string) || "unisex",
      sizes: Array.isArray(w?.sizes) ? w.sizes : [],
      colors: Array.isArray(w?.colors) ? w.colors : [],
      badge: (w?.badge as string) || null,
      // Prioridade: descrição escrita à mão no admin (overlay) > descrição vinda do Vendus.
      desc: (w?.description as string) || v?.description || (p?.description as string) || "",
      specs: w?.specs && typeof w.specs === "object" ? w.specs : {},
      isNew: Boolean(w?.is_new),
      isService: typeId === "S",
      brand: "Bullpadel",
      images: galleryImages,
      img: galleryImages[0],
    },
  });
}
