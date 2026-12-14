import { NextResponse } from "next/server";
import { supabaseConfigured, supabaseAdmin, supabasePublic } from "@/lib/supabase";

import { getStockedCategoryIds } from "@/lib/domain/products/query";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!supabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "Supabase não configurado" }, { status: 502 });
  }

  // Categorias: JOIN directo em SQL para evitar limite de rows do PostgREST
  // e dependência de RLS na tabela product
  const { data: catRows, error: categoryError } = await supabaseAdmin().rpc("get_active_categories");

  // Géneros com produto_web visível
  const { data: genderRows } = await supabasePublic()
    .from("product_web")
    .select("gender")
    .eq("visible", true)
    .not("gender", "is", null);

  if (categoryError) return NextResponse.json({ ok: false }, { status: 502 });
  const candidates = (catRows ?? []) as { id: string; label: string }[];
  const stocked = await getStockedCategoryIds(candidates.map(({ id }) => id));
  const categories = candidates.filter(({ id }) => stocked.has(id));

  const genderSet = new Set<string>(
    (genderRows ?? []).map((r: { gender: string }) => r.gender).filter(Boolean)
  );
  const ALL_GENDERS = [
    { id: "homem",  label: "Homem" },
    { id: "mulher", label: "Mulher" },
    { id: "unisex", label: "Unissexo" },
  ];
  const genders = genderSet.size > 0
    ? ALL_GENDERS.filter((g) => genderSet.has(g.id))
    : ALL_GENDERS;

  const res = NextResponse.json({ ok: true, categories, genders });
  res.headers.set("Cache-Control", "public, s-maxage=300, stale-while-revalidate=3600");
  return res;
}
