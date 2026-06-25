import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchProducts, fetchProduct, type ProductsParams } from "@/lib/services/products";

export const productKeys = {
  all: ["products"] as const,
  list: (params: ProductsParams) => ["products", "list", params] as const,
  detail: (ref: string) => ["products", "detail", ref] as const,
};

export function useProducts(params: ProductsParams = {}) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => fetchProducts(params),
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
    placeholderData: (prev) => prev,
  });
}

export function useProduct(ref: string) {
  return useQuery({
    queryKey: productKeys.detail(ref),
    queryFn: () => fetchProduct(ref),
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
    enabled: Boolean(ref),
  });
}

export function usePrefetchProducts() {
  const qc = useQueryClient();
  return (params: ProductsParams) =>
    qc.prefetchQuery({
      queryKey: productKeys.list(params),
      queryFn: () => fetchProducts(params),
      staleTime: 1000 * 60 * 2,
    });
}
