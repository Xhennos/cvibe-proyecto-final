import type { Metadata } from "next";
import VacantesClient from "@/components/VacantesClient";

export const metadata: Metadata = {
  title: "Buscar vacantes para tu CV",
  description:
    "La IA compara tu CV con las ofertas activas en Panamá y te muestra las más afines con un score de compatibilidad. Busca vacantes gratis y llévalas a tu embudo.",
  robots: { index: true, follow: true },
};

export default function VacantesPage() {
  return <VacantesClient />;
}