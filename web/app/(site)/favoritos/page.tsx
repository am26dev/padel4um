"use client";

import Link from "next/link";
import { Icon } from "@/lib/icons";
import { kz } from "@/lib/money";
import { useFavorites } from "@/components/favorites/FavoritesProvider";
import { useCart } from "@/components/cart/CartProvider";
import { useToast } from "@/components/ui/ToastProvider";

export default function FavoritosPage() {
  const { favorites, toggle, count } = useFavorites();
  const { add } = useCart();
  const toast = useToast();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Início</Link> / <span>Favoritos</span>
          </div>
          <h1>Os teus favoritos{count > 0 ? ` (${count})` : ""}</h1>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {favorites.length === 0 ? (
            <div className="empty-state form-card" style={{ maxWidth: 520, marginInline: "auto" }}>
              <div style={{ fontSize: 48 }}>🤍</div>
              <h3 style={{ marginTop: 10 }}>Ainda não tens favoritos</h3>
              <p>Clica no coração nos produtos que gostas para os guardar aqui.</p>
              <Link href="/loja" className="btn btn--accent" style={{ marginTop: 16 }}>
                Explorar a loja
              </Link>
            </div>
          ) : (
            <>
              <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
                <button
                  className="btn btn--ghost"
                  style={{ fontSize: ".85rem" }}
                  onClick={() => {
                    [...favorites].forEach((f) => toggle(f));
                    toast("Lista de desejos limpa");
                  }}
                >
                  Limpar tudo
                </button>
              </div>

              <div className="products-grid">
                {favorites.map((product) => (
                  <article key={product.id} className="product-card reveal">
                    <Link className="product-card__media" href={`/produto/${product.id}`} aria-label={product.name}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.img || "/assets/img/brand/logo-preto.svg"}
                        alt={product.name}
                        loading="lazy"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = "/assets/img/brand/logo-preto.svg";
                        }}
                      />
                    </Link>

                    <button
                      className="product-card__fav active"
                      aria-label="Remover dos favoritos"
                      onClick={() => { toggle(product); toast("Removido dos favoritos"); }}
                    >
                      <Icon name="heart" />
                    </button>

                    <div className="product-card__body">
                      <span className="product-card__line">{product.brand}</span>
                      <h3 className="product-card__title">
                        <Link href={`/produto/${product.id}`}>{product.name}</Link>
                      </h3>
                      <div className="product-card__foot">
                        <div className="price">
                          <span className="now">{kz(product.price)}</span>
                        </div>
                        <button
                          className="add-btn"
                          aria-label="Adicionar ao carrinho"
                          onClick={() => {
                            add(product.id, 1, { name: product.name, price: product.price, img: product.img });
                            toast(`${product.name} adicionado ao carrinho`);
                          }}
                        >
                          <Icon name="cart" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
