import { NextResponse } from "next/server";
import { supabaseConfigured, supabasePublic, supabaseAdmin } from "@/lib/supabase";
import { placeholderImg } from "@/lib/products";

export const dynamic = "force-dynamic";

// Aluguer de Material + Raquetes Padel — únicas categorias de serviço (type_id="S") mostradas
// ao público. As restantes ("Serviço" B2B, "Presente", "Torneio") ficam só na Vendus.
const RENTAL_CATEGORY_IDS = ["175355397", "139361345"];

export async function GET() {
  if (!supabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "Supabase não configurado" }, { status: 502 });
  }

  const sb = supabasePublic();
  const adm = supabaseAdmin();

  const { data: rows, error } = await sb
    .from("product")
    .select("reference, name, price, category_id, vendus_image_url, description")
    .eq("status", "on")
    .eq("type_id", "S")
    .in("category_id", RENTAL_CATEGORY_IDS)
    .order("name", { ascending: true });

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 502 });
  }

  const refs = (rows ?? []).map((r: { reference: string }) => r.reference);
  if (refs.length === 0) {
    return ok({ count: 0, services: [] });
  }

  const [webData, imgData] = await Promise.all([
    adm.from("product_web")
      .select("vendus_reference, display_name, description, visible")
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
  const services = (rows ?? [])
    .filter((r: { reference: string }) => !hiddenSet.has(r.reference))
    .map((r: { reference: string; name: string; price: number; category_id: string; vendus_image_url: string | null; description: string | null }) => {
      const w = webMap.get(r.reference);
      return {
        reference: r.reference,
        name: (w?.display_name as string) || r.name,
        price: r.price,
        category: r.category_id,
        desc: (w?.description as string) || r.description || "",
        img: imgMap.get(r.reference) || r.vendus_image_url || fallback,
      };
    });

  return ok({ count: services.length, services });
}

function ok(body: object) {
  const res = NextResponse.json({ ok: true, ...body });
  res.headers.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=300");
  return res;
}
