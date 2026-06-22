import Link from "next/link";
import { Checks } from "@/components/ui/Checks";

const BRANDS = [
  { n: "Bullpadel", t: "Loja oficial", d: "Marca líder mundial de padel. Raquetes, têxtil, calçado e acessórios — fornecedor oficial do Padel4um em Angola." },
  { n: "Hesacore", t: "Acessórios", d: "Punhos ergonómicos que reduzem lesões e melhoram o controlo. Tecnologia de pega revolucionária." },
  { n: "Premier Padel", t: "Circuito", d: "O circuito profissional mundial de padel. Equipamento e bolas homologadas ao mais alto nível." },
  { n: "Padel4um", t: "Merch do clube", d: "A nossa própria linha de merchandising — totes, têxtil e acessórios com a identidade do clube." },
];

const PARTNERS = [
  { n: "Pay4all", t: "Pagamentos", d: "Parceiro tecnológico de pagamentos. Transações seguras com Multicaixa Express, transferência e referência." },
  { n: "Hotel Fórum", t: "Localização", d: "Acolhe as nossas instalações no coração de Luanda, em Alvalade. O lar do Padel4um." },
  { n: "Padel4all", t: "Grupo", d: "O grupo a que pertencemos, dedicado a desenvolver o padel em Angola — do equipamento aos campos." },
  { n: "Mondo", t: "Superfícies", d: "Fornecedor das superfícies Mondo WPT dos nossos campos, as mesmas usadas nos grandes torneios mundiais." },
];

export default function ParceirosPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Início</Link> / <span>Parceiros & Marcas</span>
          </div>
          <h1>Parceiros & Marcas</h1>
          <p>Trabalhamos com as melhores marcas e parceiros para te entregar a melhor experiência de padel em Angola.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head center">
            <span className="eyebrow">As marcas que vendemos</span>
            <h2>Marcas oficiais</h2>
            <p>Produtos 100% originais, com garantia oficial.</p>
          </div>
          <div className="club-cards">
            {BRANDS.map((b) => (
              <div className="partner-card reveal" key={b.n}>
                <span className="tag-pill">{b.t}</span>
                <div className="partner-logo">{b.n}</div>
                <p>{b.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--soft">
        <div className="container">
          <div className="section-head center">
            <span className="eyebrow">Quem caminha connosco</span>
            <h2>Os nossos parceiros</h2>
          </div>
          <div className="club-cards">
            {PARTNERS.map((b) => (
              <div className="partner-card reveal" key={b.n}>
                <span className="tag-pill">{b.t}</span>
                <div className="partner-logo">{b.n}</div>
                <p>{b.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split">
            <div className="reveal">
              <span className="eyebrow">Parceiro de pagamentos</span>
              <h2 className="mt-0" style={{ marginTop: 14 }}>Pagamentos com a Pay4all</h2>
              <p style={{ color: "var(--muted)", marginTop: 14 }}>
                A Pay4all é o nosso parceiro tecnológico de pagamentos, garantindo transações seguras e simples para
                os clientes do Padel4um. Aceitamos Multicaixa Express, transferência bancária e pagamento por
                referência.
              </p>
              <Checks
                style={{ marginTop: 18 }}
                items={[
                  <><b>Multicaixa Express</b> — autorização em segundos</>,
                  <><b>Transferência bancária</b> — IBAN dedicado</>,
                  <><b>Pagamento por referência</b> — em qualquer ATM</>,
                ]}
              />
              <Link href="/loja" className="btn btn--accent" style={{ marginTop: 26 }}>
                Ir à loja
              </Link>
            </div>
            <div className="form-card text-center" style={{ display: "grid", placeItems: "center", minHeight: 280 }}>
              <div>
                <div className="partner-logo" style={{ fontSize: "2.6rem", color: "var(--blue-600)" }}>
                  Pay4all
                </div>
                <p style={{ color: "var(--muted)", marginTop: 8 }}>Tecnologia de pagamentos · Angola</p>
                <div className="pay-badges" style={{ justifyContent: "center", marginTop: 22 }}>
                  <span className="pay-badge" style={{ border: "1px solid var(--line)" }}>
                    Multicaixa<small>Express</small>
                  </span>
                  <span className="pay-badge" style={{ border: "1px solid var(--line)" }}>
                    Transferência<small>Bancária</small>
                  </span>
                  <span className="pay-badge" style={{ border: "1px solid var(--line)" }}>
                    Referência<small>ATM</small>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--navy">
        <div className="container">
          <div className="newsletter" style={{ background: "linear-gradient(120deg,var(--blue-600),var(--navy-700))" }}>
            <h2 style={{ color: "#fff" }}>Queres ser nosso parceiro?</h2>
            <p style={{ color: "var(--slate-300)" }}>Marcas, patrocinadores e empresas — vamos crescer o padel em Angola juntos.</p>
            <Link href="/contactos" className="btn btn--accent btn--lg" style={{ marginTop: 22 }}>
              Fala connosco
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
