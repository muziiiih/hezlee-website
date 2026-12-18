import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import FloatingLeavesLayer from "@/components/FloatingLeavesLayer";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "HEZLEE | Natural Cotton Feel",
  description: "Discover HEZLEE personal care and hygiene products.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <div className="hz-site-shell">
            <FloatingLeavesLayer />
            <SiteHeader />
            {children}
            <Footer />
          </div>
        </CartProvider>
      </body>
    </html>
  );
}
