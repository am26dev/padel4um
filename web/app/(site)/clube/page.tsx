import Link from "next/link";
import { Icon } from "@/lib/icons";
import { Checks } from "@/components/ui/Checks";
import { CourtArt } from "@/components/ui/CourtArt";

const SERVICES = [
  { i: "cal", t: "Reserva de campos", d: "Marca o teu campo online em segundos, à hora que te der mais jeito.", a: "/reservas", al: "Reservar" },
  { i: "grad", t: "Aulas de padel", d: "Para todos os níveis, do iniciante ao competição, com treinadores certificados.", a: "/aulas", al: "Marcar aula" },
  { i: "box", t: "Aluguer de material", d: "Não tens raquete? Aluga no clube e joga já. Bolas incluídas.", a: "/servicos#aluguer", al: "Saber mais" },
  { i: "star", t: "Torneios & ligas", d: "Competições regulares e americanas para toda a comunidade.", a: "/clube#torneios", al: "Ver eventos" },
  { i: "headset", t: "Coaching personalizado", d: "Planos de treino individuais para acelerar a tua evolução.", a: "/aulas", al: "Saber mais" },
  { i: "cart", t: "Loja no local", d: "Equipamento Bullpadel disponível no clube e online com entrega.", a: "/loja", al: "Ver loja" },
];

const PRICING = [
  { t: "Horário social", p: "6.000 Kz", d: "Seg–Sex · 08h–17h", f: ["90 min de jogo", "Até 4 jogadores", "Campo exterior Mondo WPT"], featured: false },
  { t: "Horário nobre", p: "8.000 Kz", d: "Seg–Sex · 17h–22h & fins de semana", f: ["90 min de jogo", "Até 4 jogadores", "Iluminação incluída"], featured: true },
  { t: "Pack 10 sessões", p: "65.000 Kz", d: "Válido 3 meses", f: ["10× 90 min", "Poupa até 19%", "Reserva prioritária"], featured: false },
];

export default function ClubePage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Início</Link> / <span>O Clube</span>
          </div>
          <h1>
            Mais do que um clube,
            <br />
            um ponto de encontro
          </h1>
          <p>
            O Padel4um é um fórum da comunidade de padel de Angola, no coração de Luanda, no Hotel Fórum. Joga, treina,
            compete e faz parte.
          </p>
          <div className="hero__actions" style={{ marginTop: 26 }}>
            <Link href="/reservas" className="btn btn--accent">Reservar campo</Link>
            <a href="https://wa.me/244926323261" className="btn btn--outline-light" target="_blank" rel="noopener">
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split">
            <div className="split__media">
              <CourtArt accent="#2d6cc9" />
            </div>
            <div className="reveal">
              <span className="eyebrow">Bem-vindo ao Padel4um</span>
              <h2 className="mt-0" style={{ marginTop: 14 }}>2 campos profissionais no Hotel Fórum</h2>
              <p style={{ color: "var(--muted)", marginTop: 14 }}>
                As nossas instalações contam com 2 campos de padel exteriores equipados com a superfície de competição{" "}
                <b>Mondo WPT</b> (azul e vermelho), a mesma utilizada nos grandes torneios mundiais. Balneários
                masculino e feminino, iluminação e todo o conforto para a tua sessão.
              </p>
              <Checks
                items={[
                  <><b>Superfície Mondo WPT</b> — qualidade de torneio</>,
                  <><b>Campos exteriores iluminados</b> para jogar de dia ou à noite</>,
                  <><b>Balneários M/F</b> equipados</>,
                  <><b>Loja no local</b> — aluga ou compra a tua raquete</>,
                ]}
              />
              <div className="stat-row">
                <div className="stat"><b>08–22h</b><span>Seg a Sáb</span></div>
                <div className="stat"><b>+500</b><span>Membros</span></div>
                <div className="stat"><b>4.9★</b><span>Avaliação</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--soft">
        <div className="container">
          <div className="section-head center">
            <span className="eyebrow">O que oferecemos</span>
            <h2>Tudo o que um grande clube tem</h2>
          </div>
          <div className="club-cards">
            {SERVICES.map((s) => (
              <div className="club-card reveal" key={s.t}>
                <div className="club-card__icon"><Icon name={s.i} /></div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
                <Link href={s.a}>
                  {s.al} <Icon name="arrowR" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head center">
            <span className="eyebrow">Tabela de preços</span>
            <h2>Aluguer de campo</h2>
            <p>Preços por sessão de 90 minutos. Membros têm condições especiais.</p>
          </div>
          <div className="club-cards">
            {PRICING.map((p) => (
              <div className="club-card reveal" style={p.featured ? { border: "2px solid var(--blue-600)" } : undefined} key={p.t}>
                {p.featured && (
                  <span className="badge badge--top" style={{ marginBottom: 12, display: "inline-block" }}>
                    Mais popular
                  </span>
                )}
                <h3>{p.t}</h3>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "2rem", color: "var(--blue-600)", margin: "8px 0 4px" }}>
                  {p.p}
                </div>
                <p style={{ marginTop: 0 }}>{p.d}</p>
                <ul className="checks" style={{ marginTop: 16 }}>
                  {p.f.map((f) => (
                    <li key={f}>
                      <Icon name="check" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/reservas" className={`btn ${p.featured ? "btn--accent" : "btn--ghost"} btn--block`} style={{ marginTop: 20 }}>
                  Reservar
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--navy" id="torneios">
        <div className="container">
          <div className="split">
            <div className="reveal">
              <span className="eyebrow">Comunidade</span>
              <h2>Torneios & eventos</h2>
              <p style={{ color: "var(--slate-300)", marginTop: 14 }}>
                Organizamos torneios regulares para todos os níveis, americanas, clínicas e eventos sociais. É a
                melhor forma de conhecer jogadores, melhorar o teu nível e viver a paixão do padel.
              </p>
              <Checks
                items={[
                  <><b>Torneios mensais</b> por níveis</>,
                  <><b>Americanas sociais</b> ao fim de semana</>,
                  <><b>Ligas internas</b> com ranking</>,
                ]}
              />
              <Link href="/contactos" className="btn btn--accent" style={{ marginTop: 26 }}>
                Inscrever-me em eventos
              </Link>
            </div>
            <div className="split__media">
              <CourtArt accent="#c8f031" />
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="newsletter reveal" style={{ background: "linear-gradient(120deg,var(--navy-900),var(--blue-600))" }}>
            <h2 style={{ color: "#fff" }}>Pronto para jogar?</h2>
            <p style={{ color: "var(--slate-300)" }}>Reserva o teu campo agora e junta-te à comunidade Padel4um.</p>
            <div className="hero__actions" style={{ justifyContent: "center", marginTop: 22 }}>
              <Link href="/reservas" className="btn btn--accent btn--lg">Reservar campo</Link>
              <Link href="/aulas" className="btn btn--outline-light btn--lg">Ver aulas</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
