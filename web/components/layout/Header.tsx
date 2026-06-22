"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "@/lib/icons";
import { NAV } from "@/lib/site-config";
import { useCart } from "@/components/cart/CartProvider";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useCart();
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

  function isActive(href: string) {
    const clean = href.split("?")[0].split("#")[0];
    return clean === pathname || (clean === "/" && pathname === "/");
  }

  function handleDropdownClick(e: React.MouseEvent, idx: number) {
    const isTouch = window.matchMedia("(hover: none)").matches;
    if (isTouch || window.innerWidth <= 980) {
      e.preventDefault();
      setOpenDropdown((prev) => (prev === idx ? null : idx));
    }
  }

  function handleSearch() {
    const q = window.prompt("Pesquisar produtos:");
    if (q) router.push(`/loja?q=${encodeURIComponent(q)}`);
  }

  return (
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
          <button className="icon-btn" aria-label="Pesquisar" onClick={handleSearch}>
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
          <button className="icon-btn menu-toggle" aria-label="Menu" onClick={() => setMobileOpen(true)}>
            <Icon name="menu" />
          </button>
        </div>
      </div>

      <div className={`mobile-nav ${mobileOpen ? "open" : ""}`} id="mobile-nav">
        <div className="mobile-nav__head">
          <span className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/img/brand/logo-branco.svg" alt="Padel4um — Padel Fórum" className="brand-logo" />
          </span>
          <button className="icon-btn" style={{ color: "#fff" }} onClick={() => setMobileOpen(false)} aria-label="Fechar menu">
            <Icon name="close" />
          </button>
        </div>
        {NAV.map((n, idx) =>
          n.children ? (
            <div className={`m-group ${openGroup === idx ? "open" : ""}`} key={n.label}>
              <button className="m-acc" onClick={() => setOpenGroup((prev) => (prev === idx ? null : idx))}>
                {n.label} <Icon name="chevD" />
              </button>
              <div className="m-sub">
                {n.children.map((c) => (
                  <Link key={c.href} href={c.href}>
                    {c.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <Link key={n.label} href={n.href}>
              {n.label}
            </Link>
          )
        )}
        <Link href="/carrinho">Carrinho ({count})</Link>
        <Link className="btn btn--accent" href="/reservas" style={{ marginTop: 18, justifyContent: "center" }}>
          Reservar campo
        </Link>
      </div>
    </header>
  );
}
