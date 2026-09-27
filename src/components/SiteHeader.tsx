"use client";

import { useState } from "react";
import Link from "next/link";
import HeaderAccount from "@/components/HeaderAccount";

type ActivePage = "vacantes" | "postulaciones" | "planes" | "guia" | "cuenta" | "optimizar";

const NAV_ITEMS = [
  { href: "/", label: "Optimizar CV", active: "optimizar" },
  { href: "/vacantes", label: "Buscar vacantes", active: "vacantes" },
  { href: "/tablero", label: "Postulaciones", active: "postulaciones" },
  { href: "/guia", label: "Guías ATS", active: "guia" },
] as const;

export default function SiteHeader({ active }: { active?: ActivePage }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function navClass(isActive: boolean) {
    return `border-b-2 py-5 transition-colors ${isActive ? "border-accent text-content" : "border-transparent hover:border-ui-border-strong hover:text-content"}`;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-ui-border bg-surface text-content">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-12">
        <div className="flex items-center gap-8">
          <Link href="/" className="group flex items-center gap-2 text-xl font-extrabold uppercase tracking-tighter">
            <span className="inline-block h-3 w-3 bg-accent transition-transform group-hover:scale-110" />
            <span className="tracking-tight">CVIBE</span>
          </Link>
          <nav aria-label="Navegación principal" className="hidden items-center gap-4 text-sm font-semibold text-content-muted lg:flex">
            {NAV_ITEMS.map((item) => (
              <Link key={item.href} href={item.href} aria-current={active === item.active ? "page" : undefined} className={navClass(active === item.active)}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <Link href="/planes" className="group hidden min-h-11 items-center gap-2 border border-accent bg-accent px-3.5 text-sm font-bold text-on-accent transition-colors hover:bg-content sm:inline-flex">
            <span className="size-1.5 bg-current transition-transform group-hover:scale-125" />
            Mejorar plan
          </Link>
          <HeaderAccount active={active === "cuenta"} />
          <button type="button" aria-expanded={menuOpen} aria-controls="mobile-primary-navigation" aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"} onClick={() => setMenuOpen((open) => !open)} className="flex size-11 items-center justify-center border border-ui-border text-content lg:hidden">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="size-5"><path d={menuOpen ? "m6 6 12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} /></svg>
          </button>
        </div>
      </div>
      <nav id="mobile-primary-navigation" aria-label="Navegación móvil" hidden={!menuOpen} className={`${menuOpen ? "grid" : "hidden"} border-t border-ui-border px-4 py-2 lg:hidden`}>
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} aria-current={active === item.active ? "page" : undefined} onClick={() => setMenuOpen(false)} className={`min-h-11 border-b border-ui-border py-3 text-sm font-semibold ${active === item.active ? "text-accent" : "text-content-muted"}`}>
              {item.label}
            </Link>
          ))}
          <Link href="/planes" onClick={() => setMenuOpen(false)} className="mt-2 flex min-h-11 items-center gap-2 bg-accent px-3 text-sm font-bold text-on-accent"><span className="size-1.5 bg-current" />Mejorar plan</Link>
      </nav>
    </header>
  );
}
