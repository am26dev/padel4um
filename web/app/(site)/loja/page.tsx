"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CATEGORIES, type ShopProduct } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";

const GENDERS = [
  { id: "homem", label: "Homem" },
  { id: "mulher", label: "Mulher" },
  { id: "junior", label: "Júnior" },
  { id: "unisex", label: "Unissexo" },
];

type SortKey = "name" | "price-asc" | "price-desc" | "new";

export default function LojaPage() {
  return (
    <Suspense fallback={null}>
      <LojaContent />
    </Suspense>
  );
}

function LojaContent() {
  const params = useSearchParams();

  const [cats, setCats] = useState<Set<string>>(new Set());
  const [genders, setGenders] = useState<Set<string>>(new Set());
  const [sale, setSale] = useState(false);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("name");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [mobileToggle, setMobileToggle] = useState(false);
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const perPage = 24;

  useEffect(() => {
    setCats(params.get("cat") ? new Set([params.get("cat")!]) : new Set());
    setSale(params.get("sale") === "1");
    setQ((params.get("q") || "").toLowerCase());
  }, [params]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 920px)");
    const sync = () => setMobileToggle(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    setLoading(true);
    const sp = new URLSearchParams();
    sp.set("page", String(page));
    sp.set("per_page", String(perPage));
    if (sort) sp.set("sort", sort);
    if (cats.size === 1) sp.set("cat", [...cats][0]);
    if (q) sp.set("q", q);
    if (genders.size === 1) sp.set("gender", [...genders][0]);
    if (sale) sp.set("sale", "1");

    fetch(`/api/products?${sp.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) {
          setProducts(d.products || []);
          setTotal(d.total || 0);
        } else {
          setProducts([]);
        }
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [cats, genders, sale, q, sort, page]);

  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gridRef.current?.querySelectorAll(".reveal").forEach((e) => e.classList.add("in"));
  }, [products]);

  const totalPages = Math.ceil(total / perPage);

  let pageTitle = "Loja Padel4um";
  let pageSub = "Equipamento oficial Bullpadel. Pagamentos seguros Pay4all — é-Kwanza & Multicaixa Express.";
  let breadcrumb = "Loja";
  if (cats.size === 1) {
    const c = CATEGORIES.find((x) => cats.has(x.id));
    if (c) {
      pageTitle = c.label;
      breadcrumb = c.label;
      pageSub = `Coleção ${c.label} Bullpadel — qualidade de competição.`;
    }
  } else if (sale) {
    pageTitle = "Saldos & Promoções";
    breadcrumb = "Saldos";
    pageSub = "Equipamento Bullpadel com descontos imperdíveis.";
  } else if (q) {
    pageTitle = `Resultados para "${q}"`;
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Início</Link> / <span>{breadcrumb}</span>
          </div>
          <h1>{pageTitle}</h1>
          <p>{pageSub}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <button
            className="btn btn--ghost"
            style={{ display: mobileToggle ? "inline-flex" : "none", marginBottom: 18 }}
            onClick={() => setFiltersOpen((v) => !v)}
          >
            Filtros
          </button>
          <div className="shop-layout">
            <aside className={`filters ${filtersOpen ? "open" : ""}`}>
              <div className="filter-group">
                <h4>Categorias</h4>
                {CATEGORIES.map((c) => (
                  <label className="filter-opt" key={c.id}>
                    <input
                      type="checkbox"
                      checked={cats.has(c.id)}
                      onChange={(e) => {
                        const next = new Set(cats);
                        if (e.target.checked) next.add(c.id);
                        else next.delete(c.id);
                        setCats(next);
                        setPage(1);
                      }}
                    />
                    {c.label}
                  </label>
                ))}
              </div>
              <div className="filter-group">
                <h4>Para</h4>
                {GENDERS.map((g) => (
                  <label className="filter-opt" key={g.id}>
                    <input
                      type="checkbox"
                      checked={genders.has(g.id)}
                      onChange={(e) => {
                        const next = new Set(genders);
                        if (e.target.checked) next.add(g.id);
                        else next.delete(g.id);
                        setGenders(next);
                        setPage(1);
                      }}
                    />
                    {g.label}
                  </label>
                ))}
              </div>
              <div className="filter-group">
                <label className="filter-opt">
                  <input type="checkbox" checked={sale} onChange={(e) => { setSale(e.target.checked); setPage(1); }} /> Só promoções
                </label>
              </div>
              <button
                className="btn btn--ghost btn--block"
                style={{ marginTop: 18 }}
                onClick={() => {
                  setCats(new Set());
                  setGenders(new Set());
                  setSale(false);
                  setQ("");
                  setPage(1);
                }}
              >
                Limpar filtros
              </button>
            </aside>
            <div>
              <div className="shop-toolbar">
                <span className="result-count">
                  {loading ? "A carregar…" : `${total} produto${total !== 1 ? "s" : ""}`}
                </span>
                <select value={sort} onChange={(e) => { setSort(e.target.value as SortKey); setPage(1); }}>
                  <option value="name">Nome</option>
                  <option value="price-asc">Preço: baixo → alto</option>
                  <option value="price-desc">Preço: alto → baixo</option>
                  <option value="new">Novidades</option>
                </select>
              </div>
              {loading ? (
                <p style={{ color: "var(--muted)", padding: "40px 0", textAlign: "center" }}>A carregar produtos…</p>
              ) : (
                <>
                  <div className="product-grid" ref={gridRef}>
                    {products.map((p) => (
                      <ProductCard product={p} key={p.id} />
                    ))}
                  </div>
                  {products.length === 0 && (
                    <div className="empty-state">
                      <h3>Nenhum produto encontrado</h3>
                      <p>
                        Tenta ajustar os filtros ou{" "}
                        <Link href="/loja" style={{ color: "var(--blue-600)" }}>
                          ver toda a loja
                        </Link>
                        .
                      </p>
                    </div>
                  )}
                  {totalPages > 1 && (
                    <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 30 }}>
                      <button className="btn btn--ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Anterior</button>
                      <span style={{ padding: "8px 12px", color: "var(--muted)" }}>{page} de {totalPages}</span>
                      <button className="btn btn--ghost" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Seguinte</button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
