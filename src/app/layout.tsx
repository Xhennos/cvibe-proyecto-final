import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { getSiteUrl } from "@/lib/site";
import ThemeToggle from "@/components/ThemeToggle";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
const clerkEnabled = Boolean(clerkKey) && (process.env.NODE_ENV === "production" || !clerkKey?.startsWith("pk_live_"));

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
  width: "device-width",
  initialScale: 1,
  themeColor: "#E30613",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <head>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("atscv_theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){document.documentElement.classList.toggle("dark",window.matchMedia("(prefers-color-scheme: dark)").matches)}})();`,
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
          {clerkEnabled ? (
            <ClerkProvider
              appearance={{
                variables: {
                  colorPrimary: "#E30613",
                  fontFamily: "var(--font-inter)",
                  borderRadius: "0px",
                },
                elements: {
                  card: "rounded-none border border-black shadow-[10px_10px_0_#e30613]",
                  modalContent: "rounded-none",
                  formButtonPrimary: "rounded-none bg-black hover:bg-[#E30613]",
                  formFieldInput: "rounded-none border-black focus:border-[#E30613] focus:ring-[#E30613]",
                  socialButtonsBlockButton: "rounded-none border-black",
                  footerActionLink: "text-[#b0000a] hover:text-[#E30613]",
                  userButtonPopoverCard: "rounded-none border border-black bg-white shadow-[8px_8px_0_#e30613] dark:border-[#737373] dark:bg-[#111111] dark:shadow-[8px_8px_0_#ff3b30]",
                },
              }}
            >{children}</ClerkProvider>
          ) : children}
        </div>
        <ThemeToggle />
        <Analytics />
      </body>
    </html>
  );
}
