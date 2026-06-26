import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { data: orders, error } = await supabaseAdmin()
    .from("online_order")
    .select("id, ref, status, payment_method, payment_status, total, items, client, created_at, vendus_pdf, vendus_number")
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: "db_error" }, { status: 502 });
  return NextResponse.json({ ok: true, orders: orders ?? [] });
}

// Rate limiting em memória (por instância Next.js).
// Suficiente para travar abuso simples; em produção multi-pod usar Redis.
const RATE_WINDOW_MS = 60_000; // 1 minuto
const RATE_MAX = 5; // máx 5 pedidos por IP por minuto
const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX) return false;
  entry.count++;
  return true;
}

const orderItemSchema = z.object({
  reference: z.string().max(50).optional(),
  id: z.string().max(50).optional(),
  name: z.string().max(200).optional(),
  qty: z.number().int().positive().optional(),
  price: z.number().finite().nonnegative().optional(),
});

const orderPayloadSchema = z.object({
  paymentMethod: z.string().max(50).optional(),
  totals: z.object({
    subtotal: z.number().finite().nonnegative().optional(),
    shipping: z.number().finite().nonnegative().optional(),
    total: z.number().finite().nonnegative().optional(),
  }).optional(),
  client: z.object({
    name: z.string().max(200).optional(),
    email: z.string().email().max(200).optional(),
    phone: z.string().max(50).optional(),
    address: z.string().max(500).optional(),
    city: z.string().max(100).optional(),
  }).optional(),
  items: z.array(orderItemSchema).min(1).max(100),
});

export async function POST(request: Request) {
  // Rate limiting por IP
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "rate_limit", msg: "Demasiados pedidos. Tenta novamente em 1 minuto." },
      { status: 429 }
    );
  }

  // Identificar cliente autenticado (obrigatório)
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", msg: "Sessão expirada. Inicia sessão novamente." }, { status: 401 });
  }

  const parsed = await request.json().catch(() => null);
  if (!parsed) {
    return NextResponse.json({ error: "payload", msg: "JSON inválido." }, { status: 400 });
  }

  const result = orderPayloadSchema.safeParse(parsed);
  if (!result.success) {
    return NextResponse.json({ error: "validation", msg: result.error.issues[0]?.message || "Dados inválidos." }, { status: 400 });
  }

  const input = result.data;
  // Ref sempre gerado pelo servidor — nunca aceite do cliente
  const orderRef = "P4U-" + Math.random().toString(36).slice(2, 7).toUpperCase();

  const { error } = await supabaseAdmin().from("online_order").insert({
    ref: orderRef,
    customer_id: user.id,
    client: input.client ?? {},
    items: input.items ?? [],
    subtotal: input.totals?.subtotal ?? null,
    shipping: input.totals?.shipping ?? null,
    total: input.totals?.total ?? null,
    payment_method: input.paymentMethod ?? null,
    payment_status: "pending",
    status: "pending",
    vendus_document_id: null,
    vendus_number: null,
    vendus_pdf: null,
  });

  if (error) {
    return NextResponse.json({ error: "order_error" }, { status: 502 });
  }

  return NextResponse.json({ ok: true, pending: true, ref: orderRef, pay4all_redirect: null });
}
