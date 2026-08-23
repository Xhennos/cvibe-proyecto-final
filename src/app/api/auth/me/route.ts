import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request);
  return Response.json(user ? { authenticated: true, email: user.email } : { authenticated: false });
}
