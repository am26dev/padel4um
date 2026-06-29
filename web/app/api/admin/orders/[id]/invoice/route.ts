import { NextResponse } from "next/server";
import { requireRole } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";
import { vendusCfg } from "@/lib/vendus";

export const dynamic = "force-dynamic";

// Fallback para quando o `vendus_pdf` (pdf_url) guardado na encomenda não está disponível:
// faz stream do PDF diretamente do endpoint documents/{id}.pdf, que exige Basic auth
// (por isso não pode ser um <a href> direto).
export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireRole("admin", "vendedor");
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const sb = supabaseAdmin();

  const { data: order } = await sb
    .from("online_order")
    .select("vendus_document_id, vendus_pdf")
    .eq("id", id)
    .single();

  if (!order?.vendus_document_id) {
    return NextResponse.json({ error: "Encomenda sem fatura emitida" }, { status: 404 });
  }

  const cfg = vendusCfg();
  const auth = Buffer.from(`${cfg.apiKey}:`).toString("base64");
  const url = `${cfg.base.replace(/\/$/, "")}/documents/${order.vendus_document_id}.pdf`;

  const res = await fetch(url, {
    headers: { Authorization: `Basic ${auth}` },
    signal: AbortSignal.timeout(25000),
  });

  if (!res.ok) {
    return NextResponse.json({ error: "Erro ao obter PDF do Vendus" }, { status: 502 });
  }

  const buf = await res.arrayBuffer();
  return new NextResponse(buf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="fatura-${order.vendus_document_id}.pdf"`,
    },
  });
}
