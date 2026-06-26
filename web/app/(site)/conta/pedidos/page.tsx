"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/lib/icons";
import { kz } from "@/lib/money";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";

type OrderItem = { id?: string; name?: string; qty?: number; price?: number };
type Order = {
  id: string;
  ref: string;
  status: string;
  payment_method: string | null;
  payment_status: string | null;
  total: number | null;
  items: OrderItem[];
  client: Record<string, string> | null;
  created_at: string;
  vendus_pdf: string | null;
  vendus_number: string | null;
};

const STATUS: Record<string, { label: string; cls: string }> = {
  pending:   { label: "Aguarda pagamento",    cls: "pend" },
  paid:      { label: "Pagamento confirmado", cls: "ok"   },
  processing:{ label: "Em processamento",     cls: "ok"   },
  invoiced:  { label: "Em preparação",        cls: "ok"   },
  shipped:   { label: "A caminho",            cls: "ok"   },
  delivered: { label: "Entregue",             cls: "ok"   },
  cancelled: { label: "Cancelado",            cls: "canc" },
};

const METHOD: Record<string, string> = {
  mcx:      "Multicaixa Express",
  transfer: "Transferência Bancária",
  ref:      "Referência ATM",
};

export default function PedidosPage() {
  const router = useRouter();
  const { session, loading } = useCustomerAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!session) { router.replace("/conta"); return; }

    fetch("/api/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders ?? []))
      .catch(() => setOrders([]))
      .finally(() => setFetching(false));
  }, [session, loading, router]);

  if (loading || fetching) return null;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/conta">A minha conta</Link> / <span>Os meus pedidos</span>
          </div>
          <h1>Os meus pedidos</h1>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 800 }}>

          {orders.length === 0 ? (
            <div className="empty-state form-card" style={{ maxWidth: 520, marginInline: "auto" }}>
              <div style={{ fontSize: 48 }}>📦</div>
              <h3 style={{ marginTop: 10 }}>Ainda não tens pedidos</h3>
              <p>Os teus pedidos aparecem aqui depois de finalizar a compra.</p>
              <Link href="/loja" className="btn btn--accent" style={{ marginTop: 16 }}>
                Ir à loja
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {orders.map((o) => {
                const st = STATUS[o.status] ?? { label: o.status, cls: "pend" };
                const method = o.payment_method ? (METHOD[o.payment_method] ?? o.payment_method) : null;
                const itemCount = (o.items ?? []).reduce((s, it) => s + (it.qty ?? 1), 0);

                return (
                  <div key={o.id} className="form-card" style={{ padding: "18px 22px" }}>
                    {/* Cabeçalho do pedido */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
                      <div>
                        <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem" }}>{o.ref}</span>
                        <span style={{ color: "var(--muted)", fontSize: ".85rem", marginLeft: 10 }}>
                          {new Date(o.created_at).toLocaleDateString("pt-PT", { day: "2-digit", month: "short", year: "numeric" })}
                        </span>
                      </div>
                      <span className={`badge-st ${st.cls}`}>{st.label}</span>
                    </div>

                    {/* Itens resumidos */}
                    <div style={{ color: "var(--slate-600)", fontSize: ".88rem", marginBottom: 12 }}>
                      {(o.items ?? []).slice(0, 3).map((it, i) => (
                        <span key={i}>
                          {i > 0 && <span style={{ color: "var(--line)", margin: "0 6px" }}>·</span>}
                          {it.qty && it.qty > 1 ? `${it.qty}× ` : ""}{it.name ?? "Produto"}
                        </span>
                      ))}
                      {(o.items?.length ?? 0) > 3 && (
                        <span style={{ color: "var(--muted)" }}> +{(o.items?.length ?? 0) - 3} mais</span>
                      )}
                      <span style={{ color: "var(--muted)", marginLeft: 6 }}>({itemCount} {itemCount === 1 ? "artigo" : "artigos"})</span>
                    </div>

                    {/* Rodapé */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                      <div style={{ display: "flex", gap: 16, fontSize: ".85rem", color: "var(--muted)" }}>
                        {method && <span><Icon name="lock" />{" "}{method}</span>}
                        {o.total != null && <span style={{ fontWeight: 700, color: "var(--ink)", fontSize: ".95rem" }}>{kz(o.total)}</span>}
                      </div>
                      {o.vendus_pdf && (
                        <a className="btn btn--ghost" href={o.vendus_pdf} target="_blank" rel="noreferrer" style={{ fontSize: ".82rem", padding: "6px 14px" }}>
                          <Icon name="download" /> Fatura {o.vendus_number && `nº ${o.vendus_number}`}
                        </a>
                      )}
                    </div>

                    {/* Informação de pagamento pendente */}
                    {o.status === "pending" && (
                      <div style={{ marginTop: 12, padding: "10px 14px", background: "rgba(245,158,11,0.08)", borderRadius: 8, border: "1px solid rgba(245,158,11,0.25)", fontSize: ".85rem", color: "#b45309" }}>
                        <Icon name="lock" />{" "}
                        Efectua o pagamento por <b>{method ?? "transferência"}</b> e aguarda a confirmação da nossa equipa. Contacta-nos se precisares de ajuda.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ marginTop: 24, textAlign: "center" }}>
            <Link href="/conta" className="btn btn--ghost">
              ← Voltar à conta
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
