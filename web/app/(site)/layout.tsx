import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CustomerAuthProvider } from "@/components/auth/CustomerAuthProvider";
import { AuthModal } from "@/components/auth/AuthModal";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <CustomerAuthProvider>
      <Header />
      {children}
      <Footer />
      <AuthModal />
    </CustomerAuthProvider>
  );
}
