import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";
import { vendusUpdateProduct } from "@/lib/vendus";

export const dynamic = "force-dynamic";

type Body = {
  display_name?: string | null;
  web_category?: string | null;
  gender?: string;
  sizes?: string[];
  colors?: string[];
  badge?: string | null;
  description?: string | null;
  specs?: Record<string, string>;
  featured?: boolean;
  is_new?: boolean;
  visible?: boolean;
  sort_order?: number;
  vendusId?: string;
  name?: string;
  price?: number;
  stock?: number;
  category_id?: number;
};

export async function PUT(request: Request, ctx: { params: Promise<{ ref: string }> }) {
  const user = await requireRole("admin", "vendedor");
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { ref } = await ctx.params;
  const reference = decodeURIComponent(ref);
  const b = (await request.json().catch(() => null)) as Body | null;
  if (!b) return NextResponse.json({ error: "payload" }, { status: 400 });

  // Campos comerciais (nome/preço/stock/categoria) escrevem no Vendus — admin-only.
  // Vendedor só pode editar a montra (overlay): display_name, descrição, imagens, etc.
  const touchesVendusCore = b.name !== undefined || b.price !== undefined || b.stock !== undefined || b.category_id !== undefined;
  if (touchesVendusCore && user.role !== "admin") {
    return NextResponse.json({ error: "Apenas admin pode editar dados comerciais (Vendus)." }, { status: 403 });
  }

  const sb = supabaseAdmin();

  const row = {
    vendus_reference: reference,
    display_name: b.display_name ?? null,
    web_category: b.web_category ?? null,
    gender: b.gender ?? "unisex",
    sizes: b.sizes ?? [],
    colors: b.colors ?? [],
    badge: b.badge ?? null,
    description: b.description ?? null,
    specs: b.specs ?? {},
    featured: b.featured ?? false,
    is_new: b.is_new ?? false,
    visible: b.visible ?? false,
    sort_order: b.sort_order ?? 0,
  };

  const { error: overlayError } = await sb.from("product_web").upsert(row, { onConflict: "vendus_reference" });
  if (overlayError) {
    console.error("product overlay upsert error:", overlayError.message);
    return NextResponse.json({ error: "db_error" }, { status: 502 });
  }

  if (b.name || b.price !== undefined || b.stock !== undefined || b.category_id !== undefined) {
    let vendusId = b.vendusId;
    if (!vendusId) {
      const { data: prod } = await sb.from("product").select("vendus_id").eq("reference", reference).single();
      vendusId = (prod as { vendus_id?: string } | null)?.vendus_id;
    }
    if (vendusId) {
      const vendusOk = await vendusUpdateProduct(vendusId, {
        title: b.name,
        gross_price: b.price,
        stock: b.stock,
        category_id: b.category_id,
      });
      if (!vendusOk) {
        return NextResponse.json({ error: "Erro ao atualizar no Vendus" }, { status: 502 });
      }

      const prodUpdate: Record<string, unknown> = {};
      if (b.name) prodUpdate.name = b.name;
      if (b.price !== undefined) prodUpdate.price = b.price;
      if (b.stock !== undefined) prodUpdate.stock = b.stock;
      if (Object.keys(prodUpdate).length > 0) {
        prodUpdate.synced_at = new Date().toISOString();
        await sb.from("product").update(prodUpdate).eq("reference", reference);
      }
    }
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ ref: string }> }) {
  // Desativar produto no Vendus é admin-only.
  if (!(await requireRole("admin"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { ref } = await ctx.params;
  const reference = decodeURIComponent(ref);

  const sb = supabaseAdmin();

  const { data: prod } = await sb.from("product").select("vendus_id").eq("reference", reference).single();
  const vendusId = (prod as { vendus_id?: string } | null)?.vendus_id;

  if (vendusId) {
    await vendusUpdateProduct(vendusId, { status: "off" });
  }

  await Promise.all([
    sb.from("product_web").update({ visible: false }).eq("vendus_reference", reference),
    sb.from("product").update({ status: "off", synced_at: new Date().toISOString() }).eq("reference", reference),
  ]);

  return NextResponse.json({ ok: true });
}
