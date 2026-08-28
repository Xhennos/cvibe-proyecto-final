import Link from "next/link";

type ActivePage = "vacantes" | "embudo" | "planes" | "guia" | "cuenta";

export default function SiteHeader({ active }: { active?: ActivePage }) {
  const linkClass = (page: ActivePage) => `relative -mx-2 inline-flex min-h-11 items-center px-2 transition-colors hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2 ${active === page ? "text-[#e30613] after:absolute after:bottom-1 after:left-2 after:right-2 after:h-0.5 after:bg-[#e30613] motion-safe:after:transition-transform" : ""}`;

  return (
    <nav className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-black bg-[var(--background)] py-3 text-[11px] font-semibold uppercase tracking-widest dark:border-[#333]">
      <Link href="/" className="-mx-2 inline-flex min-h-11 items-center px-2 text-[#e30613] focus-visible:underline focus-visible:decoration-2">
        LimeCV
      </Link>
      <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-1">
        <Link href="/vacantes" className={linkClass("vacantes")}>Buscar vacantes</Link>
        <Link href="/tablero" className={linkClass("embudo")}>Mi embudo</Link>
        <Link href="/planes" className={linkClass("planes")}>Planes</Link>
        <div className="flex items-center gap-1">
          <Link href="/cuenta" className={`${linkClass("cuenta")} gap-2`} title="Mi perfil">
            Mi perfil
            <span className="inline-flex size-7 items-center justify-center rounded-full border border-black bg-white dark:border-[#737373] dark:bg-[#111111]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="size-4">
                <circle cx="12" cy="8" r="3.25" />
                <path d="M5.5 19c.7-3.1 3-4.75 6.5-4.75s5.8 1.65 6.5 4.75" />
              </svg>
            </span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
