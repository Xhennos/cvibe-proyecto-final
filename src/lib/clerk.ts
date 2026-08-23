import { auth, currentUser } from "@clerk/nextjs/server";

export async function getClerkIdentity(): Promise<{ id: string; email: string } | null> {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) return null;
  try {
    const { userId } = await auth();
    if (!userId) return null;
    const user = await currentUser();
    const email = user?.emailAddresses[0]?.emailAddress ?? "";
    return { id: userId, email };
  } catch {
    return null;
  }
}
