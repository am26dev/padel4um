export type Reservation = {
  id: string;
  nome: string;
  contacto: string;
  data: string;
  hora: string;
  campo: string;
  estado: "pending" | "confirmed" | "cancelled";
  notes: string;
  created_at: string;
};

export type CreateReservationInput = {
  nome: string;
  contacto?: string;
  data: string;
  hora: string;
  campo?: string;
  notes?: string;
};
