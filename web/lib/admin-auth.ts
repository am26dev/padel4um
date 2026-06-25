import { cookies } from "next/headers";
import { supabaseServer } from "./supabase-server";
import { supabaseAdmin } from "./supabase";
import { verifySession, ADMIN_COOKIE } from "./admin-auth-legacy";

export type StaffUser = {
  id: string;
  email: string;
  name: string;
  role: "admin" | "vendedor";
  active: boolean;
};

/** Devolve o staff autenticado (id, email, name, role) ou null. */
export async function getSessionUser(): Promise<StaffUser | null> {
  const sb = await supabaseServer();
  const { data, error } = await sb.auth.getUser();
  if (error || !data?.user) return null;

  const userId = data.user.id;
  const email = data.user.email ?? "";

  const { data: staff } = await supabaseAdmin()
    .from("staff")
    .select("name, role, active")
    .eq("user_id", userId)
    .single();

  if (!staff || !staff.active) return null;

  return { id: userId, email, name: staff.name, role: staff.role as "admin" | "vendedor", active: staff.active };
}

/**
 * Verifica se o staff autenticado tem um dos papéis indicados.
 * Fallback legacy (bootstrap via ADMIN_PASSWORD): só aceita "admin".
 * Retorna o StaffUser se autorizado, null caso contrário.
 *
 * BOOTSTRAP: este fallback é temporário para o primeiro setup.
 * Deve ser desativado assim que o 1.º admin for criado via Supabase Auth
 * (remover ADMIN_PASSWORD e ADMIN_SESSION_SECRET das env vars ou apagar admin-auth-legacy.ts).
 */
export async function requireRole(...roles: string[]): Promise<StaffUser | null> {
  const user = await getSessionUser();
  if (user) {
    if (!roles.includes(user.role)) return null;
    return user;
  }

  // Fallback bootstrap — apenas para papéis de admin.
  try {
    const store = await cookies();
    if (verifySession(store.get(ADMIN_COOKIE)?.value)) {
      if (!roles.includes("admin")) return null;
      return { id: "", email: "", name: "Admin (bootstrap)", role: "admin", active: true };
    }
  } catch { /* ignora */ }

  return null;
}
