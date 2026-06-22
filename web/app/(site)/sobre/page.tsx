import Link from "next/link";
import { Icon } from "@/lib/icons";
import { CourtArt } from "@/components/ui/CourtArt";

const VALUES = [
  { i: "shield", t: "Confiança", d: "Produtos originais, pagamentos seguros e apoio honesto. A tua confiança é o nosso maior ativo." },
  { i: "star", t: "Excelência", d: "Da loja ao court, queremos ser os melhores — e melhorar todos os dias." },
  { i: "headset", t: "Comunidade", d: "Criamos um espaço onde jogadores de todos os níveis se encontram e crescem." },
];

export default function SobrePage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Início</Link> / <span>Sobre nós</span>
          </div>
          <h1>
            Apaixonados por padel,
            <br />
            em Angola
          </h1>
          <p>
            Somos a melhor loja física de padel do país. Agora queremos dominar também o digital — e trazer-te a
            melhor experiência de compra e de jogo de Angola.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split">
            <div className="split__media">
              <CourtArt accent="#c8f031" />
            </div>
            <div className="reveal">
              <span className="eyebrow">Quem somos</span>
              <h2 className="mt-0" style={{ marginTop: 14 }}>Padel4um — Padel Fórum</h2>
              <p style={{ color: "var(--muted)", marginTop: 14 }}>
                O Padel4um nasceu da paixão pelo padel e da vontade de fazer crescer este desporto em Angola. Mais do
                que uma loja, somos um <b>fórum</b> e um ponto de encontro para a comunidade, no Hotel Fórum, em
                Luanda.
              </p>
              <p style={{ color: "var(--muted)", marginTop: 14 }}>
                Como parte do grupo <b>Padel4all</b>, oferecemos soluções completas — do equipamento ao campo, das
                aulas aos torneios. Trabalhamos com a <b>Bullpadel</b>, uma das marcas líderes mundiais, para te
                entregar produtos originais e de qualidade de competição.
              </p>
              <div className="stat-row">
                <div className="stat"><b>#1</b><span>Loja de padel em Angola</span></div>
                <div className="stat"><b>2</b><span>Campos profissionais</span></div>
                <div className="stat"><b>+500</b><span>Jogadores</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--soft">
        <div className="container">
          <div className="section-head center">
            <span className="eyebrow">Os nossos valores</span>
            <h2>O que nos move</h2>
          </div>
          <div className="club-cards">
            {VALUES.map((v) => (
              <div className="club-card reveal" key={v.t}>
                <div className="club-card__icon"><Icon name={v.i} /></div>
                <h3>{v.t}</h3>
                <p>{v.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--navy">
        <div className="container">
          <div className="newsletter" style={{ background: "linear-gradient(120deg,var(--blue-600),var(--navy-700))" }}>
            <h2 style={{ color: "#fff" }}>Junta-te à comunidade Padel4um</h2>
            <p style={{ color: "var(--slate-300)" }}>Equipa-te, reserva o teu campo e evolui connosco.</p>
            <div className="hero__actions" style={{ justifyContent: "center", marginTop: 22 }}>
              <Link href="/loja" className="btn btn--accent btn--lg">Ir à loja</Link>
              <Link href="/reservas" className="btn btn--outline-light btn--lg">Reservar campo</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
