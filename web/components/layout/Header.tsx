"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/lib/icons";
import { NAV } from "@/lib/site-config";
import { useCart } from "@/components/cart/CartProvider";
import { useSearch } from "@/components/search/SearchOverlay";

export function Header() {
  const pathname = usePathname();
  const { count } = useCart();
  const { openSearch } = useSearch();
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  // Bloqueia scroll do body quando o drawer está aberto
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  function isActive(href: string) {
    const clean = href.split("?")[0].split("#")[0];
    return clean === pathname || (clean === "/" && pathname === "/");
  }

  function isActiveBot(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  function handleDropdownClick(e: React.MouseEvent, idx: number) {
    const isTouch = window.matchMedia("(hover: none)").matches;
    if (isTouch || window.innerWidth <= 980) {
      e.preventDefault();
      setOpenDropdown((prev) => (prev === idx ? null : idx));
    }
  }

  const botItems = [
    { href: "/",         icon: "home",  label: "Início"   },
    { href: "/loja",     icon: "tag",   label: "Loja"     },
    { href: "/carrinho", icon: "cart",  label: "Carrinho" },
    { href: "/conta",    icon: "user",  label: "Conta"    },
  ];

  // Estes hrefs já estão no bottom nav — não repetir no drawer
  const BOT_HREFS = new Set(["/", "/loja", "/carrinho", "/conta"]);
  const drawerNav = NAV.filter((n) => !BOT_HREFS.has(n.href));

  return (
    <>
      <header className={`site-header ${scrolled ? "scrolled" : ""}`} id="site-header">
        <div className="topbar">
          <div className="container">
            <div className="topbar__left">
              <a href="tel:+244933233556">
                <Icon name="phone" /> +244 933 233 556
              </a>
              <a href="mailto:padel4um@padel4all.ao">
                <Icon name="mail" /> padel4um@padel4all.ao
              </a>
              <span>
                <Icon name="pin" /> Hotel Fórum · Alvalade, Luanda
              </span>
            </div>
            <div className="topbar__right">
              <span className="topbar__promo">
                <Icon name="lock" /> Pagamento seguro
              </span>
              <Link href="/contactos">Ajuda</Link>
            </div>
          </div>
        </div>

        <div className="header__main container">
          <Link href="/" className="brand" aria-label="Padel4um — início">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/img/brand/logo-preto.svg" alt="Padel4um — Padel Fórum" className="brand-logo" />
          </Link>

          <nav className="nav" id="main-nav">
            {NAV.map((n, idx) =>
              n.children ? (
                <div className={`has-dropdown ${openDropdown === idx ? "open" : ""}`} key={n.label}>
                  <Link href={n.href} className={isActive(n.href) ? "active" : ""} onClick={(e) => handleDropdownClick(e, idx)}>
                    {n.label} <Icon name="chevD" className="nav-caret" />
                  </Link>
                  <div className="dropdown">
                    {n.children.map((c) => (
                      <Link key={c.href} href={c.href} className={c.strong ? "strong" : ""}>
                        {c.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <Link key={n.label} href={n.href} className={isActive(n.href) ? "active" : ""}>
                  {n.label}
                </Link>
              )
            )}
          </nav>

          <div className="header__actions">
            <button className="icon-btn" aria-label="Pesquisar" onClick={openSearch}>
              <Icon name="search" />
            </button>
            <Link href="/favoritos" className="icon-btn" aria-label="Favoritos">
              <Icon name="heart" />
            </Link>
            <Link href="/conta" className="icon-btn" aria-label="Conta">
              <Icon name="user" />
            </Link>
            <Link href="/carrinho" className="icon-btn" aria-label="Carrinho">
              <Icon name="cart" />
              <span className="cart-count" data-count={count}>
                {count}
              </span>
            </Link>
            <button className="icon-btn menu-toggle" aria-label="Abrir menu" onClick={() => setMobileOpen(true)}>
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>

      {/* Backdrop do drawer mobile */}
      <div
        className={`mobile-nav-backdrop ${mobileOpen ? "open" : ""}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer de navegação mobile */}
      <div className={`mobile-nav ${mobileOpen ? "open" : ""}`} aria-modal="true" role="dialog" aria-label="Menu de navegação">
        <div className="mobile-nav__head">
          <Link href="/" className="brand" aria-label="Padel4um — início">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/img/brand/logo-branco.svg" alt="Padel4um" className="brand-logo" />
          </Link>
          <button className="icon-btn" style={{ color: "#fff" }} onClick={() => setMobileOpen(false)} aria-label="Fechar menu">
            <Icon name="close" />
          </button>
        </div>

        {/* Barra de pesquisa dentro do drawer */}
        <button
          className="mobile-nav__search"
          onClick={() => { setMobileOpen(false); openSearch(); }}
        >
          <Icon name="search" />
          <span>Pesquisar produtos…</span>
        </button>

        <nav className="mobile-nav__links">
          {/* Atalho para a loja com categorias — útil no drawer mesmo a loja estar no bottom nav */}
          <div className={`m-group ${openGroup === 0 ? "open" : ""}`}>
            <button className="m-acc" onClick={() => setOpenGroup((prev) => (prev === 0 ? null : 0))}>
              Loja de Padel <Icon name="chevD" />
            </button>
            <div className="m-sub">
              {(NAV.find(n => n.href === "/loja")?.children ?? []).map((c) => (
                <Link key={c.href} href={c.href}>{c.label}</Link>
              ))}
            </div>
          </div>
          {drawerNav.map((n, idx) => {
            const key = idx + 1;
            return n.children ? (
              <div className={`m-group ${openGroup === key ? "open" : ""}`} key={n.label}>
                <button className="m-acc" onClick={() => setOpenGroup((prev) => (prev === key ? null : key))}>
                  {n.label} <Icon name="chevD" />
                </button>
                <div className="m-sub">
                  {n.children.map((c) => (
                    <Link key={c.href} href={c.href}>{c.label}</Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link key={n.label} href={n.href} className={isActive(n.href) ? "active" : ""}>
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="mobile-nav__cta">
          <Link className="btn btn--accent btn--block" href="/reservas" onClick={() => setMobileOpen(false)}>
            <Icon name="cal" /> Reservar campo
          </Link>
        </div>

        <div className="mobile-nav__contact">
          <a href="tel:+244933233556"><Icon name="phone" /> +244 933 233 556</a>
          <a href="mailto:padel4um@padel4all.ao"><Icon name="mail" /> padel4um@padel4all.ao</a>
        </div>
      </div>

      {/* Barra de navegação inferior (mobile) */}
      <nav className="bottom-nav" aria-label="Navegação rápida">
        {botItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`bottom-nav__item ${isActiveBot(item.href) ? "active" : ""}`}
            aria-label={item.label}
          >
            <span className="bottom-nav__icon">
              <Icon name={item.icon} />
              {item.href === "/carrinho" && count > 0 && (
                <span className="bottom-nav__badge">{count > 9 ? "9+" : count}</span>
              )}
            </span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
