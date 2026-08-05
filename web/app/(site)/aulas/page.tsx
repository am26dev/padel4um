"use client";

import Link from "next/link";
import { Icon } from "@/lib/icons";
import { Checks } from "@/components/ui/Checks";
import { CourtArt } from "@/components/ui/CourtArt";

const LEVELS = [
  { t: "Iniciante", c: "#c8f031", d: "Nunca jogaste ou estás a começar. Aprende as regras, a posição, o serviço e os primeiros golpes.", f: ["Fundamentos técnicos", "Regras e pontuação", "Coordenação e movimento"] },
  { t: "Intermédio", c: "#2d6cc9", d: "Já jogas mas queres consistência. Melhora a parede, a bandeja e o posicionamento em dupla.", f: ["Jogo de parede", "Bandeja e víbora", "Táctica de dupla"] },
  { t: "Avançado", c: "#1b50a0", d: "Domina golpes de ataque, transições e estratégia para subir de nível e competir.", f: ["Remates e definições", "Transições rede", "Leitura de jogo"] },
  { t: "Competição", c: "#e23b4e", d: "Preparação física e técnica para torneios. Análise de vídeo e plano individual.", f: ["Plano individual", "Análise de vídeo", "Preparação física"] },
];

const FORMATS = [
  { t: "Aula individual", p: "9.000 Kz", d: "60 min · 1 jogador", f: ["Atenção 100% personalizada", "Evolução mais rápida", "Horário flexível"], featured: true },
  { t: "Aula de grupo", p: "4.000 Kz", d: "60 min · por pessoa (2–4)", f: ["Mais económico", "Ambiente divertido", "Joga com o teu nível"], featured: false },
  { t: "Pack mensal", p: "30.000 Kz", d: "4 aulas individuais", f: ["Poupa 17%", "Plano de progressão", "Reserva prioritária"], featured: false },
];

const ASSURE = [
  { ic: "grad", t: "Treinadores certificados" },
  { ic: "star", t: "Todos os níveis e idades" },
  { ic: "box", t: "Material disponível para aulas" },
  { ic: "check", t: "Avaliação inicial gratuita" },
  { ic: "cal", t: "Campos Mondo WPT profissionais" },
];

const WA_NUMBER = "244933233556";

export default function AulasPage() {
  // As marcações são geridas por outra plataforma (fora do nosso acesso) — este formulário
  // está temporariamente desativado. A página fica com a informação toda pronta e um CTA
  // para WhatsApp, para não perder o pedido do cliente.
  const waHref = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Olá! Quero marcar uma aula de padel no Padel4um.")}`;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Início</Link> / <Link href="/clube">Clube</Link> / <span>Aulas</span>
          </div>
          <h1>
            Aulas de padel
            <br />
            para todos os níveis
          </h1>
          <p>
            Do primeiro toque na bola até ao jogo de competição. Os nossos treinadores certificados ajudam-te a
            evoluir, seja qual for o teu ponto de partida.
          </p>
          <a href="#marcar" className="btn btn--accent" style={{ marginTop: 24 }}>
            Marcar aula
          </a>
        </div>
      </section>

      <section className="section" id="niveis">
        <div className="container">
          <div className="section-head center">
            <span className="eyebrow">Encontra o teu nível</span>
            <h2>Programas por nível</h2>
            <p>Cada nível tem um plano pensado para a tua evolução.</p>
          </div>
          <div className="club-cards">
            {LEVELS.map((l) => (
              <div className="club-card reveal" key={l.t}>
                <div className="club-card__icon" style={{ background: l.c, color: "#07182e" }}>
                  <Icon name="grad" />
                </div>
                <h3>{l.t}</h3>
                <p>{l.d}</p>
                <ul className="checks" style={{ marginTop: 14 }}>
                  {l.f.map((x) => (
                    <li key={x}>
                      <Icon name="check" />
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--soft">
        <div className="container">
          <div className="section-head center">
            <span className="eyebrow">Formatos & preços</span>
            <h2>Escolhe como queres aprender</h2>
          </div>
          <div className="club-cards">
            {FORMATS.map((p) => (
              <div
                className="club-card reveal"
                style={p.featured ? { border: "2px solid var(--blue-600)" } : undefined}
                key={p.t}
              >
                {p.featured && (
                  <span className="badge badge--top" style={{ marginBottom: 12, display: "inline-block" }}>
                    Recomendado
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
                <a href="#marcar" className={`btn ${p.featured ? "btn--accent" : "btn--ghost"} btn--block`} style={{ marginTop: 20 }}>
                  Marcar
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--navy">
        <div className="container">
          <div className="split">
            <div className="split__media">
              <CourtArt accent="#c8f031" />
            </div>
            <div className="reveal">
              <span className="eyebrow">A nossa equipa</span>
              <h2>Treinadores certificados</h2>
              <p style={{ color: "var(--slate-300)", marginTop: 14 }}>
                A nossa equipa técnica é formada por treinadores com certificação e experiência de competição.
                Metodologia moderna, foco na técnica correta e prevenção de lesões — para que evoluas com segurança
                e diversão.
              </p>
              <Checks
                items={[
                  "Avaliação técnica inicial gratuita",
                  "Análise de vídeo do teu jogo",
                  "Planos personalizados de progressão",
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="marcar">
        <div className="container">
          <div className="cart-layout">
            <div className="form-card">
              <h3 style={{ marginBottom: 18 }}>Como marcar a tua aula</h3>
              <p style={{ color: "var(--muted)" }}>
                As aulas são marcadas diretamente com a nossa equipa. Diz-nos o teu nível, o
                formato que preferes (individual, grupo, casal ou clínica) e o dia/período que
                te dá mais jeito — confirmamos por WhatsApp.
              </p>

              <h3 style={{ margin: "28px 0 14px" }}>Formatos disponíveis</h3>
              <ul className="checks">
                {FORMATS.map((f) => (
                  <li key={f.t}>
                    <Icon name="check" />
                    <span>{f.t} — {f.p} ({f.d})</span>
                  </li>
                ))}
              </ul>

              <h3 style={{ margin: "28px 0 14px" }}>Horário do clube</h3>
              <p style={{ color: "var(--muted)" }}>Seg–Sáb · 08:00 – 22:00</p>
            </div>

            <aside className="summary">
              <h3>Marcar por WhatsApp</h3>
              <a
                href={waHref}
                target="_blank"
                rel="noopener"
                className="btn btn--accent btn--block btn--lg"
              >
                <Icon name="whatsapp" /> Marcar aula por WhatsApp
              </a>
              <a href="tel:+244933233556" className="btn btn--ghost btn--block" style={{ marginTop: 10 }}>
                <Icon name="phone" /> Ligar para a loja
              </a>
              <h3 style={{ marginTop: 24 }}>Porquê o Padel4um?</h3>
              <ul className="pdp__assure" style={{ border: 0, paddingTop: 0 }}>
                {ASSURE.map((a) => (
                  <li key={a.t}>
                    <Icon name={a.ic} />
                    <span>{a.t}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
