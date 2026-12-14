"use client";

import { ProductImage } from "@/components/product/ProductImage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Command } from "cmdk";
import { useQuery } from "@tanstack/react-query";
import { Icon } from "@/lib/icons";
import { kz } from "@/lib/money";
import { fetchProducts } from "@/lib/domain/products/service";
import { productKeys } from "@/lib/domain/products/hooks";

// ─── Context ──────────────────────────────────────────────────────────────────

type SearchCtx = { openSearch: () => void };
const Ctx = createContext<SearchCtx>({ openSearch: () => {} });
export const useSearch = () => useContext(Ctx);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const openSearch  = useCallback(() => setIsOpen(true),  []);
  const closeSearch = useCallback(() => setIsOpen(false), []);

  return (
    <Ctx.Provider value={{ openSearch }}>
      {children}
      {isOpen && <SearchDialog onClose={closeSearch} />}
    </Ctx.Provider>
  );
}

// ─── Constantes ───────────────────────────────────────────────────────────────

const QUICK_CATS = [
  { label: "Raquetes Padel", id: "139361345" },
  { label: "Têxtil",         id: "175355711" },
  { label: "Calçado",        id: "154811055" },
  { label: "Acessórios",     id: "139368235" },
  { label: "Bolas",          id: "133308855" },
  { label: "Pastas",         id: "139500609" },
];

const STORAGE_KEY = "p4u_recent_searches";
const MAX_RECENT  = 5;
const DEBOUNCE_MS = 280;

function loadRecent(): string[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"); }
  catch { return []; }
}
function saveRecent(list: string[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }
  catch { /* SSR / incógnito */ }
}

// ─── Dialog principal ─────────────────────────────────────────────────────────

