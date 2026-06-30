"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { useToast } from "@/components/ui/ToastProvider";

const INFO = [
  { ic: "pin", title: "Morada", lines: ["Hotel Fórum, Travessa Ho Chi Minh,", "Alvalade — Luanda, Angola"] },
  { ic: "phone", title: "Telefone", lines: ["+244 933 233 556 · +244 933 233 555"] },
  { ic: "whatsapp", title: "WhatsApp (reservas)", lines: ["+244 926 323 261"] },
  { ic: "mail", title: "Email", lines: ["padel4um@padel4all.ao"] },
  { ic: "clock", title: "Horário", lines: ["Seg–Sáb · 08:00 – 22:00"] },
];

export default function ContactosPage() {
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!formRef.current?.checkValidity()) {
      formRef.current?.reportValidity();
      return;
    }
    const fd = new FormData(formRef.current);
    setLoading(true);
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: fd.get("nome"),
          email: fd.get("email"),
          assunto: fd.get("assunto"),
          mensagem: fd.get("mensagem"),
        }),
      });
      if (r.ok) {
        toast("Mensagem enviada! Respondemos o mais breve possível.");
        formRef.current.reset();
      } else {
        toast("Erro ao enviar. Tenta via WhatsApp.");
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
            <Link href="/">Início</Link> / <span>Contactos</span>
          </div>
          <h1>Fala connosco</h1>
          <p>Estamos no Hotel Fórum, em Luanda. Passa por cá, liga ou envia-nos uma mensagem.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cart-layout">
            <form className="form-card" ref={formRef} onSubmit={(e) => e.preventDefault()}>
              <h3 style={{ marginBottom: 18 }}>Envia-nos uma mensagem</h3>
              <div className="form-grid">
                <div className="field">
                  <label>Nome</label>
                  <input name="nome" required placeholder="Nome" />
                </div>
                <div className="field">
                  <label>Email</label>
                  <input name="email" type="email" required placeholder="email@exemplo.ao" />
                </div>
                <div className="field full">
                  <label>Assunto</label>
                  <select name="assunto">
                    <option>Loja / Encomendas</option>
                    <option>Reserva de campo</option>
                    <option>Aulas</option>
                    <option>Torneios & eventos</option>
                    <option>Outro</option>
                  </select>
                </div>
                <div className="field full">
                  <label>Mensagem</label>
                  <textarea name="mensagem" required placeholder="Como podemos ajudar?" />
                </div>
              </div>
              <button
                type="button"
                className="btn btn--accent btn--lg"
                style={{ marginTop: 18 }}
                onClick={submit}
                disabled={loading}
              >
                {loading ? "A enviar…" : "Enviar mensagem"}
              </button>
            </form>

            <aside style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="form-card footer__contact" style={{ boxShadow: "none" }}>
                <h3 style={{ marginBottom: 14 }}>Informações</h3>
                <ul style={{ display: "grid", gap: 12 }}>
                  {INFO.map((i) => (
                    <li key={i.title}>
                      <Icon name={i.ic} />
                      <span>
                        <b>{i.title}</b>
                        <br />
                        {i.lines.map((l, idx) => (
                          <span key={idx}>
                            {l}
                            {idx < i.lines.length - 1 && <br />}
                          </span>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
                <a
                  href="https://wa.me/244926323261"
                  target="_blank"
                  rel="noopener"
                  className="btn btn--accent btn--block"
                  style={{ marginTop: 18 }}
                >
                  <Icon name="whatsapp" /> Falar no WhatsApp
                </a>
              </div>
              <div
                className="split__media"
                style={{ aspectRatio: "16/10", boxShadow: "none", border: "1px solid var(--line)" }}
              >
                <iframe
                  title="Mapa Padel4um"
                  width="100%"
                  height="100%"
                  style={{ border: 0, display: "block" }}
                  loading="lazy"
                  src="https://maps.google.com/maps?q=Hotel%20Forum%20Alvalade%20Luanda&t=&z=14&ie=UTF8&iwloc=&output=embed"
                />
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
