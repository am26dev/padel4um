import type { StaffMember, CreateStaffInput, UpdateStaffInput } from "./types";

export async function fetchStaff(): Promise<{ ok: boolean; staff: StaffMember[] }> {
  const res = await fetch("/api/admin/staff");
  return res.json();
}

export async function createStaff(input: CreateStaffInput): Promise<{ ok: boolean; staff?: StaffMember; error?: string }> {
  const res = await fetch("/api/admin/staff", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return res.json();
}

export async function deactivateStaff(userId: string): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`/api/admin/staff/${encodeURIComponent(userId)}`, { method: "DELETE" });
  return res.json();
}

export async function updateStaff(userId: string, input: UpdateStaffInput): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`/api/admin/staff/${encodeURIComponent(userId)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return res.json();
}
