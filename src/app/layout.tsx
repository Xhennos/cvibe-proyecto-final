import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const PRODUCTION_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL ?? "ats-cv-optimizer.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(`https://${PRODUCTION_URL}`),
  title: {
    default: "ATS CV Optimizer — Optimiza tu CV para pasar filtros ATS",
    template: "%s · ATS CV Optimizer",
  },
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
    card: "summary",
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
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
