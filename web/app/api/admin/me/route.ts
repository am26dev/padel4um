import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/admin-auth";
import { verifySession, ADMIN_COOKIE } from "@/lib/admin-auth-legacy";
import { cookies } from "next/headers";

export async function GET() {
  // 1. Tentar sessão Supabase Auth
  const user = await getSessionUser();
  if (user) {
    return NextResponse.json({
      authed: true,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
  }

  // 2. Fallback: sessão legacy (bootstrap)
  const store = await cookies();
  if (verifySession(store.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ authed: true, user: null, bootstrap: true });
  }

  return NextResponse.json({ authed: false });
}
