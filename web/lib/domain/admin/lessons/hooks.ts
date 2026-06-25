import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchLessons, createLesson, updateLesson, deleteLesson } from "./service";
import type { CreateLessonInput } from "./types";

export const lessonKeys = {
  all: ["admin", "lessons"] as const,
};

export function useLessons(params?: { estado?: string; data?: string }) {
  return useQuery({
    queryKey: [...lessonKeys.all, params],
    queryFn: () => fetchLessons(params),
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
  });
}

export function useCreateLesson() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateLessonInput) => createLesson(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: lessonKeys.all }),
  });
}

export function useUpdateLesson() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<CreateLessonInput & { estado: string }> }) =>
      updateLesson(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: lessonKeys.all }),
  });
}

export function useDeleteLesson() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteLesson(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: lessonKeys.all }),
  });
}
