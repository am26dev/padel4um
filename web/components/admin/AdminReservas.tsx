"use client";

import { useState } from "react";
import { useReservations, useCreateReservation, useUpdateReservation, useDeleteReservation } from "@/lib/domain/admin/reservations/hooks";

const ESTADO_LABEL: Record<string, string> = { pending: "Pendente", confirmed: "Confirmada", cancelled: "Cancelada" };

export function AdminReservas() {
  const [estadoFilter, setEstadoFilter] = useState("");
  const { data: resData, isLoading } = useReservations(estadoFilter ? { estado: estadoFilter } : undefined);
  const create = useCreateReservation();
  const update = useUpdateReservation();
  const remove = useDeleteReservation();

  const [showCreate, setShowCreate] = useState(false);
  const [nome, setNome] = useState("");
  const [contacto, setContacto] = useState("");
  const [data, setData] = useState("");
  const [hora, setHora] = useState("");
  const [campo, setCampo] = useState("");
  const [notes, setNotes] = useState("");

  const reservations = resData?.reservations ?? [];

  function resetForm() { setNome(""); setContacto(""); setData(""); setHora(""); setCampo(""); setNotes(""); }

  function handleCreate() {
    if (!nome || !data || !hora) return;
    create.mutate({ nome, contacto, data, hora, campo, notes }, {
      onSuccess: (d) => { if (d.ok) { setShowCreate(false); resetForm(); } },
    });
  }

  return (
    <>
      <div className="admin-cms-topbar">
        <h1>Reservas</h1>
        <button className="btn btn--accent" onClick={() => setShowCreate(true)}>+ Nova Reserva</button>
      </div>

      {showCreate && (
        <div className="panel" style={{ border: "2px solid var(--accent)", marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <h2>Nova Reserva</h2>
            <button className="tbtn" onClick={() => { setShowCreate(false); resetForm(); }}>Fechar</button>
          </div>
          <div className="adm-grid">
            <div className="field"><label>Nome *</label><input value={nome} onChange={(e) => setNome(e.target.value)} /></div>
            <div className="field"><label>Contacto</label><input value={contacto} onChange={(e) => setContacto(e.target.value)} /></div>
            <div className="field"><label>Data *</label><input type="date" value={data} onChange={(e) => setData(e.target.value)} /></div>
            <div className="field"><label>Hora *</label><input type="time" value={hora} onChange={(e) => setHora(e.target.value)} /></div>
            <div className="field"><label>Campo</label><input value={campo} onChange={(e) => setCampo(e.target.value)} placeholder="Ex: Campo 1" /></div>
            <div className="field"><label>Notas</label><input value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          </div>
          <div style={{ marginTop: 16 }}>
            <button className="btn btn--accent" onClick={handleCreate} disabled={create.isPending}>
              {create.isPending ? "A criar…" : "Criar Reserva"}
            </button>
          </div>
        </div>
      )}

      <div className="panel">
        <div style={{ marginBottom: 16 }}>
          <select value={estadoFilter} onChange={(e) => setEstadoFilter(e.target.value)}
            style={{ padding: "9px 12px", border: "1px solid var(--line)", borderRadius: 8, fontSize: ".88rem" }}>
            <option value="">Todos os estados</option>
            <option value="pending">Pendentes</option>
            <option value="confirmed">Confirmadas</option>
            <option value="cancelled">Canceladas</option>
          </select>
        </div>

        {isLoading ? (
          <p>A carregar…</p>
        ) : reservations.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>Nenhuma reserva.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="cms-table">
              <thead><tr><th>Data</th><th>Hora</th><th>Nome</th><th>Contacto</th><th>Campo</th><th>Estado</th><th></th></tr></thead>
              <tbody>
                {reservations.map((r) => (
                  <tr key={r.id}>
                    <td>{r.data}</td>
                    <td>{r.hora}</td>
                    <td>{r.nome}</td>
                    <td style={{ fontSize: ".85rem", color: "var(--muted)" }}>{r.contacto}</td>
                    <td>{r.campo}</td>
                    <td><span className={`badge-st ${r.estado === "confirmed" ? "ok" : r.estado === "cancelled" ? "canc" : "pend"}`}>{ESTADO_LABEL[r.estado] || r.estado}</span></td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        {r.estado === "pending" && (
                          <button className="tbtn" onClick={() => update.mutate({ id: r.id, input: { estado: "confirmed" } })}>Confirmar</button>
                        )}
                        {r.estado !== "cancelled" && (
                          <button className="tbtn" style={{ color: "var(--red-500)" }} onClick={() => update.mutate({ id: r.id, input: { estado: "cancelled" } })}>Cancelar</button>
                        )}
                        <button className="tbtn" onClick={() => { if (confirm("Eliminar?")) remove.mutate(r.id); }} style={{ color: "var(--red-500)" }}>×</button>
                      </div>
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
