"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/lib/icons";
import { CATEGORIES, categoryLabel } from "@/lib/products";
import {
  K,
  get,
  set,
  seed,
  uid,
  login as doLogin,
  currentUser,
  logout as doLogout,
  type CmsUser,
  type CmsProduct,
  type CmsReserva,
  type CmsAula,
} from "@/lib/admin-storage";

type SectionId = "resumo" | "produtos" | "reservas" | "aulas" | "utilizadores";

const SECTIONS: { id: SectionId; label: string; icon: string; roles: CmsUser["role"][] }[] = [
  { id: "resumo", label: "Resumo", icon: "box", roles: ["admin", "operador"] },
  { id: "produtos", label: "Produtos & Stock", icon: "tag", roles: ["admin", "operador"] },
  { id: "reservas", label: "Reservas", icon: "cal", roles: ["admin", "operador"] },
  { id: "aulas", label: "Aulas", icon: "grad", roles: ["admin", "operador"] },
  { id: "utilizadores", label: "Utilizadores", icon: "user", roles: ["admin"] },
];

const TEST_CREDS = [
  { label: "👤 Admin", email: "admin@padel4um.ao", pass: "admin123" },
  { label: "🕗 Operador (Manhã)", email: "ana@padel4um.ao", pass: "ana123" },
  { label: "🕑 Operador (Tarde)", email: "bruno@padel4um.ao", pass: "bruno123" },
  { label: "🌙 Operador (Noite)", email: "carlos@padel4um.ao", pass: "carlos123" },
];

const TURNOS = ["Manhã (08–14h)", "Tarde (14–18h)", "Noite (18–22h)", "—"];

