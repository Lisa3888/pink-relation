import type { Metadata, Viewport } from "next";
import { Inter, Lora } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pink Relation",
  description:
    "Fünf Minuten am Tag, um dich auf ein Gespräch mit dir selbst oder deiner*m Partner*in vorzubereiten.",
};

export const viewport: Viewport = {
  themeColor: "#fbf6f0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={`${inter.variable} ${lora.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-cream text-charcoal">
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
