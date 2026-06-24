import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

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
};

/** Cria/atualiza a montra (overlay) de um produto Vendus. */
export async function PUT(request: Request, ctx: { params: Promise<{ ref: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { ref } = await ctx.params;
  const reference = decodeURIComponent(ref);
  const b = (await request.json().catch(() => null)) as Body | null;
  if (!b) return NextResponse.json({ error: "payload" }, { status: 400 });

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

  const { error } = await supabaseAdmin().from("product_web").upsert(row, { onConflict: "vendus_reference" });
  if (error) return NextResponse.json({ error: "supabase", detail: error.message }, { status: 502 });
  return NextResponse.json({ ok: true });
}

/** Despublica (esconde) o produto da loja. */
export async function DELETE(_req: Request, ctx: { params: Promise<{ ref: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { ref } = await ctx.params;
  const reference = decodeURIComponent(ref);
  const { error } = await supabaseAdmin().from("product_web").update({ visible: false }).eq("vendus_reference", reference);
  if (error) return NextResponse.json({ error: "supabase", detail: error.message }, { status: 502 });
  return NextResponse.json({ ok: true });
}
