import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CustomerAuthProvider } from "@/components/auth/CustomerAuthProvider";
import { AuthModal } from "@/components/auth/AuthModal";
import { SearchProvider } from "@/components/search/SearchOverlay";
import { FavoritesProvider } from "@/components/favorites/FavoritesProvider";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <CustomerAuthProvider>
      <FavoritesProvider>
        <SearchProvider>
          <div className="storefront">
            <Header />
            {children}
            <Footer />
            <AuthModal />
          </div>
        </SearchProvider>
      </FavoritesProvider>
    </CustomerAuthProvider>
  );
}
