import Link from "next/link";
import { Icon } from "@/lib/icons";
import { CAT_IMG, CAT_ORDER } from "@/lib/site-config";
import { HeroCarousel } from "@/components/layout/HeroCarousel";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Checks } from "@/components/ui/Checks";
import { NewsletterForm } from "@/components/ui/NewsletterForm";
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

      <section className="section">
        <div className="container">
          <div className="section-head center">
            <span className="eyebrow">Explora por categoria</span>
            <h2>Tudo para o teu jogo</h2>
            <p>Da raquete ao têxtil — equipamento Bullpadel e merch do clube.</p>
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

      <section className="section section--navy">
        <div className="container">
          <div className="split">
            <div className="photo-media reveal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/img/photos/jogo.jpg" alt="Jogo de padel no Padel4um, Luanda" loading="lazy" />
            </div>
            <div className="reveal">
              <span className="eyebrow">Clube Padel4um</span>
              <h2>Muito mais do que uma loja</h2>
              <p style={{ color: "var(--slate-300)", marginTop: 14 }}>
                No Hotel Fórum, em Luanda, somos um ponto de encontro da comunidade de padel. 2 campos exteriores com
                superfície profissional Mondo WPT, balneários e o ambiente certo para jogar e evoluires.
              </p>
              <Checks
                items={[
                  <><b>Reserva o teu campo</b> — confirmamos por WhatsApp</>,
                  <><b>Aulas para todos os níveis</b>, do iniciante ao competição</>,
                  <><b>Torneios e eventos</b> para a comunidade</>,
                  <><b>Balneários masculino e feminino</b> equipados</>,
                ]}
              />
              <div className="stat-row">
                <div className="stat"><b>2</b><span>Campos Mondo WPT</span></div>
                <div className="stat"><b>+500</b><span>Jogadores</span></div>
                <div className="stat"><b>7</b><span>Dias por semana</span></div>
              </div>
              <div className="hero__actions" style={{ marginTop: 30 }}>
                <Link href="/reservas" className="btn btn--accent">Reservar campo</Link>
                <Link href="/clube" className="btn btn--outline-light">Conhecer o clube</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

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
            Marcas & parceiros oficiais
          </p>
          <div className="brand-strip">
            <span>BULLPADEL</span><span>HESACORE</span><span>PREMIER&nbsp;PADEL</span><span>FIP</span>
          </div>
          <p className="text-center" style={{ marginTop: 26 }}>
            <Link href="/parceiros" className="btn btn--ghost">Ver todos os parceiros & marcas</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split">
            <div className="reveal">
              <span className="eyebrow">Aulas de Padel</span>
              <h2>Aprende com os melhores treinadores</h2>
              <p style={{ color: "var(--muted)", marginTop: 14 }}>
                Do iniciante ao avançado. Aulas individuais e de grupo com treinadores certificados. Evolui o teu
                jogo no Padel4um.
              </p>
              <Checks
                style={{ marginTop: 22 }}
                items={[
                  <><b>Iniciantes</b> — aprende as bases do padel</>,
                  <><b>Intermédio</b> — melhora a técnica e táctica</>,
                  <><b>Avançado</b> — treino de competição</>,
                  <><b>Aulas para crianças</b> — a partir dos 6 anos</>,
                ]}
              />
              <div className="hero__actions" style={{ marginTop: 30 }}>
                <Link href="/aulas" className="btn btn--primary">Marcar aula</Link>
                <Link href="/aulas#niveis" className="btn btn--ghost">Ver todos os níveis</Link>
              </div>
            </div>
            <div className="split__media reveal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/img/hero/hero-players.jpg" alt="Aulas de padel no Padel4um, Luanda" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="newsletter reveal">
            <h2>-10% na tua primeira compra</h2>
            <p>Subscreve e recebe novidades, promoções e dicas de jogo do Padel4um.</p>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}
