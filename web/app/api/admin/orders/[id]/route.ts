import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";
import { vendusRequest, vendusCfg } from "@/lib/vendus";

export const dynamic = "force-dynamic";

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireRole("admin", "vendedor");
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const sb = supabaseAdmin();

  // Tenta fazer UPDATE atómico: só avança se status for 'paid' (pagamento já confirmado).
  // Evita race condition de dupla confirmação (dois cliques → duas faturas Vendus).
  const { data: locked, error: lockError } = await sb
    .from("online_order")
    .update({ status: "processing" })
    .eq("id", id)
    .eq("status", "paid")
    .select("id, ref, client, items, status")
    .single();

  if (lockError || !locked) {
    // Verificar se já foi processada
    const { data: existing } = await sb
      .from("online_order")
      .select("status, vendus_number")
      .eq("id", id)
      .single();
    if (!existing) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json(
      { error: `Encomenda já foi processada (status: ${existing.status})` },
      { status: 400 }
    );
  }

  const order = locked;
  const cfg = vendusCfg();
  const items = (order.items ?? []).map((it: Record<string, unknown>) => ({
    qty: Number(it.qty ?? 1),
    gross_price: Number(it.price ?? 0),
    title: it.name ?? "Produto",
    reference: it.reference as string | undefined,
  }));

  const clientEmail = order.client?.email || "";
  const doc: Record<string, unknown> = {
    type: "FR",
    client: {
      name: order.client?.name || "Consumidor Final",
      email: clientEmail,
      mobile: order.client?.phone || "",
      address: order.client?.address || "",
      city: order.client?.city || "",
      country: "AO",
    },
    items,
    notes: `Encomenda online · padel4um.ao · ${order.ref || id}`,
    // pdf_url: devolve um link descarregável real (não exige Basic auth), ao contrário de
    // construir manualmente documents/{id}.pdf — ver docs.vendus.pt/ws/v1.1/documents.doc
    output: "pdf_url",
  };
  if (cfg.registerId) doc.register_id = cfg.registerId;
  // Pedir ao Vendus para enviar a fatura por email ao cliente, se tivermos o email.
  if (clientEmail) {
    doc.send_email = "yes";
    doc.billing_email = clientEmail;
  }

  const { status, data } = await vendusRequest("POST", "documents", doc);

  if (status >= 300) {
    // Reverter para 'paid' (pagamento já confirmado) para permitir nova tentativa sem perder o estado
    await sb.from("online_order").update({ status: "paid" }).eq("id", id);
    return NextResponse.json({ error: "Erro ao emitir fatura no Vendus", detail: data }, { status: 502 });
  }

  const result = data as { number?: string; id?: string; output?: string; pdf_url?: string } | null;
  const vendusId = result?.id ?? null;
  const vendusNumber = result?.number ?? result?.id ?? null;
  // O Vendus devolve o link em `output` (quando output:"pdf_url" foi pedido) — com fallback
  // para `pdf_url` (nome alternativo visto na doc) e, por último, o link construído manualmente
  // (exige Basic auth para abrir; serve de último recurso).
  const vendusPdf =
    result?.output ||
    result?.pdf_url ||
    (vendusId ? `${cfg.base.replace(/\/$/, "")}/documents/${vendusId}.pdf` : null);

  const { error: updateError } = await sb
    .from("online_order")
    .update({
      status: "invoiced",
      vendus_document_id: vendusId,
      vendus_number: vendusNumber,
      vendus_pdf: vendusPdf,
      seller_id: user.id || null,
      confirmed_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (updateError) {
    // Fatura emitida mas DB falhou — registar erro crítico, não reverter (evitar duplicado)
    console.error("CRITICAL: fatura emitida no Vendus mas update DB falhou:", updateError.message, { id, vendusId });
    return NextResponse.json({ error: "db_error", vendus_id: vendusId }, { status: 502 });
  }

  return NextResponse.json({ ok: true, vendus_number: vendusNumber, vendus_pdf: vendusPdf });
}

export async function PUT(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireRole("admin", "vendedor");
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const body = await request.json().catch(() => null) as { action?: string } | null;

  if (!body || !["cancel", "mark_paid"].includes(body.action ?? "")) {
    return NextResponse.json({ error: 'Ação inválida. Use { action: "cancel" } ou { action: "mark_paid" }' }, { status: 400 });
  }

  const sb = supabaseAdmin();

  // ── Confirmar pagamento (pending → paid) ──────────────────────────────────
  if (body.action === "mark_paid") {
    const { data: updated, error } = await sb
      .from("online_order")
      .update({ status: "paid", payment_status: "confirmed", seller_id: user.id || null })
      .eq("id", id)
      .eq("status", "pending")
      .select("id")
      .single();

    if (error || !updated) {
      const { data: existing } = await sb.from("online_order").select("status").eq("id", id).single();
      if (!existing) return NextResponse.json({ error: "not_found" }, { status: 404 });
      return NextResponse.json({ error: `Só é possível confirmar pagamento de encomendas pendentes (status: ${existing.status})` }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  }

  // ── Cancelar (pending ou paid → cancelled) ────────────────────────────────
  const { data: cancelled, error } = await sb
    .from("online_order")
    .update({ status: "cancelled", seller_id: user.id || null, confirmed_at: new Date().toISOString() })
    .eq("id", id)
    .in("status", ["pending", "paid"])
    .select("id")
    .single();

  if (error || !cancelled) {
    const { data: existing } = await sb.from("online_order").select("status").eq("id", id).single();
    if (!existing) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json({ error: `Não é possível cancelar uma encomenda com status "${existing.status}"` }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
