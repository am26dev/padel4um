import Link from "next/link";
import { Icon } from "@/lib/icons";
import { CAT_IMG, CAT_ORDER } from "@/lib/site-config";
import { HeroCarousel } from "@/components/layout/HeroCarousel";
import { ProductGrid } from "@/components/product/ProductGrid";
import { getFeaturedProduct, getNewestProducts } from "@/lib/domain/products/query";

export default async function HomePage() {
  const [featured, newest] = await Promise.all([
    getFeaturedProduct(),
    getNewestProducts(4),
  ]);

  return (
    <>
      <HeroCarousel />

      <section className="feature-strip">
        <div className="container">
          <div className="feature">
            <span className="feature__icon"><Icon name="check" /></span>
            <div><b>Produtos originais</b><span>Loja oficial Bullpadel</span></div>
          </div>
          <div className="feature">
            <span className="feature__icon"><Icon name="lock" /></span>
            <div><b>Pagamento 100% seguro</b><span>Multicaixa · Transferência</span></div>
          </div>
          <div className="feature">
            <span className="feature__icon"><Icon name="refresh" /></span>
            <div><b>Trocas em 14 dias</b><span>Sem complicações</span></div>
          </div>
          <div className="feature">
            <span className="feature__icon"><Icon name="headset" /></span>
            <div><b>Apoio especializado</b><span>Aconselhamento de jogo</span></div>
          </div>
        </div>
      </section>

      <section className="section" id="categorias">
        <div className="container">
          <div className="section-head center">
            <span className="eyebrow">Explora por categoria</span>
            <h2>Tudo para o teu jogo</h2>
            <p>Raquetes, vestuário e acessórios Bullpadel.</p>
          </div>
          <div className="cat-grid">
            {CAT_ORDER.map((id) => {
              const label = id === "raquetes" ? "Raquetes" : id === "tshirts" ? "T-shirts & Regatas" : id === "saia" ? "Saias" : id === "sacos" ? "Pastas & Sacos" : id === "calcao" ? "Calção" : "Bolas";
              return (
                <Link className="cat-card reveal" href={`/loja?cat=${id}`} key={id}>
                  <div className="cat-card__bg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={CAT_IMG[id]} alt={label} loading="lazy" />
                  </div>
                  <h3>{label}</h3>
                  <span>
                    Ver produtos <Icon name="arrowR" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {featured && (
        <section className="section section--soft" id="produto-semana">
          <div className="container">
            <div className="potw reveal">
              <div className="potw__art" style={{ background: "#fff" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featured.img}
                  alt={featured.name}
                  style={{ maxWidth: "78%", maxHeight: "88%", objectFit: "contain", mixBlendMode: "multiply" }}
                />
              </div>
              <div className="potw__body">
                <span className="potw__tag">
                  <Icon name="tag" /> Produto da semana
                </span>
                <span className="potw__line" style={{ display: "block", marginTop: 16 }}>
                  {featured.brand}
                </span>
                <h2>{featured.name}</h2>
                <p>{featured.desc || "Produto em destaque na loja Padel4um."}</p>
                <div className="potw__price">
                  <span className="now">{new Intl.NumberFormat("pt-AO", { style: "currency", currency: "AOA", minimumFractionDigits: 0 }).format(featured.price)}</span>
                </div>
                <div className="hero__actions">
                  <Link className="btn btn--primary btn--lg" href={`/produto/${featured.id}`}>
                    Ver produto
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {newest.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="shop-toolbar">
              <div className="section-head" style={{ marginBottom: 0 }}>
                <span className="eyebrow">Acabaram de chegar</span>
                <h2>Novidades Bullpadel</h2>
              </div>
              <Link href="/loja" className="btn btn--ghost">
                Ver toda a loja
              </Link>
            </div>
            <ProductGrid products={newest} />
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <p
            className="text-center"
            style={{
              color: "var(--muted)",
              fontFamily: "var(--font-display)",
              fontWeight: 600,
              letterSpacing: ".1em",
              textTransform: "uppercase",
              fontSize: ".82rem",
              marginBottom: 26,
            }}
          >
            Marcas de padel
          </p>
          <div className="brand-strip">
            <span>BULLPADEL</span><span>HESACORE</span><span>PREMIER&nbsp;PADEL</span><span>FIP</span>
          </div>
        </div>
      </section>
    </>
  );
}
