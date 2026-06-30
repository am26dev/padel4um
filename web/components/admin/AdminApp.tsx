"use client";

import { useEffect, useState } from "react";
import { useAdminProducts, useSync, useVendusCategories } from "@/lib/domain/admin/hooks";
import { logoutAdmin } from "@/lib/domain/admin/service";
import type { AdminProduct } from "@/lib/domain/admin/types";
import { AdminLogin } from "./AdminLogin";
import { AdminResumo } from "./AdminResumo";
import { AdminProductFilters } from "./AdminProductFilters";
import { AdminProductTable } from "./AdminProductTable";
import { AdminProductCreate } from "./AdminProductCreate";
import { AdminProductEdit } from "./AdminProductEdit";
import { AdminEncomendas } from "./AdminEncomendas";
import { AdminStaff } from "./AdminStaff";
import { AdminReservas } from "./AdminReservas";
import { AdminAulas } from "./AdminAulas";
import { AdminSettings } from "./AdminSettings";

type Section = "resumo" | "produtos" | "encomendas" | "utilizadores" | "reservas" | "aulas" | "configuracoes";

type AdminUser = { id: string; email: string; name: string; role: "admin" | "vendedor" };

export default function AdminApp() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [bootstrap, setBootstrap] = useState(false);
  const [section, setSection] = useState<Section>("produtos");
  const [navOpen, setNavOpen] = useState(false);

  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [type, setType] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const params = { page, per_page: 30, q: q || undefined, cat: cat || undefined, type: type || undefined, status: statusFilter !== "all" ? statusFilter : undefined };
  const { data: productsData, isLoading: loadingP, isError: errorP, refetch: refetchP } = useAdminProducts(params, authed === true);
  const { data: vendusCats } = useVendusCategories(authed === true);
  const products = productsData?.products ?? [];
  const total = productsData?.total ?? 0;
  const pages = productsData?.pages ?? 0;

  const sync = useSync();

  async function fetchMe() {
    try {
      const r = await fetch("/api/admin/me");
      const d = await r.json();
      if (d.authed) {
        setAuthed(true);
        if (d.user) setUser(d.user);
        if (d.bootstrap) setBootstrap(true);
      } else {
        setAuthed(false);
      }
    } catch { setAuthed(false); }
  }

  useEffect(() => { fetchMe(); }, []);

  function resetFilters() { setQ(""); setCat(""); setType(""); setStatusFilter("all"); setPage(1); }
  function handleFilterChange(setter: (v: string) => void, val: string) { setter(val); setPage(1); }

  const isAdminRole = user?.role === "admin" || bootstrap;
  const userName = user?.name || (bootstrap ? "Admin (bootstrap)" : "Administrador");
  const userRole = user?.role || (bootstrap ? "admin" : null);

  if (authed === null) {
    return <div className="admin-login-wrap"><div className="admin-login-card">A carregar…</div></div>;
  }
  if (!authed) return <AdminLogin onLogin={fetchMe} />;

  const navItems: { key: Section; label: string; adminOnly?: boolean }[] = [
    { key: "resumo", label: "Resumo" },
    { key: "produtos", label: "Produtos" },
    { key: "encomendas", label: "Encomendas" },
    { key: "reservas", label: "Reservas" },
    { key: "aulas", label: "Aulas" },
    { key: "utilizadores", label: "Utilizadores", adminOnly: true },
    { key: "configuracoes", label: "Configurações", adminOnly: true },
  ];

  return (
    <div className="admin-cms active">
      <aside className={`admin-cms-side ${navOpen ? "open" : ""}`}>
        <div style={{ marginBottom: 18 }}>
          <img className="brand-logo" src="/assets/img/brand/logo-branco.svg" alt="Padel4um" />
        </div>
        <nav className="admin-cms-nav" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {navItems.filter((n) => !n.adminOnly || isAdminRole).map((n) => (
            <button key={n.key} className={section === n.key ? "active" : ""}
              onClick={() => { setSection(n.key); setNavOpen(false); if (n.key === "produtos") resetFilters(); }}>
              {n.label}
            </button>
          ))}
        </nav>
        <div className="admin-cms-side__user">
          <b>{userName}</b>
          {userRole && <span className="role-pill">{userRole}</span>}
          <button className="tbtn" style={{ marginTop: 12, width: "100%" }}
            onClick={async () => { await logoutAdmin(); setAuthed(false); setUser(null); }}>
            Sair
          </button>
        </div>
      </aside>
      {navOpen && <div className="admin-cms-backdrop" onClick={() => setNavOpen(false)} />}

      <main className="admin-cms-main">
        <div className="admin-cms-mobilebar">
          <button className="admin-cms-menu-toggle" onClick={() => setNavOpen(true)} aria-label="Abrir menu">
            <span /><span /><span />
          </button>
          <span className="admin-cms-mobilebar__title">Padel4um · Admin</span>
        </div>

        {section === "resumo" && <AdminResumo totalProdutos={total} />}

        {section === "produtos" && (
          <>
            <div className="admin-cms-topbar"><h1>Produtos</h1></div>
            <div className="kpi-grid">
              <div className="kpi"><b>{total}</b><span>Produtos no Vendus</span></div>
              <div className="kpi"><b>{products.filter((p) => p.published).length}</b><span>Publicados na loja</span></div>
              <div className="kpi"><b>{total - products.filter((p) => p.published).length}</b><span>Por publicar</span></div>
            </div>
            <div className="panel">
              <AdminProductFilters
                q={q} onQChange={(v) => handleFilterChange(setQ, v)}
                cat={cat} onCatChange={(v) => handleFilterChange(setCat, v)}
                type={type} onTypeChange={(v) => handleFilterChange(setType, v)}
                statusFilter={statusFilter} onStatusChange={(v) => handleFilterChange(setStatusFilter, v)}
                vendusCategories={vendusCats?.categories ?? []}
                onOpenCreate={() => setShowCreate(true)}
                onSync={() => sync.mutate()}
                syncing={sync.isPending}
              />
              <AdminProductTable
                products={products} loading={loadingP} error={errorP} onRetry={() => refetchP()}
                page={page} pages={pages} total={total}
                onPage={setPage} onEdit={(p) => setEditing(p)}
              />
            </div>
            <AdminProductCreate open={showCreate} onOpenChange={setShowCreate} />
            {editing && <AdminProductEdit product={editing} open={true} onOpenChange={(o) => { if (!o) setEditing(null); }} />}
          </>
        )}

        {section === "encomendas" && <AdminEncomendas />}
        {section === "utilizadores" && isAdminRole && <AdminStaff />}
        {section === "reservas" && <AdminReservas />}
        {section === "aulas" && <AdminAulas />}
        {section === "configuracoes" && isAdminRole && <AdminSettings />}
      </main>
    </div>
  );
}
