import Link from "next/link";
import { byId, FEATURED_IDS } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";

export default function FavoritosPage() {
  const favorites = FEATURED_IDS.map(byId).filter(Boolean);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Início</Link> / <span>Favoritos</span>
          </div>
          <h1>Os teus favoritos</h1>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Sugestões para ti</span>
            <h2>Recomendados Padel4um</h2>
          </div>
          <div className="product-grid">
            {favorites.map((p) => (
              <ProductCard product={p!} key={p!.id} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
