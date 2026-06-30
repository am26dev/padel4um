"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { Checks } from "@/components/ui/Checks";
import { CourtArt } from "@/components/ui/CourtArt";
import { useToast } from "@/components/ui/ToastProvider";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";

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

const STORAGE_KEY = "padel4um_pending_aula";

export default function AulasPage() {
  const toast = useToast();
  const { session, openAuthModal } = useCustomerAuth();
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);

  // Campos controlados para restaurar após login
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [nivel, setNivel] = useState("Iniciante");
  const [formato, setFormato] = useState("Aula individual");
  const [data, setData] = useState("");
  const [periodo, setPeriodo] = useState("Manhã (08–12h)");
  const [mensagem, setMensagem] = useState("");

  // Após login: restaurar dados guardados
  useEffect(() => {
    if (!session) return;
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const saved = JSON.parse(raw);
      sessionStorage.removeItem(STORAGE_KEY);
      if (saved.nome) setNome(saved.nome);
      if (saved.telefone) setTelefone(saved.telefone);
      if (saved.email) setEmail(saved.email);
      if (saved.nivel) setNivel(saved.nivel);
      if (saved.formato) setFormato(saved.formato);
      if (saved.data) setData(saved.data);
      if (saved.periodo) setPeriodo(saved.periodo);
      if (saved.mensagem) setMensagem(saved.mensagem);
      toast("Dados recuperados! Confirma o pedido de marcação.");
    } catch {}
  }, [session]); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit() {
    if (!formRef.current?.checkValidity()) {
      formRef.current?.reportValidity();
      return;
    }

    // Guardar e pedir login se não autenticado
    if (!session) {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ nome, telefone, email, nivel, formato, data, periodo, mensagem })
      );
      openAuthModal();
      return;
    }

    setLoading(true);
    try {
      const r = await fetch("/api/lessons", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          aluno: nome,
          contacto: telefone,
          email: email || undefined,
          data: data || undefined,
          nivel,
          formato,
          periodo,
          mensagem: mensagem || undefined,
        }),
      });
      if (r.ok) {
        toast("Pedido de marcação enviado! Entramos em contacto em breve.");
        formRef.current.reset();
        setNome(""); setTelefone(""); setEmail(""); setMensagem(""); setData("");
      } else {
        toast("Erro ao enviar. Tenta pelo WhatsApp.");
      }
    } catch {
      toast("Sem ligação. Tenta novamente.");
    } finally {
      setLoading(false);
    }
  }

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
            <form className="form-card" ref={formRef} onSubmit={(e) => e.preventDefault()}>
              <h3 style={{ marginBottom: 18 }}>Marca a tua aula</h3>
              <div className="form-grid">
                <div className="field">
                  <label>Nome</label>
                  <input required placeholder="Nome completo" value={nome} onChange={(e) => setNome(e.target.value)} />
                </div>
                <div className="field">
                  <label>Telefone</label>
                  <input required placeholder="+244 9XX XXX XXX" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
                </div>
                <div className="field full">
                  <label>Email <span style={{ color: "var(--muted)", fontWeight: 400 }}>(opcional)</span></label>
                  <input type="email" placeholder="email@exemplo.ao" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="field">
                  <label>Nível</label>
                  <select value={nivel} onChange={(e) => setNivel(e.target.value)}>
                    <option>Iniciante</option>
                    <option>Intermédio</option>
                    <option>Avançado</option>
                    <option>Competição</option>
                    <option>Não sei / avaliar</option>
                  </select>
                </div>
                <div className="field">
                  <label>Formato</label>
                  <select value={formato} onChange={(e) => setFormato(e.target.value)}>
                    <option>Aula individual</option>
                    <option>Aula de grupo</option>
                    <option>Aula de casal</option>
                    <option>Clínica intensiva</option>
                  </select>
                </div>
                <div className="field">
                  <label>Dia preferido</label>
                  <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
                </div>
                <div className="field">
                  <label>Período</label>
                  <select value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
                    <option>Manhã (08–12h)</option>
                    <option>Tarde (12–17h)</option>
                    <option>Noite (17–22h)</option>
                  </select>
                </div>
                <div className="field full">
                  <label>Mensagem</label>
                  <textarea placeholder="Conta-nos os teus objetivos (opcional)" value={mensagem} onChange={(e) => setMensagem(e.target.value)} />
                </div>
              </div>
              <button
                type="button"
                className="btn btn--accent btn--lg"
                style={{ marginTop: 18 }}
                onClick={submit}
                disabled={loading}
              >
                {loading ? "A enviar…" : "Pedir marcação"}
              </button>
              {!session && (
                <p style={{ fontSize: ".8rem", color: "var(--muted)", marginTop: 10 }}>
                  Será pedido o login ao enviar.
                </p>
              )}
            </form>
            <aside className="summary">
              <h3>Porquê o Padel4um?</h3>
              <ul className="pdp__assure" style={{ border: 0, paddingTop: 0 }}>
                {ASSURE.map((a) => (
                  <li key={a.t}>
                    <Icon name={a.ic} />
                    <span>{a.t}</span>
                  </li>
                ))}
              </ul>
              <a
                href="https://wa.me/244926323261"
                target="_blank"
                rel="noopener"
                className="btn btn--ghost btn--block"
                style={{ marginTop: 16 }}
              >
                Falar no WhatsApp
              </a>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
