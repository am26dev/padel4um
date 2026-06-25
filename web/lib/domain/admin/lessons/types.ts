export type Lesson = {
  id: string;
  aluno: string;
  contacto: string;
  professor: string;
  data: string;
  hora: string;
  estado: "pending" | "confirmed" | "done" | "cancelled";
  notes: string;
  created_at: string;
};

export type CreateLessonInput = {
  aluno: string;
  contacto?: string;
  professor?: string;
  data: string;
  hora: string;
  notes?: string;
};
