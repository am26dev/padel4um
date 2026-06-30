import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireRole("admin"))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin().from("settings").select("key, value");
  if (error) return NextResponse.json({ error: "db_error" }, { status: 500 });

  const settings: Record<string, string> = {};
  data?.forEach((s) => { settings[s.key] = s.value; });
  return NextResponse.json({ ok: true, settings });
}
