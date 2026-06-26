"use client";

import { CATEGORIES } from "@/lib/domain/products/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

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
    <div className="flex flex-wrap gap-3 mb-4 items-center">
      <Input
        placeholder="Procurar por nome ou referência…"
        value={q}
        onChange={(e) => onQChange(e.target.value)}
        className="flex-1 min-w-[200px]"
      />
      <select
        value={cat}
        onChange={(e) => onCatChange(e.target.value)}
        className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
      >
        <option value="">Categorias (loja)</option>
        {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
      </select>
      <select
        value={type}
        onChange={(e) => onTypeChange(e.target.value)}
        className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
      >
        <option value="">Tipo (Vendus)</option>
        {vendusCategories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
      </select>
      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
        className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
      >
        <option value="all">Todos os estados</option>
        <option value="published">Publicados</option>
        <option value="unpublished">Por publicar</option>
      </select>
      <Button variant="default" onClick={onOpenCreate}>+ Novo Produto</Button>
      <Button variant="outline" onClick={onSync} disabled={syncing}>{syncing ? "…" : "Sync"}</Button>
    </div>
  );
}
