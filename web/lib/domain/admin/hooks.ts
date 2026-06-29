import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchAdminProducts,
  createAdminProduct,
  updateAdminProduct,
  deactivateAdminProduct,
  uploadProductImage,
  removeProductImage,
  syncWithVendus,
  fetchOrders,
  confirmOrder,
  cancelOrder,
  markOrderPaid,
} from "./service";
import type { AdminProductsParams, CreateProductInput, UpdateProductInput } from "./types";

export const adminKeys = {
  all: ["admin"] as const,
  products: (params: AdminProductsParams) => ["admin", "products", params] as const,
  orders: (status?: string) => ["admin", "orders", status ?? "all"] as const,
};

export function useAdminProducts(params: AdminProductsParams = {}, enabled = true) {
  return useQuery({
    queryKey: adminKeys.products(params),
    queryFn: () => fetchAdminProducts(params),
    enabled,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
    placeholderData: (prev) => prev,
    retry: 2,
    retryDelay: 500,
  });
}

export function useOrders(status?: string, enabled = true) {
  return useQuery({
    queryKey: adminKeys.orders(status),
    queryFn: () => fetchOrders(status),
    enabled,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateProductInput) => createAdminProduct(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.products({}) }),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ reference, input }: { reference: string; input: UpdateProductInput }) =>
      updateAdminProduct(reference, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.products({}) }),
  });
}

export function useDeactivateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reference: string) => deactivateAdminProduct(reference),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.products({}) }),
  });
}

export function useUploadImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ reference, file }: { reference: string; file: File }) =>
      uploadProductImage(reference, file),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.products({}) }),
  });
}

export function useRemoveImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (url: string) => removeProductImage(url),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.products({}) }),
  });
}

export function useVendusCategories(enabled = true) {
  return useQuery({
    queryKey: ["admin", "vendus-categories"],
    queryFn: async () => {
      const r = await fetch("/api/admin/categories");
      return r.json();
    },
    enabled,
    staleTime: 1000 * 60 * 5,
  });
}

export function useSync() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: syncWithVendus,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.products({}) }),
  });
}

export function useConfirmOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => confirmOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.orders() }),
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cancelOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.orders() }),
  });
}

export function useMarkOrderPaid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => markOrderPaid(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.orders() }),
  });
}
