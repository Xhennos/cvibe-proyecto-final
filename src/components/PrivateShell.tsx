import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";

type PrivatePage = "inicio" | "vacantes" | "postulaciones" | "cuenta" | "planes";

const links: { href: string; label: string; page: PrivatePage }[] = [
  { href: "/", label: "Inicio", page: "inicio" },
  { href: "/vacantes", label: "Buscar vacantes", page: "vacantes" },
  { href: "/tablero", label: "Mis postulaciones", page: "postulaciones" },
  { href: "/cuenta", label: "Mi cuenta", page: "cuenta" },
  { href: "/planes", label: "Planes", page: "planes" },
];

export default function PrivateShell({ active, children }: { active: PrivatePage; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6">
      <SiteHeader active={active === "inicio" ? undefined : active} variant="private" />
      <div className="grid min-w-0 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <aside className="hidden lg:block">
          <nav aria-label="Navegación privada" className="sticky top-6 border-r border-black py-8 pr-6 dark:border-[#333]">
            <ul className="space-y-1">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active === link.page ? "page" : undefined}
                    className={`flex min-h-11 items-center border-l-2 px-3 text-xs font-bold uppercase tracking-widest transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e30613] ${active === link.page ? "border-[#e30613] text-[#e30613]" : "border-transparent hover:border-black hover:text-[#e30613] dark:hover:border-[#f5f5f5]"}`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <nav aria-label="Navegación privada" className="-mx-4 flex min-w-0 gap-1 overflow-x-auto border-b border-black px-4 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:hidden dark:border-[#333]">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active === link.page ? "page" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center whitespace-nowrap border-b-2 px-3 text-[11px] font-bold uppercase tracking-widest transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e30613] ${active === link.page ? "border-[#e30613] text-[#e30613]" : "border-transparent hover:border-black hover:text-[#e30613] dark:hover:border-[#f5f5f5]"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
