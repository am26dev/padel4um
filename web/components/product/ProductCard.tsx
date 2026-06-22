"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { kz } from "@/lib/money";
import { categoryLabel, type Product } from "@/lib/products";
import { useCart } from "@/components/cart/CartProvider";
import { useToast } from "@/components/ui/ToastProvider";

function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return <span className="stars">{"★".repeat(full)}{"☆".repeat(5 - full)}</span>;
}

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const toast = useToast();
  const [fav, setFav] = useState(false);
  const cat = categoryLabel(product.category);

  return (
    <article className="product-card reveal">
      <Link className="product-card__media" href={`/produto/${product.id}`} aria-label={product.name}>
        <div className="product-card__badges">
          {product.badge && (
            <span className={`badge badge--${product.badge}`}>
              {product.badge === "sale" ? "Promo" : product.badge === "new" ? "Novo" : "Top"}
            </span>
          )}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.img} alt={product.name} loading="lazy" />
      </Link>
      <button
        className="product-card__fav"
        aria-label="Favorito"
        style={fav ? { color: "#e23b4e" } : undefined}
        onClick={() => {
          setFav(true);
          toast("Adicionado aos favoritos");
        }}
      >
        <Icon name="heart" />
      </button>
      <div className="product-card__body">
        <span className="product-card__line">
          {product.brand}
          {cat ? ` · ${cat}` : ""}
        </span>
        <h3 className="product-card__title">
          <Link href={`/produto/${product.id}`}>{product.name}</Link>
        </h3>
        <div className="product-card__rating">
          <Stars rating={product.rating} /> <span>{product.rating.toFixed(1)} ({product.reviews})</span>
        </div>
        <div className="product-card__foot">
          <div className="price">
            <span className="now">{kz(product.price)}</span>
            {product.oldPrice && <span className="was">{kz(product.oldPrice)}</span>}
          </div>
          <button className="add-btn" aria-label="Adicionar ao carrinho" onClick={() => add(product.id, 1)}>
            <Icon name="cart" />
          </button>
        </div>
      </div>
    </article>
  );
}
