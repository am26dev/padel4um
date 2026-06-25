"use client";

import type { AdminProduct } from "@/lib/domain/admin/types";
import { kz } from "@/lib/money";

type Props = {
  products: AdminProduct[];
  loading: boolean;
  page: number;
  pages: number;
  total: number;
  onPage: (p: number) => void;
  onEdit: (p: AdminProduct) => void;
};

export function AdminProductTable({ products, loading, page, pages, total, onPage, onEdit }: Props) {
  if (loading) {
    return <p style={{ color: "var(--muted)" }}>A carregar produtos…</p>;
  }

  return (
    <>
      <div style={{ overflowX: "auto" }}>
        <table className="cms-table">
          <thead>
            <tr><th>Foto</th><th>Produto</th><th>Ref.</th><th>Tipo</th><th>Preço</th><th>Stock</th><th>Estado</th><th></th></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.reference}>
                <td>
                  <img className="adm-prodimg" src={p.images[0] || "/assets/img/brand/favicon.svg"} alt="" />
                </td>
                <td>{p.name}</td>
                <td style={{ color: "var(--muted)", fontSize: ".8rem" }}>{p.reference}</td>
                <td style={{ fontSize: ".8rem", color: "var(--muted)", maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.vendusCategory}</td>
                <td>{kz(p.price)}</td>
                <td className={p.stock <= 0 ? "stock-low" : ""}>{p.stock}</td>
                <td>
                  <span className={`badge-st ${p.published ? "ok" : "pend"}`}>{p.published ? "Publicado" : "Por publicar"}</span>
                </td>
                <td><button className="tbtn" onClick={() => onEdit(p)}>Editar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div style={{ display: "flex", gap: 8, justifyContent: "center", alignItems: "center", marginTop: 16 }}>
          <button className="tbtn" disabled={page <= 1} onClick={() => onPage(page - 1)}>‹ Anterior</button>
          <span style={{ fontSize: ".88rem", color: "var(--muted)" }}>
            Página {page} de {pages} ({total} produtos)
          </span>
          <button className="tbtn" disabled={page >= pages} onClick={() => onPage(page + 1)}>Seguinte ›</button>
        </div>
      )}
    </>
  );
}
