import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Accede a tu perfil CVibe para recuperar tu CV y tus créditos.",
};

export default function LoginPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-6 py-8">
        <Link href="/" className="inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-widest hover:text-[#b0000a] focus-visible:outline-2 focus-visible:outline-[#e30613]">
          CVibe
        </Link>
        <section className="my-auto border-t-2 border-black pt-8 dark:border-[#737373]">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#b0000a] dark:text-[#ff3b30]">Tu perfil</p>
          <h1 className="mt-4 text-4xl font-bold leading-none tracking-tighter">Acceso en preparación.</h1>
          <p className="mt-4 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">El acceso estará disponible cuando terminemos de configurar la cuenta.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <SignIn
        routing="hash"
        appearance={{
          variables: {
            colorPrimary: "#E30613",
            fontFamily: "var(--font-inter)",
            borderRadius: "0px",
          },
          elements: {
            card: "border border-black shadow-none dark:border-[#737373] dark:bg-[#111111]",
            headerTitle: "tracking-tight",
            formButtonPrimary: "bg-black hover:bg-[#E30613] dark:bg-[#f5f5f5] dark:text-[#0a0a0a]",
            footerActionLink: "text-[#b0000a] dark:text-[#ff3b30]",
          },
        }}
      />
    </main>
  );
}
