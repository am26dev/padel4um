"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CATEGORIES } from "@/lib/products";
import { kz } from "@/lib/money";

type Overlay = {
  display_name: string | null;
  web_category: string | null;
  gender: string;
  sizes: string[];
  colors: string[];
  badge: string | null;
  description: string;
  featured: boolean;
  is_new: boolean;
  visible: boolean;
};
type AdminProduct = {
  reference: string;
  vendusId: string;
  name: string;
  price: number;
  stock: number;
  categoryId: string;
  published: boolean;
  overlay: Overlay | null;
  images: string[];
};
type Order = {
  id: string;
  ref: string;
  client: { name?: string };
  total: number | null;
  status: string;
  vendus_number: string | null;
  vendus_pdf: string | null;
  created_at: string;
};

type Form = {
  display_name: string;
  web_category: string;
  gender: string;
  sizes: string;
  colors: string;
  badge: string;
  description: string;
  featured: boolean;
  is_new: boolean;
  visible: boolean;
};

function formFrom(p: AdminProduct): Form {
  const o = p.overlay;
  return {
    display_name: o?.display_name || "",
    web_category: o?.web_category || CATEGORIES[0].id,
    gender: o?.gender || "unisex",
    sizes: (o?.sizes || []).join(", "),
    colors: (o?.colors || []).join(", "),
    badge: o?.badge || "",
    description: o?.description || "",
    featured: o?.featured || false,
    is_new: o?.is_new || false,
    visible: o?.visible ?? true,
  };
}

