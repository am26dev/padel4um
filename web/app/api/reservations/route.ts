import { NextResponse } from "next/server";
import { Resend } from "resend";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const data = searchParams.get("data");
  const campo = searchParams.get("campo");

  if (!data) return NextResponse.json({ error: "data obrigatória" }, { status: 400 });

  let query = supabaseAdmin()
    .from("reservation")
    .select("hora")
    .eq("data", data)
    .in("estado", ["pending", "confirmed"]);

  if (campo) query = query.eq("campo", campo);

  const { data: rows, error } = await query;
  if (error) return NextResponse.json({ error: "db_error" }, { status: 500 });

  return NextResponse.json({ ok: true, occupied: rows?.map((r) => r.hora) ?? [] });
}

export async function POST(request: Request) {
  const b = await request.json().catch(() => null);
  if (!b?.nome || !b?.contacto || !b?.data || !b?.hora || !b?.campo) {
    return NextResponse.json({ error: "campos em falta" }, { status: 400 });
  }

  const { nome, contacto, email, data, hora, campo, nivel, raquetes, duracao } =
    b as Record<string, string>;

  // Verificar sessão do cliente para ligar a reserva ao utilizador
  let userId: string | undefined;
  let userEmail: string | undefined;
  const authHeader = request.headers.get("Authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    const { data: { user } } = await supabaseAdmin().auth.getUser(token);
    if (user) { userId = user.id; userEmail = user.email; }
  }

  const { count } = await supabaseAdmin()
    .from("reservation")
    .select("id", { count: "exact", head: true })
    .eq("data", data)
    .eq("hora", hora)
    .eq("campo", campo)
    .in("estado", ["pending", "confirmed"]);

  if (count && count > 0) {
    return NextResponse.json(
      { error: "slot_taken", message: "Este horário já está reservado. Escolhe outro." },
      { status: 409 }
    );
  }

  const notes = [
    nivel ? `Nível: ${nivel}` : "",
    duracao ? `Duração: ${duracao} min` : "",
    raquetes === "true" ? "Raquetes: sim" : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const { data: inserted, error } = await supabaseAdmin()
    .from("reservation")
    .insert({
      nome, contacto, data, hora, campo, notes,
      ...(userId && { user_id: userId }),
      ...(email || userEmail ? { email: email || userEmail } : {}),
    })
    .select()
    .single();

  if (error) {
    console.error("reservation create error:", error.message);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }

  const ref = `RES-${inserted.id.slice(-6).toUpperCase()}`;

  // Só envia email para endereço verificado pelo JWT — nunca para email do body (evita spam/spoof)
  if (userEmail) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL ?? "Padel4um <noreply@padel4um.ao>",
        to: userEmail,
        subject: `Reserva ${ref} — Padel4um`,
        text: `Olá ${nome},\n\nA tua reserva foi registada!\n\nReferência: ${ref}\nCampo: ${campo}\nData: ${data}\nHora: ${hora}h\n\nPagamento no clube (Multicaixa ou transferência).\nQuestões: WhatsApp +244 926 323 261\n\nPadel4um`,
      });
    } catch (e) {
      console.error("reservation email failed:", e);
    }
  }

  return NextResponse.json({ ok: true, ref, reservation: inserted });
}
