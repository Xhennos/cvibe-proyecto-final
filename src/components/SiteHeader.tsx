import Link from "next/link";
import Image from "next/image";
import HeaderAccount from "@/components/HeaderAccount";

type ActivePage = "vacantes" | "postulaciones" | "planes" | "guia" | "cuenta";

export default function SiteHeader({ active }: { active?: ActivePage }) {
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
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <HeaderAccount active={active === "cuenta"} /> : <Link href="/login" className={linkClass("cuenta")}>Mi perfil</Link>}
        </div>
      </div>
      <div className="flex w-full items-center gap-x-5 overflow-x-auto border-t border-black/20 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:w-auto md:justify-end md:overflow-visible md:border-t-0 md:pt-0">
        <Link href="/vacantes" className={`${linkClass("vacantes")} shrink-0`}>Buscar vacantes</Link>
        <Link href="/tablero" className={`${linkClass("postulaciones")} shrink-0`}>Postulaciones</Link>
        <Link href="/planes" className={`${linkClass("planes")} shrink-0`}>Planes</Link>
        <div className="hidden md:block">
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <HeaderAccount active={active === "cuenta"} /> : <Link href="/login" className={linkClass("cuenta")}>Mi perfil</Link>}
        </div>
      </div>
    </nav>
  );
}
