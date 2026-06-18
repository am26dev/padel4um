/* ==========================================================================
   PADEL4UM — CMS (área reservada)
   Demo front-end com persistência em localStorage. Login + níveis de acesso.
   NOTA: para gestão multi-utilizador real (dados partilhados) é necessário
   um backend/base de dados. Aqui os dados ficam no navegador do operador.
   ========================================================================== */
(function () {
  "use strict";
  const icon = window.icon, kz = window.kz, toast = window.toast;
  const K = { users: "p4um_cms_users", prod: "p4um_cms_products", res: "p4um_cms_reservas", aulas: "p4um_cms_aulas", session: "p4um_cms_session" };
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const uid = () => Math.random().toString(36).slice(2, 8);

  /* ---------------- Seed ---------------- */
  function seed() {
    if (!get(K.users)) set(K.users, [
      { id: uid(), nome: "Gestor Padel4um", email: "admin@padel4um.ao", pass: "admin123", role: "admin", turno: "—" },
      { id: uid(), nome: "Ana Cardoso", email: "ana@padel4um.ao", pass: "ana123", role: "operador", turno: "Manhã (08–14h)" },
      { id: uid(), nome: "Bruno Mateus", email: "bruno@padel4um.ao", pass: "bruno123", role: "operador", turno: "Tarde (14–18h)" },
      { id: uid(), nome: "Carlos Neto", email: "carlos@padel4um.ao", pass: "carlos123", role: "operador", turno: "Noite (18–22h)" },
    ]);
    if (!get(K.prod)) {
      const src = (window.PADEL && window.PADEL.PRODUCTS) || [];
      set(K.prod, src.map((p) => ({ id: p.id, name: p.name, category: p.category, price: p.price, stock: p.stock || 12, img: p.img })));
    }
    if (!get(K.res)) set(K.res, [
      { id: uid(), cliente: "João Silva", tel: "+244 923 111 222", campo: "Campo 1", data: "2026-06-19", hora: "18:00", estado: "confirmada" },
      { id: uid(), cliente: "Marta Lopes", tel: "+244 924 333 444", campo: "Campo 2", data: "2026-06-19", hora: "19:30", estado: "pendente" },
      { id: uid(), cliente: "Pedro Anjos", tel: "+244 925 555 666", campo: "Campo 1", data: "2026-06-20", hora: "09:00", estado: "confirmada" },
    ]);
    if (!get(K.aulas)) set(K.aulas, [
      { id: uid(), aluno: "Sofia Mendes", nivel: "Iniciante", formato: "Individual", data: "2026-06-21", estado: "confirmada" },
      { id: uid(), aluno: "Rui Tavares", nivel: "Intermédio", formato: "Grupo", data: "2026-06-22", estado: "pendente" },
    ]);
  }

  /* ---------------- Auth ---------------- */
  function login(email, pass) {
    const u = get(K.users, []).find((x) => x.email.toLowerCase() === email.toLowerCase().trim() && x.pass === pass);
    if (!u) return null;
    set(K.session, { id: u.id });
    return u;
  }
  function currentUser() { const s = get(K.session); if (!s) return null; return get(K.users, []).find((u) => u.id === s.id) || null; }
  function logout() { localStorage.removeItem(K.session); location.reload(); }

  /* ---------------- Nav ---------------- */
  const SECTIONS = [
    { id: "resumo", label: "Resumo", icon: "box", roles: ["admin", "operador"] },
    { id: "produtos", label: "Produtos & Stock", icon: "tag", roles: ["admin", "operador"] },
    { id: "reservas", label: "Reservas", icon: "cal", roles: ["admin", "operador"] },
    { id: "aulas", label: "Aulas", icon: "grad", roles: ["admin", "operador"] },
    { id: "utilizadores", label: "Utilizadores", icon: "user", roles: ["admin"] },
  ];

  let user = null, active = "resumo";

  function boot() {
    seed();
    user = currentUser();
    const tc = document.getElementById("test-creds");
    if (tc) tc.innerHTML = `<b>Dados de acesso de teste</b><br>
      👤 Admin — <b>admin@padel4um.ao</b> / admin123 <button data-fill="admin@padel4um.ao|admin123">usar</button><br>
      🕗 Operador (Manhã) — <b>ana@padel4um.ao</b> / ana123 <button data-fill="ana@padel4um.ao|ana123">usar</button><br>
      🕑 Operador (Tarde) — <b>bruno@padel4um.ao</b> / bruno123 <button data-fill="bruno@padel4um.ao|bruno123">usar</button><br>
      🌙 Operador (Noite) — <b>carlos@padel4um.ao</b> / carlos123 <button data-fill="carlos@padel4um.ao|carlos123">usar</button>`;
    if (tc) tc.querySelectorAll("[data-fill]").forEach((b) => b.onclick = () => {
      const [e, p] = b.dataset.fill.split("|");
      document.getElementById("li-email").value = e; document.getElementById("li-pass").value = p;
    });

    const form = document.getElementById("login-form");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const u = login(document.getElementById("li-email").value, document.getElementById("li-pass").value);
      if (!u) { document.getElementById("li-err").textContent = "Email ou palavra-passe incorretos."; return; }
      user = u; openCMS();
    });

    if (user) openCMS();
  }

  function openCMS() {
    document.getElementById("login-wrap").style.display = "none";
    document.getElementById("cms").classList.add("active");
    // sidebar
    const nav = document.getElementById("cms-nav");
    nav.innerHTML = SECTIONS.filter((s) => s.roles.includes(user.role)).map((s) =>
      `<button data-sec="${s.id}">${icon(s.icon)} ${s.label}</button>`).join("");
    nav.querySelectorAll("[data-sec]").forEach((b) => b.onclick = () => { active = b.dataset.sec; document.getElementById("cms-side").classList.remove("open"); render(); });
    document.getElementById("cms-user").innerHTML = `<b>${user.nome}</b>${user.email}
      <div><span class="role-pill ${user.role}">${user.role === "admin" ? "Administrador" : "Operador · " + user.turno}</span></div>
      <button class="tbtn" id="logout" style="margin-top:12px;width:100%">Terminar sessão</button>`;
    document.getElementById("logout").onclick = logout;
    document.getElementById("cms-menu").innerHTML = icon("menu");
    document.getElementById("cms-menu").onclick = () => document.getElementById("cms-side").classList.toggle("open");
    render();
  }

  /* ---------------- Render ---------------- */
  function render() {
    document.querySelectorAll("#cms-nav button").forEach((b) => b.classList.toggle("active", b.dataset.sec === active));
    const sec = SECTIONS.find((s) => s.id === active);
    document.getElementById("cms-title").textContent = sec.label;
    const main = document.getElementById("cms-main");
    if (active === "resumo") main.innerHTML = viewResumo();
    else if (active === "produtos") { main.innerHTML = viewProdutos(); wireProdutos(); }
    else if (active === "reservas") { main.innerHTML = viewLista("res", "reservas"); wireLista("res", "reservas"); }
    else if (active === "aulas") { main.innerHTML = viewLista("aulas", "aulas"); wireLista("aulas", "aulas"); }
    else if (active === "utilizadores") { main.innerHTML = viewUsers(); wireUsers(); }
  }

  function viewResumo() {
    const prod = get(K.prod, []), res = get(K.res, []), aulas = get(K.aulas, []), users = get(K.users, []);
    const low = prod.filter((p) => p.stock <= 5).length;
    const pend = res.filter((r) => r.estado === "pendente").length;
    return `
      <div class="kpi-grid">
        <div class="kpi"><b>${prod.length}</b><span>Produtos no catálogo</span></div>
        <div class="kpi ${low ? "warn" : ""}"><b>${low}</b><span>Com stock baixo (≤5)</span></div>
        <div class="kpi"><b>${res.length}</b><span>Reservas registadas</span></div>
        <div class="kpi"><b>${aulas.length}</b><span>Aulas marcadas</span></div>
        ${user.role === "admin" ? `<div class="kpi"><b>${users.length}</b><span>Utilizadores</span></div>` : ""}
      </div>
      <div class="panel">
        <h2>Olá, ${user.nome.split(" ")[0]} 👋</h2>
        <p style="color:var(--muted)">Estás autenticado como <b>${user.role === "admin" ? "Administrador" : "Operador (" + user.turno + ")"}</b>.
        ${user.role === "admin" ? "Tens acesso total à gestão do site, loja, reservas, aulas e utilizadores." : "Podes gerir produtos & stock, reservas e aulas durante o teu turno."}</p>
        ${pend ? `<p style="margin-top:12px;color:var(--red-500)">⚠ Tens ${pend} reserva(s) pendente(s) por confirmar.</p>` : ""}
      </div>`;
  }

  /* ----- Produtos ----- */
  function viewProdutos() {
    const prod = get(K.prod, []);
    const cats = (window.PADEL && window.PADEL.CATEGORIES) || [];
    const catName = (id) => (cats.find((c) => c.id === id) || {}).label || id;
    return `<div class="panel">
      <h2>Produtos & Stock <span style="font-weight:400;color:var(--muted);font-size:.9rem">(${prod.length})</span></h2>
      <div style="overflow-x:auto"><table class="cms-table">
        <thead><tr><th>Produto</th><th>Categoria</th><th>Preço (Kz)</th><th>Stock</th><th></th></tr></thead>
        <tbody>${prod.map((p) => `<tr data-id="${p.id}">
          <td style="display:flex;align-items:center;gap:10px"><img src="${p.img}" alt="" style="width:40px;height:40px;object-fit:contain;border:1px solid var(--line);border-radius:8px" onerror="this.style.display='none'"/> ${p.name}</td>
          <td>${catName(p.category)}</td>
          <td><input type="number" class="f-price" value="${p.price}" min="0" /></td>
          <td><input type="number" class="f-stock ${p.stock <= 5 ? "stock-low" : ""}" value="${p.stock}" min="0" /></td>
          <td style="white-space:nowrap"><button class="tbtn f-save">Guardar</button> <button class="tbtn danger f-del">×</button></td>
        </tr>`).join("")}</tbody>
      </table></div>
      <div class="add-row">
        <div class="field"><label>Nome do produto</label><input id="np-name" placeholder="Ex: Raquete Bullpadel Vertex" /></div>
        <div class="field"><label>Categoria</label><select id="np-cat">${cats.map((c) => `<option value="${c.id}">${c.label}</option>`).join("")}</select></div>
        <div class="field"><label>Preço (Kz)</label><input id="np-price" type="number" value="0" /></div>
        <div class="field"><label>Stock</label><input id="np-stock" type="number" value="10" /></div>
        <button class="btn btn--primary" id="np-add">+ Adicionar</button>
      </div>
    </div>`;
  }
  function wireProdutos() {
    const main = document.getElementById("cms-main");
    main.querySelectorAll("tr[data-id]").forEach((tr) => {
      const id = tr.dataset.id;
      tr.querySelector(".f-save").onclick = () => {
        const prod = get(K.prod, []); const p = prod.find((x) => x.id === id); if (!p) return;
        p.price = +tr.querySelector(".f-price").value; p.stock = +tr.querySelector(".f-stock").value;
        set(K.prod, prod); toast("Produto atualizado: " + p.name); render();
      };
      tr.querySelector(".f-del").onclick = () => {
        if (!confirm("Remover este produto?")) return;
        set(K.prod, get(K.prod, []).filter((x) => x.id !== id)); toast("Produto removido"); render();
      };
    });
    main.querySelector("#np-add").onclick = () => {
      const name = main.querySelector("#np-name").value.trim(); if (!name) { toast("Indica o nome do produto"); return; }
      const prod = get(K.prod, []);
      prod.unshift({ id: "p-" + uid(), name, category: main.querySelector("#np-cat").value, price: +main.querySelector("#np-price").value, stock: +main.querySelector("#np-stock").value, img: "assets/img/products/01.jpg" });
      set(K.prod, prod); toast("Produto adicionado: " + name); render();
    };
  }

  /* ----- Reservas / Aulas (lista genérica) ----- */
  function viewLista(key, kind) {
    const rows = get(K[key], []);
    const isRes = kind === "reservas";
    const head = isRes ? "<th>Cliente</th><th>Telefone</th><th>Campo</th><th>Data</th><th>Hora</th><th>Estado</th><th></th>"
                       : "<th>Aluno</th><th>Nível</th><th>Formato</th><th>Data</th><th>Estado</th><th></th>";
    const body = rows.map((r) => `<tr data-id="${r.id}">${isRes
      ? `<td>${r.cliente}</td><td>${r.tel || "—"}</td><td>${r.campo}</td><td>${r.data}</td><td>${r.hora}</td>`
      : `<td>${r.aluno}</td><td>${r.nivel}</td><td>${r.formato}</td><td>${r.data}</td>`}
      <td><span class="badge-st ${r.estado === "confirmada" ? "ok" : r.estado === "cancelada" ? "canc" : "pend"}">${r.estado}</span></td>
      <td style="white-space:nowrap">
        ${r.estado !== "confirmada" ? '<button class="tbtn s-ok">Confirmar</button> ' : ""}
        ${r.estado !== "cancelada" ? '<button class="tbtn danger s-no">Cancelar</button> ' : ""}
        <button class="tbtn danger s-del">×</button>
      </td></tr>`).join("");
    const addRes = `<div class="add-row">
      <div class="field"><label>Cliente</label><input id="a-c1" placeholder="Nome" /></div>
      <div class="field"><label>Telefone</label><input id="a-c2" placeholder="+244 9XX XXX XXX" /></div>
      <div class="field"><label>Campo</label><select id="a-c3"><option>Campo 1</option><option>Campo 2</option></select></div>
      <div class="field"><label>Data</label><input id="a-c4" type="date" /></div>
      <div class="field"><label>Hora</label><input id="a-c5" type="time" value="18:00" /></div>
      <button class="btn btn--primary" id="a-add">+ Reserva</button></div>`;
    const addAula = `<div class="add-row">
      <div class="field"><label>Aluno</label><input id="a-c1" placeholder="Nome" /></div>
      <div class="field"><label>Nível</label><select id="a-c2"><option>Iniciante</option><option>Intermédio</option><option>Avançado</option><option>Competição</option></select></div>
      <div class="field"><label>Formato</label><select id="a-c3"><option>Individual</option><option>Grupo</option></select></div>
      <div class="field"><label>Data</label><input id="a-c4" type="date" /></div>
      <button class="btn btn--primary" id="a-add">+ Aula</button></div>`;
    return `<div class="panel"><h2>${isRes ? "Reservas de campo" : "Aulas marcadas"} <span style="font-weight:400;color:var(--muted);font-size:.9rem">(${rows.length})</span></h2>
      <div style="overflow-x:auto"><table class="cms-table"><thead><tr>${head}</tr></thead><tbody>${body || `<tr><td colspan="7" style="color:var(--muted);padding:20px">Sem registos.</td></tr>`}</tbody></table></div>
      ${isRes ? addRes : addAula}</div>`;
  }
  function wireLista(key, kind) {
    const main = document.getElementById("cms-main");
    const isRes = kind === "reservas";
    main.querySelectorAll("tr[data-id]").forEach((tr) => {
      const id = tr.dataset.id;
      const upd = (estado) => { const rows = get(K[key], []); const r = rows.find((x) => x.id === id); if (r) { r.estado = estado; set(K[key], rows); toast("Estado: " + estado); render(); } };
      tr.querySelector(".s-ok") && (tr.querySelector(".s-ok").onclick = () => upd("confirmada"));
      tr.querySelector(".s-no") && (tr.querySelector(".s-no").onclick = () => upd("cancelada"));
      tr.querySelector(".s-del").onclick = () => { if (confirm("Remover registo?")) { set(K[key], get(K[key], []).filter((x) => x.id !== id)); render(); } };
    });
    main.querySelector("#a-add").onclick = () => {
      const v = (id) => { const el = main.querySelector("#" + id); return el ? el.value : ""; };
      const rows = get(K[key], []);
      if (isRes) {
        if (!v("a-c1")) { toast("Indica o cliente"); return; }
        rows.unshift({ id: uid(), cliente: v("a-c1"), tel: v("a-c2"), campo: v("a-c3"), data: v("a-c4") || "—", hora: v("a-c5"), estado: "pendente" });
      } else {
        if (!v("a-c1")) { toast("Indica o aluno"); return; }
        rows.unshift({ id: uid(), aluno: v("a-c1"), nivel: v("a-c2"), formato: v("a-c3"), data: v("a-c4") || "—", estado: "pendente" });
      }
      set(K[key], rows); toast("Registo adicionado"); render();
    };
  }

  /* ----- Utilizadores (admin only) ----- */
  function viewUsers() {
    const users = get(K.users, []);
    const turnos = ["Manhã (08–14h)", "Tarde (14–18h)", "Noite (18–22h)", "—"];
    return `<div class="panel">
      <h2>Utilizadores & Turnos <span style="font-weight:400;color:var(--muted);font-size:.9rem">(${users.length})</span></h2>
      <p style="color:var(--muted);font-size:.9rem;margin-bottom:6px">Operadores em turnos rotativos. Admin tem acesso total; operadores não acedem a esta secção.</p>
      <div style="overflow-x:auto"><table class="cms-table">
        <thead><tr><th>Nome</th><th>Email</th><th>Função</th><th>Turno</th><th></th></tr></thead>
        <tbody>${users.map((u) => `<tr data-id="${u.id}">
          <td>${u.nome}</td><td>${u.email}</td>
          <td><span class="role-pill ${u.role}">${u.role}</span></td>
          <td>${u.role === "admin" ? "—" : `<select class="u-turno">${turnos.map((t) => `<option ${u.turno === t ? "selected" : ""}>${t}</option>`).join("")}</select>`}</td>
          <td>${u.role === "admin" ? "" : '<button class="tbtn danger u-del">Remover</button>'}</td>
        </tr>`).join("")}</tbody>
      </table></div>
      <div class="add-row">
        <div class="field"><label>Nome</label><input id="nu-name" placeholder="Nome do operador" /></div>
        <div class="field"><label>Email</label><input id="nu-email" type="email" placeholder="email@padel4um.ao" /></div>
        <div class="field"><label>Palavra-passe</label><input id="nu-pass" placeholder="palavra-passe" /></div>
        <div class="field"><label>Turno</label><select id="nu-turno">${turnos.slice(0, 3).map((t) => `<option>${t}</option>`).join("")}</select></div>
        <button class="btn btn--primary" id="nu-add">+ Operador</button>
      </div>
    </div>`;
  }
  function wireUsers() {
    const main = document.getElementById("cms-main");
    main.querySelectorAll("tr[data-id]").forEach((tr) => {
      const id = tr.dataset.id;
      const sel = tr.querySelector(".u-turno");
      if (sel) sel.onchange = () => { const us = get(K.users, []); const u = us.find((x) => x.id === id); if (u) { u.turno = sel.value; set(K.users, us); toast("Turno atualizado: " + u.nome); } };
      const del = tr.querySelector(".u-del");
      if (del) del.onclick = () => { if (confirm("Remover operador?")) { set(K.users, get(K.users, []).filter((x) => x.id !== id)); render(); } };
    });
    main.querySelector("#nu-add").onclick = () => {
      const name = main.querySelector("#nu-name").value.trim(), email = main.querySelector("#nu-email").value.trim(), pass = main.querySelector("#nu-pass").value.trim();
      if (!name || !email || !pass) { toast("Preenche nome, email e palavra-passe"); return; }
      const us = get(K.users, []);
      if (us.some((u) => u.email.toLowerCase() === email.toLowerCase())) { toast("Já existe um utilizador com esse email"); return; }
      us.push({ id: uid(), nome: name, email, pass, role: "operador", turno: main.querySelector("#nu-turno").value });
      set(K.users, us); toast("Operador criado: " + name); render();
    };
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
