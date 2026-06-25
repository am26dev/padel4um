"use client";

import { useState } from "react";
import { CATEGORIES } from "@/lib/domain/products/types";
import { useCreateProduct } from "@/lib/domain/admin/hooks";

export function AdminProductCreate({ onClose }: { onClose: () => void }) {
  const [ref, setRef] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("0");
  const [cat, setCat] = useState(CATEGORIES[0].id);

  const create = useCreateProduct();

  async function handleCreate() {
    if (!ref.trim() || !name.trim()) {
      create.mutate({} as any);
      return;
    }
    create.mutate(
      { reference: ref.trim(), name: name.trim(), price: parseFloat(price) || 0, stock: parseInt(stock) || 0, category_id: cat },
      { onSuccess: (d) => { if (d.ok) onClose(); } }
    );
  }

  return (
    <div className="panel" style={{ border: "2px solid var(--accent)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2>Novo Produto</h2>
        <button className="tbtn" onClick={onClose}>Fechar</button>
      </div>
      <div className="adm-grid">
        <div className="field">
          <label>Referência *</label>
          <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="EX: PAL-001" />
        </div>
        <div className="field">
          <label>Nome *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome do produto" />
        </div>
        <div className="field">
          <label>Preço (KZ)</label>
          <input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div className="field">
          <label>Stock inicial</label>
          <input type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} />
        </div>
        <div className="field">
          <label>Categoria</label>
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
      </div>
      {create.isError && <p style={{ color: "var(--red-500)", fontSize: ".85rem", marginTop: 8 }}>{(create.error as Error)?.message || "Erro ao criar"}</p>}
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 16 }}>
        <button className="btn btn--accent" onClick={handleCreate} disabled={create.isPending}>
          {create.isPending ? "A criar…" : "Criar Produto"}
        </button>
      </div>
    </div>
  );
}
