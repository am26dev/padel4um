"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
        <p className="text-sm text-muted-foreground mb-5">
          {isBootstrap ? "Acesso temporário (password partilhada)" : "Área reservada · introduz as tuas credenciais."}
        </p>
        {!isBootstrap && (
          <div className="space-y-2 mb-3">
            <Label>Email</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
          </div>
        )}
        <div className="space-y-2 mb-3">
          <Label>Password</Label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus={isBootstrap} />
        </div>
        {err && <p className="text-sm text-destructive mb-3">{err}</p>}
        <Button className="w-full" type="submit" disabled={loading}>
          {loading ? "A entrar…" : "Entrar"}
        </Button>
        <Button type="button" variant="link" className="w-full mt-3 text-sm"
          onClick={() => { setIsBootstrap(!isBootstrap); setErr(""); }}>
          {isBootstrap ? "Usar email + password" : "Acesso por password partilhada"}
        </Button>
      </form>
    </div>
  );
}
