"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";
import { Icon } from "@/lib/icons";

export function AuthModal() {
  const { modalOpen, closeAuthModal } = useCustomerAuth();
  const router = useRouter();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  useEffect(() => {
    if (!modalOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeAuthModal();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen, closeAuthModal]);

  useEffect(() => { setError(null); }, [tab]);

  if (!modalOpen) return null;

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
    closeAuthModal();
    router.push("/checkout");
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    // Criar utilizador server-side (email já confirmado via service role)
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

    // Login imediato (email já confirmado)
    const { error: signInErr } = await supabaseBrowser.auth.signInWithPassword({ email, password });
    setSubmitting(false);
    if (signInErr) {
      setError("Conta criada. Usa o separador Entrar para iniciar sessão.");
      setTab("login");
      return;
    }

    closeAuthModal();
    router.push("/checkout");
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(0,0,0,0.65)",
        display: "grid",
        placeItems: "center",
        padding: "1rem",
      }}
      onClick={closeAuthModal}
    >
      <div
        className="form-card"
        style={{ maxWidth: 440, width: "100%", margin: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ margin: 0 }}>Para finalizar, entra ou cria conta</h3>
          <button className="icon-btn" onClick={closeAuthModal} aria-label="Fechar">
            <Icon name="close" />
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 22 }}>
          <button
            type="button"
            className={`btn ${tab === "login" ? "btn--accent" : "btn--ghost"}`}
            style={{ flex: 1 }}
            onClick={() => setTab("login")}
          >
            Entrar
          </button>
          <button
            type="button"
            className={`btn ${tab === "register" ? "btn--accent" : "btn--ghost"}`}
            style={{ flex: 1 }}
            onClick={() => setTab("register")}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                minLength={6}
              />
            </div>
            {error && (
              <p style={{ color: "var(--red-600, #dc2626)", fontSize: ".9rem", marginBottom: 12 }}>{error}</p>
            )}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                minLength={6}
              />
            </div>
            {error && (
              <p style={{ color: "var(--red-600, #dc2626)", fontSize: ".9rem", marginBottom: 12 }}>{error}</p>
            )}
            <button type="submit" className="btn btn--accent btn--block btn--lg" disabled={submitting}>
              {submitting ? "A criar conta…" : "Criar conta"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
