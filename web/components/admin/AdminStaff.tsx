"use client";

import { useState } from "react";
import { useStaff, useCreateStaff, useDeactivateStaff } from "@/lib/domain/admin/staff/hooks";

export function AdminStaff() {
  const { data, isLoading } = useStaff();
  const create = useCreateStaff();
  const deactivate = useDeactivateStaff();

  const [showCreate, setShowCreate] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"vendedor" | "admin">("vendedor");

  const staff = data?.staff ?? [];

  function resetForm() {
    setEmail(""); setPassword(""); setName(""); setRole("vendedor");
  }

  async function handleCreate() {
    if (!email || !password || !name) return;
    create.mutate({ email, password, name, role }, {
      onSuccess: (d) => { if (d.ok) { setShowCreate(false); resetForm(); } },
    });
  }

  return (
    <>
      <div className="admin-cms-topbar">
        <h1>Utilizadores</h1>
        <button className="btn btn--accent" onClick={() => setShowCreate(true)}>+ Novo Utilizador</button>
      </div>

      {showCreate && (
        <div className="panel" style={{ border: "2px solid var(--accent)", marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2>Novo Utilizador</h2>
            <button className="tbtn" onClick={() => { setShowCreate(false); resetForm(); }}>Fechar</button>
          </div>
          <div className="adm-grid">
            <div className="field">
              <label>Nome *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome completo" />
            </div>
            <div className="field">
              <label>Email *</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@exemplo.com" />
            </div>
            <div className="field">
              <label>Password *</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <div className="field">
              <label>Papel</label>
              <select value={role} onChange={(e) => setRole(e.target.value as "admin" | "vendedor")}>
                <option value="vendedor">Vendedor</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
          </div>
          {create.isError && <p style={{ color: "var(--red-500)", fontSize: ".85rem" }}>{(create.error as Error)?.message}</p>}
          <div style={{ marginTop: 16 }}>
            <button className="btn btn--accent" onClick={handleCreate} disabled={create.isPending}>
              {create.isPending ? "A criar…" : "Criar Utilizador"}
            </button>
          </div>
        </div>
      )}

      <div className="panel">
        {isLoading ? (
          <p style={{ color: "var(--muted)" }}>A carregar…</p>
        ) : staff.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>Nenhum utilizador ainda.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="cms-table">
              <thead>
                <tr><th>Nome</th><th>Email</th><th>Papel</th><th>Estado</th><th>Criado em</th><th></th></tr>
              </thead>
              <tbody>
                {staff.map((s) => (
                  <tr key={s.user_id}>
                    <td>{s.name}</td>
                    <td style={{ color: "var(--muted)", fontSize: ".85rem" }}>{s.email}</td>
                    <td><span className="role-pill">{s.role}</span></td>
                    <td><span className={`badge-st ${s.active ? "ok" : "canc"}`}>{s.active ? "Ativo" : "Inativo"}</span></td>
                    <td style={{ color: "var(--muted)", fontSize: ".85rem" }}>{new Date(s.created_at).toLocaleDateString("pt-PT")}</td>
                    <td>
                      {s.active ? (
                        <button className="tbtn" onClick={() => deactivate.mutate(s.user_id)} disabled={deactivate.isPending}>
                          Desativar
                        </button>
                      ) : (
                        <span style={{ color: "var(--muted)", fontSize: ".85rem" }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
