"use client";

import { useState } from "react";
import { useOrders, useConfirmOrder, useCancelOrder } from "@/lib/domain/admin/hooks";
import { kz } from "@/lib/money";

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente",
  confirmed: "Confirmado",
  invoiced: "Faturado",
  cancelled: "Cancelado",
  demo: "Demo",
};

export function AdminEncomendas() {
  const [statusFilter, setStatusFilter] = useState("");
  const { data, isLoading } = useOrders(statusFilter || undefined);
  const confirm = useConfirmOrder();
  const cancel = useCancelOrder();

  const orders = data?.orders ?? [];
  const pendingCount = orders.filter((o) => o.status === "pending").length;

  return (
    <>
      <div className="admin-cms-topbar"><h1>Encomendas online</h1></div>
      <div className="kpi-grid">
        <div className="kpi"><b>{orders.length}</b><span>Encomendas</span></div>
        <div className="kpi"><b>{pendingCount}</b><span>Pendentes</span></div>
        <div className="kpi"><b>{orders.filter((o) => o.status === "invoiced").length}</b><span>Faturadas</span></div>
      </div>

      <div className="panel">
        <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: "9px 12px", border: "1px solid var(--line)", borderRadius: 8, fontSize: ".88rem" }}>
            <option value="">Todos os estados</option>
            <option value="pending">Pendentes</option>
            <option value="invoiced">Faturadas</option>
            <option value="cancelled">Canceladas</option>
            <option value="demo">Demo</option>
          </select>
        </div>

        {isLoading ? (
          <p style={{ color: "var(--muted)" }}>A carregar encomendas…</p>
        ) : orders.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>Nenhuma encomenda encontrada.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="cms-table">
              <thead>
                <tr><th>Data</th><th>Ref.</th><th>Cliente</th><th>Método</th><th>Total</th><th>Estado</th><th>Fatura</th><th></th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td style={{ whiteSpace: "nowrap" }}>{new Date(o.created_at).toLocaleString("pt-PT")}</td>
                    <td>{o.ref}</td>
                    <td>
                      <div>{o.client?.name || "—"}</div>
                      {o.client?.email && <div style={{ fontSize: ".8rem", color: "var(--muted)" }}>{o.client.email}</div>}
                    </td>
                    <td style={{ fontSize: ".85rem" }}>{o.payment_method || "—"}</td>
                    <td>{o.total != null ? kz(o.total) : "—"}</td>
                    <td><span className={`badge-st ${o.status === "invoiced" ? "ok" : o.status === "cancelled" ? "canc" : "pend"}`}>{STATUS_LABELS[o.status] || o.status}</span></td>
                    <td>
                      {o.vendus_pdf ? (
                        <a className="tbtn" href={o.vendus_pdf} target="_blank" rel="noreferrer">{o.vendus_number || "PDF"}</a>
                      ) : "—"}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        {o.status === "pending" && (
                          <>
                            <button className="tbtn" onClick={() => confirm.mutate(o.id)} disabled={confirm.isPending}
                              title="Confirmar pagamento e emitir fatura">
                              Confirmar
                            </button>
                            <button className="tbtn" onClick={() => cancel.mutate(o.id)} disabled={cancel.isPending}
                              style={{ color: "var(--red-500)" }} title="Cancelar encomenda">
                              Cancelar
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {confirm.data?.ok && (
        <div className="panel" style={{ border: "2px solid var(--lime-500)" }}>
          <p>Fatura emitida ✓ {confirm.data.vendus_number && <><b>{confirm.data.vendus_number}</b> · </>}
            {confirm.data.vendus_pdf && <a href={confirm.data.vendus_pdf} target="_blank" rel="noreferrer">PDF</a>}
          </p>
        </div>
      )}
      {cancel.isSuccess && (
        <div className="panel" style={{ border: "2px solid var(--orange-500)" }}>
          <p>Encomenda cancelada ✓</p>
        </div>
      )}
    </>
  );
}
