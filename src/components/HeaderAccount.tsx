"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import Link from "next/link";

type HeaderAccountProps = {
  active: boolean;
};

export default function HeaderAccount({ active }: HeaderAccountProps) {
  const { isLoaded, isSignedIn } = useUser();

  if (isLoaded && isSignedIn) {
    return (
      <UserButton
        appearance={{
          elements: {
            avatarBox: `size-11 rounded-full border ${active ? "border-[#e30613]" : "border-black"} dark:border-[#737373]`,
            userPreviewMainIdentifier: "font-semibold",
            userPreviewSecondaryIdentifier: "text-neutral-500",
          },
        }}
      />
    );
  }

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
