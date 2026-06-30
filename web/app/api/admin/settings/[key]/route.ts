import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ key: string }> }
) {
  if (!(await requireRole("admin"))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { key } = await params;
  const b = await request.json().catch(() => null);
  if (b?.value === undefined || b?.value === null) {
    return NextResponse.json({ error: "value obrigatório" }, { status: 400 });
  }

  const { error } = await supabaseAdmin()
    .from("settings")
    .upsert({ key, value: String(b.value), updated_at: new Date().toISOString() });

  if (error) return NextResponse.json({ error: "db_error" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
