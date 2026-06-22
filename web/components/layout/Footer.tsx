import Link from "next/link";
import { Icon } from "@/lib/icons";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" id="site-footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/img/brand/logo-branco.svg" alt="Padel4um — Padel Fórum" className="brand-logo" />
            <p>
              A loja online de padel nº1 de Angola e o teu clube no Hotel Fórum, Luanda. Loja oficial Bullpadel. Joga,
              equipa-te e evolui connosco.
            </p>
            <div className="footer__social">
              <a href="https://wa.me/244926323261" aria-label="WhatsApp" target="_blank" rel="noopener">
                <Icon name="whatsapp" />
              </a>
              <a href="https://instagram.com" aria-label="Instagram" target="_blank" rel="noopener">
                <Icon name="instagram" />
              </a>
              <a href="https://facebook.com" aria-label="Facebook" target="_blank" rel="noopener">
                <Icon name="facebook" />
              </a>
            </div>
          </div>
          <div className="footer__col">
            <h4>Loja de Padel</h4>
            <Link href="/loja?cat=raquetes">Raquetes</Link>
            <Link href="/loja?cat=tshirts">T-shirts & Regatas</Link>
            <Link href="/loja?cat=saia">Saias</Link>
            <Link href="/loja?cat=sacos">Pastas & Sacos</Link>
            <Link href="/loja?sale=1">Saldos</Link>
          </div>
          <div className="footer__col">
            <h4>Clube</h4>
            <Link href="/reservas">Reservar campo</Link>
            <Link href="/aulas">Aulas de padel</Link>
            <Link href="/clube">Os campos</Link>
            <Link href="/parceiros">Parceiros & Marcas</Link>
            <Link href="/sobre">Sobre nós</Link>
            <Link href="/contactos">Contactos</Link>
          </div>
          <div className="footer__col footer__contact">
            <h4>Visita-nos</h4>
            <ul>
              <li>
                <Icon name="pin" /> Hotel Fórum, Travessa Ho Chi Minh, Alvalade — Luanda
              </li>
              <li>
                <Icon name="phone" /> +244 933 233 556 · +244 933 233 555
              </li>
              <li>
                <Icon name="whatsapp" /> Reservas: +244 926 323 261
              </li>
              <li>
                <Icon name="mail" /> padel4um@padel4all.ao
              </li>
              <li>
                <Icon name="clock" /> Seg–Sáb · 08:00 – 22:00
              </li>
            </ul>
          </div>
        </div>
        <div className="footer__pay">
          <span className="footer__pay-label">
            <Icon name="lock" /> Pagamento 100% seguro
          </span>
          <div className="pay-badges">
            <span className="pay-badge">
              Multicaixa<small>Express</small>
            </span>
            <span className="pay-badge">
              Transferência<small>Bancária</small>
            </span>
            <span className="pay-badge">
              Pagamento<small>por Referência</small>
            </span>
          </div>
        </div>
        <div className="footer__bottom">
          <span>© {year} Padel4um — Grupo Padel4all. Todos os direitos reservados.</span>
          <span style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            <Link href="/parceiros">Parceiros & Marcas</Link>
            <a href="#">Termos & Condições</a>
            <a href="#">Privacidade</a>
            <Link href="/admin">Área reservada</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
