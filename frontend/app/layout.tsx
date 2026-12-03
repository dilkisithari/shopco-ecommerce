import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/archivo/900.css";
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: { default: "SHOP.CO", template: "%s | SHOP.CO" },
  description: "Clothing store built with Next.js, Spring Boot and MySQL.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Header />
          <main className="min-h-[50vh]">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
