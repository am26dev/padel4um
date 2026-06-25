import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchReservations, createReservation, updateReservation, deleteReservation } from "./service";
import type { CreateReservationInput } from "./types";

export const reservationKeys = {
  all: ["admin", "reservations"] as const,
};

export function useReservations(params?: { estado?: string; data?: string }) {
  return useQuery({
    queryKey: [...reservationKeys.all, params],
    queryFn: () => fetchReservations(params),
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
  });
}

export function useCreateReservation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateReservationInput) => createReservation(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: reservationKeys.all }),
  });
}

export function useUpdateReservation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<CreateReservationInput & { estado: string }> }) =>
      updateReservation(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: reservationKeys.all }),
  });
}

export function useDeleteReservation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteReservation(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: reservationKeys.all }),
  });
}
