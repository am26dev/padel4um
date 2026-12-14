"use client";

import { ProductImage } from "@/components/product/ProductImage";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { kz } from "@/lib/money";
import { categoryLabel, type ShopProduct } from "@/lib/products";
import { useCart } from "@/components/cart/CartProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { useFavorites } from "@/components/favorites/FavoritesProvider";

export function ProductCard({ product }: { product: ShopProduct }) {
  const { add } = useCart();
  const toast = useToast();
  const { isFavorite, toggle } = useFavorites();
  const cat = categoryLabel(product.category);
  const fav = isFavorite(product.id);

  function handleFav(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggle({ id: product.id, name: product.name, price: product.price, img: product.img, brand: product.brand, category: product.category });
    toast(fav ? "Removido dos favoritos" : "Adicionado aos favoritos");
  }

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
        <ProductImage src={product.img} alt={product.name} loading="lazy" />
      </Link>
      <button
        className={`product-card__fav ${fav ? "active" : ""}`}
        aria-label={fav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
        onClick={handleFav}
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
        <div className="product-card__foot">
          <div className="price">
            <span className="now">{kz(product.price)}</span>
            {product.oldPrice && <span className="was">{kz(product.oldPrice)}</span>}
          </div>
          <button className="add-btn" aria-label="Adicionar ao carrinho" onClick={() => add(product.id, 1, { name: product.name, price: product.price, img: product.img })}>
            <Icon name="cart" />
          </button>
        </div>
      </div>
    </article>
  );
}
