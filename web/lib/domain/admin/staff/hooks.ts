import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchStaff, createStaff, deactivateStaff, updateStaff } from "./service";
import type { CreateStaffInput, UpdateStaffInput } from "./types";

export const staffKeys = {
  all: ["admin", "staff"] as const,
};

export function useStaff() {
  return useQuery({
    queryKey: staffKeys.all,
    queryFn: fetchStaff,
    staleTime: 1000 * 60,
    gcTime: 1000 * 60 * 5,
  });
}

export function useCreateStaff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStaffInput) => createStaff(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: staffKeys.all }),
  });
}

export function useDeactivateStaff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => deactivateStaff(userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: staffKeys.all }),
  });
}

export function useUpdateStaff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, input }: { userId: string; input: UpdateStaffInput }) =>
      updateStaff(userId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: staffKeys.all }),
  });
}
