import type { AdminProductsResponse, AdminProductsParams, CreateProductInput, UpdateProductInput } from "./types";

export async function fetchAdminProducts(params: AdminProductsParams = {}): Promise<AdminProductsResponse> {
  const sp = new URLSearchParams();
  sp.set("page", String(params.page ?? 1));
  sp.set("per_page", String(params.per_page ?? 30));
  if (params.q) sp.set("q", params.q);
  if (params.cat) sp.set("cat", params.cat);
  if (params.status && params.status !== "all") sp.set("status", params.status);

  const res = await fetch(`/api/admin/products?${sp.toString()}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function createAdminProduct(input: CreateProductInput): Promise<{ ok: boolean; reference?: string; vendusId?: string; error?: string }> {
  const res = await fetch("/api/admin/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return res.json();
}

export async function updateAdminProduct(reference: string, input: UpdateProductInput): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`/api/admin/products/${encodeURIComponent(reference)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return res.json();
}

export async function deactivateAdminProduct(reference: string): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`/api/admin/products/${encodeURIComponent(reference)}`, { method: "DELETE" });
  return res.json();
}

export async function uploadProductImage(reference: string, file: File): Promise<{ ok: boolean; url?: string; error?: string }> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("reference", reference);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  return res.json();
}

export async function removeProductImage(url: string): Promise<void> {
  await fetch("/api/admin/upload", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
}

export async function syncWithVendus(): Promise<{ ok: boolean; total?: number; error?: string }> {
  const res = await fetch("/api/admin/sync", { method: "POST" });
  return res.json();
}

export async function loginAdmin(password: string): Promise<boolean> {
  const res = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  return res.ok;
}

export async function logoutAdmin(): Promise<void> {
  await fetch("/api/admin/login", { method: "DELETE" });
}

export async function fetchOrders(status?: string): Promise<{ ok: boolean; orders: import("./types").Order[] }> {
  const params = status ? `?status=${encodeURIComponent(status)}` : "";
  const res = await fetch(`/api/admin/orders${params}`);
  return res.json();
}

export async function confirmOrder(id: string): Promise<{ ok: boolean; vendus_number?: string; vendus_pdf?: string; error?: string }> {
  const res = await fetch(`/api/admin/orders/${encodeURIComponent(id)}`, { method: "POST" });
  return res.json();
}

export async function cancelOrder(id: string): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`/api/admin/orders/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "cancel" }),
  });
  return res.json();
}

export async function markOrderPaid(id: string): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`/api/admin/orders/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "mark_paid" }),
  });
  return res.json();
}
