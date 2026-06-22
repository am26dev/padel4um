import { PRODUCTS } from "./products";

export type CmsUser = { id: string; nome: string; email: string; pass: string; role: "admin" | "operador"; turno: string };
export type CmsProduct = { id: string; name: string; category: string; price: number; stock: number; img: string };
export type CmsReserva = { id: string; cliente: string; tel: string; campo: string; data: string; hora: string; estado: string };
export type CmsAula = { id: string; aluno: string; nivel: string; formato: string; data: string; estado: string };

export const K = {
  users: "p4um_cms_users",
  prod: "p4um_cms_products",
  res: "p4um_cms_reservas",
  aulas: "p4um_cms_aulas",
  session: "p4um_cms_session",
} as const;

export function uid() {
  return Math.random().toString(36).slice(2, 8);
}

export function get<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function set<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function seed() {
  if (localStorage.getItem(K.users) === null) {
    set<CmsUser[]>(K.users, [
      { id: uid(), nome: "Gestor Padel4um", email: "admin@padel4um.ao", pass: "admin123", role: "admin", turno: "—" },
      { id: uid(), nome: "Ana Cardoso", email: "ana@padel4um.ao", pass: "ana123", role: "operador", turno: "Manhã (08–14h)" },
      { id: uid(), nome: "Bruno Mateus", email: "bruno@padel4um.ao", pass: "bruno123", role: "operador", turno: "Tarde (14–18h)" },
      { id: uid(), nome: "Carlos Neto", email: "carlos@padel4um.ao", pass: "carlos123", role: "operador", turno: "Noite (18–22h)" },
    ]);
  }
  if (localStorage.getItem(K.prod) === null) {
    set<CmsProduct[]>(
      K.prod,
      PRODUCTS.map((p) => ({ id: p.id, name: p.name, category: p.category, price: p.price, stock: p.stock || 12, img: p.img }))
    );
  }
  if (localStorage.getItem(K.res) === null) {
    set<CmsReserva[]>(K.res, [
      { id: uid(), cliente: "João Silva", tel: "+244 923 111 222", campo: "Campo 1", data: "2026-06-19", hora: "18:00", estado: "confirmada" },
      { id: uid(), cliente: "Marta Lopes", tel: "+244 924 333 444", campo: "Campo 2", data: "2026-06-19", hora: "19:30", estado: "pendente" },
      { id: uid(), cliente: "Pedro Anjos", tel: "+244 925 555 666", campo: "Campo 1", data: "2026-06-20", hora: "09:00", estado: "confirmada" },
    ]);
  }
  if (localStorage.getItem(K.aulas) === null) {
    set<CmsAula[]>(K.aulas, [
      { id: uid(), aluno: "Sofia Mendes", nivel: "Iniciante", formato: "Individual", data: "2026-06-21", estado: "confirmada" },
      { id: uid(), aluno: "Rui Tavares", nivel: "Intermédio", formato: "Grupo", data: "2026-06-22", estado: "pendente" },
    ]);
  }
}

export function login(email: string, pass: string): CmsUser | null {
  const u = get<CmsUser[]>(K.users, []).find(
    (x) => x.email.toLowerCase() === email.toLowerCase().trim() && x.pass === pass
  );
  if (!u) return null;
  set(K.session, { id: u.id });
  return u;
}

export function currentUser(): CmsUser | null {
  const s = get<{ id: string } | null>(K.session, null);
  if (!s) return null;
  return get<CmsUser[]>(K.users, []).find((u) => u.id === s.id) || null;
}

export function logout() {
  localStorage.removeItem(K.session);
}
