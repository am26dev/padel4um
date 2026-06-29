"use client";

import type { AdminProduct } from "@/lib/domain/admin/types";
import { kz } from "@/lib/money";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Props = {
  products: AdminProduct[];
  loading: boolean;
  error?: boolean;
  onRetry?: () => void;
  page: number;
  pages: number;
  total: number;
  onPage: (p: number) => void;
  onEdit: (p: AdminProduct) => void;
};

export function AdminProductTable({ products, loading, error, onRetry, page, pages, total, onPage, onEdit }: Props) {
  if (loading) {
    return <p className="text-sm text-muted-foreground">A carregar produtos…</p>;
  }
  if (error) {
    return (
      <div className="text-sm text-destructive flex items-center gap-3">
        Erro ao carregar produtos.
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>Tentar novamente</Button>
        )}
      </div>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">Foto</TableHead>
            <TableHead>Produto</TableHead>
            <TableHead>Ref.</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Preço</TableHead>
            <TableHead>Stock</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="w-20"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((p) => (
            <TableRow key={p.reference}>
              <TableCell>
                <img
                  className="size-10 rounded object-cover"
                  src={p.images[0] || p.vendusImage || "/assets/img/brand/favicon.svg"}
                  alt=""
                />
              </TableCell>
              <TableCell className="font-medium">{p.name}</TableCell>
              <TableCell className="text-xs text-muted-foreground">{p.reference}</TableCell>
              <TableCell className="text-xs text-muted-foreground max-w-[140px] truncate">{p.vendusCategory}</TableCell>
              <TableCell>{kz(p.price)}</TableCell>
              <TableCell className={p.stock <= 0 ? "text-destructive" : ""}>{p.stock}</TableCell>
              <TableCell>
                <Badge variant={p.published ? "default" : "secondary"}>
                  {p.published ? "Publicado" : "Por publicar"}
                </Badge>
              </TableCell>
              <TableCell>
                <Button variant="ghost" size="sm" onClick={() => onEdit(p)}>Editar</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
            ‹ Anterior
          </Button>
          <span className="text-sm text-muted-foreground">
            Página {page} de {pages} ({total} produtos)
          </span>
          <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
            Seguinte ›
          </Button>
        </div>
      )}
    </>
  );
}
