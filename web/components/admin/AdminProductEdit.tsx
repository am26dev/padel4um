"use client";

import { useState } from "react";
import { CATEGORIES } from "@/lib/domain/products/types";
import { kz } from "@/lib/money";
import { compressImage } from "@/lib/image-compress";
import { useUpdateProduct, useDeactivateProduct, useUploadImage, useRemoveImage } from "@/lib/domain/admin/hooks";
import type { AdminProduct } from "@/lib/domain/admin/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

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
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function AdminProductEdit({ product, open, onOpenChange }: Props) {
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
    deactivate.mutate(product.reference, { onSuccess: () => onOpenChange(false) });
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    const file = await compressImage(f); // redimensiona + WebP antes de enviar
    upload.mutate({ reference: product.reference, file }, {
      onSuccess: (d) => { if (d.url) setImages((prev) => [...prev, d.url!]); },
    });
  }

  async function handleRemoveImage(url: string, idx: number) {
    removeImg.mutate(url);
    setImages((prev) => prev.filter((_, i) => i !== idx));
  }

  const errorMsg = update.error || deactivate.error || upload.error || removeImg.error;
  const successMsg = update.isSuccess ? "Guardado ✓" : deactivate.isSuccess ? "Desativado ✓" : "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar montra · {product.name}</DialogTitle>
          <DialogDescription>
            Ref. {product.reference} · Preço {kz(product.price)} · Stock {product.stock}
          </DialogDescription>
          {product.vendusCategory && <Badge variant="outline" className="self-start">{product.vendusCategory}</Badge>}
        </DialogHeader>

        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Montra (loja online)</p>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Categoria (loja)</Label>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
              value={form.web_category}
              onChange={(e) => setForm({ ...form, web_category: e.target.value })}
            >
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <Label>Género</Label>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              <option value="unisex">Unisex</option>
              <option value="homem">Homem</option>
              <option value="mulher">Mulher</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Badge</Label>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
              value={form.badge}
              onChange={(e) => setForm({ ...form, badge: e.target.value })}
            >
              <option value="">— nenhum —</option>
              <option value="sale">Promoção</option>
              <option value="new">Novo</option>
              <option value="top">Top</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Nome alternativo (opcional)</Label>
            <Input
              value={form.display_name}
              onChange={(e) => setForm({ ...form, display_name: e.target.value })}
              placeholder={product.name}
            />
          </div>
          <div className="space-y-2">
            <Label>Tamanhos (vírgulas)</Label>
            <Input
              value={form.sizes}
              onChange={(e) => setForm({ ...form, sizes: e.target.value })}
              placeholder="S, M, L, XL"
            />
          </div>
          <div className="space-y-2">
            <Label>Cores (vírgulas)</Label>
            <Input
              value={form.colors}
              onChange={(e) => setForm({ ...form, colors: e.target.value })}
              placeholder="Preto, Branco"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Descrição</Label>
          <Textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>

        <Separator />

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Dados Vendus (comercial) <span className="font-normal normal-case">· editar aqui escreve no Vendus</span>
          </p>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={vendusName} onChange={(e) => setVendusName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Preço (Kz)</Label>
              <Input type="number" min="0" step="0.01" value={vendusPrice} onChange={(e) => setVendusPrice(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Stock</Label>
              <Input type="number" min="0" value={vendusStock} onChange={(e) => setVendusStock(e.target.value)} />
            </div>
          </div>
        </div>

        <Separator />

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={form.visible} onCheckedChange={(v: boolean) => setForm({ ...form, visible: v })} />
            Visível na loja
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={form.featured} onCheckedChange={(v: boolean) => setForm({ ...form, featured: v })} />
            Destaque
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={form.is_new} onCheckedChange={(v: boolean) => setForm({ ...form, is_new: v })} />
            Novidade
          </label>
        </div>

        <Separator />

        <div className="space-y-2">
          <Label>Fotos</Label>
          {images.length === 0 && product.vendusImage && (
            <p className="text-xs text-muted-foreground">
              Sem foto carregada aqui — a loja está a mostrar a foto da própria Vendus abaixo.
              Só precisas de carregar uma foto se quiseres substituí-la.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {images.length === 0 && product.vendusImage && (
              <div className="relative size-16 rounded-md overflow-hidden border border-dashed border-input">
                <img src={product.vendusImage} alt="" className="size-full object-cover" />
              </div>
            )}
            {images.map((u, i) => (
              <div key={u} className="relative size-16 rounded-md overflow-hidden border border-input group">
                <img src={u} alt="" className="size-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(u, i)}
                  className="absolute inset-0 flex items-center justify-center bg-black/50 text-white text-lg opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <Input type="file" accept="image/*" className="mt-2" onChange={handleUpload} disabled={upload.isPending} />
          {upload.isPending && <p className="text-sm text-muted-foreground">A enviar imagem…</p>}
        </div>

        {(successMsg || errorMsg) && (
          <p className={`text-sm ${errorMsg ? "text-destructive" : "text-muted-foreground"}`}>
            {errorMsg ? `Erro: ${(errorMsg as Error).message || "Erro"}` : successMsg}
          </p>
        )}

        <DialogFooter className="border-t border-border pt-4">
          <Button
            variant="outline"
            onClick={handleDeactivate}
            disabled={deactivate.isPending}
            className="mr-auto text-destructive hover:text-destructive"
          >
            {deactivate.isPending ? "A desativar…" : "Desativar produto"}
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Fechar</Button>
          <Button onClick={handleSave} disabled={update.isPending}>
            {update.isPending ? "A guardar…" : "Guardar alterações"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
