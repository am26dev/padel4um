import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseServer } from "@/lib/supabase-server";
import { checkPassword, createSession, cookieOptions, ADMIN_COOKIE } from "@/lib/admin-auth-legacy";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: string; password?: string } | null;
  if (!body?.password) return NextResponse.json({ error: "password_required" }, { status: 400 });

  if (body.email) {
    const sb = await supabaseServer();
    const { error } = await sb.auth.signInWithPassword({ email: body.email, password: body.password });
    if (!error) return NextResponse.json({ ok: true });
  }

  if (checkPassword(body.password)) {
    const store = await cookies();
    store.set(ADMIN_COOKIE, createSession(), cookieOptions);
    return NextResponse.json({ ok: true, bootstrap: true });
  }

  return NextResponse.json({ error: "invalid" }, { status: 401 });
}

export async function DELETE() {
  try {
    const sb = await supabaseServer();
    await sb.auth.signOut();
  } catch { /* ignora */ }

  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  return NextResponse.json({ ok: true });
}
