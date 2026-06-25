import type { Metadata, Viewport } from "next";
import { Sora, Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { RevealScanner } from "@/components/ui/RevealScanner";
import { QueryProvider } from "@/components/providers/QueryProvider";

const sora = Sora({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-sora",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Padel4um — A loja online de padel nº1 de Angola | Clube & Bullpadel",
  description:
    "Loja online de padel em Angola e Clube Padel4um no Hotel Fórum, Luanda. Raquetes, têxtil e acessórios Bullpadel, reserva de campos e aulas. Pagamento seguro.",
  icons: { icon: "/assets/img/favicon.svg" },
  openGraph: {
    title: "Padel4um — A melhor loja de padel de Angola",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a1f3c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt" className={`${sora.variable} ${inter.variable}`}>
      <body>
        <QueryProvider>
          <ToastProvider>
            <CartProvider>
              <RevealScanner />
              {children}
            </CartProvider>
          </ToastProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
