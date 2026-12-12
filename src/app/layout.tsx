import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });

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
    <html lang="de" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-creme text-gray-700 has-[[data-bottom-nav]]:pb-24">
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
