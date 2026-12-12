import type { Metadata, Viewport } from "next";
import { Caladea, Carlito } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

// Fonts as in PinkMind (docs/design.md): Cambria and Calibri where installed, otherwise the
// metric-compatible Caladea and Carlito, so line breaks match. next/font self-hosts them at build time:
// browsers never contact Google. Only weights 400 and 700 exist.
const caladea = Caladea({ variable: "--font-caladea", subsets: ["latin", "latin-ext"], weight: ["400", "700"] });
const carlito = Carlito({ variable: "--font-carlito", subsets: ["latin", "latin-ext"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "Pink Relation",
  description:
    "Fünf Minuten am Tag, um dich auf ein Gespräch mit dir selbst oder deiner*m Partner*in vorzubereiten.",
};

export const viewport: Viewport = {
  themeColor: "#f3efe3",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={`${caladea.variable} ${carlito.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-creme text-gray-700 has-[[data-bottom-nav]]:pb-24">
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
