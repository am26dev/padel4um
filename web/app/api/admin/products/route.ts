import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";
import { vendusCreateProduct, vendusDefaultUnitId } from "@/lib/vendus";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await requireRole("admin", "vendedor"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const perPage = Math.min(100, Math.max(1, parseInt(searchParams.get("per_page") ?? "30")));
  const q = searchParams.get("q")?.trim() || "";
  const cat = searchParams.get("cat")?.trim() || "";
  const type = searchParams.get("type")?.trim() || "";
  const statusFilter = searchParams.get("status")?.trim() || "all";

  const sb = supabaseAdmin();

  let filterRefs: string[] | null = null;
  if (cat || statusFilter !== "all") {
    let webQuery = sb.from("product_web").select("vendus_reference");
    if (cat) webQuery = webQuery.eq("web_category", cat);
    if (statusFilter === "published") webQuery = webQuery.eq("visible", true);
    else if (statusFilter === "unpublished") webQuery = webQuery.or("visible.is.null,visible.eq.false");
    const { data: webData } = await webQuery;
    if (webData) {
      filterRefs = webData.map((r: Record<string, unknown>) => r.vendus_reference as string);
      if (filterRefs.length === 0) {
        return NextResponse.json({ ok: true, products: [], total: 0, page, perPage, pages: 0 });
      }
    }
  }

  let query = sb.from("product").select("*", { count: "exact" });

  if (q) {
    const safe = q.replace(/[%_]/g, "");
    query = query.or(`reference.ilike.%${safe}%,name.ilike.%${safe}%`);
  }
  if (filterRefs) {
    query = query.in("reference", filterRefs);
  }
  if (type) {
    query = query.eq("category_id", type);
  }

  const { data: products, count: total, error } = await query
    .order("name", { ascending: true })
    .range((page - 1) * perPage, page * perPage - 1);

  if (error) {
    console.error("products list error:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }

  const refs = (products ?? []).map((p: Record<string, unknown>) => p.reference as string);

  const [catRes] = await Promise.all([
    sb.from("vendus_category").select("id, label"),
  ]);
  const vendusCatMap = new Map<string, string>();
  if (catRes.data) {
    for (const c of (catRes.data as { id: string; label: string }[])) {
      vendusCatMap.set(c.id, c.label);
    }
  }

  let webData: Record<string, unknown>[] = [];
  let imgData: { vendus_reference: string; url: string; position: number }[] = [];

  if (refs.length > 0) {
    const [webRes, imgRes] = await Promise.all([
      sb.from("product_web").select("*").in("vendus_reference", refs),
      sb.from("product_image").select("*").in("vendus_reference", refs).order("position", { ascending: true }),
    ]);
    webData = (webRes.data ?? []) as Record<string, unknown>[];
    imgData = (imgRes.data ?? []) as { vendus_reference: string; url: string; position: number }[];
  }

  const overlayMap = new Map<string, Record<string, unknown>>();
  for (const w of webData) {
    overlayMap.set(w.vendus_reference as string, w);
  }
  const imgMap = new Map<string, string[]>();
  for (const r of imgData) {
    const arr = imgMap.get(r.vendus_reference) ?? [];
    arr.push(r.url);
    imgMap.set(r.vendus_reference, arr);
  }

  const result = (products ?? []).map((v: Record<string, unknown>) => {
    const w = overlayMap.get(v.reference as string);
    return {
      reference: v.reference,
      vendusId: v.vendus_id,
      name: v.name,
      price: v.price ?? 0,
      stock: v.stock,
      categoryId: v.category_id,
      vendusCategory: vendusCatMap.get(String(v.category_id ?? "")) || "",
      published: Boolean((w?.visible as boolean | undefined)),
      vendusImage: (v.vendus_image_url as string | null) ?? null,
      overlay: w
        ? {
            display_name: (w.display_name as string | null) ?? null,
            web_category: (w.web_category as string | null) ?? null,
            gender: (w.gender as string) ?? "unisex",
            sizes: Array.isArray(w.sizes) ? w.sizes : [],
            colors: Array.isArray(w.colors) ? w.colors : [],
            badge: (w.badge as string | null) ?? null,
            description: (w.description as string) ?? "",
            featured: Boolean(w.featured),
            is_new: Boolean(w.is_new),
            visible: Boolean(w.visible),
          }
        : null,
      images: imgMap.get(v.reference as string) ?? [],
    };
  });

  const pages = Math.ceil((total ?? 0) / perPage);

  return NextResponse.json({ ok: true, products: result, total: total ?? 0, page, perPage, pages });
}

export async function POST(request: Request) {
  // Criar produto novo no Vendus é admin-only — vendedor só gere a montra de produtos existentes.
  if (!(await requireRole("admin"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const b = await request.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "payload" }, { status: 400 });

  const { reference, name, price, category_id, stock } = b as Record<string, unknown>;
  if (!reference || !name || price == null) {
    return NextResponse.json({ error: "reference, name e price são obrigatórios" }, { status: 400 });
  }

  const ref = String(reference).trim();
  if (!ref) return NextResponse.json({ error: "reference inválida" }, { status: 400 });

  const unitId = await vendusDefaultUnitId();

  const created = await vendusCreateProduct({
    title: String(name),
    reference: ref,
    gross_price: Number(price),
    unit_id: unitId,
    category_id: category_id ? String(category_id) : undefined,
    stock_control: 1,
  });

  if (!created) {
    return NextResponse.json({ error: "Erro ao criar produto no Vendus. Verifica se a referência já existe." }, { status: 502 });
  }

  const sb = supabaseAdmin();
  const { error: insertError } = await sb.from("product").upsert(
    {
      reference: created.reference,
      vendus_id: created.id,
      name: String(name),
      price: Number(price),
      stock: stock != null ? Number(stock) : 0,
      category_id: category_id ? String(category_id) : "",
      type_id: "P",
      status: "on",
      synced_at: new Date().toISOString(),
    },
    { onConflict: "reference" }
  );

  if (insertError) {
    console.error("products create error:", insertError.message);
    return NextResponse.json({ error: "db_error" }, { status: 502 });
  }

  return NextResponse.json({ ok: true, reference: created.reference, vendusId: created.id });
}
