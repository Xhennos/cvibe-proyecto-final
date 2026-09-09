import type { Metadata } from "next";
import TableroClient from "@/components/TableroClient";

export const metadata: Metadata = {
  title: "Seguimiento de postulaciones",
  description:
    "Organiza tus postulaciones: Guardado, CV Optimizado, Postulado, Entrevista y Rechazado. Se guarda en tu navegador.",
  robots: { index: false, follow: false },
};

export default function TableroPage() {
  return <TableroClient />;
}