export default function AdminApp() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [section, setSection] = useState<"resumo" | "produtos" | "encomendas">("produtos");

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loadingP, setLoadingP] = useState(false);
  const [q, setQ] = useState("");
  const [onlyPub, setOnlyPub] = useState(false);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const [orders, setOrders] = useState<Order[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/me")
      .then((r) => r.json())
      .then((d) => setAuthed(Boolean(d.authed)))
      .catch(() => setAuthed(false));
  }, []);

  const loadProducts = useCallback(async () => {
    setLoadingP(true);
    try {
      const r = await fetch("/api/admin/products");
      const d = await r.json();
      if (d.ok) setProducts(d.products);
    } finally {
      setLoadingP(false);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    const r = await fetch("/api/admin/orders");
    const d = await r.json();
    if (d.ok) setOrders(d.orders);
  }, []);

  async function runSync() {
    setSyncing(true);
    setSyncMsg("");
    try {
      const r = await fetch("/api/admin/sync", { method: "POST" });
      const d = await r.json();
      if (d.ok) {
        setSyncMsg(`Sincronizado ✓ ${d.total} produtos`);
        await loadProducts();
      } else {
        setSyncMsg(`Erro: ${d.error || "desconhecido"}`);
      }
    } catch {
      setSyncMsg("Erro de rede ao sincronizar.");
    } finally {
      setSyncing(false);
    }
  }

  useEffect(() => {
    if (authed) {
      loadProducts();
      loadOrders();
    }
  }, [authed, loadProducts, loadOrders]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginErr("");
    const r = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (r.ok) {
      setAuthed(true);
      setPassword("");
    } else {
      setLoginErr("Password incorreta.");
    }
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthed(false);
  }

  function openEdit(p: AdminProduct) {
    setEditing(p);
    setForm(formFrom(p));
    setMsg("");
  }

  async function save() {
    if (!editing || !form) return;
    setSaving(true);
    setMsg("");
    try {
      const body = {
        display_name: form.display_name || null,
        web_category: form.web_category,
        gender: form.gender,
        sizes: form.sizes.split(",").map((s) => s.trim()).filter(Boolean),
        colors: form.colors.split(",").map((s) => s.trim()).filter(Boolean),
        badge: form.badge || null,
        description: form.description || null,
        featured: form.featured,
        is_new: form.is_new,
        visible: form.visible,
      };
      const r = await fetch(`/api/admin/products/${encodeURIComponent(editing.reference)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) throw new Error();
      setMsg("Guardado ✓");
      await loadProducts();
    } catch {
      setMsg("Erro ao guardar.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadImage(file: File) {
    if (!editing) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("reference", editing.reference);
    setMsg("A carregar imagem…");
    const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const d = await r.json();
    if (d.ok) {
      setEditing({ ...editing, images: [...editing.images, d.url] });
      setMsg("Imagem adicionada ✓");
      loadProducts();
    } else {
      setMsg("Erro ao carregar imagem.");
    }
  }

  async function removeImage(url: string) {
    if (!editing) return;
    await fetch("/api/admin/upload", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    setEditing({ ...editing, images: editing.images.filter((u) => u !== url) });
    loadProducts();
  }

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return products.filter((p) => {
      if (onlyPub && !p.published) return false;
      if (!term) return true;
      return p.name.toLowerCase().includes(term) || p.reference.toLowerCase().includes(term);
    });
  }, [products, q, onlyPub]);

  const publishedCount = products.filter((p) => p.published).length;

  if (authed === null) {
    return <div className="admin-login-wrap"><div className="admin-login-card">A carregar…</div></div>;
  }

  if (!authed) {
    return (
      <div className="admin-login-wrap">
        <form className="admin-login-card" onSubmit={login}>
          <h2 style={{ marginBottom: 6 }}>Painel Padel4um</h2>
          <p style={{ color: "var(--muted)", marginBottom: 20, fontSize: ".9rem" }}>Área reservada · introduz a password.</p>
          <div className="field" style={{ marginBottom: 14 }}>
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
          </div>
          {loginErr && <p style={{ color: "var(--red-500)", fontSize: ".85rem", marginBottom: 12 }}>{loginErr}</p>}
          <button className="btn btn--accent btn--block" type="submit">Entrar</button>
        </form>
      </div>
    );
  }

  return (
    <div className="admin-cms active">
      <aside className="admin-cms-side">
        <div style={{ marginBottom: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand-logo" src="/assets/img/brand/logo-branco.svg" alt="Padel4um" />
        </div>
        <nav className="admin-cms-nav" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <button className={section === "resumo" ? "active" : ""} onClick={() => setSection("resumo")}>Resumo</button>
          <button className={section === "produtos" ? "active" : ""} onClick={() => setSection("produtos")}>Produtos</button>
          <button className={section === "encomendas" ? "active" : ""} onClick={() => setSection("encomendas")}>Encomendas</button>
        </nav>
        <div className="admin-cms-side__user">
          <b>Administrador</b>
          <span className="role-pill admin">admin</span>
          <button className="tbtn" style={{ marginTop: 12, width: "100%" }} onClick={logout}>Sair</button>
        </div>
      </aside>

      <main className="admin-cms-main">
        {section === "resumo" && (
          <>
            <div className="admin-cms-topbar"><h1>Resumo</h1></div>
            <div className="kpi-grid">
              <div className="kpi"><b>{products.length}</b><span>Produtos no Vendus</span></div>
              <div className="kpi"><b>{publishedCount}</b><span>Publicados na loja</span></div>
              <div className="kpi"><b>{orders.length}</b><span>Encomendas registadas</span></div>
              <div className="kpi"><b>{orders.filter((o) => o.status === "pending").length}</b><span>Encomendas pendentes</span></div>
            </div>
            <div className="panel">
              <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <button className="btn btn--accent" onClick={runSync} disabled={syncing}>
                  {syncing ? "A sincronizar…" : "Sincronizar com Vendus"}
                </button>
                {syncMsg && <span style={{ fontSize: ".88rem", color: "var(--muted)" }}>{syncMsg}</span>}
              </div>
            </div>
          </>
        )}

        {section === "produtos" && (
          <>
            <div className="admin-cms-topbar"><h1>Produtos</h1></div>
            <div className="kpi-grid">
              <div className="kpi"><b>{products.length}</b><span>Produtos no Vendus</span></div>
              <div className="kpi"><b>{publishedCount}</b><span>Publicados na loja</span></div>
              <div className="kpi"><b>{products.length - publishedCount}</b><span>Por publicar</span></div>
            </div>

            <div className="panel">
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16, alignItems: "center" }}>
                <input
                  placeholder="Procurar por nome ou referência…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  style={{ flex: 1, minWidth: 220, padding: "9px 12px", border: "1px solid var(--line)", borderRadius: 8 }}
                />
                <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: ".9rem" }}>
                  <input type="checkbox" checked={onlyPub} onChange={(e) => setOnlyPub(e.target.checked)} /> Só publicados
                </label>
                <button className="tbtn" onClick={loadProducts}>Atualizar</button>
                <button className="tbtn" onClick={runSync} disabled={syncing}>{syncing ? "…" : "Sync"}</button>
              </div>

              {loadingP ? (
                <p style={{ color: "var(--muted)" }}>A carregar produtos do Vendus…</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table className="cms-table">
                    <thead>
                      <tr><th>Foto</th><th>Produto</th><th>Ref.</th><th>Preço</th><th>Stock</th><th>Estado</th><th></th></tr>
                    </thead>
                    <tbody>
                      {filtered.slice(0, 300).map((p) => (
                        <tr key={p.reference}>
                          <td>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img className="adm-prodimg" src={p.images[0] || "/assets/img/brand/favicon.svg"} alt="" />
                          </td>
                          <td>{p.name}</td>
                          <td style={{ color: "var(--muted)", fontSize: ".8rem" }}>{p.reference}</td>
                          <td>{kz(p.price)}</td>
                          <td className={p.stock <= 0 ? "stock-low" : ""}>{p.stock}</td>
                          <td>
                            <span className={`badge-st ${p.published ? "ok" : "pend"}`}>{p.published ? "Publicado" : "Por publicar"}</span>
                          </td>
                          <td><button className="tbtn" onClick={() => openEdit(p)}>Editar</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filtered.length > 300 && (
                    <p style={{ color: "var(--muted)", fontSize: ".82rem", marginTop: 10 }}>
                      A mostrar 300 de {filtered.length}. Refina a pesquisa para ver mais.
                    </p>
                  )}
                </div>
              )}
            </div>

            {editing && form && (
              <div className="panel">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <h2>Editar montra · {editing.name}</h2>
                  <button className="tbtn" onClick={() => { setEditing(null); setForm(null); }}>Fechar</button>
                </div>
                <p style={{ color: "var(--muted)", fontSize: ".85rem", marginBottom: 16 }}>
                  Ref. {editing.reference} · Preço {kz(editing.price)} · Stock {editing.stock} (do Vendus, ao vivo)
                </p>

                <div className="adm-grid">
                  <div className="field">
                    <label>Categoria (loja)</label>
                    <select value={form.web_category} onChange={(e) => setForm({ ...form, web_category: e.target.value })}>
                      {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Género</label>
                    <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                      <option value="unisex">Unisex</option>
                      <option value="homem">Homem</option>
                      <option value="mulher">Mulher</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Badge</label>
                    <select value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })}>
                      <option value="">— nenhum —</option>
                      <option value="sale">Promoção</option>
                      <option value="new">Novo</option>
                      <option value="top">Top</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Nome alternativo (opcional)</label>
                    <input value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} placeholder={editing.name} />
                  </div>
                  <div className="field">
                    <label>Tamanhos (vírgulas)</label>
                    <input value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} placeholder="S, M, L, XL" />
                  </div>
                  <div className="field">
                    <label>Cores (vírgulas)</label>
                    <input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} placeholder="Preto, Branco" />
                  </div>
                </div>

                <div className="field" style={{ marginTop: 16 }}>
                  <label>Descrição</label>
                  <textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>

                <div style={{ display: "flex", gap: 22, flexWrap: "wrap", margin: "8px 0 4px" }}>
                  <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <input type="checkbox" checked={form.visible} onChange={(e) => setForm({ ...form, visible: e.target.checked })} /> Visível na loja
                  </label>
                  <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Destaque
                  </label>
                  <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <input type="checkbox" checked={form.is_new} onChange={(e) => setForm({ ...form, is_new: e.target.checked })} /> Novidade
                  </label>
                </div>

                <div className="field" style={{ marginTop: 14 }}>
                  <label>Fotos</label>
                  <div className="adm-thumbs">
                    {editing.images.map((u) => (
                      <div className="adm-thumb" key={u}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={u} alt="" />
                        <button type="button" onClick={() => removeImage(u)}>×</button>
                      </div>
                    ))}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ marginTop: 10 }}
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(f); e.target.value = ""; }}
                  />
                </div>

                <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 18 }}>
                  <button className="btn btn--accent" onClick={save} disabled={saving}>{saving ? "A guardar…" : "Guardar"}</button>
                  {msg && <span style={{ fontSize: ".88rem", color: "var(--muted)" }}>{msg}</span>}
                </div>
              </div>
            )}
          </>
        )}

        {section === "encomendas" && (
          <>
            <div className="admin-cms-topbar"><h1>Encomendas online</h1></div>
            <div className="panel">
              {orders.length === 0 ? (
                <p style={{ color: "var(--muted)" }}>Ainda sem encomendas online.</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table className="cms-table">
                    <thead>
                      <tr><th>Data</th><th>Ref.</th><th>Cliente</th><th>Total</th><th>Estado</th><th>Fatura</th></tr>
                    </thead>
                    <tbody>
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td>{new Date(o.created_at).toLocaleString("pt-PT")}</td>
                          <td>{o.ref}</td>
                          <td>{o.client?.name || "—"}</td>
                          <td>{o.total != null ? kz(o.total) : "—"}</td>
                          <td><span className={`badge-st ${o.status === "invoiced" ? "ok" : o.status === "error" ? "canc" : "pend"}`}>{o.status}</span></td>
                          <td>{o.vendus_pdf ? <a className="tbtn" href={o.vendus_pdf} target="_blank" rel="noreferrer">{o.vendus_number || "PDF"}</a> : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
