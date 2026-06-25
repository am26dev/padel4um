import { NextResponse } from "next/server";
import { supabaseConfigured, supabasePublic } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!supabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "Supabase não configurado" }, { status: 502 });
  }

  const sb = supabasePublic();

  const [catRes, genderRes] = await Promise.all([
    sb.from("web_category").select("*").order("sort_order", { ascending: true }),
    sb.from("product_web").select("gender").eq("visible", true).not("gender", "is", null),
  ]);

  const categories = (catRes.data ?? []) as { id: string; label: string; sort_order: number }[];
  const genderRows = (genderRes.data ?? []) as { gender: string }[];

  const genderSet = new Set<string>();
  for (const r of genderRows) {
    if (r.gender) genderSet.add(r.gender);
  }

  const genders = [
    { id: "homem", label: "Homem" },
    { id: "mulher", label: "Mulher" },
    { id: "unisex", label: "Unissexo" },
  ].filter((g) => genderSet.has(g.id));

  return NextResponse.json({
    ok: true,
    categories,
    genders: genders.length ? genders : [{ id: "homem", label: "Homem" }, { id: "mulher", label: "Mulher" }, { id: "unisex", label: "Unissexo" }],
  });
}
