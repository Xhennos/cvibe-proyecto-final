import Link from "next/link";
import Image from "next/image";
import HeaderAccount from "@/components/HeaderAccount";

type ActivePage = "vacantes" | "postulaciones" | "planes" | "guia" | "cuenta";

export default function SiteHeader({ active, variant = "public" }: { active?: ActivePage; variant?: "public" | "private" }) {
  const linkClass = (page: ActivePage) => `relative -mx-2 inline-flex min-h-11 items-center px-2 transition-colors hover:text-[var(--accent)] focus-visible:underline focus-visible:decoration-2 ${active === page ? "text-[var(--accent)] after:absolute after:bottom-1 after:left-2 after:right-2 after:h-0.5 after:bg-[var(--accent)]" : ""}`;

  return (
    <nav className="site-header relative isolate z-40 flex flex-col items-stretch gap-2 overflow-hidden border-b border-black bg-[var(--background)] py-3 text-[11px] font-semibold uppercase tracking-widest dark:border-[#333] md:sticky md:top-0 md:flex-row md:items-center md:justify-between md:gap-x-6">
      <span aria-hidden="true" className="brand-halo absolute left-[42%] top-[-5rem] -z-10 size-36 rounded-full bg-[#e30613]/10 blur-3xl dark:bg-[#ff3b30]/15" />
      <div className="flex w-full items-center justify-between">
        <Link href="/" className="-mx-2 inline-flex min-h-11 items-center gap-2 px-2 focus-visible:underline focus-visible:decoration-2">
          <Image src="/brand/cvibe-symbol.svg" alt="" width={24} height={24} className="size-6" priority />
          <span className="text-[var(--accent)]">CVibe</span>
        </Link>
        <div className="md:hidden">
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <HeaderAccount active={active === "cuenta"} /> : <GuestProfileLink active={active === "cuenta"} />}
        </div>
      </div>
      <div className={`${variant === "private" ? "hidden" : "flex"} w-full items-center gap-x-5 overflow-x-auto border-t border-black/20 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:w-auto md:justify-end md:overflow-visible md:border-t-0 md:pt-0`}>
        <Link href="/vacantes" className={`${linkClass("vacantes")} shrink-0`}>Buscar vacantes</Link>
        <Link href="/tablero" className={`${linkClass("postulaciones")} shrink-0`}>Postulaciones</Link>
        <Link href="/planes" className={`${linkClass("planes")} shrink-0`}>Planes</Link>
        <div className="hidden md:block">
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <HeaderAccount active={active === "cuenta"} /> : <GuestProfileLink active={active === "cuenta"} />}
        </div>
      </div>
    </nav>
  );
}

function GuestProfileLink({ active }: { active: boolean }) {
  return (
    <Link
      href="/login"
      aria-label="Iniciar sesión o registrarte"
      title="Iniciar sesión o registrarte"
      data-tooltip="Iniciar sesión o registrarte"
      className={`profile-trigger inline-flex size-11 items-center justify-center rounded-full border-2 bg-white transition-colors hover:border-[#e30613] hover:text-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:border-[#737373] dark:bg-[#111111] dark:hover:border-[#ff3b30] dark:hover:text-[#ff3b30] ${active ? "border-[#e30613] text-[#e30613] dark:border-[#ff3b30] dark:text-[#ff3b30]" : "border-black"}`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="size-5">
        <circle cx="12" cy="8" r="3.25" />
        <path d="M5.5 19c.7-3.1 3-4.75 6.5-4.75s5.8 1.65 6.5 4.75" />
      </svg>
    </Link>
  );
}
