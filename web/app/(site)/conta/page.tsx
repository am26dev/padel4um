"use client";

import { useRef } from "react";
import Link from "next/link";
import { useToast } from "@/components/ui/ToastProvider";

export default function ContaPage() {
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  function login() {
    if (!formRef.current?.checkValidity()) {
      formRef.current?.reportValidity();
      return;
    }
    toast("Área de cliente em breve disponível.");
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Início</Link> / <span>A minha conta</span>
          </div>
          <h1>A minha conta</h1>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 480 }}>
          <div className="form-card">
            <h3 style={{ marginBottom: 6 }}>Entrar</h3>
            <p style={{ color: "var(--muted)", fontSize: ".9rem", marginBottom: 18 }}>
              Acede às tuas encomendas, reservas e favoritos.
            </p>
            <form ref={formRef} onSubmit={(e) => e.preventDefault()}>
              <div className="field" style={{ marginBottom: 14 }}>
                <label>Email</label>
                <input type="email" required placeholder="email@exemplo.ao" />
              </div>
              <div className="field" style={{ marginBottom: 14 }}>
                <label>Palavra-passe</label>
                <input type="password" required placeholder="••••••••" />
              </div>
              <button type="button" className="btn btn--accent btn--block btn--lg" onClick={login}>
                Entrar
              </button>
            </form>
            <p style={{ textAlign: "center", color: "var(--muted)", fontSize: ".9rem", marginTop: 18 }}>
              Ainda não tens conta?{" "}
              <a href="#" style={{ color: "var(--blue-600)", fontWeight: 600 }}>
                Criar conta
              </a>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
