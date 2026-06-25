import type { ShopProduct } from "@/lib/products";

export type ProductsParams = {
  page?: number;
  per_page?: number;
  cat?: string;
  q?: string;
  sort?: string;
  gender?: string;
  sale?: boolean;
};

export type ProductsResponse = {
  ok: boolean;
  products: ShopProduct[];
  total: number;
  page: number;
  per_page: number;
  count: number;
};

export type ProductDetailResponse = {
  ok: boolean;
  product: ShopProduct;
};

export type FiltersResponse = {
  ok: boolean;
  categories: { id: string; label: string; count?: number }[];
  genders: { id: string; label: string }[];
};

export async function fetchProducts(params: ProductsParams = {}): Promise<ProductsResponse> {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.per_page) sp.set("per_page", String(params.per_page));
  if (params.cat) sp.set("cat", params.cat);
  if (params.q) sp.set("q", params.q);
  if (params.sort) sp.set("sort", params.sort);
  if (params.gender) sp.set("gender", params.gender);
  if (params.sale) sp.set("sale", "1");

  const res = await fetch(`/api/products?${sp.toString()}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function fetchProduct(ref: string): Promise<ProductDetailResponse> {
  const res = await fetch(`/api/products/${encodeURIComponent(ref)}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function fetchFilters(): Promise<FiltersResponse> {
  const res = await fetch("/api/products/filters");
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}