function SearchDialog({ onClose }: { onClose: () => void }) {
  const router   = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [raw,       setRaw]       = useState("");
  const [debounced, setDebounced] = useState("");
  const [recent,    setRecent]    = useState<string[]>([]);

  // Mount: foco + carregar recentes + bloquear scroll
  useEffect(() => {
    setRecent(loadRecent());
    document.body.style.overflow = "hidden";
    // small delay para o Command montar antes de focar
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, []);

  // Debounce
  useEffect(() => {
    const t = setTimeout(() => setDebounced(raw.trim()), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [raw]);

  // ESC fecha
  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);

  const hasQuery = debounced.length >= 2;

  const { data, isLoading } = useQuery({
    queryKey: [...productKeys.list({ q: debounced, per_page: 8 }), "search-cmd"],
    queryFn:  () => fetchProducts({ q: debounced, per_page: 8 }),
    enabled:  hasQuery,
    staleTime: 1000 * 30,
  });

  const results = data?.products ?? [];
  const total   = data?.total    ?? 0;

  function navigateFull(q: string) {
    if (!q.trim()) return;
    const next = [q, ...recent.filter(r => r !== q)].slice(0, MAX_RECENT);
    saveRecent(next);
    onClose();
    router.push(`/loja?q=${encodeURIComponent(q)}`);
  }

  function applyRecent(r: string) {
    setRaw(r);
    setDebounced(r);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function clearRecent() {
    setRecent([]);
    saveRecent([]);
  }

  function handleProductSelect(productId: string) {
    if (debounced) {
      const next = [debounced, ...recent.filter(r => r !== debounced)].slice(0, MAX_RECENT);
      saveRecent(next);
    }
    onClose();
    router.push(`/produto/${productId}`);
  }

  return (
    <div className="cmd-overlay" role="dialog" aria-modal="true" aria-label="Pesquisa de produtos">
      {/* Backdrop */}
      <div className="cmd-overlay__bg" onClick={onClose} aria-hidden="true" />

      {/* Painel — Command do cmdk */}
      <Command
        className="cmd-panel"
        shouldFilter={false}
        loop
        label="Pesquisa de produtos"
      >
        {/* ── Barra de pesquisa ─────────────────────────────── */}
        <div className="cmd-bar">
          <Icon name="search" className="cmd-bar__icon" />
          <Command.Input
            ref={inputRef}
            value={raw}
            onValueChange={setRaw}
            placeholder="Pesquisar raquetes, calçado, têxtil…"
            className="cmd-bar__input"
            onKeyDown={(e) => { if (e.key === "Enter" && !results.length) navigateFull(raw); }}
          />
          {raw && (
            <button
              className="cmd-bar__clear"
              onClick={() => { setRaw(""); setDebounced(""); inputRef.current?.focus(); }}
              aria-label="Limpar"
            >
              <Icon name="close" />
            </button>
          )}
          <kbd className="cmd-bar__esc" onClick={onClose}>ESC</kbd>
        </div>

        {/* ── Lista de resultados ───────────────────────────── */}
        <Command.List className="cmd-list">

          {/* Estado: sem query — recentes + categorias */}
          {!hasQuery && (
            <>
              {recent.length > 0 && (
                <Command.Group className="cmd-group">
                  <div className="cmd-group__hd">
                    <span>Pesquisas recentes</span>
                    <button onClick={clearRecent}>Limpar</button>
                  </div>
                  {recent.map((r) => (
                    <Command.Item
                      key={`recent-${r}`}
                      value={`recent:${r}`}
                      className="cmd-item cmd-item--recent"
                      onSelect={() => applyRecent(r)}
                    >
                      <Icon name="clock" />
                      <span>{r}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}
              <Command.Group className="cmd-group">
                <div className="cmd-group__hd">
                  <span>Categorias populares</span>
                </div>
                <div className="cmd-cats">
                  {QUICK_CATS.map((c) => (
                    <Link
                      key={c.id}
                      href={`/loja?cat=${c.id}`}
                      className="cmd-cat-pill"
                      onClick={onClose}
                    >
                      {c.label}
                    </Link>
                  ))}
                </div>
              </Command.Group>
            </>
          )}

          {/* Estado: a carregar */}
          {hasQuery && isLoading && (
            <Command.Loading className="cmd-loading">
              <span>A pesquisar…</span>
            </Command.Loading>
          )}

          {/* Estado: sem resultados */}
          {hasQuery && !isLoading && (
            <Command.Empty className="cmd-empty">
              <Icon name="search" />
              <p>Nenhum produto para <b>&ldquo;{debounced}&rdquo;</b></p>
              <p>Experimenta outro termo ou navega por categoria.</p>
            </Command.Empty>
          )}

          {/* Estado: com resultados */}
          {hasQuery && !isLoading && results.length > 0 && (
            <Command.Group className="cmd-group">
              <div className="cmd-group__hd">
                <span>{total} resultado{total !== 1 ? "s" : ""}</span>
                <button onClick={() => navigateFull(debounced)}>Ver todos</button>
              </div>
              {results.map((p) => (
                <Command.Item
                  key={p.id}
                  value={p.id}
                  keywords={[p.name, p.category ?? ""]}
                  className="cmd-item cmd-item--product"
                  onSelect={() => handleProductSelect(p.id)}
                >
                  <ProductImage thumbnail src={p.img} alt={p.name} loading="lazy" />
                  <div className="cmd-item__info">
                    <span className="cmd-item__name">{p.name}</span>
                    <span className="cmd-item__price">{kz(p.price)}</span>
                  </div>
                  <Icon name="chevR" className="cmd-item__arrow" />
                </Command.Item>
              ))}

              {total > 8 && (
                <div className="cmd-footer">
                  <button
                    className="btn btn--ghost btn--block"
                    onClick={() => navigateFull(debounced)}
                  >
                    Ver todos os {total} resultados <Icon name="arrowR" />
                  </button>
                </div>
              )}
            </Command.Group>
          )}

        </Command.List>
      </Command>
    </div>
  );
}
