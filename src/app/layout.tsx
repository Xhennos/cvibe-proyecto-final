import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { getSiteUrl } from "@/lib/site";
import ThemeToggle from "@/components/ThemeToggle";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "ATS CV Optimizer — Optimiza tu CV para pasar filtros ATS",
    template: "%s · ATS CV Optimizer",
  },
  manifest: "/manifest.webmanifest",
  description:
    "Optimiza tu CV para sistemas ATS con IA: score de afinidad, changelog de cambios y PDF descargable. Pasa el filtro del Applicant Tracking System.",
  keywords: [
    "optimizar CV",
    "filtro ATS",
    "pasar filtro ATS",
    "CV para ATS",
    "applicant tracking system",
    "optimización de currículum",
    "cv optimizador IA",
  ],
  openGraph: {
    type: "website",
    locale: "es_ES",
    title: "ATS CV Optimizer — Optimiza tu CV para pasar filtros ATS",
    description:
      "Score de afinidad, cambios explicados y PDF listo: optimiza tu CV para cada vacante en 30 segundos.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ATS CV Optimizer — Optimiza tu CV para pasar filtros ATS",
    description:
      "Score de afinidad, cambios explicados y PDF listo: optimiza tu CV para cada vacante en 30 segundos.",
  },
};

export const viewport: Viewport = {
  themeColor: "#E30613",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${inter.variable} h-full antialiased`}>
      <head>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("atscv_theme");if(t==="dark"||(t!="light"&&matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <ThemeToggle />
      </body>
    </html>
  );
}
