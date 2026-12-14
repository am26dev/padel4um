import { NextRequest, NextResponse } from "next/server";
import { vendusConfigured } from "@/lib/vendus";
import { supabaseConfigured } from "@/lib/supabase";
import { attachProductOverlay, retailProducts } from "@/lib/domain/products/query";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!vendusConfigured() || !supabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "Vendus ou Supabase não configurados" }, { status: 502 });
  }

  const { searchParams } = new URL(req.url);
  const page    = Math.max(1, Number(searchParams.get("page")) || 1);
  const perPage = Math.min(50, Math.max(1, Number(searchParams.get("per_page")) || 24));
  const requestedCategories = searchParams.getAll("cat").filter(Boolean);
  const categories = [...new Set(requestedCategories.filter((id) => /^\d+$/.test(id)))];
  if (requestedCategories.length && !categories.length) {
    return ok({ count: 0, total: 0, page, per_page: perPage, products: [] });
  }
  const q       = searchParams.get("q") || "";
  const sort    = searchParams.get("sort") || "name";

  let query = retailProducts("reference, name, price, category_id, vendus_image_url, stock, type_id", true);

  if (categories.length) query = query.in("category_id", categories);
  if (q) {
    const safe = q.replace(/[%_]/g, "");
    if (safe) query = query.ilike("name", `%${safe}%`);
  }

  if (sort === "price-asc")       query = query.order("price",     { ascending: true  });
  else if (sort === "price-desc") query = query.order("price",     { ascending: false });
  else if (sort === "new")        query = query.order("synced_at", { ascending: false });
  else                            query = query.order("name",      { ascending: true  });

  query = query.order("reference").range((page - 1) * perPage, page * perPage - 1);

  const { data: productData, error: productError, count: total } = await query;

  if (productError) {
    if (productError.code === "PGRST103") {
      return ok({ count: 0, total: total ?? 0, page, per_page: perPage, products: [] });
    }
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
