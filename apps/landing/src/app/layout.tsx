import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { InterestProvider } from "@/components/InterestExperience";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { publicSiteUrl, siteConfig } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(publicSiteUrl),
  title: {
    default: "NOMI | Comprá y vendé local",
    template: "%s | NOMI",
  },
  description: siteConfig.description,
  manifest: "/manifest.webmanifest",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_NI",
    url: "/",
    siteName: siteConfig.name,
    title: "NOMI | Comprá y vendé local",
    description: siteConfig.description,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "NOMI, comprá y vendé local" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NOMI | Comprá y vendé local",
    description: siteConfig.description,
    images: ["/og.png"],
  },
  icons: { icon: "/icon.png", apple: "/icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#072f31",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${publicSiteUrl}/#website`,
        "url": publicSiteUrl,
        "name": siteConfig.name,
        "description": siteConfig.description,
        "inLanguage": "es-NI",
      },
      {
        "@type": "Organization",
        "@id": `${publicSiteUrl}/#organization`,
        "name": siteConfig.company.legalName ?? siteConfig.name,
        "url": publicSiteUrl,
        "logo": `${publicSiteUrl}/icon.png`,
        ...(siteConfig.company.email ? { email: siteConfig.company.email } : {}),
        ...(siteConfig.company.phone ? { telephone: siteConfig.company.phone } : {}),
        ...(siteConfig.company.address ? { address: siteConfig.company.address } : {}),
      },
    ],
  };
  const jsonLdText = JSON.stringify(jsonLd).replace(/</g, '\\u003c');

  return (
    <html lang="es-NI">
      <body>
        <a className="skipLink" href="#contenido-principal">
          Saltar al contenido
        </a>
        <InterestProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
        </InterestProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdText }}
        />
      </body>
    </html>
  );
}
