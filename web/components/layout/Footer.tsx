import Link from "next/link";
import { Icon } from "@/lib/icons";
import { PADEL4ALL_URL } from "@/lib/site-config";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" id="site-footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/img/brand/padel4all-footer.png" alt="PADEL4ALL" className="brand-logo" />
            <p>Loja de padel da Padel4All, operada pela Padel4um. Raquetes, vestuário e acessórios Bullpadel.</p>
            <div className="footer__social">
              <a href="https://www.instagram.com/padel4all_angola/" aria-label="Instagram" target="_blank" rel="noopener">
                <Icon name="instagram" />
              </a>
              <a href="https://www.facebook.com/people/Padel-4-All-Angola/61586647751980/" aria-label="Facebook" target="_blank" rel="noopener">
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
            <Link href="/loja">Todo o catálogo</Link>
          </div>
          <div className="footer__col">
            <h4>Apoio à compra</h4>
            <Link href="/conta/pedidos">As minhas encomendas</Link>
            <Link href="/contactos">Contactos da loja</Link>
            <a href={PADEL4ALL_URL}>Site Padel4All</a>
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
            <Link href="/admin">Área reservada</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
