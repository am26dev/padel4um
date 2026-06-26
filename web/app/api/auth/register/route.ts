import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "JSON inválido" }, { status: 400 }); }

  const { name, email, password } = body as Record<string, string>;

  if (!name?.trim() || !email?.trim() || !password) {
    return NextResponse.json({ error: "Preenche todos os campos." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "Palavra-passe com mínimo 6 caracteres." }, { status: 400 });
  }

  const admin = supabaseAdmin();
  const { error } = await admin.auth.admin.createUser({
    email: email.trim().toLowerCase(),
    password,
    user_metadata: { name: name.trim() },
    email_confirm: true, // confirma o email imediatamente (sem envio de email)
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("already registered") || msg.includes("already exists") || msg.includes("duplicate")) {
      return NextResponse.json({ error: "Email já registado." }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
