import { NextResponse } from "next/server";
import { vendusRequest, vendusConfigured } from "@/lib/vendus";
import { PRODUCTS } from "@/lib/products";

export async function GET() {
  if (!vendusConfigured()) {
    const products = PRODUCTS.map((p) => ({
      id: p.id,
      reference: p.id,
      name: p.name,
      price: p.price,
      stock: p.stock,
      category: p.category,
      img: p.img,
    }));
    return NextResponse.json({ ok: true, demo: true, count: products.length, products });
  }

  const { status, data } = await vendusRequest("GET", "products?per_page=500");
  if (status >= 300 || !Array.isArray(data)) {
    return NextResponse.json({ error: "vendus", code: status, detail: data }, { status: 502 });
  }

  type VendusProduct = {
    id?: string | number;
    reference?: string;
    title?: string;
    description?: string;
    gross_price?: number | string;
    price?: number | string;
    stock?: number | string;
    category_name?: string;
    image_url?: string;
  };

  const products = (data as VendusProduct[]).map((p) => ({
    id: p.id ?? null,
    reference: p.reference ?? "",
    name: p.title ?? p.description ?? "",
    price: p.gross_price !== undefined ? Number(p.gross_price) : Number(p.price ?? 0),
    stock: p.stock !== undefined ? Number(p.stock) : null,
    category: p.category_name ?? "",
    img: p.image_url ?? null,
  }));

  return NextResponse.json({ ok: true, count: products.length, products });
}
