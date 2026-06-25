import { NextResponse } from "next/server";
import { supabaseConfigured, supabasePublic } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!supabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "Supabase não configurado" }, { status: 502 });
  }

  const sb = supabasePublic();

  // Categorias com pelo menos 1 produto activo + género disponíveis em paralelo
  const [productCatRes, vendCatRes, genderRes] = await Promise.all([
    // IDs de categorias que têm produtos activos (sem categoria nula ou "0")
    sb.from("product")
      .select("category_id")
      .eq("status", "on")
      .not("category_id", "is", null)
      .neq("category_id", "0"),

    // Todas as categorias Vendus activas, por ordem
    sb.from("vendus_category")
      .select("id, label, sort_order")
      .eq("active", true)
      .order("sort_order", { ascending: true }),

    // Géneros com produto_web visível
    sb.from("product_web")
      .select("gender")
      .eq("visible", true)
      .not("gender", "is", null),
  ]);

  // Conjunto de category_ids que têm produtos activos
  const activeCatIds = new Set<string>(
    (productCatRes.data ?? []).map((r: { category_id: string }) => r.category_id).filter(Boolean)
  );

  // Filtrar categorias Vendus para só as que têm produtos
  const categories = (vendCatRes.data ?? [])
    .filter((c: { id: string }) => activeCatIds.has(c.id))
    .map((c: { id: string; label: string }) => ({ id: c.id, label: c.label }));

  // Géneros
  const genderSet = new Set<string>(
    (genderRes.data ?? []).map((r: { gender: string }) => r.gender).filter(Boolean)
  );
  const ALL_GENDERS = [
    { id: "homem",  label: "Homem" },
    { id: "mulher", label: "Mulher" },
    { id: "unisex", label: "Unissexo" },
  ];
  const genders = genderSet.size > 0
    ? ALL_GENDERS.filter((g) => genderSet.has(g.id))
    : ALL_GENDERS;

  return NextResponse.json({ ok: true, categories, genders });
}
