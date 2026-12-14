export type Category = { id: string; label: string };

export const CATEGORIES: Category[] = [
  { id: "raquetes", label: "Raquetes" },
  { id: "bolas", label: "Bolas" },
  { id: "sacos", label: "Pastas & Sacos" },
  { id: "tshirts", label: "T-shirts & Regatas" },
  { id: "calcao", label: "Calção" },
  { id: "saia", label: "Saias" },
  { id: "calcado", label: "Calçado" },
  { id: "acessorios", label: "Acessórios" },
];

export type ShopProduct = {
  id: string;
  reference: string;
  name: string;
  price: number;
  oldPrice: number | null;
  stock: number;
  category: string;
  gender: string;
  sizes: string[];
  colors: string[];
  badge: string | null;
  desc: string;
  specs: Record<string, string>;
  featured: boolean;
  isNew: boolean;
  isService: boolean;
  brand: string;
  images: string[];
  img: string;
};

export type ProductsParams = {
  page?: number;
  per_page?: number;
  cat?: string | string[];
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

export function categoryLabel(id: string) {
  return CATEGORIES.find((c) => c.id === id)?.label;
}

export function placeholderImg(): string {
  return "/assets/img/brand/favicon.svg";
}
