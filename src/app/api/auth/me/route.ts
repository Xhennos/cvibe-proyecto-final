import { getClerkIdentity } from "@/lib/clerk";

export async function GET() {
  const user = await getClerkIdentity();
  return Response.json(user ? { authenticated: true, email: user.email } : { authenticated: false });
}
