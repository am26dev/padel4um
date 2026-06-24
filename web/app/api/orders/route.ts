import { NextResponse } from "next/server";
import { vendusRequest, vendusConfigured, vendusCfg } from "@/lib/vendus";
import { supabaseAdmin } from "@/lib/supabase";

type OrderItem = { reference?: string; id?: string; name?: string; qty?: number; price?: number };
type OrderPayload = {
  type?: string;
  ref?: string;
  paymentMethod?: string;
  totals?: { subtotal?: number; shipping?: number; total?: number };
  client?: { name?: string; email?: string; phone?: string; address?: string; city?: string };
  items?: OrderItem[];
};

async function logOrder(payload: OrderPayload, vendus: { id?: string | null; number?: string | null; pdf?: string | null }, status: string) {
  try {
    await supabaseAdmin().from("online_order").insert({
      ref: payload.ref ?? null,
      client: payload.client ?? {},
      items: payload.items ?? [],
      subtotal: payload.totals?.subtotal ?? null,
      shipping: payload.totals?.shipping ?? null,
      total: payload.totals?.total ?? null,
      payment_method: payload.paymentMethod ?? null,
      status,
      vendus_document_id: vendus.id ?? null,
      vendus_number: vendus.number ?? null,
      vendus_pdf: vendus.pdf ?? null,
    });
  } catch {
    // logging é best-effort; nunca falhar a encomenda por causa do registo
  }
}

export async function POST(request: Request) {
  const input = (await request.json().catch(() => null)) as OrderPayload | null;
  if (!input || !input.items || input.items.length === 0) {
    return NextResponse.json({ error: "payload", msg: "Itens em falta." }, { status: 400 });
  }

  const cfg = vendusCfg();

  // Sem Vendus configurado → modo demo (não emite fatura real).
  if (!vendusConfigured()) {
    const orderRef = input.ref || "P4U-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    await logOrder(input, {}, "demo");
    return NextResponse.json({ ok: true, demo: true, number: orderRef, id: null, pdf: null });
  }

  const items = input.items.map((it) => {
    const row: Record<string, unknown> = {
      qty: Number(it.qty ?? 1),
      gross_price: Number(it.price ?? 0),
      title: it.name ?? "Produto",
    };
    // Preferir reference (ou id) do Vendus para descontar o stock do produto certo.
    if (it.reference) row.reference = it.reference;
    else if (it.id) row.reference = it.id;
    return row;
  });

  const doc: Record<string, unknown> = {
    type: input.type || cfg.documentType,
    client: {
      name: input.client?.name || "Consumidor Final",
      email: input.client?.email || "",
      mobile: input.client?.phone || "",
      address: input.client?.address || "",
      city: input.client?.city || "",
      country: "AO",
    },
    items,
    notes: `Encomenda online · padel4um.ao${input.ref ? " · " + input.ref : ""}`,
  };
  if (cfg.registerId) doc.register_id = cfg.registerId;

  const { status, data } = await vendusRequest("POST", "documents", doc);
  if (status >= 300) {
    await logOrder(input, {}, "error");
    return NextResponse.json({ error: "vendus", code: status, detail: data }, { status: 502 });
  }

  const result = data as { number?: string; id?: string } | null;
  const vendus = {
    id: result?.id ?? null,
    number: result?.number ?? result?.id ?? null,
    pdf: result?.id ? `${cfg.base.replace(/\/$/, "")}/documents/${result.id}.pdf` : null,
  };
  await logOrder(input, vendus, "invoiced");

  return NextResponse.json({ ok: true, number: vendus.number, id: vendus.id, pdf: vendus.pdf });
}
