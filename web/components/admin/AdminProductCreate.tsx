"use client";

import { useState } from "react";
import { CATEGORIES } from "@/lib/domain/products/types";
import { useCreateProduct } from "@/lib/domain/admin/hooks";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function AdminProductCreate({ open, onOpenChange }: Props) {
  const [ref, setRef] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("0");
  const [cat, setCat] = useState(CATEGORIES[0].id);

  const create = useCreateProduct();

  async function handleCreate() {
    if (!ref.trim() || !name.trim()) return;
    create.mutate(
      { reference: ref.trim(), name: name.trim(), price: parseFloat(price) || 0, stock: parseInt(stock) || 0, category_id: cat },
      { onSuccess: (d) => { if (d.ok) { onOpenChange(false); setRef(""); setName(""); setPrice(""); setStock("0"); setCat(CATEGORIES[0].id); } } }
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Novo produto</DialogTitle>
          <DialogDescription>
            O produto é criado no Vendus e fica logo disponível na loja. Adiciona fotos e detalhes depois, ao editar.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Referência *</Label>
            <Input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="EX: PAL-001" />
          </div>
          <div className="space-y-2">
            <Label>Nome *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome do produto" />
          </div>
          <div className="space-y-2">
            <Label>Preço (Kz)</Label>
            <Input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" />
          </div>
          <div className="space-y-2">
            <Label>Stock inicial</Label>
            <Input type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} />
          </div>
          <div className="space-y-2 col-span-2">
            <Label>Categoria (loja)</Label>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
              value={cat}
              onChange={(e) => setCat(e.target.value)}
            >
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
        </div>

        {create.isError && <p className="text-sm text-destructive">{(create.error as Error)?.message || "Erro ao criar"}</p>}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={create.isPending}>
            Cancelar
          </Button>
          <Button onClick={handleCreate} disabled={create.isPending || !ref.trim() || !name.trim()}>
            {create.isPending ? "A criar…" : "Criar produto"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
