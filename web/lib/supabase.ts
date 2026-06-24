import { createClient, SupabaseClient } from "@supabase/supabase-js";

const URL = process.env.SUPABASE_URL || "";
const ANON = process.env.SUPABASE_ANON_KEY || "";
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export function supabaseConfigured() {
  return Boolean(URL && (ANON || SERVICE));
}

/** Cliente público (anon, respeita RLS) — para leituras da loja (produtos visíveis). */
let _public: SupabaseClient | null = null;
export function supabasePublic(): SupabaseClient {
  if (!_public) {
    _public = createClient(URL, ANON, { auth: { persistSession: false } });
  }
  return _public;
}

/** Cliente admin (service_role, ignora RLS) — só no servidor: escritas do admin, encomendas, catálogo completo. */
let _admin: SupabaseClient | null = null;
export function supabaseAdmin(): SupabaseClient {
  if (!SERVICE) throw new Error("SUPABASE_SERVICE_ROLE_KEY em falta");
  if (!_admin) {
    _admin = createClient(URL, SERVICE, { auth: { persistSession: false } });
  }
  return _admin;
}
