import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await requireRole("admin", "vendedor");
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get("status")?.trim() || "";

  let query = supabaseAdmin()
    .from("online_order")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  const VALID_STATUSES = ["pending", "paid", "processing", "invoiced", "shipped", "delivered", "cancelled"];
  if (statusFilter && VALID_STATUSES.includes(statusFilter)) {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = await query;
  if (error) {
    console.error("orders list error:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 502 });
  }

  return NextResponse.json({ ok: true, orders: data ?? [] });
}
