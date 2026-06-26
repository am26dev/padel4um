import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

// Rate-limit: máximo 5 registos por IP por hora.
// Valor conservador — registo é uma acção pontual, ao contrário de pedidos.
const WINDOW_MS = 60 * 60 * 1000; // 1 hora
const MAX_PER_WINDOW = 5;
const hits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now > entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_PER_WINDOW) return false;
  entry.count++;
  return true;
}

export async function POST(req: NextRequest) {
  // Rate-limit por IP — bloqueia criação em massa de contas
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Demasiadas tentativas. Tenta novamente mais tarde." },
      { status: 429 }
    );
  }

  let body: unknown;
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "JSON inválido" }, { status: 400 }); }

  const { name, email, password } = body as Record<string, string>;

  if (!name?.trim() || !email?.trim() || !password) {
    return NextResponse.json({ error: "Preenche todos os campos." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "Palavra-passe com mínimo 6 caracteres." }, { status: 400 });
  }

  // Validação de formato de email básica — rejeita strings malformadas antes
  // de chegar ao Supabase (reduz chamadas desnecessárias ao admin API)
  const emailNorm = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNorm)) {
    return NextResponse.json({ error: "Email inválido." }, { status: 400 });
  }

  const admin = supabaseAdmin();

  // Verificar se o email já está registado ANTES de criar.
  // Sem este passo, um atacante pode pré-registar emails alheios (account
  // pre-emption): como não há confirmação de email, o atacante ficaria com
  // o controlo da conta. O Supabase já rejeita duplicados, mas fazemos
  // a verificação explícita para responder sempre com 409 de forma clara.
  const { data: existing } = await admin.auth.admin.listUsers();
  const alreadyExists = existing?.users?.some(
    (u) => u.email?.toLowerCase() === emailNorm
  );
  if (alreadyExists) {
    return NextResponse.json({ error: "Email já registado." }, { status: 409 });
  }

  const { error } = await admin.auth.admin.createUser({
    email: emailNorm,
    password,
    user_metadata: { name: name.trim() },
    email_confirm: true, // sessão imediata, sem email de confirmação
  });

  if (error) {
    const msg = error.message.toLowerCase();
    // Tratar duplicados que escapem à verificação acima (race-condition rara)
    if (msg.includes("already registered") || msg.includes("already exists") || msg.includes("duplicate")) {
      return NextResponse.json({ error: "Email já registado." }, { status: 409 });
    }
    // Não expor mensagens de erro internas ao cliente
    return NextResponse.json({ error: "Erro ao criar conta. Tenta novamente." }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
