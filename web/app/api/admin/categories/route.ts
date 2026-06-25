import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";
import { vendusCategoryList } from "@/lib/vendus";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireRole("admin", "vendedor"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const sb = supabaseAdmin();
  const { data } = await sb.from("vendus_category").select("*").order("sort_order", { ascending: true });

  return NextResponse.json({ ok: true, categories: data ?? [] });
}

export async function POST() {
  if (!(await requireRole("admin"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const vendusCats = await vendusCategoryList();
  if (vendusCats.length === 0) {
    return NextResponse.json({ error: "Erro ao obter categorias do Vendus" }, { status: 502 });
  }

  const sb = supabaseAdmin();
  const rows = vendusCats
    .filter((c) => c.status === "on")
    .map((c, i) => ({
      id: String(c.id),
      label: c.title.trim(),
      sort_order: c.order || i + 1,
      active: true,
    }));

  const { error } = await sb.from("vendus_category").upsert(rows, { onConflict: "id" });
  if (error) {
    console.error("categories sync error:", error.message);
    return NextResponse.json({ error: "sync_error" }, { status: 502 });
  }

  return NextResponse.json({ ok: true, categories: rows });
}
