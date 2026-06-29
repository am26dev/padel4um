"use client";

import { useState } from "react";
import { useOrders, useConfirmOrder, useCancelOrder, useMarkOrderPaid } from "@/lib/domain/admin/hooks";
import type { Order } from "@/lib/domain/admin/types";
import { kz } from "@/lib/money";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AdminEncomendaDetalhe } from "./AdminEncomendaDetalhe";

export const STATUS_LABELS: Record<string, string> = {
  pending:    "Aguarda pagamento",
  paid:       "Pagamento confirmado",
  processing: "Em processamento",
  invoiced:   "Faturado",
  shipped:    "Enviado",
  delivered:  "Entregue",
  cancelled:  "Cancelado",
};

export const STATUS_VARIANT: Record<string, "secondary" | "default" | "destructive" | "outline"> = {
  pending:    "secondary",
  paid:       "default",
  processing: "default",
  invoiced:   "default",
  cancelled:  "destructive",
};

export const METHOD_LABELS: Record<string, string> = {
  mcx:      "Multicaixa Express",
  transfer: "Transferência",
  ref:      "Referência ATM",
};

export function AdminEncomendas() {
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);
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

      <Card className="mb-2">
        <CardContent className="py-3 text-sm text-muted-foreground">
          <b>Fluxo de encomendas:</b> Cliente faz pedido → <b>Aguarda pagamento</b> → Vendedor confirma pagamento recebido (<b>→ Pago</b>) → Vendedor emite fatura Vendus (<b>→ Faturado</b>)
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-4">
          <div className="flex gap-3 mb-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
            >
              <option value="">Todos os estados</option>
              <option value="pending">Aguarda pagamento</option>
              <option value="paid">Pago</option>
              <option value="invoiced">Faturadas</option>
              <option value="cancelled">Canceladas</option>
            </select>
          </div>

          {isLoading ? (
            <p className="text-sm text-muted-foreground">A carregar encomendas…</p>
          ) : orders.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma encomenda encontrada.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Ref.</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Método</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Fatura</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="whitespace-nowrap">
                      {new Date(o.created_at).toLocaleString("pt-PT", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </TableCell>
                    <TableCell className="font-bold">{o.ref}</TableCell>
                    <TableCell>
                      <div>{o.client?.name || "—"}</div>
                      {o.client?.phone && <div className="text-xs text-muted-foreground">{o.client.phone}</div>}
                      {o.client?.email && <div className="text-xs text-muted-foreground">{o.client.email}</div>}
                    </TableCell>
                    <TableCell className="text-sm">
                      {o.payment_method ? (METHOD_LABELS[o.payment_method] ?? o.payment_method) : "—"}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {o.total != null ? kz(o.total) : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[o.status] ?? "secondary"}>
                        {STATUS_LABELS[o.status] ?? o.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {o.vendus_pdf ? (
                        <a href={o.vendus_pdf} target="_blank" rel="noreferrer">
                          <Button variant="ghost" size="sm">{o.vendus_number || "PDF"}</Button>
                        </a>
                      ) : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => setSelected(o)}>
                          Ver
                        </Button>
                        {o.status === "pending" && (
                          <Button variant="default" size="sm" onClick={() => markPaid.mutate(o.id)} disabled={markPaid.isPending}>
                            ✓ Pago
                          </Button>
                        )}
                        {o.status === "paid" && (
                          <Button variant="default" size="sm" onClick={() => confirm.mutate(o.id)} disabled={confirm.isPending}>
                            Emitir fatura
                          </Button>
                        )}
                        {["pending", "paid"].includes(o.status) && (
                          <Button variant="destructive" size="sm" onClick={() => cancel.mutate(o.id)} disabled={cancel.isPending}>
                            Cancelar
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {confirm.data?.ok && (
        <Card className="border-lime-500">
          <CardContent className="pt-4 text-sm">
            Fatura emitida ✓{confirm.data.vendus_number ? <> · <b>{confirm.data.vendus_number}</b></> : ""}
            {confirm.data.vendus_pdf && <> · <a href={confirm.data.vendus_pdf} target="_blank" rel="noreferrer">PDF</a></>}
          </CardContent>
        </Card>
      )}
      {cancel.isSuccess && (
        <Card className="border-orange-500">
          <CardContent className="pt-4 text-sm">Encomenda cancelada ✓</CardContent>
        </Card>
      )}
      {markPaid.isSuccess && (
        <Card className="border-lime-500">
          <CardContent className="pt-4 text-sm">
            Pagamento confirmado ✓ — Clica em &ldquo;Emitir fatura&rdquo; para faturar no Vendus.
          </CardContent>
        </Card>
      )}

      <AdminEncomendaDetalhe
        order={selected ? orders.find((o) => o.id === selected.id) ?? selected : null}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
