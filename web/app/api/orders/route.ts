import { NextResponse } from "next/server";
import { vendusRequest, vendusConfigured, vendusCfg } from "@/lib/vendus";

type OrderItem = { id?: string; reference?: string; name?: string; qty?: number; price?: number };
type OrderPayload = {
  type?: string;
  ref?: string;
  client?: { name?: string; email?: string; phone?: string; address?: string; city?: string };
  items?: OrderItem[];
};

export async function POST(request: Request) {
  const input = (await request.json().catch(() => null)) as OrderPayload | null;
  if (!input || !input.items || input.items.length === 0) {
    return NextResponse.json({ error: "payload", msg: "Itens em falta." }, { status: 400 });
  }

  const cfg = vendusCfg();

  if (!vendusConfigured()) {
    const orderRef = input.ref || "P4U-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    return NextResponse.json({ ok: true, demo: true, number: orderRef, id: null, pdf: null });
  }

  const items = input.items.map((it) => {
    const row: Record<string, unknown> = {
      qty: Number(it.qty ?? 1),
      gross_price: Number(it.price ?? 0),
      title: it.name ?? "Produto",
    };
    if (it.reference) row.reference = it.reference;
    if (it.id) row.id = it.id;
    return row;
  });

  const doc = {
    type: input.type || cfg.documentType,
    register_id: cfg.registerId,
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

  const { status, data } = await vendusRequest("POST", "documents", doc);
  if (status >= 300) {
    return NextResponse.json({ error: "vendus", code: status, detail: data }, { status: 502 });
  }

  const result = data as { number?: string; id?: string } | null;
  return NextResponse.json({
    ok: true,
    number: result?.number ?? result?.id ?? null,
    id: result?.id ?? null,
    pdf: result?.id ? `${cfg.base.replace(/\/$/, "")}/documents/${result.id}.pdf` : null,
  });
}
