"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";

type Reservation = {
  id: string;
  nome: string;
  data: string;
  hora: string;
  campo: string;
  estado: string;
  notes: string | null;
  created_at: string;
};

const ESTADO: Record<string, { label: string; cls: string }> = {
  pending:   { label: "Aguarda pagamento", cls: "pend" },
  confirmed: { label: "Confirmada",        cls: "ok"   },
  cancelled: { label: "Cancelada",         cls: "canc" },
};

const WA_NUMBER = "244926323261";

function waProofLink(ref: string, campo: string, data: string, hora: string) {
  const msg = encodeURIComponent(
    `Olá! Quero enviar o comprovativo de pagamento da reserva ${ref} (${campo}, ${new Date(data).toLocaleDateString("pt-PT")} às ${hora}h).`
  );
  return `https://wa.me/${WA_NUMBER}?text=${msg}`;
}

export default function MinhasReservasPage() {
  const router = useRouter();
  const { session, loading } = useCustomerAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!session) { router.replace("/conta"); return; }

    fetch("/api/customer/reservations", {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((r) => r.json())
      .then((d) => setReservations(d.reservations ?? []))
      .catch(() => setReservations([]))
      .finally(() => setFetching(false));
  }, [session, loading, router]);

  if (loading || fetching) return null;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/conta">A minha conta</Link> / <span>As minhas reservas</span>
          </div>
          <h1>As minhas reservas</h1>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 800 }}>

          {reservations.length === 0 ? (
            <div className="empty-state form-card" style={{ maxWidth: 520, marginInline: "auto" }}>
              <div style={{ fontSize: 48 }}>🎾</div>
              <h3 style={{ marginTop: 10 }}>Ainda não tens reservas</h3>
              <p>As tuas reservas de campo aparecem aqui.</p>
              <Link href="/reservas" className="btn btn--accent" style={{ marginTop: 16 }}>
                Reservar campo
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {reservations.map((r) => {
                const est = ESTADO[r.estado] ?? { label: r.estado, cls: "pend" };
                const ref = `RES-${r.id.slice(-6).toUpperCase()}`;

                return (
                  <div key={r.id} className="form-card" style={{ padding: "18px 22px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
                      <div>
                        <span style={{ fontFamily: "var(--font-display)", fontWeight: 700 }}>{ref}</span>
                        <span style={{ color: "var(--muted)", fontSize: ".85rem", marginLeft: 10 }}>
                          {new Date(r.created_at).toLocaleDateString("pt-PT", { day: "2-digit", month: "short", year: "numeric" })}
                        </span>
                      </div>
                      <span className={`badge-st ${est.cls}`}>{est.label}</span>
                    </div>

                    <div style={{ display: "flex", gap: 24, flexWrap: "wrap", fontSize: ".9rem", color: "var(--slate-600)", marginBottom: 12 }}>
                      <span><b>Campo:</b> {r.campo}</span>
                      <span><b>Data:</b> {new Date(r.data).toLocaleDateString("pt-PT")}</span>
                      <span><b>Hora:</b> {r.hora}h</span>
                      {r.notes && <span style={{ color: "var(--muted)" }}>{r.notes}</span>}
                    </div>

                    {r.estado === "pending" && (
                      <div style={{ marginTop: 8, padding: "10px 14px", background: "rgba(245,158,11,0.08)", borderRadius: 8, border: "1px solid rgba(245,158,11,0.25)", fontSize: ".85rem", color: "#b45309", marginBottom: 12 }}>
                        Efectua o pagamento e envia o comprovativo pelo WhatsApp para confirmamos a tua reserva.
                      </div>
                    )}

                    {r.estado === "pending" && (
                      <a
                        href={waProofLink(ref, r.campo, r.data, r.hora)}
                        target="_blank"
                        rel="noopener"
                        className="btn btn--accent"
                        style={{ fontSize: ".85rem", padding: "8px 16px" }}
                      >
                        📲 Enviar comprovativo pelo WhatsApp
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ marginTop: 24, textAlign: "center", display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/reservas" className="btn btn--accent">+ Nova reserva</Link>
            <Link href="/conta" className="btn btn--ghost">← Voltar à conta</Link>
          </div>
        </div>
      </section>
    </>
  );
}
