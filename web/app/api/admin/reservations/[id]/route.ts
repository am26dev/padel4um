import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function PUT(request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await requireRole("admin", "vendedor"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const b = await request.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "payload" }, { status: 400 });

  const allowed = ["estado", "nome", "contacto", "data", "hora", "campo", "notes"];
  const update: Record<string, unknown> = {};
  for (const key of allowed) {
    if (b[key] !== undefined) update[key] = b[key];
  }
  if (Object.keys(update).length === 0) return NextResponse.json({ error: "nada para atualizar" }, { status: 400 });

  const { error } = await supabaseAdmin().from("reservation").update(update).eq("id", id);
  if (error) {
    console.error("reservation update error:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await requireRole("admin", "vendedor"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const { error } = await supabaseAdmin().from("reservation").delete().eq("id", id);
  if (error) {
    console.error("reservation delete error:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
