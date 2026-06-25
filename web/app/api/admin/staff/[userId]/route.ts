import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function DELETE(_req: Request, ctx: { params: Promise<{ userId: string }> }) {
  const user = await requireRole("admin");
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { userId } = await ctx.params;
  const sb = supabaseAdmin();

  // Desativar o staff (nunca apagar para manter trilho)
  const { error } = await sb.from("staff").update({ active: false }).eq("user_id", userId);
  if (error) {
    console.error("staff deactivate error:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}

export async function PUT(request: Request, ctx: { params: Promise<{ userId: string }> }) {
  const user = await requireRole("admin");
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { userId } = await ctx.params;
  const b = await request.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "payload" }, { status: 400 });

  const update: Record<string, unknown> = {};
  if (b.name) update.name = b.name;
  if (b.role) update.role = b.role;
  if (b.active !== undefined) update.active = b.active;

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "nada para atualizar" }, { status: 400 });
  }

  const sb = supabaseAdmin();
  const { error } = await sb.from("staff").update(update).eq("user_id", userId);
  if (error) {
    console.error("staff update error:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
