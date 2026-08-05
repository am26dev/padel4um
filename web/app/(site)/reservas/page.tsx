"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { kz } from "@/lib/money";

const COURTS = [
  { id: "Campo 1", c: "Azul · Mondo WPT" },
  { id: "Campo 2", c: "Vermelho · Mondo WPT" },
];

const WA_NUMBER = "244933233556";

export default function ReservasPage() {
  const [prices, setPrices] = useState({ offpeak: 10000, peak: 25000 });

  // As reservas são geridas por outra plataforma (fora do nosso acesso) — este formulário
  // está temporariamente desativado. A página fica com a informação toda pronta e um CTA
  // para WhatsApp, para não perder o pedido do cliente.
  useEffect(() => {
    fetch("/api/court-settings")
      .then((r) => r.json())
      .then((d) => setPrices({ offpeak: d.offpeak ?? 10000, peak: d.peak ?? 25000 }))
      .catch(() => {});
  }, []);

  const waHref = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Olá! Quero reservar um campo no Padel4um.")}`;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Início</Link> / <Link href="/clube">Clube</Link> / <span>Reservas</span>
          </div>
          <h1>Reservar campo</h1>
          <p>Escolhe o campo e a hora — confirmamos a tua reserva por WhatsApp.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cart-layout">
            <div className="form-card">
              <h3 style={{ marginBottom: 18 }}>Campos disponíveis</h3>
              <div className="court-grid">
                {COURTS.map((c) => (
                  <div className="court-opt" key={c.id}>
                    <b>{c.id}</b>
                    <span>{c.c}</span>
                  </div>
                ))}
              </div>

              <h3 style={{ margin: "28px 0 14px" }}>Preços por sessão (90 min)</h3>
              <p style={{ color: "var(--muted)" }}>
                Normal: {kz(prices.offpeak)}/h (6h–16h) · Peak: {kz(prices.peak)}/h (17h–22h)
              </p>
              <p style={{ color: "var(--muted)", marginTop: 8 }}>
                Precisas de raquete? Vê os preços em{" "}
                <Link href="/servicos#aluguer" style={{ color: "var(--blue-600)" }}>
                  Aluguer de material
                </Link>
                .
              </p>

              <h3 style={{ margin: "28px 0 14px" }}>Horário do clube</h3>
              <p style={{ color: "var(--muted)" }}>Seg–Sáb · 08:00 – 22:00</p>
            </div>

            <aside className="summary">
              <h3>Reservar por WhatsApp</h3>
              <p style={{ color: "var(--muted)", marginTop: 8 }}>
                As reservas de campo são confirmadas diretamente pela nossa equipa. Diz-nos o
                dia, a hora e o campo que preferes.
              </p>
              <a
                href={waHref}
                target="_blank"
                rel="noopener"
                className="btn btn--accent btn--block btn--lg"
                style={{ marginTop: 18 }}
              >
                <Icon name="whatsapp" /> Reservar por WhatsApp
              </a>
              <a href="tel:+244933233556" className="btn btn--ghost btn--block" style={{ marginTop: 10 }}>
                <Icon name="phone" /> Ligar para a loja
              </a>
              <p style={{ fontSize: ".8rem", color: "var(--muted)", marginTop: 14, textAlign: "center" }}>
                Pagamento no clube (Multicaixa / transferência)
              </p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
