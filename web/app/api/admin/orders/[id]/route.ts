import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";
import { vendusRequest, vendusCfg } from "@/lib/vendus";

export const dynamic = "force-dynamic";

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { id } = await ctx.params;

  const sb = supabaseAdmin();

  // Buscar a encomenda
  const { data: order, error: fetchError } = await sb
    .from("online_order")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !order) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  if (order.status !== "pending") {
    return NextResponse.json({ error: "Já foi processada (status: " + order.status + ")" }, { status: 400 });
  }

  const cfg = vendusCfg();
  const items = (order.items ?? []).map((it: Record<string, unknown>) => ({
    qty: Number(it.qty ?? 1),
    gross_price: Number(it.price ?? 0),
    title: it.name ?? "Produto",
    reference: it.reference as string | undefined,
  }));

  const doc: Record<string, unknown> = {
    type: "FR",
    client: {
      name: order.client?.name || "Consumidor Final",
      email: order.client?.email || "",
      mobile: order.client?.phone || "",
      address: order.client?.address || "",
      city: order.client?.city || "",
      country: "AO",
    },
    items,
    notes: `Encomenda online · padel4um.ao · ${order.ref || id}`,
  };
  if (cfg.registerId) doc.register_id = cfg.registerId;

  const { status, data } = await vendusRequest("POST", "documents", doc);
  if (status >= 300) {
    return NextResponse.json({ error: "Erro ao emitir fatura no Vendus", detail: data }, { status: 502 });
  }

  const result = data as { number?: string; id?: string } | null;
  const vendusId = result?.id ?? null;
  const vendusNumber = result?.number ?? result?.id ?? null;
  const vendusPdf = vendusId ? `${cfg.base.replace(/\/$/, "")}/documents/${vendusId}.pdf` : null;

  const { error: updateError } = await sb
    .from("online_order")
    .update({
      status: "invoiced",
      vendus_document_id: vendusId,
      vendus_number: vendusNumber,
      vendus_pdf: vendusPdf,
      seller_id: user.id,
      confirmed_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (updateError) {
    console.error("order confirm update error:", updateError.message);
    return NextResponse.json({ error: "db_error" }, { status: 502 });
  }

  return NextResponse.json({ ok: true, vendus_number: vendusNumber, vendus_pdf: vendusPdf });
}

export async function PUT(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const body = await request.json().catch(() => null) as { action?: string } | null;

  if (!body || body.action !== "cancel") {
    return NextResponse.json({ error: 'Ação inválida. Use { action: "cancel" }' }, { status: 400 });
  }

  const sb = supabaseAdmin();

  const { data: order } = await sb.from("online_order").select("status").eq("id", id).single();
  if (!order || order.status !== "pending") {
    return NextResponse.json({ error: "Só é possível cancelar encomendas pendentes." }, { status: 400 });
  }

  const { error } = await sb
    .from("online_order")
    .update({ status: "cancelled", seller_id: user.id, confirmed_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    console.error("order cancel error:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
