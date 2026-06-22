import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section" style={{ textAlign: "center" }}>
      <div className="container">
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "clamp(5rem,18vw,11rem)",
            color: "var(--blue-600)",
            lineHeight: 1,
          }}
        >
          404
        </div>
        <h1>Bola fora!</h1>
        <p style={{ color: "var(--muted)", maxWidth: 440, margin: "14px auto 0" }}>
          A página que procuras não existe ou foi movida. Volta ao jogo.
        </p>
        <div className="hero__actions" style={{ justifyContent: "center", marginTop: 26 }}>
          <Link href="/" className="btn btn--accent">Voltar ao início</Link>
          <Link href="/loja" className="btn btn--ghost">Ir à loja</Link>
        </div>
      </div>
    </section>
  );
}
