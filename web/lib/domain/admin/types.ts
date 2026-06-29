export type Overlay = {
  display_name: string | null;
  web_category: string | null;
  gender: string;
  sizes: string[];
  colors: string[];
  badge: string | null;
  description: string;
  featured: boolean;
  is_new: boolean;
  visible: boolean;
};

export type AdminProduct = {
  reference: string;
  vendusId: string;
  name: string;
  price: number;
  stock: number;
  categoryId: string;
  vendusCategory: string;
  published: boolean;
  overlay: Overlay | null;
  images: string[];
  vendusImage: string | null;
};

export type AdminProductsResponse = {
  ok: boolean;
  products: AdminProduct[];
  total: number;
  page: number;
  perPage: number;
  pages: number;
};

export type AdminProductsParams = {
  page?: number;
  per_page?: number;
  q?: string;
  cat?: string;
  status?: string;
  type?: string;
};

export type OverlayInput = {
  display_name?: string | null;
  web_category?: string | null;
  gender?: string;
  sizes?: string[];
  colors?: string[];
  badge?: string | null;
  description?: string | null;
  specs?: Record<string, string>;
  featured?: boolean;
  is_new?: boolean;
  visible?: boolean;
  sort_order?: number;
};

export type CreateProductInput = {
  reference: string;
  name: string;
  price: number;
  stock?: number;
  category_id?: string;
};

export type UpdateProductInput = OverlayInput & {
  vendusId?: string;
  name?: string;
  price?: number;
  stock?: number;
  category_id?: number;
};

export type Order = {
  id: string;
  ref: string;
  client: { name?: string; email?: string; phone?: string; address?: string; city?: string };
  items: { reference?: string; name?: string; qty?: number; price?: number }[];
  subtotal: number | null;
  shipping: number | null;
  total: number | null;
  payment_method: string | null;
  status: string;
  vendus_document_id: string | null;
  vendus_number: string | null;
  vendus_pdf: string | null;
  seller_id: string | null;
  confirmed_at: string | null;
  created_at: string;
};
