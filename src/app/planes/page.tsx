import type { Metadata } from "next";
import PlanesClient from "@/components/PlanesClient";

export const metadata: Metadata = {
  title: "Planes y beneficios",
  description:
    "Empieza gratis con 5 optimizaciones. Planes desde $5: créditos permanentes, PDF desbloqueado y carta de presentación IA. Pago único con Stripe.",
  robots: { index: true, follow: true },
};

export default function PlanesPage() {
  return <PlanesClient />;
}