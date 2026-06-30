import { NextResponse } from "next/server";
import { Resend } from "resend";

export const dynamic = "force-dynamic";

const TO = "padel4um@padel4all.ao";

export async function POST(request: Request) {
  const b = await request.json().catch(() => null);
  if (!b?.nome || !b?.email || !b?.mensagem) {
    return NextResponse.json({ error: "campos em falta" }, { status: 400 });
  }

  const { nome, email, assunto = "Mensagem do site", mensagem } = b as Record<string, string>;

  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.RESEND_FROM_EMAIL ?? "Padel4um <noreply@padel4um.ao>";

  try {
    await resend.emails.send({
      from,
      to: TO,
      replyTo: email,
      subject: `[Contacto] ${assunto} — ${nome}`,
      text: `De: ${nome} <${email}>\nAssunto: ${assunto}\n\n${mensagem}`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("resend contact error:", err);
    return NextResponse.json({ error: "email_failed" }, { status: 500 });
  }
}
