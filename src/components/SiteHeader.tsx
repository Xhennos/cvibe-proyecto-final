import Link from "next/link";
import HeaderAccount from "@/components/HeaderAccount";

type ActivePage = "vacantes" | "postulaciones" | "planes" | "guia" | "cuenta";

export default function SiteHeader({ active }: { active?: ActivePage }) {
  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-brand-border bg-brand-black/90 px-6 backdrop-blur-md lg:px-12">
      <div className="flex items-center gap-8">
        <Link href="/" className="group flex items-center gap-2 text-xl font-extrabold uppercase tracking-tighter">
          <span className="inline-block h-3 w-3 bg-brand-accent transition-transform group-hover:scale-110" />
          <span className="tracking-tight text-white">CVIBE</span>
        </Link>
        <nav className="hidden items-center gap-6 text-xs font-semibold uppercase tracking-wider text-brand-textMuted md:flex">
          <Link href="/" className={`border-b-2 border-brand-accent py-5 text-white transition-colors`}>Optimizar CV</Link>
          <Link href="/vacantes" className="py-5 transition-colors hover:text-white">Buscar Vacantes</Link>
          <Link href="/tablero" className="py-5 transition-colors hover:text-white">Postulaciones</Link>
          <Link href="/planes" className="py-5 transition-colors hover:text-white">Planes</Link>
        </nav>
      </div>
      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 rounded border border-brand-border bg-brand-surface px-3 py-1 sm:flex">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-accent" />
          <span className="font-mono text-[11px] font-medium text-white">5 USOS GRATIS</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/planes" className="hidden rounded border border-brand-border bg-brand-card px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-brand-cardLight sm:inline-block">
            Mejorar Plan
          </Link>
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
            <HeaderAccount active={active === "cuenta"} />
          ) : (
            <Link href="/login" className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-accent/40 bg-brand-surface text-white transition-colors hover:border-brand-accent" title="Mi Perfil">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-[18px] w-[18px]">
                <circle cx="12" cy="8" r="3.25" />
                <path d="M5.5 19c.7-3.1 3-4.75 6.5-4.75s5.8 1.65 6.5 4.75" />
              </svg>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
