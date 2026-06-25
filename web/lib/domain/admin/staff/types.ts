export type StaffMember = {
  user_id: string;
  email: string;
  name: string;
  role: "admin" | "vendedor";
  active: boolean;
  created_at: string;
};

export type CreateStaffInput = {
  email: string;
  password: string;
  name: string;
  role: "admin" | "vendedor";
};

export type UpdateStaffInput = {
  name?: string;
  role?: "admin" | "vendedor";
  active?: boolean;
};
