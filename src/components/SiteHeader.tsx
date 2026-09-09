import Link from "next/link";
import Image from "next/image";
import HeaderAccount from "@/components/HeaderAccount";

type ActivePage = "vacantes" | "postulaciones" | "planes" | "guia" | "cuenta";

export default function SiteHeader({ active }: { active?: ActivePage }) {
  const linkClass = (page: ActivePage) => `relative -mx-2 inline-flex min-h-11 items-center px-2 transition-colors hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2 ${active === page ? "text-[#e30613] after:absolute after:bottom-1 after:left-2 after:right-2 after:h-0.5 after:bg-[#e30613] motion-safe:after:transition-transform" : ""}`;

  return (
    <nav className="site-header relative isolate sticky top-0 z-40 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 overflow-hidden border-b border-black bg-[var(--background)] py-3 text-[11px] font-semibold uppercase tracking-widest dark:border-[#333]">
      <span aria-hidden="true" className="brand-halo absolute left-[42%] top-[-5rem] -z-10 size-36 rounded-full bg-[#e30613]/10 blur-3xl dark:bg-[#ff3b30]/15" />
      <Link href="/" className="-mx-2 inline-flex min-h-11 items-center gap-2 px-2 focus-visible:underline focus-visible:decoration-2">
        <Image src="/brand/cvibe-symbol.svg" alt="" width={24} height={24} className="size-6" priority />
        <span className="text-[#e30613]">CVibe</span>
      </Link>
      <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-1">
        <Link href="/vacantes" className={linkClass("vacantes")}>Buscar vacantes</Link>
        <Link href="/tablero" className={linkClass("postulaciones")}>Postulaciones</Link>
        <Link href="/planes" className={linkClass("planes")}>Planes</Link>
        {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <HeaderAccount active={active === "cuenta"} /> : <Link href="/login" className={linkClass("cuenta")}>Mi perfil</Link>}
      </div>
    </nav>
  );
}
