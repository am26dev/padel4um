"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";
import { Icon } from "@/lib/icons";

export default function ContaPage() {
  const router = useRouter();
  const { session, loading } = useCustomerAuth();

  // Redirecionar admins/vendedores para o painel
  useEffect(() => {
    fetch("/api/admin/me")
      .then((r) => r.json())
      .then((d) => { if (d.authed) router.replace("/admin"); })
      .catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [tab, setTab]           = useState<"login" | "register">("login");
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const { error } = await supabaseBrowser.auth.signInWithPassword({ email, password });
    setSubmitting(false);
    if (error) {
      setError("Email ou palavra-passe incorrectos.");
      return;
    }
    router.push("/conta");
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const result = await res.json();

    if (!res.ok) {
      setSubmitting(false);
      setError(res.status === 409 ? "Email já registado. Usa o separador Entrar." : (result.error ?? "Erro ao criar conta."));
      return;
    }

    const { error: signInErr } = await supabaseBrowser.auth.signInWithPassword({ email, password });
    setSubmitting(false);
    if (signInErr) {
      setError("Conta criada. Usa o separador Entrar para iniciar sessão.");
      setTab("login");
      return;
    }

    router.push("/conta");
  }

  async function handleLogout() {
    await supabaseBrowser.auth.signOut();
    router.push("/");
  }

  const fullName = (session?.user?.user_metadata?.name as string) || "";
  const userEmail = session?.user?.email ?? "";

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Início</Link> / <span>A minha conta</span>
          </div>
          <h1>A minha conta</h1>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 500 }}>

          {loading ? null : session ? (
            /* ── Sessão activa ── */
            <div className="form-card">
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
                <div style={{
                  width: 52, height: 52, borderRadius: "50%",
                  background: "var(--blue-600)", color: "#fff",
                  display: "grid", placeItems: "center",
                  fontSize: "1.2rem", fontWeight: 700, fontFamily: "var(--font-display)",
                  flexShrink: 0,
                }}>
                  {(fullName || userEmail).charAt(0).toUpperCase()}
                </div>
                <div>
                  {fullName && <p style={{ fontWeight: 700, fontFamily: "var(--font-display)", marginBottom: 2 }}>{fullName}</p>}
                  <p style={{ color: "var(--muted)", fontSize: ".9rem" }}>{userEmail}</p>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <Link href="/conta/pedidos" className="btn btn--ghost btn--block" style={{ justifyContent: "flex-start", gap: 10 }}>
                  <Icon name="cart" /> Os meus pedidos
                </Link>
                <Link href="/conta/reservas" className="btn btn--ghost btn--block" style={{ justifyContent: "flex-start", gap: 10 }}>
                  <Icon name="cal" /> As minhas reservas de campo
                </Link>
                <Link href="/favoritos" className="btn btn--ghost btn--block" style={{ justifyContent: "flex-start", gap: 10 }}>
                  <Icon name="heart" /> Lista de desejos
                </Link>
              </div>

              <hr style={{ margin: "22px 0", borderColor: "var(--line)" }} />

              <button
                className="btn btn--ghost btn--block"
                style={{ color: "var(--muted)", justifyContent: "flex-start", gap: 10 }}
                onClick={handleLogout}
              >
                <Icon name="close" /> Sair da conta
              </button>
            </div>

          ) : (
            /* ── Sem sessão — login / registo ── */
            <div className="form-card">
              <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
                <button
                  type="button"
                  className={`btn ${tab === "login" ? "btn--accent" : "btn--ghost"}`}
                  style={{ flex: 1 }}
                  onClick={() => { setTab("login"); setError(null); }}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  className={`btn ${tab === "register" ? "btn--accent" : "btn--ghost"}`}
                  style={{ flex: 1 }}
                  onClick={() => { setTab("register"); setError(null); }}
                >
                  Criar conta
                </button>
              </div>

              {tab === "login" ? (
                <form onSubmit={handleLogin}>
                  <div className="field" style={{ marginBottom: 14 }}>
                    <label>Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@exemplo.ao"
                      autoFocus
                    />
                  </div>
                  <div className="field" style={{ marginBottom: 14 }}>
                    <label>Palavra-passe</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>
                  {error && <p style={{ color: "var(--red-600,#dc2626)", fontSize: ".9rem", marginBottom: 12 }}>{error}</p>}
                  <button type="submit" className="btn btn--accent btn--block btn--lg" disabled={submitting}>
                    {submitting ? "A entrar…" : "Entrar"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister}>
                  <div className="field" style={{ marginBottom: 14 }}>
                    <label>Nome completo</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="O teu nome"
                      autoFocus
                    />
                  </div>
                  <div className="field" style={{ marginBottom: 14 }}>
                    <label>Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@exemplo.ao"
                    />
                  </div>
                  <div className="field" style={{ marginBottom: 14 }}>
                    <label>Palavra-passe</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                    />
                  </div>
                  {error && <p style={{ color: "var(--red-600,#dc2626)", fontSize: ".9rem", marginBottom: 12 }}>{error}</p>}
                  <button type="submit" className="btn btn--accent btn--block btn--lg" disabled={submitting}>
                    {submitting ? "A criar conta…" : "Criar conta"}
                  </button>
                </form>
              )}
            </div>
          )}

        </div>
      </section>
    </>
  );
}
