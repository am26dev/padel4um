import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  // Exige autenticação — previne abuso/spam do endpoint público
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { data: { user }, error: authError } = await supabaseAdmin().auth.getUser(authHeader.slice(7));
  if (authError || !user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const b = await request.json().catch(() => null);
  if (!b?.aluno || !b?.contacto) {
    return NextResponse.json({ error: "nome e contacto são obrigatórios" }, { status: 400 });
  }

  const { aluno, contacto, email, data, periodo, nivel, formato, mensagem } =
    b as Record<string, string>;

  const notes = [
    nivel ? `Nível: ${nivel}` : "",
    formato ? `Formato: ${formato}` : "",
    periodo ? `Período: ${periodo}` : "",
    email ? `Email: ${email}` : "",
    mensagem || "",
  ]
    .filter(Boolean)
    .join(" · ");

  const { data: inserted, error } = await supabaseAdmin()
    .from("lesson")
    .insert({ aluno, contacto, data: data || null, hora: periodo || "", notes })
    .select()
    .single();

  if (error) {
    console.error("lesson create error:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, lesson: inserted });
}
