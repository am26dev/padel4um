import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireRole("admin");
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { data, error } = await supabaseAdmin()
    .from("staff")
    .select("user_id, email, name, role, active, created_at")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("staff list error:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, staff: data ?? [] });
}

export async function POST(request: Request) {
  const user = await requireRole("admin");
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const b = await request.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "payload" }, { status: 400 });

  const { email, password, name, role } = b as Record<string, unknown>;
  if (!email || !password || !name || !role) {
    return NextResponse.json({ error: "email, password, name e role são obrigatórios" }, { status: 400 });
  }

  if (!["admin", "vendedor"].includes(String(role))) {
    return NextResponse.json({ error: "role inválida. Use admin ou vendedor." }, { status: 400 });
  }

  const sb = supabaseAdmin();

  const { data: authData, error: authError } = await sb.auth.admin.createUser({
    email: String(email),
    password: String(password),
    email_confirm: true,
  });

  if (authError || !authData?.user) {
    console.error("staff auth create error:", authError?.message);
    return NextResponse.json({ error: "Erro ao criar utilizador no Auth" }, { status: 502 });
  }

  const { error: staffError } = await sb.from("staff").insert({
    user_id: authData.user.id,
    email: String(email),
    name: String(name),
    role: String(role),
    active: true,
  });

  if (staffError) {
    // Rollback: tentar remover o user do Auth
    await sb.auth.admin.deleteUser(authData.user.id).catch(() => {});
    console.error("staff create error:", staffError.message);
    return NextResponse.json({ error: "db_error" }, { status: 502 });
  }

  return NextResponse.json({
    ok: true,
    staff: { user_id: authData.user.id, name, role, active: true },
  });
}
