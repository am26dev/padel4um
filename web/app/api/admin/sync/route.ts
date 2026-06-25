import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { vendusListAll, vendusConfigured } from "@/lib/vendus";
import { supabaseAdmin, supabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST() {
  if (!(await requireRole("admin"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!vendusConfigured() || !supabaseConfigured()) {
    return NextResponse.json({ error: "vendus ou supabase não configurados" }, { status: 502 });
  }

  const sb = supabaseAdmin();
  const vendusProducts = await vendusListAll();

  let inserted = 0;
  let updated = 0;
  const now = new Date().toISOString();

  for (const v of vendusProducts) {
    const { error } = await sb.from("product").upsert(
      {
        reference: v.reference,
        vendus_id: v.vendusId,
        name: v.name,
        price: v.price,
        stock: v.stock,
        category_id: v.categoryId,
        type_id: "P",
        status: "on",
        synced_at: now,
      },
      { onConflict: "reference" }
    );
    const errCode = (error as { code?: string } | null)?.code;
    if (errCode === "42P01") {
      return NextResponse.json({ error: "tabela product não existe. Executa a migração SQL primeiro." }, { status: 500 });
    }
    if (!error) {
      inserted++;
    }
  }

  return NextResponse.json({
    ok: true,
    total: vendusProducts.length,
    inserted,
    updated,
    synced_at: now,
  });
}
