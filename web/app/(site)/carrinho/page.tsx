"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/lib/icons";
import { kz } from "@/lib/money";
import { useCart } from "@/components/cart/CartProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";

const SHIP_FREE = 200000;

export default function CarrinhoPage() {
  const { cart, total, setQty, remove } = useCart();
  const toast = useToast();
  const router = useRouter();
  const { session, openAuthModal } = useCustomerAuth();
  const [promo, setPromo] = useState("");

  function handleCheckout() {
    if (session) {
      router.push("/checkout");
    } else {
      openAuthModal();
    }
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Início</Link> / <span>Carrinho</span>
          </div>
          <h1>O teu carrinho</h1>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {cart.length === 0 ? (
            <div className="empty-state form-card" style={{ maxWidth: 520, marginInline: "auto" }}>
              <div style={{ fontSize: 48 }}>🛒</div>
              <h3 style={{ marginTop: 10 }}>O teu carrinho está vazio</h3>
              <p>Descobre as melhores raquetes e equipamento Bullpadel de Angola.</p>
              <Link href="/loja" className="btn btn--accent" style={{ marginTop: 16 }}>
                Ir à loja
              </Link>
            </div>
          ) : (
            (() => {
              const sub = total;
              const ship = sub >= SHIP_FREE ? 0 : 5000;
              return (
                <div className="cart-layout">
                  <div className="cart-list">
                    {cart.map((it) => {
                      const meta = [it.color, it.size].filter(Boolean).join(" · ");
                      return (
                        <div className="cart-item" key={it.key}>
                          <Link className="cart-item__img" href={`/produto/${it.id}`}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={it.img || "/assets/img/brand/favicon.svg"} alt={it.name || ""} />
                          </Link>
                          <div>
                            <Link className="cart-item__title" href={`/produto/${it.id}`}>
                              {it.name || "Produto"}
                            </Link>
                            {meta && <div className="cart-item__meta">{meta}</div>}
                            <div className="qty qty--sm" style={{ marginTop: 10 }}>
                              <button aria-label="Menos" onClick={() => setQty(it.key, it.qty - 1)}>
                                <Icon name="minus" />
                              </button>
                              <input value={it.qty} readOnly />
                              <button aria-label="Mais" onClick={() => setQty(it.key, it.qty + 1)}>
                                <Icon name="plus" />
                              </button>
                            </div>
                          </div>
                          <div className="cart-item__right">
                            <span className="cart-item__price">{kz((it.price || 0) * it.qty)}</span>
                            <button className="cart-item__remove" onClick={() => remove(it.key)}>
                              <Icon name="trash" /> Remover
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <aside className="summary">
                    <h3>Resumo</h3>
                    <div className="summary__row">
                      <span>Subtotal</span>
                      <span>{kz(sub)}</span>
                    </div>
                    <div className="summary__row">
                      <span>Envio</span>
                      <span>{ship === 0 ? "Grátis" : kz(ship)}</span>
                    </div>
                    {ship > 0 ? (
                      <div className="coupon-note">Faltam {kz(SHIP_FREE - sub)} para envio grátis 🎾</div>
                    ) : (
                      <div className="coupon-note">Tens envio grátis! 🎉</div>
                    )}
                    <div className="summary__promo">
                      <input
                        placeholder="Código promocional"
                        value={promo}
                        onChange={(e) => setPromo(e.target.value)}
                      />
                      <button
                        className="btn btn--ghost"
                        onClick={() => {
                          const v = promo.trim().toUpperCase();
                          toast(v === "PADEL10" ? "Cupão PADEL10 aplicado!" : "Código inválido. Experimenta PADEL10.");
                        }}
                      >
                        Aplicar
                      </button>
                    </div>
                    <div className="summary__row total">
                      <span>Total</span>
                      <span>{kz(sub + ship)}</span>
                    </div>
                    <button
                      className="btn btn--accent btn--block btn--lg"
                      style={{ marginTop: 18 }}
                      onClick={handleCheckout}
                    >
                      <Icon name="lock" /> Finalizar compra
                    </button>
                    <Link href="/loja" className="btn btn--ghost btn--block" style={{ marginTop: 10 }}>
                      Continuar a comprar
                    </Link>
                    <p style={{ fontSize: ".8rem", color: "var(--muted)", marginTop: 16, textAlign: "center" }}>
                      <Icon name="shield" /> Pagamento seguro Pay4all
                    </p>
                  </aside>
                </div>
              );
            })()
          )}
        </div>
      </section>
    </>
  );
}
