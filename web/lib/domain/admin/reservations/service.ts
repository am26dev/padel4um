import type { Reservation, CreateReservationInput } from "./types";

export async function fetchReservations(params?: { estado?: string; data?: string }): Promise<{ ok: boolean; reservations: Reservation[] }> {
  const sp = new URLSearchParams();
  if (params?.estado) sp.set("estado", params.estado);
  if (params?.data) sp.set("data", params.data);
  const qs = sp.toString();
  const res = await fetch(`/api/admin/reservations${qs ? "?" + qs : ""}`);
  return res.json();
}

export async function createReservation(input: CreateReservationInput): Promise<{ ok: boolean; reservation?: Reservation; error?: string }> {
  const res = await fetch("/api/admin/reservations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return res.json();
}

export async function updateReservation(id: string, input: Partial<CreateReservationInput & { estado: string }>): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`/api/admin/reservations/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return res.json();
}

export async function deleteReservation(id: string): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`/api/admin/reservations/${encodeURIComponent(id)}`, { method: "DELETE" });
  return res.json();
}
