import type { Metadata } from "next";
import TableroClient from "@/components/TableroClient";

export const metadata: Metadata = {
  title: "Mi embudo de contratación",
  description:
    "Tablero Kanban para seguir tus ofertas: Guardado, CV Optimizado, Postulado, Entrevista y Rechazado. Arrastra y suelta. Se guarda en tu navegador.",
  robots: { index: true, follow: true },
};

export default function TableroPage() {
  return <TableroClient />;
}