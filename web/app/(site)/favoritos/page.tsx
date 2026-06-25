import Link from "next/link";

export default function FavoritosPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Início</Link> / <span>Favoritos</span>
          </div>
          <h1>Os teus favoritos</h1>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="empty-state">
            <h3>Favoritos disponíveis em breve</h3>
            <p>
              A funcionalidade de favoritos será reativada em breve com persistência na tua conta.
              <br />
              <Link href="/loja" style={{ color: "var(--blue-600)" }}>Explora a loja enquanto isso</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
