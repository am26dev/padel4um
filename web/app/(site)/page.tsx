import Link from "next/link";
import { Icon } from "@/lib/icons";
import { kz } from "@/lib/money";
import { byId, FEATURED_IDS, NEW_IDS, PRODUCT_OF_WEEK } from "@/lib/products";
import { CAT_IMG, CAT_ORDER } from "@/lib/site-config";
import { HeroCarousel } from "@/components/layout/HeroCarousel";
import { ProductCard } from "@/components/product/ProductCard";
import { AddToCartButton } from "@/components/product/AddToCartButton";
import { Checks } from "@/components/ui/Checks";
import { NewsletterForm } from "@/components/ui/NewsletterForm";

const SECURITY = [
  { i: "lock", t: "Encriptação SSL 256-bit", d: "Todos os dados trafegam cifrados de ponta a ponta. Os teus dados nunca ficam expostos." },
  { i: "shield", t: "Pagamentos protegidos", d: "Transações processadas em ambiente seguro: Multicaixa Express, transferência e referência." },
  { i: "card", t: "Antifraude", d: "Verificação em cada transação para proteger contra utilização indevida." },
  { i: "refresh", t: "Garantia de devolução", d: "14 dias para trocar ou devolver. Compras sem risco." },
  { i: "truck", t: "Entrega rastreável", d: "Acompanha a tua encomenda até à porta, em toda a Angola." },
  { i: "headset", t: "Apoio humano dedicado", d: "Equipa real para te ajudar antes, durante e depois da compra." },
];

export default function HomePage() {
  const w = byId(PRODUCT_OF_WEEK)!;
  const save = w.oldPrice ? Math.round((1 - w.price / w.oldPrice) * 100) : 0;
  const featured = FEATURED_IDS.map(byId).filter(Boolean);
  const fresh = NEW_IDS.map(byId).filter(Boolean);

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

      <section className="section section--soft" id="produto-semana">
        <div className="container">
          <div className="potw reveal">
            <div className="potw__art" style={{ background: "#fff" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={w.img}
                alt={w.name}
                style={{ maxWidth: "78%", maxHeight: "88%", objectFit: "contain", mixBlendMode: "multiply" }}
              />
            </div>
            <div className="potw__body">
              <span className="potw__tag">
                <Icon name="tag" /> Produto da semana
              </span>
              <span className="potw__line" style={{ display: "block", marginTop: 16 }}>
                {w.brand}
              </span>
              <h2>{w.name}</h2>
              <p>{w.desc}</p>
              <div className="potw__price">
                <span className="now">{kz(w.price)}</span>
                {w.oldPrice && (
                  <>
                    <span className="was">{kz(w.oldPrice)}</span>
                    <span className="save">-{save}%</span>
                  </>
                )}
              </div>
              <div className="hero__actions">
                <AddToCartButton id={w.id} className="btn btn--accent btn--lg" />
                <Link className="btn btn--outline-light btn--lg" href={`/produto/${w.id}`}>
                  Ver detalhes
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="shop-toolbar">
            <div className="section-head" style={{ marginBottom: 0 }}>
              <span className="eyebrow">Mais vendidos</span>
              <h2>Escolhidos pela comunidade</h2>
            </div>
            <Link href="/loja" className="btn btn--ghost">
              Ver toda a loja
            </Link>
          </div>
          <div className="product-grid">
            {featured.map((p) => (
              <ProductCard product={p!} key={p!.id} />
            ))}
          </div>
        </div>
      </section>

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
                superfície profissional Mondo WPT, balneários e o ambiente certo para jogar e evoluir.
              </p>
              <Checks
                items={[
                  <><b>Reserva online</b> de campos em poucos segundos</>,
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
          <div className="section-head center">
            <span className="eyebrow">Acabaram de chegar</span>
            <h2>Novidades Bullpadel</h2>
            <p>O têxtil e o equipamento mais recente da coleção.</p>
          </div>
          <div className="product-grid">
            {fresh.map((p) => (
              <ProductCard product={p!} key={p!.id} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="community reveal">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/img/photos/comunidade.jpg" alt="Comunidade Padel4um em Luanda" loading="lazy" />
            <div>
              <span className="eyebrow" style={{ color: "var(--lime-500)", justifyContent: "center" }}>
                A nossa comunidade
              </span>
              <h2 style={{ color: "#fff", fontSize: "clamp(1.8rem,3.5vw,2.8rem)", marginTop: 14 }}>
                Junta-te à maior comunidade
                <br />
                de padel de Angola
              </h2>
              <p style={{ color: "var(--slate-300)", maxWidth: 560, margin: "14px auto 0" }}>
                Jogadores de todos os níveis encontram-se no Padel4um. Vem jogar, aprender e fazer parte.
              </p>
              <div className="hero__actions" style={{ justifyContent: "center", marginTop: 26 }}>
                <Link href="/reservas" className="btn btn--accent btn--lg">Reservar campo</Link>
                <Link href="/aulas" className="btn btn--outline-light btn--lg">Marcar aula</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--soft">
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

      <section className="section section--navy">
        <div className="container">
          <div className="section-head center">
            <span className="eyebrow">Compra com confiança</span>
            <h2>Os melhores critérios de segurança</h2>
            <p>A tua compra protegida em cada etapa.</p>
          </div>
          <div className="sec-grid">
            {SECURITY.map((s) => (
              <div className="sec-card reveal" key={s.t}>
                <div className="sec-card__icon"><Icon name={s.i} /></div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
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
