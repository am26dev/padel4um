"use client";

import { ProductCard } from "@/components/product/ProductCard";
import type { ShopProduct } from "@/lib/products";

export function ProductGrid({ products }: { products: ShopProduct[] }) {
  return (
    <div className="product-grid">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
