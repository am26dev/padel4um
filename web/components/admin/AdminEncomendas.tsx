"use client";

import { useState } from "react";
import { useOrders, useConfirmOrder, useCancelOrder, useMarkOrderPaid } from "@/lib/domain/admin/hooks";
import { kz } from "@/lib/money";

const STATUS_LABELS: Record<string, string> = {
  pending:    "Aguarda pagamento",
  paid:       "Pagamento confirmado",
  processing: "Em processamento",
  invoiced:   "Faturado",
  shipped:    "Enviado",
  delivered:  "Entregue",
  cancelled:  "Cancelado",
};

const STATUS_CLS: Record<string, string> = {
  pending:    "pend",
  paid:       "paid",
  processing: "paid",
  invoiced:   "ok",
  shipped:    "ok",
  delivered:  "ok",
  cancelled:  "canc",
};

const METHOD_LABELS: Record<string, string> = {
  mcx:      "Multicaixa Express",
  transfer: "Transferência",
  ref:      "Referência ATM",
};

export function AdminEncomendas() {
  const [statusFilter, setStatusFilter] = useState("");
  const { data, isLoading } = useOrders(statusFilter || undefined);
  const confirm   = useConfirmOrder();
  const cancel    = useCancelOrder();
  const markPaid  = useMarkOrderPaid();

  const orders = data?.orders ?? [];
  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const paidCount    = orders.filter((o) => o.status === "paid").length;

  return (
    <>
      <div className="admin-cms-topbar"><h1>Encomendas online</h1></div>

      <div className="kpi-grid">
        <div className="kpi"><b>{orders.length}</b><span>Total</span></div>
        <div className="kpi"><b>{pendingCount}</b><span>Aguarda pagamento</span></div>
        <div className="kpi"><b>{paidCount}</b><span>Pago — aguarda fatura</span></div>
        <div className="kpi"><b>{orders.filter((o) => o.status === "invoiced").length}</b><span>Faturadas</span></div>
      </div>

      {/* Fluxo resumido para o vendedor */}
      <div className="panel" style={{ background: "var(--slate-50)", border: "1px solid var(--line)", padding: "14px 18px", marginBottom: 0 }}>
        <p style={{ fontSize: ".85rem", color: "var(--slate-600)", lineHeight: 1.6 }}>
          <b>Fluxo de encomendas:</b> Cliente faz pedido → <b>Aguarda pagamento</b> → Vendedor confirma pagamento recebido (<b>→ Pago</b>) → Vendedor emite fatura Vendus (<b>→ Faturado</b>)
        </p>
      </div>

      <div className="panel">
        <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center", flexWrap: "wrap" }}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: "9px 12px", border: "1px solid var(--line)", borderRadius: 8, fontSize: ".88rem" }}
          >
            <option value="">Todos os estados</option>
            <option value="pending">Aguarda pagamento</option>
            <option value="paid">Pago</option>
            <option value="invoiced">Faturadas</option>
            <option value="cancelled">Canceladas</option>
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
                <tr>
                  <th>Data</th>
                  <th>Ref.</th>
                  <th>Cliente</th>
                  <th>Método</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Fatura</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td style={{ whiteSpace: "nowrap" }}>
                      {new Date(o.created_at).toLocaleString("pt-PT", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td style={{ fontWeight: 700 }}>{o.ref}</td>
                    <td>
                      <div>{o.client?.name || "—"}</div>
                      {o.client?.phone && <div style={{ fontSize: ".8rem", color: "var(--muted)" }}>{o.client.phone}</div>}
                      {o.client?.email && <div style={{ fontSize: ".78rem", color: "var(--muted)" }}>{o.client.email}</div>}
                    </td>
                    <td style={{ fontSize: ".85rem" }}>
                      {o.payment_method ? (METHOD_LABELS[o.payment_method] ?? o.payment_method) : "—"}
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {o.total != null ? kz(o.total) : "—"}
                    </td>
                    <td>
                      <span className={`badge-st ${STATUS_CLS[o.status] ?? "pend"}`}>
                        {STATUS_LABELS[o.status] ?? o.status}
                      </span>
                    </td>
                    <td>
                      {o.vendus_pdf ? (
                        <a className="tbtn" href={o.vendus_pdf} target="_blank" rel="noreferrer">
                          {o.vendus_number || "PDF"}
                        </a>
                      ) : "—"}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "nowrap" }}>
                        {/* Passo 1 — confirmar pagamento (só para pending) */}
                        {o.status === "pending" && (
                          <button
                            className="tbtn tbtn--green"
                            onClick={() => markPaid.mutate(o.id)}
                            disabled={markPaid.isPending}
                            title="Marcar pagamento como recebido"
                          >
                            ✓ Pago
                          </button>
                        )}

                        {/* Passo 2 — emitir fatura Vendus (só para paid) */}
                        {o.status === "paid" && (
                          <button
                            className="tbtn tbtn--blue"
                            onClick={() => confirm.mutate(o.id)}
                            disabled={confirm.isPending}
                            title="Emitir fatura no Vendus"
                          >
                            Emitir fatura
                          </button>
                        )}

                        {/* Cancelar (pending ou paid) */}
                        {["pending", "paid"].includes(o.status) && (
                          <button
                            className="tbtn"
                            onClick={() => cancel.mutate(o.id)}
                            disabled={cancel.isPending}
                            style={{ color: "var(--red-500)" }}
                            title="Cancelar encomenda"
                          >
                            Cancelar
                          </button>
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
          <p>Fatura emitida ✓{confirm.data.vendus_number ? <> · <b>{confirm.data.vendus_number}</b></> : ""}
            {confirm.data.vendus_pdf && <> · <a href={confirm.data.vendus_pdf} target="_blank" rel="noreferrer">PDF</a></>}
          </p>
        </div>
      )}
      {cancel.isSuccess && (
        <div className="panel" style={{ border: "2px solid var(--orange-500)" }}>
          <p>Encomenda cancelada ✓</p>
        </div>
      )}
      {markPaid.isSuccess && (
        <div className="panel" style={{ border: "2px solid var(--lime-500)" }}>
          <p>Pagamento confirmado ✓ — Clica em &ldquo;Emitir fatura&rdquo; para faturar no Vendus.</p>
        </div>
      )}
    </>
  );
}
