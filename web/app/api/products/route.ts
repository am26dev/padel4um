import { NextRequest, NextResponse } from "next/server";
import { vendusConfigured } from "@/lib/vendus";
import { supabaseConfigured, supabasePublic } from "@/lib/supabase";
import { attachProductOverlay } from "@/lib/domain/products/query";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!vendusConfigured() || !supabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "Vendus ou Supabase não configurados" }, { status: 502 });
  }

  const { searchParams } = new URL(req.url);
  const page    = Math.max(1, Number(searchParams.get("page")) || 1);
  const perPage = Math.min(50, Math.max(1, Number(searchParams.get("per_page")) || 24));
  const cat     = searchParams.get("cat") || "";
  const q       = searchParams.get("q") || "";
  const sort    = searchParams.get("sort") || "name";

  // Cliente público para product (RLS garante só status='on')
  const sb = supabasePublic();

  let query = sb
    .from("product")
    .select("reference, name, price, category_id, vendus_image_url, stock, type_id", { count: "exact" })
    .eq("status", "on")
    // A loja só mostra produtos de retalho com stock. Serviços (type_id="S") vivem em /servicos.
    .eq("type_id", "P")
    .gt("stock", 0);

  if (cat) query = query.eq("category_id", cat);
  if (q) {
    const safe = q.replace(/[%_]/g, "");
    if (safe) query = query.ilike("name", `%${safe}%`);
  }

  if (sort === "price-asc")       query = query.order("price",     { ascending: true  });
  else if (sort === "price-desc") query = query.order("price",     { ascending: false });
  else if (sort === "new")        query = query.order("synced_at", { ascending: false });
  else                            query = query.order("name",      { ascending: true  });

  query = query.range((page - 1) * perPage, page * perPage - 1);

  const { data: productData, error: productError, count: total } = await query;

  if (productError) {
    const msg = productError.message || "";
    if (msg.includes("42P01") || msg.includes("does not exist")) {
      return NextResponse.json({ ok: false, error: "Tabela product não encontrada.", code: "missing_table" }, { status: 500 });
    }
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }

  const products = await attachProductOverlay(productData ?? []);

  return ok({ count: products.length, total: total ?? 0, page, per_page: perPage, products });
}

function ok(body: object) {
  const res = NextResponse.json({ ok: true, ...body });
  res.headers.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=300");
  return res;
}
