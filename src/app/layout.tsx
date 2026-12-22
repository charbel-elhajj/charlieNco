import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BUSINESS } from "@/data/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  // Placeholder domain (same “à confirmer” value as BUSINESS.email) — required so
  // opengraph-image.png resolves to an absolute URL.
  metadataBase: new URL("https://charlie-et-compagnie.fr"),
  title: `${BUSINESS.legalName} — pension canine familiale à ${BUSINESS.city}`,
  description: `${BUSINESS.tagline} Pension de jour, nuitée et promenades en meute à ${BUSINESS.city} (${BUSINESS.department}), dans la limite de ${BUSINESS.maxDogsPerDay} chiens.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" data-scroll-behavior="smooth" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-cream"
        >
          Aller au contenu
        </a>
        <SiteHeader />
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
