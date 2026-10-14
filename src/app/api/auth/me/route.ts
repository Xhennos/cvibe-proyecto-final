import { getClerkIdentity } from "@/lib/clerk";

export async function GET() {
  try {
    const user = await getClerkIdentity();
    return Response.json(user ? { authenticated: true, email: user.email } : { authenticated: false });
  } catch {
    return Response.json({ error: "No se pudo verificar tu sesión" }, { status: 503 });
  }
}
