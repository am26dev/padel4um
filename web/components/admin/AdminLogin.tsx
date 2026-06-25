"use client";

import { useState } from "react";

export function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [isBootstrap, setIsBootstrap] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const r = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isBootstrap ? { password } : { email, password }),
      });
      const d = await r.json();
      if (d.ok) {
        onLogin();
      } else {
        setErr("Credenciais inválidas.");
      }
    } catch {
      setErr("Erro de rede.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-wrap">
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <h2 style={{ marginBottom: 6 }}>Painel Padel4um</h2>
        <p style={{ color: "var(--muted)", marginBottom: 20, fontSize: ".9rem" }}>
          {isBootstrap ? "Acesso temporário (password partilhada)" : "Área reservada · introduz as tuas credenciais."}
        </p>
        {!isBootstrap && (
          <div className="field" style={{ marginBottom: 14 }}>
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
          </div>
        )}
        <div className="field" style={{ marginBottom: 14 }}>
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus={isBootstrap} />
        </div>
        {err && <p style={{ color: "var(--red-500)", fontSize: ".85rem", marginBottom: 12 }}>{err}</p>}
        <button className="btn btn--accent btn--block" type="submit" disabled={loading}>
          {loading ? "A entrar…" : "Entrar"}
        </button>
        <button type="button" className="tbtn" style={{ marginTop: 12, width: "100%", fontSize: ".82rem" }}
          onClick={() => { setIsBootstrap(!isBootstrap); setErr(""); }}>
          {isBootstrap ? "Usar email + password" : "Acesso por password partilhada"}
        </button>
      </form>
    </div>
  );
}
