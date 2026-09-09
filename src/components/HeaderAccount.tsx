"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import Link from "next/link";

type HeaderAccountProps = {
  active: boolean;
};

const baseClass = "relative -mx-2 inline-flex min-h-11 items-center px-2 transition-colors hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2";

export default function HeaderAccount({ active }: HeaderAccountProps) {
  const activeClass = active ? "text-[#e30613] after:absolute after:bottom-1 after:left-2 after:right-2 after:h-0.5 after:bg-[#e30613]" : "";
  const { isLoaded, isSignedIn } = useUser();

  if (isLoaded && isSignedIn) {
    return (
        <div className="flex items-center gap-1">
          <Link href="/cuenta" className={`${baseClass} ${activeClass} gap-2`} title="Mi perfil">
            Mi perfil
          </Link>
          <UserButton
            appearance={{
              elements: {
                avatarBox: "size-8 rounded-full border border-black dark:border-[#737373]",
                userButtonPopoverCard: "rounded-none border border-black bg-white shadow-[8px_8px_0_#e30613] dark:border-[#737373] dark:bg-[#111111] dark:shadow-[8px_8px_0_#7f1d1d]",
                userPreviewMainIdentifier: "font-semibold",
                userPreviewSecondaryIdentifier: "text-neutral-500",
              },
            }}
          />
        </div>
    );
  }

  return (
        <Link href="/login" className={`${baseClass} ${activeClass} gap-2`} title="Entrar a mi perfil">
          Mi perfil
          <span className="inline-flex size-8 items-center justify-center rounded-full border border-black bg-white dark:border-[#737373] dark:bg-[#111111]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="size-4">
              <circle cx="12" cy="8" r="3.25" />
              <path d="M5.5 19c.7-3.1 3-4.75 6.5-4.75s5.8 1.65 6.5 4.75" />
            </svg>
          </span>
        </Link>
  );
}
