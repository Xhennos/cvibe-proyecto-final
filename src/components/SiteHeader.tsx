"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useEffect, useState } from "react";

type ActivePage = "vacantes" | "embudo" | "planes" | "guia" | "cuenta";

export default function SiteHeader({ active }: { active?: ActivePage }) {
  const [email, setEmail] = useState<string | null>(null);
  const [authResolved, setAuthResolved] = useState(!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data: { authenticated?: boolean; email?: string }) => {
        if (data.authenticated && data.email) setEmail(data.email);
      })
      .finally(() => setAuthResolved(true))
      .catch(() => {});
  }, []);

  const linkClass = (page: ActivePage) => `relative -mx-2 inline-flex min-h-11 items-center px-2 transition-colors hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2 ${active === page ? "text-[#e30613] after:absolute after:bottom-1 after:left-2 after:right-2 after:h-0.5 after:bg-[#e30613] motion-safe:after:transition-transform" : ""}`;

  return (
    <nav className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-black bg-[var(--background)] py-3 text-[11px] font-semibold uppercase tracking-widest dark:border-[#333]">
      <Link href="/" className="-mx-2 inline-flex min-h-11 items-center px-2 text-[#e30613] focus-visible:underline focus-visible:decoration-2">
        CVibe
      </Link>
      <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-1">
        <Link href="/vacantes" className={linkClass("vacantes")}>Buscar vacantes</Link>
        <Link href="/tablero" className={linkClass("embudo")}>Mi embudo</Link>
        <Link href="/planes" className={linkClass("planes")}>Planes</Link>
        <div className="flex items-center gap-1">
          <Link href="/cuenta" className={linkClass("cuenta")} title={email ?? "Mi perfil"}>Mi perfil</Link>
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && (
            <span className={`inline-flex size-7 items-center justify-center rounded-full border border-black bg-white p-0.5 dark:border-[#737373] dark:bg-[#111111] ${!authResolved || !email ? "invisible" : ""}`}>
              {email && (
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: "size-5",
                      userButtonPopoverCard: "rounded-none border border-black shadow-xl dark:border-[#737373] dark:bg-[#111111]",
                    },
                  }}
                />
              )}
            </span>
          )}
        </div>
      </div>
    </nav>
  );
}
