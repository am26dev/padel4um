"use client";

import { kz } from "@/lib/money";
import type { RentalItem } from "@/lib/services";

const WA_NUMBER = "244926323261";

export function RentalCard({ item }: { item: RentalItem }) {
  const msg = encodeURIComponent(`Olá! Quero alugar: ${item.name} (${kz(item.price)}).`);

  return (
    <article className="product-card reveal">
      <div className="product-card__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.img} alt={item.name} loading="lazy" />
      </div>
      <div className="product-card__body">
        <h3 className="product-card__title">{item.name}</h3>
        {item.desc && (
          <p
            style={{
              color: "var(--muted)",
              fontSize: ".8rem",
              margin: "6px 0 0",
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {item.desc}
          </p>
        )}
        <div className="product-card__foot">
          <div className="price">
            <span className="now">{kz(item.price)}</span>
          </div>
        </div>
        <a
          href={`https://wa.me/${WA_NUMBER}?text=${msg}`}
          target="_blank"
          rel="noopener"
          className="btn btn--accent btn--block"
          style={{ marginTop: 12 }}
        >
          Pedir por WhatsApp
        </a>
      </div>
    </article>
  );
}
