import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Accede a tu perfil CVibe para recuperar tu CV y tus créditos.",
};

export default function LoginPage() {
  return <LoginForm />;
}
