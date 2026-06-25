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

/** Verifica se há sessão válida (Supabase Auth ou legacy/bootstrap). */
export async function isAdmin(): Promise<boolean> {
  const user = await getSessionUser();
  if (user) return true;

  try {
    const store = await cookies();
    return verifySession(store.get(ADMIN_COOKIE)?.value);
  } catch {
    return false;
  }
}

/** Verifica se o staff autenticado tem um dos papéis. Fallback legacy: só admin. */
export async function requireRole(...roles: string[]): Promise<StaffUser | null> {
  const user = await getSessionUser();
  if (user) {
    if (!roles.includes(user.role)) return null;
    return user;
  }

  try {
    const store = await cookies();
    if (verifySession(store.get(ADMIN_COOKIE)?.value)) {
      if (!roles.includes("admin")) return null;
      return { id: "", email: "", name: "Admin (bootstrap)", role: "admin", active: true };
    }
  } catch { /* ignora */ }

  return null;
}
