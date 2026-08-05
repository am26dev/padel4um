"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { RentalCard } from "@/components/services/RentalCard";
import type { RentalItem } from "@/lib/services";

const HUB = [
  { i: "cal", t: "Reservar campo", d: "Marca o teu campo online em segundos, à hora que te der mais jeito.", a: "/reservas", al: "Reservar campo" },
  { i: "grad", t: "Aulas de padel", d: "Para todos os níveis, do iniciante ao competição, com treinadores certificados.", a: "/aulas", al: "Marcar aula" },
];

export default function ServicosPage() {
  const [items, setItems] = useState<RentalItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/services")
      .then((r) => r.json())
      .then((d) => setItems(d.services ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Início</Link> / <span>Serviços</span>
          </div>
          <h1>Serviços Padel4um</h1>
          <p>Reserva campos, marca aulas ou aluga material — tudo num só lugar.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="club-cards">
            {HUB.map((s) => (
              <div className="club-card reveal" key={s.t}>
                <div className="club-card__icon"><Icon name={s.i} /></div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
                <Link href={s.a}>
                  {s.al} <Icon name="arrowR" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--soft" id="aluguer">
        <div className="container">
          <div className="section-head center">
            <span className="eyebrow">Sem raquete? Sem problema</span>
            <h2>Aluguer de material</h2>
            <p>Escolhe o equipamento e pede por WhatsApp — confirmamos e reservamos para ti.</p>
          </div>

          {loading ? (
            <p style={{ color: "var(--muted)", textAlign: "center", padding: "40px 0" }}>A carregar…</p>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <h3>Sem material disponível de momento</h3>
              <p>
                <a href="https://wa.me/244926323261" target="_blank" rel="noopener" style={{ color: "var(--blue-600)" }}>
                  Fala connosco no WhatsApp
                </a>
              </p>
            </div>
          ) : (
            <div className="product-grid product-grid--3">
              {items.map((item) => (
                <RentalCard key={item.reference} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
