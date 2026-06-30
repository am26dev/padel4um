import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await requireRole("admin", "vendedor"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const estado = searchParams.get("estado") || "";
  const data = searchParams.get("data") || "";

  let query = supabaseAdmin().from("lesson").select("*").order("data", { ascending: false }).order("hora", { ascending: true }).limit(200);
  if (estado) query = query.eq("estado", estado);
  if (data) query = query.eq("data", data);

  const { data: lessons, error } = await query;
  if (error) {
    console.error("lessons list error:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, lessons: lessons ?? [] });
}

export async function POST(request: Request) {
  if (!(await requireRole("admin", "vendedor"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const b = await request.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "payload" }, { status: 400 });

  const { aluno, contacto, professor, data, hora, notes } = b as Record<string, unknown>;
  if (!aluno || !data || !hora) {
    return NextResponse.json({ error: "aluno, data e hora são obrigatórios" }, { status: 400 });
  }

  const { data: inserted, error } = await supabaseAdmin()
    .from("lesson")
    .insert({ aluno, contacto: contacto || "", professor: professor || "", data, hora, notes: notes || "" })
    .select()
    .single();

  if (error) {
    console.error("lessons create error:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, lesson: inserted });
}
