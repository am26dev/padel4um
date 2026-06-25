import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";

const orderItemSchema = z.object({
  reference: z.string().max(50).optional(),
  id: z.string().max(50).optional(),
  name: z.string().max(200).optional(),
  qty: z.number().int().positive().optional(),
  price: z.number().finite().optional(),
});

const orderPayloadSchema = z.object({
  ref: z.string().max(20).optional(),
  paymentMethod: z.string().max(50).optional(),
  totals: z.object({
    subtotal: z.number().finite().optional(),
    shipping: z.number().finite().optional(),
    total: z.number().finite().optional(),
  }).optional(),
  client: z.object({
    name: z.string().max(200).optional(),
    email: z.string().email().max(200).optional(),
    phone: z.string().max(50).optional(),
    address: z.string().max(500).optional(),
    city: z.string().max(100).optional(),
  }).optional(),
  items: z.array(orderItemSchema).min(1),
});

export async function POST(request: Request) {
  const parsed = await request.json().catch(() => null);
  if (!parsed) {
    return NextResponse.json({ error: "payload", msg: "JSON inválido." }, { status: 400 });
  }

  const result = orderPayloadSchema.safeParse(parsed);
  if (!result.success) {
    return NextResponse.json({ error: "validation", msg: result.error.issues[0]?.message || "Dados inválidos." }, { status: 400 });
  }

  const input = result.data;
  const orderRef = input.ref || "P4U-" + Math.random().toString(36).slice(2, 7).toUpperCase();

  const { error } = await supabaseAdmin().from("online_order").insert({
    ref: orderRef,
    client: input.client ?? {},
    items: input.items ?? [],
    subtotal: input.totals?.subtotal ?? null,
    shipping: input.totals?.shipping ?? null,
    total: input.totals?.total ?? null,
    payment_method: input.paymentMethod ?? null,
    status: "pending",
    vendus_document_id: null,
    vendus_number: null,
    vendus_pdf: null,
  });

  if (error) {
    return NextResponse.json({ error: "order_error" }, { status: 502 });
  }

  return NextResponse.json({ ok: true, pending: true, ref: orderRef });
}
