"use client";

import { useState } from "react";
import { CATEGORIES } from "@/lib/domain/products/types";
import { kz } from "@/lib/money";
import { useUpdateProduct, useDeactivateProduct, useUploadImage, useRemoveImage } from "@/lib/domain/admin/hooks";
import type { AdminProduct } from "@/lib/domain/admin/types";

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

type Props = {
  product: AdminProduct;
  onClose: () => void;
};

export function AdminProductEdit({ product, onClose }: Props) {
  const [form, setForm] = useState<Form>(() => formFrom(product));
  const [vendusName, setVendusName] = useState(product.name);
  const [vendusPrice, setVendusPrice] = useState(String(product.price ?? 0));
  const [vendusStock, setVendusStock] = useState(String(product.stock));
  const [images, setImages] = useState(product.images);

  const update = useUpdateProduct();
  const deactivate = useDeactivateProduct();
  const upload = useUploadImage();
  const removeImg = useRemoveImage();

  async function handleSave() {
    update.mutate({
      reference: product.reference,
      input: {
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
        name: vendusName !== product.name ? vendusName : undefined,
        price: parseFloat(vendusPrice) !== product.price ? parseFloat(vendusPrice) : undefined,
        stock: parseInt(vendusStock) !== product.stock ? parseInt(vendusStock) : undefined,
      },
    });
  }

  async function handleDeactivate() {
    if (!confirm(`Desativar ${product.reference}?`)) return;
    deactivate.mutate(product.reference, { onSuccess: onClose });
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    upload.mutate({ reference: product.reference, file: f }, {
      onSuccess: (d) => { if (d.url) setImages((prev) => [...prev, d.url!]); },
    });
    e.target.value = "";
  }

  async function handleRemoveImage(url: string) {
    removeImg.mutate(url);
    setImages((prev) => prev.filter((u) => u !== url));
  }

  const errorMsg = update.error || deactivate.error || upload.error || removeImg.error;
  const successMsg = update.isSuccess ? "Guardado ✓" : deactivate.isSuccess ? "Desativado ✓" : "";

  return (
    <div className="panel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
        <h2>Editar montra · {product.name}</h2>
        <button className="tbtn" onClick={onClose}>Fechar</button>
      </div>
      <p style={{ color: "var(--muted)", fontSize: ".85rem", marginBottom: 16 }}>
        Ref. {product.reference} · Preço {kz(product.price)} · Stock {product.stock}
        {product.vendusCategory ? <> · <strong>Tipo:</strong> {product.vendusCategory}</> : null}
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
          <input value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} placeholder={product.name} />
        </div>
        <div className="field">
          <label>Tamanhos (vírgulas)</label>
          <input value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} placeholder="S, M, L, XL" />
        </div>
        <div className="field">
          <label>Cores (vírgulas)</label>
          <input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} placeholder="Preto, Branco" />
        </div>
        <div className="field">
          <label>Nome (Vendus)</label>
          <input value={vendusName} onChange={(e) => setVendusName(e.target.value)} />
        </div>
        <div className="field">
          <label>Preço (Vendus · KZ)</label>
          <input type="number" min="0" step="0.01" value={vendusPrice} onChange={(e) => setVendusPrice(e.target.value)} />
        </div>
        <div className="field">
          <label>Stock (Vendus)</label>
          <input type="number" min="0" value={vendusStock} onChange={(e) => setVendusStock(e.target.value)} />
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
          {images.map((u) => (
            <div className="adm-thumb" key={u}>
              <img src={u} alt="" />
              <button type="button" onClick={() => handleRemoveImage(u)}>×</button>
            </div>
          ))}
        </div>
        <input type="file" accept="image/*" style={{ marginTop: 10 }} onChange={handleUpload} />
      </div>

      <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 18 }}>
        <button className="btn btn--accent" onClick={handleSave} disabled={update.isPending}>
          {update.isPending ? "A guardar…" : "Guardar"}
        </button>
        <button className="btn btn--outline" onClick={handleDeactivate} disabled={deactivate.isPending}>
          {deactivate.isPending ? "A desativar…" : "Desativar produto"}
        </button>
        {successMsg && <span style={{ fontSize: ".88rem", color: "var(--muted)" }}>{successMsg}</span>}
        {errorMsg && <span style={{ fontSize: ".88rem", color: "var(--red-500)" }}>Erro: {(errorMsg as Error).message || "Erro"}</span>}
      </div>
    </div>
  );
}
