import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await requireRole("admin", "vendedor"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const estado = searchParams.get("estado") || "";
  const data = searchParams.get("data") || "";

  let query = supabaseAdmin().from("reservation").select("*").order("data", { ascending: false }).order("hora", { ascending: true }).limit(200);
  if (estado) query = query.eq("estado", estado);
  if (data) query = query.eq("data", data);

  const { data: reservations, error } = await query;
  if (error) {
    console.error("reservations list error:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, reservations: reservations ?? [] });
}

export async function POST(request: Request) {
  if (!(await requireRole("admin", "vendedor"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const b = await request.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "payload" }, { status: 400 });

  const { nome, contacto, data, hora, campo, notes } = b as Record<string, unknown>;
  if (!nome || !data || !hora) {
    return NextResponse.json({ error: "nome, data e hora são obrigatórios" }, { status: 400 });
  }

  const { data: inserted, error } = await supabaseAdmin()
    .from("reservation")
    .insert({ nome, contacto: contacto || "", data, hora, campo: campo || "", notes: notes || "" })
    .select()
    .single();

  if (error) {
    console.error("reservations create error:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, reservation: inserted });
}
