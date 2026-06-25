import type { Lesson, CreateLessonInput } from "./types";

export async function fetchLessons(params?: { estado?: string; data?: string }): Promise<{ ok: boolean; lessons: Lesson[] }> {
  const sp = new URLSearchParams();
  if (params?.estado) sp.set("estado", params.estado);
  if (params?.data) sp.set("data", params.data);
  const qs = sp.toString();
  const res = await fetch(`/api/admin/lessons${qs ? "?" + qs : ""}`);
  return res.json();
}

export async function createLesson(input: CreateLessonInput): Promise<{ ok: boolean; lesson?: Lesson; error?: string }> {
  const res = await fetch("/api/admin/lessons", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return res.json();
}

export async function updateLesson(id: string, input: Partial<CreateLessonInput & { estado: string }>): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`/api/admin/lessons/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return res.json();
}

export async function deleteLesson(id: string): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`/api/admin/lessons/${encodeURIComponent(id)}`, { method: "DELETE" });
  return res.json();
}
