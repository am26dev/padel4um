"use client";

import { useState } from "react";
import { useLessons, useCreateLesson, useUpdateLesson, useDeleteLesson } from "@/lib/domain/admin/lessons/hooks";

const ESTADO_LABEL: Record<string, string> = { pending: "Pendente", confirmed: "Confirmada", done: "Realizada", cancelled: "Cancelada" };

export function AdminAulas() {
  const [estadoFilter, setEstadoFilter] = useState("");
  const { data: lesData, isLoading } = useLessons(estadoFilter ? { estado: estadoFilter } : undefined);
  const create = useCreateLesson();
  const update = useUpdateLesson();
  const remove = useDeleteLesson();

  const [showCreate, setShowCreate] = useState(false);
  const [aluno, setAluno] = useState("");
  const [contacto, setContacto] = useState("");
  const [professor, setProfessor] = useState("");
  const [data, setData] = useState("");
  const [hora, setHora] = useState("");
  const [notes, setNotes] = useState("");

  const lessons = lesData?.lessons ?? [];

  function resetForm() { setAluno(""); setContacto(""); setProfessor(""); setData(""); setHora(""); setNotes(""); }

  function handleCreate() {
    if (!aluno || !data || !hora) return;
    create.mutate({ aluno, contacto, professor, data, hora, notes }, {
      onSuccess: (d) => { if (d.ok) { setShowCreate(false); resetForm(); } },
    });
  }

  return (
    <>
      <div className="admin-cms-topbar">
        <h1>Aulas</h1>
        <button className="btn btn--accent" onClick={() => setShowCreate(true)}>+ Nova Aula</button>
      </div>

      {showCreate && (
        <div className="panel" style={{ border: "2px solid var(--accent)", marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <h2>Nova Aula</h2>
            <button className="tbtn" onClick={() => { setShowCreate(false); resetForm(); }}>Fechar</button>
          </div>
          <div className="adm-grid">
            <div className="field"><label>Aluno *</label><input value={aluno} onChange={(e) => setAluno(e.target.value)} /></div>
            <div className="field"><label>Contacto</label><input value={contacto} onChange={(e) => setContacto(e.target.value)} /></div>
            <div className="field"><label>Professor</label><input value={professor} onChange={(e) => setProfessor(e.target.value)} /></div>
            <div className="field"><label>Data *</label><input type="date" value={data} onChange={(e) => setData(e.target.value)} /></div>
            <div className="field"><label>Hora *</label><input type="time" value={hora} onChange={(e) => setHora(e.target.value)} /></div>
            <div className="field"><label>Notas</label><input value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          </div>
          <div style={{ marginTop: 16 }}>
            <button className="btn btn--accent" onClick={handleCreate} disabled={create.isPending}>
              {create.isPending ? "A criar…" : "Criar Aula"}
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
            <option value="done">Realizadas</option>
            <option value="cancelled">Canceladas</option>
          </select>
        </div>

        {isLoading ? (
          <p>A carregar…</p>
        ) : lessons.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>Nenhuma aula.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="cms-table">
              <thead><tr><th>Data</th><th>Hora</th><th>Aluno</th><th>Professor</th><th>Contacto</th><th>Estado</th><th></th></tr></thead>
              <tbody>
                {lessons.map((l) => (
                  <tr key={l.id}>
                    <td>{l.data}</td>
                    <td>{l.hora}</td>
                    <td>{l.aluno}</td>
                    <td>{l.professor}</td>
                    <td style={{ fontSize: ".85rem", color: "var(--muted)" }}>{l.contacto}</td>
                    <td><span className={`badge-st ${l.estado === "done" || l.estado === "confirmed" ? "ok" : l.estado === "cancelled" ? "canc" : "pend"}`}>{ESTADO_LABEL[l.estado] || l.estado}</span></td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        {l.estado === "pending" && (
                          <button className="tbtn" onClick={() => update.mutate({ id: l.id, input: { estado: "confirmed" } })}>Confirmar</button>
                        )}
                        {l.estado === "confirmed" && (
                          <button className="tbtn" onClick={() => update.mutate({ id: l.id, input: { estado: "done" } })}>Realizada</button>
                        )}
                        {l.estado !== "cancelled" && l.estado !== "done" && (
                          <button className="tbtn" style={{ color: "var(--red-500)" }} onClick={() => update.mutate({ id: l.id, input: { estado: "cancelled" } })}>Cancelar</button>
                        )}
                        <button className="tbtn" onClick={() => { if (confirm("Eliminar?")) remove.mutate(l.id); }} style={{ color: "var(--red-500)" }}>×</button>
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
