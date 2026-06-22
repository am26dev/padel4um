import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: "Área Reservada — CMS Padel4um",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
