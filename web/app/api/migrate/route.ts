import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const staff = await requireRole("admin");
  if (!staff) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const results: { step: string; ok: boolean; detail?: string }[] = [];

  const SUPABASE_URL = process.env.SUPABASE_URL || "";
  const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

  if (!SUPABASE_URL || !SERVICE_KEY) {
    return NextResponse.json({ error: "supabase credentials missing" }, { status: 500 });
  }

  const sql = `
CREATE TABLE IF NOT EXISTS public.product (
  reference TEXT PRIMARY KEY,
  vendus_id TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL DEFAULT '',
  price DOUBLE PRECISION NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  category_id TEXT NOT NULL DEFAULT '',
  type_id TEXT NOT NULL DEFAULT 'P',
  stock_control INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'on',
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.product ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'product' AND policyname = 'product_select_public') THEN
    CREATE POLICY "product_select_public" ON public.product FOR SELECT USING (status = 'on');
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'product' AND policyname = 'product_all_service') THEN
    CREATE POLICY "product_all_service" ON public.product FOR ALL USING (true);
  END IF;
END $$;

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_product_name ON public.product USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_product_category ON public.product (category_id);
CREATE INDEX IF NOT EXISTS idx_product_status ON public.product (status);
`;

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SERVICE_KEY,
        Authorization: `Bearer ${SERVICE_KEY}`,
      },
    });

    if (res.status === 404) {
      results.push({ step: "rpc", ok: false, detail: "rpc endpoint not found, trying pg-meta..." });

      const res2 = await fetch(`${SUPABASE_URL}/pg-meta/default/query`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SERVICE_KEY,
          Authorization: `Bearer ${SERVICE_KEY}`,
        },
        body: JSON.stringify({ query: sql }),
      });
      const body2 = await res2.text();
      results.push({ step: "pg-meta", ok: res2.ok, detail: `status=${res2.status} body=${body2.slice(0, 300)}` });
    } else {
      const body = await res.text();
      results.push({ step: "rpc", ok: res.ok, detail: `status=${res.status} body=${body.slice(0, 300)}` });
    }
  } catch (err) {
    results.push({ step: "error", ok: false, detail: String(err) });
  }

  return NextResponse.json({ ok: results.some((r) => r.ok), results });
}
