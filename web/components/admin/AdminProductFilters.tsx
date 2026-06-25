"use client";

import { CATEGORIES } from "@/lib/domain/products/types";

type VendusCat = { id: string; label: string };

type Props = {
  q: string;
  onQChange: (val: string) => void;
  cat: string;
  onCatChange: (val: string) => void;
  type: string;
  onTypeChange: (val: string) => void;
  statusFilter: string;
  onStatusChange: (val: string) => void;
  vendusCategories: VendusCat[];
  onOpenCreate: () => void;
  onSync: () => void;
  syncing: boolean;
};

export function AdminProductFilters({ q, onQChange, cat, onCatChange, type, onTypeChange, statusFilter, onStatusChange, vendusCategories, onOpenCreate, onSync, syncing }: Props) {
  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16, alignItems: "center" }}>
      <input
        placeholder="Procurar por nome ou referência…"
        value={q}
        onChange={(e) => onQChange(e.target.value)}
        style={{ flex: 1, minWidth: 200, padding: "9px 12px", border: "1px solid var(--line)", borderRadius: 8 }}
      />
      <select value={cat} onChange={(e) => onCatChange(e.target.value)}
        style={{ padding: "9px 12px", border: "1px solid var(--line)", borderRadius: 8, fontSize: ".88rem" }}>
        <option value="">Categorias (loja)</option>
        {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
      </select>
      <select value={type} onChange={(e) => onTypeChange(e.target.value)}
        style={{ padding: "9px 12px", border: "1px solid var(--line)", borderRadius: 8, fontSize: ".88rem" }}>
        <option value="">Tipo (Vendus)</option>
        {vendusCategories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
      </select>
      <select value={statusFilter} onChange={(e) => onStatusChange(e.target.value)}
        style={{ padding: "9px 12px", border: "1px solid var(--line)", borderRadius: 8, fontSize: ".88rem" }}>
        <option value="all">Todos os estados</option>
        <option value="published">Publicados</option>
        <option value="unpublished">Por publicar</option>
      </select>
      <button className="btn btn--accent" onClick={onOpenCreate}>+ Novo Produto</button>
      <button className="tbtn" onClick={onSync} disabled={syncing}>{syncing ? "…" : "Sync"}</button>
    </div>
  );
}
