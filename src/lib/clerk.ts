import { auth, currentUser } from "@clerk/nextjs/server";

export async function getClerkIdentity(): Promise<{ id: string; email: string } | null> {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && !process.env.CLERK_SECRET_KEY) return null;
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) throw new Error("Identidad no disponible");
  try {
    const { userId } = await auth();
    if (!userId) return null;
    const user = await currentUser();
    if (!user || user.id !== userId) throw new Error("Identidad no disponible");
    const email = user.emailAddresses.find((address) => address.id === user.primaryEmailAddressId && address.verification?.status === "verified")?.emailAddress ?? "";
    return { id: userId, email };
  } catch {
    throw new Error("Identidad no disponible");
  }
}
