"use client";

import { Download, Printer, MessageCircle } from "lucide-react";
import { useConfirmOrder, useCancelOrder, useMarkOrderPaid } from "@/lib/domain/admin/hooks";
import type { Order } from "@/lib/domain/admin/types";
import { kz } from "@/lib/money";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { STATUS_LABELS, STATUS_VARIANT, METHOD_LABELS } from "./AdminEncomendas";

function normalizePhone(phone?: string | null): string {
  const digits = (phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("244")) return digits;
  if (digits.startsWith("0")) return `244${digits.slice(1)}`;
  return `244${digits}`;
}

function whatsappLink(order: Order, pdfHref: string | null): string {
  const phone = normalizePhone(order.client?.phone);
  const lines = [
    `Olá ${order.client?.name || ""}, sobre a sua encomenda ${order.ref} na Padel4um.`.trim(),
  ];
  if (pdfHref) lines.push(`Fatura: ${pdfHref}`);
  const text = encodeURIComponent(lines.join("\n"));
  return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function AdminEncomendaDetalhe({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const confirm  = useConfirmOrder();
  const cancel   = useCancelOrder();
  const markPaid = useMarkOrderPaid();

  if (!order) return null;

  const pdfHref = order.vendus_pdf || (order.vendus_document_id ? `/api/admin/orders/${order.id}/invoice` : null);
  const wa = whatsappLink(order, pdfHref);

  return (
    <Dialog open={!!order} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Encomenda {order.ref}
            <Badge variant={STATUS_VARIANT[order.status] ?? "secondary"}>
              {STATUS_LABELS[order.status] ?? order.status}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div>
            <h3 className="font-semibold mb-1">Cliente</h3>
            <p>{order.client?.name || "—"}</p>
            {order.client?.phone && <p className="text-muted-foreground">{order.client.phone}</p>}
            {order.client?.email && <p className="text-muted-foreground">{order.client.email}</p>}
            {order.client?.address && (
              <p className="text-muted-foreground">
                {order.client.address}{order.client.city ? `, ${order.client.city}` : ""}
              </p>
            )}
          </div>

          <div>
            <h3 className="font-semibold mb-1">Pagamento</h3>
            <p>{order.payment_method ? (METHOD_LABELS[order.payment_method] ?? order.payment_method) : "—"}</p>
          </div>

          <div>
            <h3 className="font-semibold mb-1">Itens</h3>
            <div className="border rounded-md divide-y">
              {(order.items ?? []).map((it, i) => (
                <div key={i} className="flex justify-between px-3 py-2">
                  <span>{it.qty ?? 1}× {it.name || it.reference || "Produto"}</span>
                  <span className="font-medium">{it.price != null ? kz((it.price ?? 0) * (it.qty ?? 1)) : "—"}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-end gap-0.5">
            {order.subtotal != null && <p className="text-muted-foreground">Subtotal: {kz(order.subtotal)}</p>}
            {order.shipping != null && <p className="text-muted-foreground">Envio: {kz(order.shipping)}</p>}
            <p className="font-bold text-base">Total: {order.total != null ? kz(order.total) : "—"}</p>
          </div>

          {order.vendus_number && (
            <p className="text-muted-foreground">Fatura Vendus: <b>{order.vendus_number}</b></p>
          )}
        </div>

        <DialogFooter className="flex-wrap gap-2">
          {order.status === "pending" && (
            <Button onClick={() => markPaid.mutate(order.id)} disabled={markPaid.isPending}>
              ✓ Marcar pago
            </Button>
          )}
          {order.status === "paid" && (
            <Button onClick={() => confirm.mutate(order.id)} disabled={confirm.isPending}>
              Emitir fatura
            </Button>
          )}
          {pdfHref && (
            <>
              <Button variant="outline" asChild>
                <a href={pdfHref} target="_blank" rel="noreferrer">
                  <Download className="h-4 w-4 mr-1" /> Descarregar
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href={pdfHref} target="_blank" rel="noreferrer">
                  <Printer className="h-4 w-4 mr-1" /> Imprimir
                </a>
              </Button>
            </>
          )}
          {order.client?.phone && (
            <Button variant="outline" asChild>
              <a href={wa} target="_blank" rel="noreferrer">
                <MessageCircle className="h-4 w-4 mr-1" /> WhatsApp
              </a>
            </Button>
          )}
          {["pending", "paid"].includes(order.status) && (
            <Button variant="destructive" onClick={() => cancel.mutate(order.id)} disabled={cancel.isPending}>
              Cancelar
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
