import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { vendusListAll, vendusConfigured } from "@/lib/vendus";
import { supabaseAdmin, supabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const BATCH_SIZE = 500;

export async function POST() {
  if (!(await requireRole("admin"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!vendusConfigured() || !supabaseConfigured()) {
    return NextResponse.json({ error: "vendus ou supabase não configurados" }, { status: 502 });
  }

  const sb = supabaseAdmin();
  const vendusProducts = await vendusListAll();
  const now = new Date().toISOString();

  // Dedup por reference: o Vendus já teve referências duplicadas no catálogo, o que faz o
  // upsert em lote falhar ("cannot affect row a second time") se caírem no mesmo batch.
  const dedup = new Map<string, (typeof vendusProducts)[number]>();
  for (const v of vendusProducts) if (v.reference) dedup.set(v.reference, v);

  const rows = [...dedup.values()].map((v) => ({
    reference: v.reference,
    vendus_id: v.vendusId,
    name: v.name,
    price: v.price,
    stock: v.stock,
    category_id: v.categoryId,
    vendus_image_url: v.image,
    type_id: v.typeId,
    description: v.description,
    status: "on",
    synced_at: now,
  }));

  // Bulk upsert em batches para evitar payloads demasiado grandes
  let errors = 0;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const { error } = await sb.from("product").upsert(batch, { onConflict: "reference" });
    if (error) {
      if ((error as { code?: string }).code === "42P01") {
        return NextResponse.json({ error: "tabela product não existe. Executa a migração SQL primeiro." }, { status: 500 });
      }
      console.error("sync batch error:", error.message);
      errors++;
    }
  }

  return NextResponse.json({
    ok: errors === 0,
    total: rows.length,
    synced_at: now,
    ...(errors > 0 ? { errors } : {}),
  });
}
