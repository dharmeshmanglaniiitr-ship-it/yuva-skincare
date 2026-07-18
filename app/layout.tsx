import type { Metadata } from "next";
import { CartProvider } from "@/components/cart-provider";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Yuva Organic Moisturizer", template: "%s · Yuva" },
  description: "Mountain-born moisture for every day. One considered moisturizer in three sizes, rooted in Sikkim.",
  metadataBase: new URL("https://yuva-skincare.dharmesh-manglani-iitr.workers.dev"),
  openGraph: {
    title: "Yuva Organic Moisturizer",
    description: "Mountain-born moisture for every day.",
    images: ["/images/yuva-collection.jpg"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <CartProvider>
          <a className="skip-link" href="#main">Skip to content</a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
