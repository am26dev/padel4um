"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { useProducts, useFilters } from "@/hooks/useProducts";
import { resolveShopCategory } from "@/lib/site-config";

const FALLBACK_CATS = [
  { id: "175355711", label: "Textil" },
  { id: "154811055", label: "Calçado" },
  { id: "139361345", label: "Raquetes Padel" },
  { id: "139368235", label: "Acessórios" },
  { id: "139500609", label: "Pastas" },
  { id: "133308855", label: "Bolas Padel" },
  { id: "154723593", label: "Roupa Feminina" },
  { id: "139406290", label: "Roupa Masculina" },
];

const FALLBACK_GENDERS = [
  { id: "homem", label: "Homem" },
  { id: "mulher", label: "Mulher" },
  { id: "unisex", label: "Unissexo" },
];

type SortKey = "name" | "price-asc" | "price-desc" | "new";

export default function LojaPage() {
  return (
    <Suspense fallback={null}>
      <LojaRoute />
    </Suspense>
  );
}

function LojaRoute() {
  const params = useSearchParams();
  const query = params.toString();
  return <LojaContent key={query} query={query} />;
}

function LojaContent({ query }: { query: string }) {
  const params = new URLSearchParams(query);

  const [cats, setCats] = useState(() => new Set(params.getAll("cat").map(resolveShopCategory).filter(Boolean)));
  const [genders, setGenders] = useState<Set<string>>(new Set());
  const [sale, setSale] = useState(params.get("sale") === "1");
  const [q, setQ] = useState((params.get("q") || "").toLowerCase());
  const [sort, setSort] = useState<SortKey>("name");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [mobileToggle, setMobileToggle] = useState(false);
  const [page, setPage] = useState(1);
  const perPage = 24;

  const { data: filterData } = useFilters();
  const categories = filterData?.categories ?? FALLBACK_CATS;
  const genderOpts = filterData?.genders ?? FALLBACK_GENDERS;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 920px)");
    const sync = () => setMobileToggle(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const queryParams = useMemo(() => ({
    page,
    per_page: perPage,
    sort,
    cat: cats.size ? [...cats].sort() : undefined,
    q: q || undefined,
    gender: genders.size === 1 ? [...genders][0] : undefined,
    sale: sale || undefined,
  }), [page, perPage, sort, cats, q, genders, sale]);

  const { data, isError, isLoading, isFetching } = useProducts(queryParams);
  const products = data?.products ?? [];
  const total = data?.total ?? 0;

  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gridRef.current?.querySelectorAll(".reveal").forEach((e) => e.classList.add("in"));
  // Dependência: 'data' (referência estável do TanStack Query).
  // Usar 'products' causaria re-runs em loop porque data?.products ?? []
  // cria um novo [] em cada render quando data ainda não chegou.
  }, [data]);

  const totalPages = Math.ceil(total / perPage);

  let pageTitle = "Loja PADEL4U";
  let pageSub = "Equipamento oficial Bullpadel. Pagamentos seguros Pay4all — é-Kwanza & Multicaixa Express.";
  let breadcrumb = "Loja";
  if (cats.size === 1) {
    const c = categories.find((x) => cats.has(x.id));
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
                {categories.map((c) => (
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
              {genderOpts.length > 0 && (
                <div className="filter-group">
                  <h4>Para</h4>
                  {genderOpts.map((g) => (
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
              )}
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
                  {isError ? "Catálogo indisponível" : isLoading ? "A carregar…" : `${total} produto${total !== 1 ? "s" : ""}`}
                  {isFetching && !isLoading && <span style={{ color: "var(--muted)", fontSize: ".8rem", marginLeft: 8 }}>(a atualizar…)</span>}
                </span>
                <select value={sort} onChange={(e) => { setSort(e.target.value as SortKey); setPage(1); }}>
                  <option value="name">Nome</option>
                  <option value="price-asc">Preço: baixo → alto</option>
                  <option value="price-desc">Preço: alto → baixo</option>
                  <option value="new">Novidades</option>
                </select>
              </div>
              {isError ? (
                <div className="empty-state"><h3>Não foi possível carregar os produtos</h3></div>
              ) : isLoading ? (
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
