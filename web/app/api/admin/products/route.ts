import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { vendusProductsByRef } from "@/lib/vendus";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/** Lista todos os produtos de retalho do Vendus + estado de publicação (overlay Supabase). */
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const sb = supabaseAdmin();
  const [vendusMap, webRes, imgRes] = await Promise.all([
    vendusProductsByRef(true),
    sb.from("product_web").select("*"),
    sb.from("product_image").select("vendus_reference,url,position").order("position", { ascending: true }),
  ]);

  const overlay = new Map<string, Record<string, unknown>>();
  for (const w of (webRes.data ?? []) as Record<string, unknown>[]) {
    overlay.set(w.vendus_reference as string, w);
  }
  const imagesByRef = new Map<string, string[]>();
  for (const r of (imgRes.data ?? []) as { vendus_reference: string; url: string }[]) {
    const arr = imagesByRef.get(r.vendus_reference) ?? [];
    arr.push(r.url);
    imagesByRef.set(r.vendus_reference, arr);
  }

  const products = Array.from(vendusMap.values())
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((v) => {
      const w = overlay.get(v.reference);
      return {
        reference: v.reference,
        vendusId: v.vendusId,
        name: v.name,
        price: v.price,
        stock: v.stock,
        categoryId: v.categoryId,
        published: Boolean(w?.visible),
        overlay: w
          ? {
              display_name: w.display_name ?? null,
              web_category: w.web_category ?? null,
              gender: w.gender ?? "unisex",
              sizes: Array.isArray(w.sizes) ? w.sizes : [],
              colors: Array.isArray(w.colors) ? w.colors : [],
              badge: w.badge ?? null,
              description: w.description ?? "",
              featured: Boolean(w.featured),
              is_new: Boolean(w.is_new),
              visible: Boolean(w.visible),
            }
          : null,
        images: imagesByRef.get(v.reference) ?? [],
      };
    });

  return NextResponse.json({ ok: true, count: products.length, products });
}
