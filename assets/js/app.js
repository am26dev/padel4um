/* ==========================================================================
   PADEL4UM — App core
   Header/footer, cart (localStorage), carousel, product art, toasts, helpers
   ========================================================================== */
(function () {
  "use strict";
  const { PRODUCTS } = window.PADEL;
  const byId = (id) => PRODUCTS.find((p) => p.id === id);

  /* ---------------- Money ---------------- */
  function kz(n) {
    return new Intl.NumberFormat("pt-AO", { maximumFractionDigits: 0 }).format(Math.round(n)) + " Kz";
  }
  window.kz = kz;

  /* ---------------- Official Logo (uses real SVG files) ---------------- */
  function logoSVG(variant) {
    if (variant === "light") {
      return `<img src="assets/img/logo-branco.svg" alt="Padel4um" class="brand__logo" onerror="this.src='assets/img/logo-branco-azul.svg'">`;
    }
    return `<img src="assets/img/logo-preto.svg" alt="Padel4um" class="brand__logo" onerror="this.src='assets/img/logo-branco-azul.svg'">`;
  }
  window.logoSVG = logoSVG;

  /* ---------------- Product image helper ---------------- */
  function productImg(p) {
    if (p.img) {
      return `<img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
              <div class="product-art-fallback" style="display:none">${art(p.art, p.accent)}</div>`;
    }
    return art(p.art, p.accent);
  }
  window.productImg = productImg;

  /* ---------------- Product art (SVG generator — fallback) ---------------- */
  function art(type, accent, w) {
    accent = accent || "#1b50a0";
    const grad = `<defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f7fafc"/><stop offset="1" stop-color="#e9eff6"/>
      </linearGradient>
      <radialGradient id="halo" cx="50%" cy="42%" r="55%">
        <stop offset="0" stop-color="${accent}" stop-opacity=".22"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient></defs>`;
    const bg = `<rect width="400" height="400" fill="url(#g)"/><rect width="400" height="400" fill="url(#halo)"/>`;
    let body = "";
    switch (type) {
      case "racket":
        body = `<g transform="translate(200,205)">
          <rect x="-13" y="60" width="26" height="100" rx="11" fill="#0a1f3c"/>
          <rect x="-15" y="55" width="30" height="22" rx="6" fill="#143a6b"/>
          <path d="M0 -150 C 85 -150 120 -70 120 -10 C 120 70 60 120 0 120 C -60 120 -120 70 -120 -10 C -120 -70 -85 -150 0 -150 Z" fill="${accent}"/>
          <path d="M0 -132 C 72 -132 102 -62 102 -8 C 102 60 50 104 0 104 C -50 104 -102 60 -102 -8 C -102 -62 -72 -132 0 -132 Z" fill="#0a1f3c"/>
          <g fill="${accent}" opacity=".9">${holes()}</g>
          <ellipse cx="0" cy="-12" rx="58" ry="62" fill="none" stroke="${accent}" stroke-width="2.5" opacity=".35"/>
        </g>`;
        break;
      case "shoe":
        body = `<g transform="translate(200,235)">
          <path d="M-150 0 C -150 -36 -120 -44 -86 -52 C -60 -58 -44 -78 -16 -86 C 6 -92 14 -70 40 -64 C 86 -54 150 -42 150 6 C 150 26 132 30 110 30 L -132 30 C -146 30 -150 18 -150 0 Z" fill="#0a1f3c"/>
          <path d="M-150 6 L150 6 C 150 26 132 30 110 30 L -132 30 C -146 30 -150 22 -150 6 Z" fill="${accent}"/>
          <path d="M-150 30 L150 30 L150 44 C150 50 144 52 138 52 L-138 52 C-146 52 -150 48 -150 42 Z" fill="#ffffff" stroke="#cdd6e0" stroke-width="1.5"/>
        </g>`;
        break;
      case "shirt":
        body = `<g transform="translate(200,200)">
          <path d="M-70 -90 L-30 -110 C-30 -86 30 -86 30 -110 L70 -90 L104 -56 L78 -28 L62 -44 L62 110 C62 120 54 124 44 124 L-44 124 C-54 124 -62 120 -62 110 L-62 -44 L-78 -28 L-104 -56 Z" fill="#0a1f3c"/>
          <path d="M-30 -110 C-30 -86 30 -86 30 -110 L18 -104 C18 -90 -18 -90 -18 -104 Z" fill="${accent}"/>
          <rect x="-62" y="92" width="124" height="14" fill="${accent}" opacity=".85"/>
        </g>`;
        break;
      case "shorts":
        body = `<g transform="translate(200,205)">
          <path d="M-86 -78 L86 -78 L96 30 C96 38 90 42 82 42 L26 42 L10 -34 C4 -50 -4 -50 -10 -34 L-26 42 L-82 42 C-90 42 -96 38 -96 30 Z" fill="#0a1f3c"/>
          <rect x="-86" y="-78" width="172" height="16" fill="${accent}"/>
        </g>`;
        break;
      case "bag":
        body = `<g transform="translate(200,205)">
          <rect x="-120" y="-60" width="240" height="150" rx="26" fill="#0a1f3c"/>
          <rect x="-120" y="-60" width="240" height="44" rx="22" fill="#143a6b"/>
          <rect x="-92" y="-20" width="184" height="78" rx="12" fill="${accent}" opacity=".18"/>
          <rect x="-78" y="0" width="156" height="14" rx="7" fill="${accent}"/>
        </g>`;
        break;
      case "ball":
        body = `<g transform="translate(200,200)">
          <circle cx="0" cy="0" r="92" fill="${accent}"/>
          <path d="M-86 -34 C-30 0 -30 0 -86 34" stroke="#ffffff" stroke-width="6" fill="none"/>
          <path d="M86 -34 C30 0 30 0 86 34" stroke="#ffffff" stroke-width="6" fill="none"/>
          <ellipse cx="-30" cy="-32" rx="20" ry="12" fill="#ffffff" opacity=".5"/>
        </g>`;
        break;
      case "grip":
        body = `<g transform="translate(200,200)">
          <rect x="-34" y="-130" width="68" height="260" rx="34" fill="#0a1f3c"/>
          <g fill="${accent}">${gripWrap()}</g>
          <rect x="-34" y="-130" width="68" height="26" rx="13" fill="#143a6b"/>
        </g>`;
        break;
      case "protector":
        body = `<g transform="translate(200,200)">
          <path d="M-110 40 C-110 -90 110 -90 110 40 L84 40 C84 -54 -84 -54 -84 40 Z" fill="${accent}" opacity=".55"/>
          <path d="M-96 40 C-96 -72 96 -72 96 40 L78 40 C78 -56 -78 -56 -78 40 Z" fill="#0a1f3c"/>
        </g>`;
        break;
      case "court":
        body = `<g transform="translate(200,200)">
          <rect x="-160" y="-110" width="320" height="220" rx="8" fill="#1b50a0"/>
          <rect x="-160" y="-110" width="320" height="220" rx="8" fill="none" stroke="#fff" stroke-width="4"/>
          <line x1="0" y1="-110" x2="0" y2="110" stroke="#fff" stroke-width="3"/>
          <line x1="-160" y1="0" x2="160" y2="0" stroke="#fff" stroke-width="3"/>
          <rect x="-80" y="-55" width="160" height="110" fill="none" stroke="#fff" stroke-width="2.5"/>
        </g>`;
        break;
      default:
        body = `<circle cx="200" cy="200" r="80" fill="${accent}"/>`;
    }
    return `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">${grad}${bg}${body}</svg>`;

    function holes() {
      let s = "";
      const rows = [-72, -48, -24, 0, 24, 48];
      rows.forEach((y, ri) => {
        const cols = ri % 2 ? [-48, -16, 16, 48] : [-32, 0, 32, -64, 64];
        cols.forEach((x) => { s += `<circle cx="${x}" cy="${y}" r="5.5"/>`; });
      });
      return s;
    }
    function gripWrap() {
      let s = "";
      for (let i = -120; i < 120; i += 26) s += `<path d="M-34 ${i} L34 ${i - 14} L34 ${i} L-34 ${i + 14} Z" opacity=".85"/>`;
      return s;
    }
  }
  window.productArt = art;

  /* ---------------- Cart ---------------- */
  const CART_KEY = "p4um_cart";
  function getCart() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } }
  function saveCart(c) { localStorage.setItem(CART_KEY, JSON.stringify(c)); updateCartCount(); }
  function cartCount() { return getCart().reduce((n, i) => n + i.qty, 0); }
  function cartTotal() {
    return getCart().reduce((sum, i) => { const p = byId(i.id); return sum + (p ? p.price * i.qty : 0); }, 0);
  }
  function addToCart(id, qty, opts) {
    qty = qty || 1; opts = opts || {};
    const cart = getCart();
    const key = id + "|" + (opts.color || "") + "|" + (opts.size || "");
    const found = cart.find((i) => i.key === key);
    if (found) found.qty += qty;
    else cart.push({ key, id, qty, color: opts.color || null, size: opts.size || null });
    saveCart(cart);
    const p = byId(id);
    toast(`${p ? p.name : "Produto"} adicionado ao carrinho`);
  }
  function setQty(key, qty) {
    const cart = getCart();
    const it = cart.find((i) => i.key === key);
    if (!it) return;
    it.qty = Math.max(1, qty);
    saveCart(cart);
  }
  function removeItem(key) { saveCart(getCart().filter((i) => i.key !== key)); }
  function updateCartCount() {
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      const n = cartCount(); el.textContent = n; el.setAttribute("data-count", n);
    });
  }
  window.Cart = { get: getCart, add: addToCart, setQty, remove: removeItem, total: cartTotal, count: cartCount, byId };

  /* ---------------- Toast ---------------- */
  function toast(msg) {
    let wrap = document.querySelector(".toast-wrap");
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; document.body.appendChild(wrap); }
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `${icon("check")}<span>${msg}</span>`;
    wrap.appendChild(t);
    setTimeout(() => { t.style.opacity = "0"; t.style.transform = "translateX(120%)"; setTimeout(() => t.remove(), 300); }, 2800);
  }
  window.toast = toast;

  /* ---------------- Icons ---------------- */
  const ICONS = {
    cart: '<path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.3 2.3c-.6.6-.2 1.7.7 1.7H17"/><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    heart: '<path d="M12 21s-7-4.5-9.5-9C1 9 2.5 5.5 6 5.5c2 0 3.3 1.2 4 2.3.7-1.1 2-2.3 4-2.3 3.5 0 5 3.5 3.5 6.5C19 16.5 12 21 12 21z"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chevR: '<path d="M9 6l6 6-6 6"/>',
    chevL: '<path d="M15 6l-6 6 6 6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3 19.5 19.5 0 01-6-6 19.8 19.8 0 01-3-8.6A2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    pin: '<path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    shield: '<path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/>',
    truck: '<path d="M3 6h11v9H3z"/><path d="M14 9h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
    refresh: '<path d="M3 12a9 9 0 0115-6.7L21 8M21 3v5h-5"/><path d="M21 12a9 9 0 01-15 6.7L3 16M3 21v-5h5"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    headset: '<path d="M4 13a8 8 0 0116 0"/><rect x="2" y="13" width="4" height="6" rx="1.5"/><rect x="18" y="13" width="4" height="6" rx="1.5"/><path d="M20 19a4 4 0 01-4 3h-2"/>',
    star: '<path d="M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 18.8 6.2 21.9l1.1-6.5L2.6 9.8l6.5-.9z"/>',
    racket: '<ellipse cx="11" cy="9" rx="6.5" ry="7.5"/><path d="M11 16.5V21"/><path d="M9 21h4"/><circle cx="9" cy="7" r="1"/><circle cx="13" cy="7" r="1"/><circle cx="11" cy="10" r="1"/>',
    court: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 12h18M9 5v14M15 5v14"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/>',
    grad: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1 3 2 6 2s6-1 6-2v-5"/>',
    whatsapp: '<path d="M12 2a10 10 0 00-8.5 15.2L2 22l4.9-1.3A10 10 0 1012 2z"/><path d="M8.5 8.5c-.3 1.5 1 3.5 2.5 4.8 1.5 1.3 3.3 1.9 4.3 1.3.4-.2.7-.8.5-1.3l-1-1.4-1.6.5-1.8-1.8.5-1.6-1.4-1c-.5-.2-1.1.1-1.5.5z" fill="#fff" stroke="none"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>',
    facebook: '<path d="M14 8h2V5h-2c-2 0-3 1.2-3 3v2H9v3h2v6h3v-6h2.2l.3-3H14V8.5c0-.3.2-.5.5-.5z"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M6 7l1 13h10l1-13"/>',
    tag: '<path d="M3 12l9-9 9 9-9 9z"/><circle cx="9" cy="9" r="1.5"/>',
    chevDown: '<path d="M6 9l6 6 6-6"/>',
  };
  function icon(name, cls) {
    return `<svg class="ic ${cls || ""}" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  }
  window.icon = icon;

  /* ---------------- Navigation structure ---------------- */
  const NAV = [
    { label: "Clube de Padel4um", href: "index.html" },
    {
      label: "Loja de Padel",
      href: "loja.html",
      sub: [
        { label: "Raquetes", href: "loja.html?cat=raquetes" },
        { label: "Bolas", href: "loja.html?cat=bolas" },
        { label: "Pastas & Sacos", href: "loja.html?cat=sacos" },
        { label: "T-Shirts", href: "loja.html?cat=textil&tipo=tshirt" },
        { label: "Calções", href: "loja.html?cat=textil&tipo=calcao" },
        { label: "Saias", href: "loja.html?cat=textil&tipo=saia" },
        { label: "Calçados", href: "loja.html?cat=calcado" },
        { label: "Acessórios", href: "loja.html?cat=acessorios" },
      ]
    },
    { label: "Campos", href: "reservas.html" },
    {
      label: "Serviços",
      href: "aulas.html",
      sub: [
        { label: "Aulas de Padel", href: "aulas.html" },
        { label: "Torneios & Eventos", href: "clube.html#torneios" },
        { label: "Reserva de Campo", href: "reservas.html" },
      ]
    },
    { label: "Sobre Nós", href: "sobre.html" },
    { label: "Contacto", href: "contactos.html" },
  ];

  function renderHeader() {
    const host = document.getElementById("site-header"); if (!host) return;
    host.classList.add("site-header");
    const path = location.pathname.split("/").pop() || "index.html";

    const navHtml = NAV.map((n) => {
      const active = n.href.split("?")[0] === path ? "active" : "";
      if (n.sub) {
        const subHtml = n.sub.map(s => `<a href="${s.href}" class="nav__sub-item">${s.label}</a>`).join("");
        return `<div class="nav__item nav__item--has-sub ${active}">
          <a href="${n.href}" class="${active}">${n.label} ${icon("chevDown")}</a>
          <div class="nav__sub">${subHtml}</div>
        </div>`;
      }
      return `<a href="${n.href}" class="${active}">${n.label}</a>`;
    }).join("");

    host.innerHTML = `
      <div class="topbar">
        <div class="container">
          <div class="topbar__left">
            <a href="tel:+244933233556">${icon("phone")} +244 933 233 556</a>
            <a href="mailto:padel4um@padel4all.ao">${icon("mail")} padel4um@padel4all.ao</a>
            <span>${icon("pin")} Hotel Fórum · Alvalade, Luanda</span>
          </div>
          <div class="topbar__right">
            <span class="topbar__promo">${icon("shield")} Pagamento seguro Pay4all</span>
            <a href="contactos.html">Ajuda</a>
          </div>
        </div>
      </div>
      <div class="header__main container">
        <a href="index.html" class="brand" aria-label="Padel4um — início">${logoSVG("dark")}</a>
        <nav class="nav" id="main-nav">${navHtml}</nav>
        <div class="header__actions">
          <button class="icon-btn" id="search-btn" aria-label="Pesquisar">${icon("search")}</button>
          <a href="favoritos.html" class="icon-btn" aria-label="Favoritos">${icon("heart")}</a>
          <a href="conta.html" class="icon-btn" aria-label="Conta">${icon("user")}</a>
          <a href="carrinho.html" class="icon-btn" aria-label="Carrinho">${icon("cart")}<span class="cart-count" data-cart-count data-count="0">0</span></a>
          <button class="icon-btn menu-toggle" id="menu-toggle" aria-label="Menu">${icon("menu")}</button>
        </div>
      </div>`;

    // mobile nav
    const mob = document.createElement("div");
    mob.className = "mobile-nav"; mob.id = "mobile-nav";
    const mobileNavLinks = NAV.map((n) => {
      if (n.sub) {
        return `<div class="mobile-nav__group">
          <a href="${n.href}" class="mobile-nav__parent">${n.label}</a>
          <div class="mobile-nav__children">
            ${n.sub.map(s => `<a href="${s.href}" class="mobile-nav__child">${s.label}</a>`).join("")}
          </div>
        </div>`;
      }
      return `<a href="${n.href}">${n.label}</a>`;
    }).join("");

    mob.innerHTML = `
      <div class="mobile-nav__head">
        <span class="brand">${logoSVG("light")}</span>
        <button class="icon-btn" id="menu-close" style="color:#fff">${icon("close")}</button>
      </div>
      ${mobileNavLinks}
      <a href="carrinho.html">Carrinho (<span data-cart-count>0</span>)</a>
      <a class="btn btn--accent" href="reservas.html" style="margin-top:18px;justify-content:center">Reservar campo</a>`;
    document.body.appendChild(mob);

    document.getElementById("menu-toggle").onclick = () => mob.classList.add("open");
    document.getElementById("menu-close").onclick = () => mob.classList.remove("open");
    document.getElementById("search-btn").onclick = () => {
      const q = prompt("Pesquisar produtos:");
      if (q) location.href = "loja.html?q=" + encodeURIComponent(q);
    };
    window.addEventListener("scroll", () => {
      host.classList.toggle("scrolled", window.scrollY > 10);
    });
  }

  function renderFooter() {
    const host = document.getElementById("site-footer"); if (!host) return;
    const year = new Date().getFullYear();
    host.innerHTML = `
      <div class="container">
        <div class="footer__top">
          <div class="footer__brand">
            ${logoSVG("light")}
            <p>O teu clube de padel no Hotel Fórum, Luanda. Fornecedor oficial Bullpadel em Angola. Joga, equipa-te e evolui connosco.</p>
            <div class="footer__social">
              <a href="https://wa.me/244926323261" aria-label="WhatsApp" target="_blank" rel="noopener">${icon("whatsapp")}</a>
              <a href="https://instagram.com" aria-label="Instagram" target="_blank" rel="noopener">${icon("instagram")}</a>
              <a href="https://facebook.com" aria-label="Facebook" target="_blank" rel="noopener">${icon("facebook")}</a>
            </div>
          </div>
          <div class="footer__col">
            <h4>Loja de Padel</h4>
            <a href="loja.html?cat=raquetes">Raquetes</a>
            <a href="loja.html?cat=calcado">Calçados</a>
            <a href="loja.html?cat=textil">T-Shirts & Calções</a>
            <a href="loja.html?cat=sacos">Pastas & Sacos</a>
            <a href="loja.html?cat=bolas">Bolas</a>
            <a href="loja.html?cat=acessorios">Acessórios</a>
          </div>
          <div class="footer__col">
            <h4>Clube</h4>
            <a href="reservas.html">Campos</a>
            <a href="aulas.html">Aulas de Padel</a>
            <a href="clube.html">As Instalações</a>
            <a href="clube.html#torneios">Torneios</a>
            <a href="sobre.html">Sobre Nós</a>
            <a href="contactos.html">Contacto</a>
          </div>
          <div class="footer__col footer__contact">
            <h4>Visita-nos</h4>
            <ul>
              <li>${icon("pin")} Hotel Fórum, Travessa Ho Chi Minh, Alvalade — Luanda</li>
              <li>${icon("phone")} +244 933 233 556 · +244 933 233 555</li>
              <li>${icon("whatsapp")} Reservas: +244 926 323 261</li>
              <li>${icon("mail")} padel4um@padel4all.ao</li>
              <li>${icon("clock")} Seg–Sáb · 08:00 – 22:00</li>
            </ul>
          </div>
        </div>
        <div class="footer__pay">
          <span class="footer__pay-label">${icon("lock")} Pagamentos seguros com Pay4all</span>
          <div class="pay-badges">
            <span class="pay-badge">é&#8209;Kwanza<small>QR · Referência</small></span>
            <span class="pay-badge">Multicaixa<small>Express</small></span>
            <span class="pay-badge">Cartão<small>Multicaixa</small></span>
            <span class="pay-badge">Referência<small>00525</small></span>
            <span class="pay-badge">Pay4all<small>Gateway</small></span>
          </div>
        </div>
        <div class="footer__bottom">
          <span>© ${year} Padel4um — Grupo Padel4all. Todos os direitos reservados.</span>
          <span style="display:flex;gap:18px;flex-wrap:wrap">
            <a href="#">Termos & Condições</a>
            <a href="#">Privacidade</a>
            <a href="#">Trocas & Devoluções</a>
          </span>
        </div>
      </div>`;
  }

  /* ---------------- Carousel ---------------- */
  function initCarousel(root) {
    const track = root.querySelector(".hero__track");
    const slides = root.querySelectorAll(".hero__slide");
    const dots = root.querySelectorAll(".hero__dot");
    let i = 0, timer;
    const go = (n) => {
      i = (n + slides.length) % slides.length;
      track.style.transform = `translateX(-${i * 100}%)`;
      dots.forEach((d, k) => d.classList.toggle("active", k === i));
    };
    root.querySelectorAll("[data-hero-next]").forEach((b) => b.onclick = () => { go(i + 1); reset(); });
    root.querySelectorAll("[data-hero-prev]").forEach((b) => b.onclick = () => { go(i - 1); reset(); });
    dots.forEach((d, k) => d.onclick = () => { go(k); reset(); });
    const reset = () => { clearInterval(timer); timer = setInterval(() => go(i + 1), 6000); };
    reset();
  }
  window.initCarousel = initCarousel;

  /* ---------------- Scroll reveal ---------------- */
  let _io = null;
  function initReveal() {
    if (!("IntersectionObserver" in window)) { document.querySelectorAll(".reveal").forEach((e) => e.classList.add("in")); return; }
    _io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); _io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    scanReveal();
  }
  function scanReveal() {
    const els = document.querySelectorAll(".reveal:not(.in)");
    if (!_io) { els.forEach((e) => e.classList.add("in")); return; }
    els.forEach((e) => _io.observe(e));
  }
  window.scanReveal = scanReveal;

  /* ---------------- Product card markup ---------------- */
  function stars(r) {
    const full = Math.round(r);
    return `<span class="stars">${"★".repeat(full)}${"☆".repeat(5 - full)}</span>`;
  }
  function productCard(p) {
    const badge = p.badge ? `<span class="badge badge--${p.badge}">${p.badge === "sale" ? "Promo" : p.badge === "new" ? "Novo" : "Top"}</span>` : "";
    const old = p.oldPrice ? `<span class="was">${kz(p.oldPrice)}</span>` : "";
    const catLabel = (window.PADEL.CATEGORIES.find((c) => c.id === p.category) || {}).label || "";
    const mediaContent = p.img
      ? `<img src="${p.img}" alt="${p.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover" onerror="this.parentElement.innerHTML='${art(p.art, p.accent).replace(/'/g, "&#39;")}';">`
      : art(p.art, p.accent);
    return `<article class="product-card reveal">
      <a class="product-card__media" href="produto.html?id=${p.id}" aria-label="${p.name}">
        <div class="product-card__badges">${badge}</div>
        ${mediaContent}
      </a>
      <button class="product-card__fav" aria-label="Adicionar aos favoritos">${icon("heart")}</button>
      <div class="product-card__body">
        <span class="product-card__line">${p.line || catLabel}</span>
        <h3 class="product-card__title"><a href="produto.html?id=${p.id}">${p.name}</a></h3>
        <div class="product-card__rating">${stars(p.rating)} <span>${p.rating.toFixed(1)} (${p.reviews})</span></div>
        <div class="product-card__foot">
          <div class="price"><span class="now">${kz(p.price)}</span>${old}</div>
          <button class="add-btn" data-add="${p.id}" aria-label="Adicionar ao carrinho">${icon("cart")}</button>
        </div>
      </div>
    </article>`;
  }
  window.productCard = productCard;
  window.stars = stars;

  function bindAddButtons(scope) {
    (scope || document).querySelectorAll("[data-add]").forEach((b) => {
      if (b.dataset.bound) return; b.dataset.bound = "1";
      b.onclick = (e) => { e.preventDefault(); addToCart(b.dataset.add, 1); };
    });
    (scope || document).querySelectorAll(".product-card__fav").forEach((b) => {
      if (b.dataset.bound) return; b.dataset.bound = "1";
      b.onclick = () => { b.style.color = "#e23b4e"; toast("Adicionado aos favoritos"); };
    });
  }
  window.bindAddButtons = bindAddButtons;

  /* ---------------- Boot ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderFooter();
    updateCartCount();
    initReveal();
    if (typeof window.PAGE_INIT === "function") window.PAGE_INIT();
    bindAddButtons();
  });
})();
