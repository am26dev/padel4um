import type { Metadata, Viewport } from "next";
import { Poppins, Roboto } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { RevealScanner } from "@/components/ui/RevealScanner";
import { QueryProvider } from "@/components/providers/QueryProvider";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Loja de Padel | PADEL4ALL Angola",
  description:
    "Loja online de padel da PADEL4ALL em Angola, operada pela Padel4um. Compra raquetes, vestuário e acessórios Bullpadel.",
  icons: { icon: "/assets/img/brand/padel4all-icon.png" },
  openGraph: {
    title: "Loja de Padel | PADEL4ALL Angola",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#143959",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-AO" className={`${poppins.variable} ${roboto.variable}`}>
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
