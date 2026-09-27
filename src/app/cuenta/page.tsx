import type { Metadata } from "next";
import { currentUser } from "@clerk/nextjs/server";
import AccountClient from "@/components/AccountClient";

export const metadata: Metadata = {
  title: "Mi cuenta",
  description: "Gestiona tu cuenta, tu CV guardado y tus créditos en CVibe.",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const user = await currentUser();
  const email = user?.emailAddresses[0]?.emailAddress ?? "Perfil local";

  return <AccountClient email={email} authenticated={Boolean(user)} />;
}
