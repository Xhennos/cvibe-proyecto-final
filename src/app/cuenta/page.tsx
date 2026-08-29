import type { Metadata } from "next";
import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import AccountClient from "@/components/AccountClient";

export const metadata: Metadata = {
  title: "Mi cuenta",
  description: "Gestiona tu cuenta, tu CV guardado y tus créditos en CVibe.",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const user = await currentUser();
  if (!user) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center px-6">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">Mi cuenta</p>
        <h1 className="mt-4 text-5xl font-black leading-none tracking-[-0.06em]">Entra para ver tu perfil.</h1>
        <p className="mt-5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">Aquí encontrarás tu CV guardado, tus créditos y la configuración de tu cuenta.</p>
        <Link href="/login" className="mt-8 inline-flex w-fit bg-black px-6 py-3 text-xs font-bold uppercase tracking-widest text-white hover:bg-[#e30613] dark:bg-[#f5f5f5] dark:text-[#0a0a0a]">Entrar →</Link>
      </main>
    );
  }
  return <AccountClient email={user.emailAddresses[0]?.emailAddress ?? "Cuenta autenticada"} />;
}
