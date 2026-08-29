import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { getSiteUrl } from "@/lib/site";
import ThemeToggle from "@/components/ThemeToggle";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Adapta tu CV a cada oferta con IA — CV optimizado por vacante",
    template: "%s · CVibe",
  },
  manifest: "/manifest.webmanifest",
  verification: {
    google: "lCM6oxpHAamJQVKdbHaF1EAHhSBgCm_lnt9MqNssSjI",
  },
  description:
    "Pega tu CV y la oferta: adaptamos tu currículum a cada vacante en 30 segundos. Palabras clave, formato ATS y PDF descargable. Sin inventar experiencia.",
  keywords: [
    "adaptar CV a la oferta",
    "CV personalizado por vacante",
    "optimizar CV",
    "filtro ATS",
    "pasar filtro ATS",
    "CV para ATS",
    "curriculum por oferta",
    "optimización de currículum",
    "cv optimizador IA",
  ],
  openGraph: {
    type: "website",
    locale: "es_ES",
    title: "Adapta tu CV a cada oferta con IA — CV listo por vacante",
    description:
      "Un CV distinto para cada postulación: palabras clave de la oferta, cambios explicados y PDF listo en 30 segundos.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Adapta tu CV a cada oferta con IA — CV listo por vacante",
    description:
      "Un CV distinto para cada postulación: palabras clave de la oferta, cambios explicados y PDF listo en 30 segundos.",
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
    <html lang="es" suppressHydrationWarning className={`${inter.variable} h-full antialiased`}>
      <head>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("atscv_theme");if(t==="dark"||(t!="light"&&matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <a
          href="#main-content"
          className="sr-only z-50 bg-white px-4 py-3 text-sm font-semibold text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:outline-2 focus:outline-[#e30613]"
        >
          Saltar al contenido
        </a>
        <div id="main-content" className="contents">
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
            <ClerkProvider>{children}</ClerkProvider>
          ) : children}
        </div>
        <ThemeToggle />
        <Analytics />
      </body>
    </html>
  );
}