export function AdminApp() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<CmsUser | null>(null);
  const [active, setActive] = useState<SectionId>("resumo");
  const [sideOpen, setSideOpen] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginErr, setLoginErr] = useState("");

  const [users, setUsers] = useState<CmsUser[]>([]);
  const [products, setProducts] = useState<CmsProduct[]>([]);
  const [reservas, setReservas] = useState<CmsReserva[]>([]);
  const [aulas, setAulas] = useState<CmsAula[]>([]);

  useEffect(() => {
    seed();
    setUsers(get(K.users, []));
    setProducts(get(K.prod, []));
    setReservas(get(K.res, []));
    setAulas(get(K.aulas, []));
    setUser(currentUser());
    setReady(true);
  }, []);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const u = doLogin(loginEmail, loginPass);
    if (!u) {
      setLoginErr("Email ou palavra-passe incorretos.");
      return;
    }
    setLoginErr("");
    setUser(u);
    setActive("resumo");
  }

  function handleLogout() {
    doLogout();
    setUser(null);
  }

  function persistProducts(next: CmsProduct[]) {
    setProducts(next);
    set(K.prod, next);
  }
  function persistReservas(next: CmsReserva[]) {
    setReservas(next);
    set(K.res, next);
  }
  function persistAulas(next: CmsAula[]) {
    setAulas(next);
    set(K.aulas, next);
  }
  function persistUsers(next: CmsUser[]) {
    setUsers(next);
    set(K.users, next);
  }

  if (!ready) return null;

  if (!user) {
    return (
      <div className="admin-login-wrap">
        <div className="admin-login-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/img/brand/logo-preto.svg" alt="Padel4um" className="brand-logo" style={{ margin: "0 auto 8px" }} />
          <h1 style={{ fontSize: "1.5rem", textAlign: "center" }}>Área Reservada</h1>
          <p style={{ textAlign: "center", color: "var(--muted)", fontSize: ".9rem", marginTop: 6, marginBottom: 22 }}>
            Gestão do site, loja, reservas e aulas
          </p>
          <form onSubmit={handleLogin}>
            <div className="field" style={{ marginBottom: 14 }}>
              <label>Email</label>
              <input type="email" required placeholder="email@padel4um.ao" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
            </div>
            <div className="field" style={{ marginBottom: 6 }}>
              <label>Palavra-passe</label>
              <input type="password" required placeholder="••••••••" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} />
            </div>
            <div style={{ color: "var(--red-500)", fontSize: ".85rem", marginTop: 10, minHeight: 18 }}>{loginErr}</div>
            <button className="btn btn--accent btn--block btn--lg" type="submit" style={{ marginTop: 8 }}>
              Entrar
            </button>
          </form>
          <div style={{ background: "var(--slate-50)", border: "1px dashed var(--line)", borderRadius: 12, padding: 14, marginTop: 18, fontSize: ".82rem" }}>
            <b style={{ fontFamily: "var(--font-display)" }}>Dados de acesso de teste</b>
            <br />
            {TEST_CREDS.map((c) => (
              <span key={c.email}>
                {c.label} — <b>{c.email}</b> / {c.pass}{" "}
                <button
                  type="button"
                  style={{ color: "var(--blue-600)", fontWeight: 600, fontSize: ".8rem" }}
                  onClick={() => {
                    setLoginEmail(c.email);
                    setLoginPass(c.pass);
                  }}
                >
                  usar
                </button>
                <br />
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const visibleSections = SECTIONS.filter((s) => s.roles.includes(user.role));
  const activeSection = SECTIONS.find((s) => s.id === active)!;

  return (
    <div className="admin-cms active">
      <aside className={`admin-cms-side ${sideOpen ? "open" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/img/brand/logo-branco.svg" alt="Padel4um" className="brand-logo" style={{ marginBottom: 22 }} />
        <nav className="admin-cms-nav">
          {visibleSections.map((s) => (
            <button
              key={s.id}
              className={active === s.id ? "active" : ""}
              onClick={() => {
                setActive(s.id);
                setSideOpen(false);
              }}
            >
              <Icon name={s.icon} /> {s.label}
            </button>
          ))}
        </nav>
        <div className="admin-cms-side__user">
          <b>{user.nome}</b>
          {user.email}
          <div>
            <span className={`role-pill ${user.role}`}>
              {user.role === "admin" ? "Administrador" : `Operador · ${user.turno}`}
            </span>
          </div>
          <button className="tbtn" style={{ marginTop: 12, width: "100%" }} onClick={handleLogout}>
            Terminar sessão
          </button>
        </div>
      </aside>
      <main className="admin-cms-main">
        <div className="admin-cms-topbar">
          <button
            className="icon-btn admin-cms-menu-toggle"
            style={{ background: "#fff", border: "1px solid var(--line)" }}
            onClick={() => setSideOpen((v) => !v)}
          >
            <Icon name="menu" />
          </button>
          <h1>{activeSection.label}</h1>
          <a href="/" className="btn btn--ghost" target="_blank" rel="noreferrer" style={{ marginLeft: "auto" }}>
            Ver site ↗
          </a>
        </div>

        {active === "resumo" && <ResumoView user={user} products={products} reservas={reservas} aulas={aulas} users={users} />}
        {active === "produtos" && <ProdutosView products={products} onChange={persistProducts} />}
        {active === "reservas" && <ListaReservasView reservas={reservas} onChange={persistReservas} />}
        {active === "aulas" && <ListaAulasView aulas={aulas} onChange={persistAulas} />}
        {active === "utilizadores" && user.role === "admin" && <UsersView users={users} onChange={persistUsers} />}
      </main>
    </div>
  );
}

function ResumoView({
  user,
  products,
  reservas,
  aulas,
  users,
}: {
  user: CmsUser;
  products: CmsProduct[];
  reservas: CmsReserva[];
  aulas: CmsAula[];
  users: CmsUser[];
}) {
  const low = products.filter((p) => p.stock <= 5).length;
  const pend = reservas.filter((r) => r.estado === "pendente").length;
  return (
    <>
      <div className="kpi-grid">
        <div className="kpi"><b>{products.length}</b><span>Produtos no catálogo</span></div>
        <div className={`kpi ${low ? "warn" : ""}`}><b>{low}</b><span>Com stock baixo (≤5)</span></div>
        <div className="kpi"><b>{reservas.length}</b><span>Reservas registadas</span></div>
        <div className="kpi"><b>{aulas.length}</b><span>Aulas marcadas</span></div>
        {user.role === "admin" && <div className="kpi"><b>{users.length}</b><span>Utilizadores</span></div>}
      </div>
      <div className="panel">
        <h2>Olá, {user.nome.split(" ")[0]} 👋</h2>
        <p style={{ color: "var(--muted)" }}>
          Estás autenticado como <b>{user.role === "admin" ? "Administrador" : `Operador (${user.turno})`}</b>.{" "}
          {user.role === "admin"
            ? "Tens acesso total à gestão do site, loja, reservas, aulas e utilizadores."
            : "Podes gerir produtos & stock, reservas e aulas durante o teu turno."}
        </p>
        {pend > 0 && (
          <p style={{ marginTop: 12, color: "var(--red-500)" }}>
            ⚠ Tens {pend} reserva(s) pendente(s) por confirmar.
          </p>
        )}
      </div>
    </>
  );
}

function ProdutosView({ products, onChange }: { products: CmsProduct[]; onChange: (next: CmsProduct[]) => void }) {
  const [edits, setEdits] = useState<Record<string, { price: number; stock: number }>>({});
  const [newName, setNewName] = useState("");
  const [newCat, setNewCat] = useState(CATEGORIES[0]?.id || "");
  const [newPrice, setNewPrice] = useState(0);
  const [newStock, setNewStock] = useState(10);

  function edited(p: CmsProduct) {
    return edits[p.id] || { price: p.price, stock: p.stock };
  }

  function save(p: CmsProduct) {
    const e = edited(p);
    onChange(products.map((x) => (x.id === p.id ? { ...x, price: e.price, stock: e.stock } : x)));
  }

  function remove(p: CmsProduct) {
    if (!confirm("Remover este produto?")) return;
    onChange(products.filter((x) => x.id !== p.id));
  }

  function addProduct() {
    const name = newName.trim();
    if (!name) return;
    onChange([
      { id: "p-" + uid(), name, category: newCat, price: newPrice, stock: newStock, img: "/assets/img/products/01.jpg" },
      ...products,
    ]);
    setNewName("");
    setNewPrice(0);
    setNewStock(10);
  }

  return (
    <div className="panel">
      <h2>
        Produtos & Stock <span style={{ fontWeight: 400, color: "var(--muted)", fontSize: ".9rem" }}>({products.length})</span>
      </h2>
      <div style={{ overflowX: "auto" }}>
        <table className="cms-table">
          <thead>
            <tr><th>Produto</th><th>Categoria</th><th>Preço (Kz)</th><th>Stock</th><th></th></tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const e = edited(p);
              return (
                <tr key={p.id}>
                  <td style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.img} alt="" style={{ width: 40, height: 40, objectFit: "contain", border: "1px solid var(--line)", borderRadius: 8 }} />
                    {p.name}
                  </td>
                  <td>{categoryLabel(p.category) || p.category}</td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      value={e.price}
                      onChange={(ev) => setEdits({ ...edits, [p.id]: { ...e, price: Number(ev.target.value) } })}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      className={e.stock <= 5 ? "stock-low" : ""}
                      value={e.stock}
                      onChange={(ev) => setEdits({ ...edits, [p.id]: { ...e, stock: Number(ev.target.value) } })}
                    />
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button className="tbtn" onClick={() => save(p)}>Guardar</button>{" "}
                    <button className="tbtn danger" onClick={() => remove(p)}>×</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="add-row">
        <div className="field"><label>Nome do produto</label><input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Ex: Raquete Bullpadel Vertex" /></div>
        <div className="field">
          <label>Categoria</label>
          <select value={newCat} onChange={(e) => setNewCat(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>
        <div className="field"><label>Preço (Kz)</label><input type="number" value={newPrice} onChange={(e) => setNewPrice(Number(e.target.value))} /></div>
        <div className="field"><label>Stock</label><input type="number" value={newStock} onChange={(e) => setNewStock(Number(e.target.value))} /></div>
        <button className="btn btn--primary" onClick={addProduct}>+ Adicionar</button>
      </div>
    </div>
  );
}

function ListaReservasView({ reservas, onChange }: { reservas: CmsReserva[]; onChange: (next: CmsReserva[]) => void }) {
  const [cliente, setCliente] = useState("");
  const [tel, setTel] = useState("");
  const [campo, setCampo] = useState("Campo 1");
  const [data, setData] = useState("");
  const [hora, setHora] = useState("18:00");

  function setEstado(id: string, estado: string) {
    onChange(reservas.map((r) => (r.id === id ? { ...r, estado } : r)));
  }
  function remove(id: string) {
    if (confirm("Remover registo?")) onChange(reservas.filter((r) => r.id !== id));
  }
  function add() {
    if (!cliente.trim()) return;
    onChange([{ id: uid(), cliente, tel, campo, data: data || "—", hora, estado: "pendente" }, ...reservas]);
    setCliente("");
    setTel("");
  }

  return (
    <div className="panel">
      <h2>
        Reservas de campo <span style={{ fontWeight: 400, color: "var(--muted)", fontSize: ".9rem" }}>({reservas.length})</span>
      </h2>
      <div style={{ overflowX: "auto" }}>
        <table className="cms-table">
          <thead>
            <tr><th>Cliente</th><th>Telefone</th><th>Campo</th><th>Data</th><th>Hora</th><th>Estado</th><th></th></tr>
          </thead>
          <tbody>
            {reservas.length === 0 && (
              <tr><td colSpan={7} style={{ color: "var(--muted)", padding: 20 }}>Sem registos.</td></tr>
            )}
            {reservas.map((r) => (
              <tr key={r.id}>
                <td>{r.cliente}</td>
                <td>{r.tel || "—"}</td>
                <td>{r.campo}</td>
                <td>{r.data}</td>
                <td>{r.hora}</td>
                <td>
                  <span className={`badge-st ${r.estado === "confirmada" ? "ok" : r.estado === "cancelada" ? "canc" : "pend"}`}>
                    {r.estado}
                  </span>
                </td>
                <td style={{ whiteSpace: "nowrap" }}>
                  {r.estado !== "confirmada" && <button className="tbtn" onClick={() => setEstado(r.id, "confirmada")}>Confirmar</button>}{" "}
                  {r.estado !== "cancelada" && <button className="tbtn danger" onClick={() => setEstado(r.id, "cancelada")}>Cancelar</button>}{" "}
                  <button className="tbtn danger" onClick={() => remove(r.id)}>×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="add-row">
        <div className="field"><label>Cliente</label><input value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="Nome" /></div>
        <div className="field"><label>Telefone</label><input value={tel} onChange={(e) => setTel(e.target.value)} placeholder="+244 9XX XXX XXX" /></div>
        <div className="field">
          <label>Campo</label>
          <select value={campo} onChange={(e) => setCampo(e.target.value)}>
            <option>Campo 1</option>
            <option>Campo 2</option>
          </select>
        </div>
        <div className="field"><label>Data</label><input type="date" value={data} onChange={(e) => setData(e.target.value)} /></div>
        <div className="field"><label>Hora</label><input type="time" value={hora} onChange={(e) => setHora(e.target.value)} /></div>
        <button className="btn btn--primary" onClick={add}>+ Reserva</button>
      </div>
    </div>
  );
}

function ListaAulasView({ aulas, onChange }: { aulas: CmsAula[]; onChange: (next: CmsAula[]) => void }) {
  const [aluno, setAluno] = useState("");
  const [nivel, setNivel] = useState("Iniciante");
  const [formato, setFormato] = useState("Individual");
  const [data, setData] = useState("");

  function setEstado(id: string, estado: string) {
    onChange(aulas.map((a) => (a.id === id ? { ...a, estado } : a)));
  }
  function remove(id: string) {
    if (confirm("Remover registo?")) onChange(aulas.filter((a) => a.id !== id));
  }
  function add() {
    if (!aluno.trim()) return;
    onChange([{ id: uid(), aluno, nivel, formato, data: data || "—", estado: "pendente" }, ...aulas]);
    setAluno("");
  }

  return (
    <div className="panel">
      <h2>
        Aulas marcadas <span style={{ fontWeight: 400, color: "var(--muted)", fontSize: ".9rem" }}>({aulas.length})</span>
      </h2>
      <div style={{ overflowX: "auto" }}>
        <table className="cms-table">
          <thead>
            <tr><th>Aluno</th><th>Nível</th><th>Formato</th><th>Data</th><th>Estado</th><th></th></tr>
          </thead>
          <tbody>
            {aulas.length === 0 && (
              <tr><td colSpan={6} style={{ color: "var(--muted)", padding: 20 }}>Sem registos.</td></tr>
            )}
            {aulas.map((a) => (
              <tr key={a.id}>
                <td>{a.aluno}</td>
                <td>{a.nivel}</td>
                <td>{a.formato}</td>
                <td>{a.data}</td>
                <td>
                  <span className={`badge-st ${a.estado === "confirmada" ? "ok" : a.estado === "cancelada" ? "canc" : "pend"}`}>
                    {a.estado}
                  </span>
                </td>
                <td style={{ whiteSpace: "nowrap" }}>
                  {a.estado !== "confirmada" && <button className="tbtn" onClick={() => setEstado(a.id, "confirmada")}>Confirmar</button>}{" "}
                  {a.estado !== "cancelada" && <button className="tbtn danger" onClick={() => setEstado(a.id, "cancelada")}>Cancelar</button>}{" "}
                  <button className="tbtn danger" onClick={() => remove(a.id)}>×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="add-row">
        <div className="field"><label>Aluno</label><input value={aluno} onChange={(e) => setAluno(e.target.value)} placeholder="Nome" /></div>
        <div className="field">
          <label>Nível</label>
          <select value={nivel} onChange={(e) => setNivel(e.target.value)}>
            <option>Iniciante</option>
            <option>Intermédio</option>
            <option>Avançado</option>
            <option>Competição</option>
          </select>
        </div>
        <div className="field">
          <label>Formato</label>
          <select value={formato} onChange={(e) => setFormato(e.target.value)}>
            <option>Individual</option>
            <option>Grupo</option>
          </select>
        </div>
        <div className="field"><label>Data</label><input type="date" value={data} onChange={(e) => setData(e.target.value)} /></div>
        <button className="btn btn--primary" onClick={add}>+ Aula</button>
      </div>
    </div>
  );
}

function UsersView({ users, onChange }: { users: CmsUser[]; onChange: (next: CmsUser[]) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [turno, setTurno] = useState(TURNOS[0]);

  function setUserTurno(id: string, t: string) {
    onChange(users.map((u) => (u.id === id ? { ...u, turno: t } : u)));
  }
  function remove(id: string) {
    if (confirm("Remover operador?")) onChange(users.filter((u) => u.id !== id));
  }
  function add() {
    const n = name.trim();
    const e = email.trim();
    const p = pass.trim();
    if (!n || !e || !p) return;
    if (users.some((u) => u.email.toLowerCase() === e.toLowerCase())) return;
    onChange([...users, { id: uid(), nome: n, email: e, pass: p, role: "operador", turno }]);
    setName("");
    setEmail("");
    setPass("");
  }

  return (
    <div className="panel">
      <h2>
        Utilizadores & Turnos <span style={{ fontWeight: 400, color: "var(--muted)", fontSize: ".9rem" }}>({users.length})</span>
      </h2>
      <p style={{ color: "var(--muted)", fontSize: ".9rem", marginBottom: 6 }}>
        Operadores em turnos rotativos. Admin tem acesso total; operadores não acedem a esta secção.
      </p>
      <div style={{ overflowX: "auto" }}>
        <table className="cms-table">
          <thead>
            <tr><th>Nome</th><th>Email</th><th>Função</th><th>Turno</th><th></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.nome}</td>
                <td>{u.email}</td>
                <td><span className={`role-pill ${u.role}`}>{u.role}</span></td>
                <td>
                  {u.role === "admin" ? (
                    "—"
                  ) : (
                    <select value={u.turno} onChange={(e) => setUserTurno(u.id, e.target.value)}>
                      {TURNOS.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  )}
                </td>
                <td>{u.role !== "admin" && <button className="tbtn danger" onClick={() => remove(u.id)}>Remover</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="add-row">
        <div className="field"><label>Nome</label><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome do operador" /></div>
        <div className="field"><label>Email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@padel4um.ao" /></div>
        <div className="field"><label>Palavra-passe</label><input value={pass} onChange={(e) => setPass(e.target.value)} placeholder="palavra-passe" /></div>
        <div className="field">
          <label>Turno</label>
          <select value={turno} onChange={(e) => setTurno(e.target.value)}>
            {TURNOS.slice(0, 3).map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <button className="btn btn--primary" onClick={add}>+ Operador</button>
      </div>
    </div>
  );
}
