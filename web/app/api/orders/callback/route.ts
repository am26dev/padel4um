import { NextResponse } from "next/server";
import crypto from "crypto";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// Pay4All webhook callback.
// Stub mode: quando PAY4ALL_WEBHOOK_SECRET não está definido, aceita sem validar.
// Produção: definir PAY4ALL_WEBHOOK_SECRET com o segredo fornecido pela Pay4All.
export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("x-pay4all-signature") ?? "";
  const secret = process.env.PAY4ALL_WEBHOOK_SECRET;

  if (secret) {
    const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
    const sigBuf = Buffer.from(signature.padEnd(expected.length));
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      console.error("pay4all callback: assinatura inválida");
      return NextResponse.json({ ok: false }, { status: 200 }); // 200 para evitar tempestade de retries
    }
  } else {
    console.warn("pay4all callback: PAY4ALL_WEBHOOK_SECRET não definido — modo stub, assinatura não verificada");
  }

  let payload: { ref?: string; status?: string; payment_ref?: string };
  try {
    payload = JSON.parse(body);
  } catch {
    console.error("pay4all callback: JSON inválido");
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  if (payload.ref && payload.status) {
    await supabaseAdmin()
      .from("online_order")
      .update({
        payment_status: payload.status,
        ...(payload.payment_ref ? { payment_ref: payload.payment_ref } : {}),
      })
      .eq("ref", payload.ref);
  }

  return NextResponse.json({ ok: true });
}
