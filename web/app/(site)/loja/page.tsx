"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CATEGORIES, PRODUCTS, type Product } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";

const GENDERS = [
  { id: "homem", label: "Homem" },
  { id: "mulher", label: "Mulher" },
  { id: "junior", label: "Júnior" },
  { id: "unisex", label: "Unissexo" },
];

type SortKey = "popular" | "price-asc" | "price-desc" | "rating" | "new";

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
  const [sort, setSort] = useState<SortKey>("popular");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [mobileToggle, setMobileToggle] = useState(false);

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

  function countFor(predicate: (p: Product) => boolean) {
    return PRODUCTS.filter(predicate).length;
  }

  function toggleSet(set: Set<string>, setter: (s: Set<string>) => void, v: string, on: boolean) {
    const next = new Set(set);
    if (on) next.add(v);
    else next.delete(v);
    setter(next);
  }

  const list = useMemo(() => {
    let result = PRODUCTS.filter((p) => {
      if (cats.size && !cats.has(p.category)) return false;
      if (genders.size && !genders.has(p.gender)) return false;
      if (sale && !p.oldPrice) return false;
      if (q && !`${p.name} ${p.line} ${p.desc || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sort === "price-asc") result = [...result].sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") result = [...result].sort((a, b) => b.price - a.price);
    else if (sort === "rating") result = [...result].sort((a, b) => b.rating - a.rating);
    else if (sort === "new") result = [...result].sort((a, b) => Number(b.isNew) - Number(a.isNew));
    return result;
  }, [cats, genders, sale, q, sort]);

  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gridRef.current?.querySelectorAll(".reveal").forEach((e) => e.classList.add("in"));
  }, [list]);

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
                      onChange={(e) => toggleSet(cats, setCats, c.id, e.target.checked)}
                    />
                    {c.label}
                    <span className="count">{countFor((p) => p.category === c.id)}</span>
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
                      onChange={(e) => toggleSet(genders, setGenders, g.id, e.target.checked)}
                    />
                    {g.label}
                    <span className="count">{countFor((p) => p.gender === g.id)}</span>
                  </label>
                ))}
              </div>
              <div className="filter-group">
                <label className="filter-opt">
                  <input type="checkbox" checked={sale} onChange={(e) => setSale(e.target.checked)} /> Só promoções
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
                }}
              >
                Limpar filtros
              </button>
            </aside>
            <div>
              <div className="shop-toolbar">
                <span className="result-count">
                  {list.length} produto{list.length !== 1 ? "s" : ""}
                </span>
                <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
                  <option value="popular">Mais populares</option>
                  <option value="price-asc">Preço: baixo → alto</option>
                  <option value="price-desc">Preço: alto → baixo</option>
                  <option value="rating">Melhor avaliados</option>
                  <option value="new">Novidades</option>
                </select>
              </div>
              <div className="product-grid" ref={gridRef}>
                {list.map((p) => (
                  <ProductCard product={p} key={p.id} />
                ))}
              </div>
              {list.length === 0 && (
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
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
