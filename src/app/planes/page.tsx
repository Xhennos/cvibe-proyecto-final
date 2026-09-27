import type { Metadata } from "next";
import PlanesClient from "@/components/PlanesClient";

export const metadata: Metadata = {
  title: "Planes y beneficios",
  description:
    "Empieza gratis con 5 optimizaciones. Paquetes de pago único desde $5 y suscripción mensual, con créditos, PDF y carta de presentación según el plan.",
  robots: { index: true, follow: true },
};

export default function PlanesPage() {
  return <PlanesClient />;
}
