export type Oferta = {
  slug: string;
  titulo: string;
  empresa: string;
  ubicacion: string;
  seniority: string;
  resumen: string;
  requisitos: string[];
  url?: string;
  portal?: string;
  salario?: string;
  contrato?: string;
  publicada?: string;
  empresa_url?: string;
  actualizada?: string;
};

export const OFERTAS: Oferta[] = [
  {
    slug: "backend-engineer-python",
    titulo: "Backend Engineer (Python)",
    empresa: "Nube Corp",
    ubicacion: "Remoto",
    seniority: "Mid",
    resumen:
      "Buscamos un Backend Engineer para construir y escalar APIs en Python. Trabajarás con Docker, Kubernetes y PostgreSQL, y colaborarás con el equipo en sprints ágiles.",
    requisitos: ["Python", "Docker", "Kubernetes", "PostgreSQL", "APIs REST", "Scrum"],
  },
  {
    slug: "frontend-engineer-react",
    titulo: "Frontend Engineer (React)",
    empresa: "Pixel Studio",
    ubicacion: "Ciudad de Panamá",
    seniority: "Junior/Mid",
    resumen:
      "Únete al equipo de producto de Pixel Studio. Desarrollarás interfaces con React y TypeScript, con foco en accesibilidad, rendimiento y diseño de sistemas de componentes.",
    requisitos: ["React", "TypeScript", "CSS", "HTML semántico", "Testing", "Git"],
  },
  {
    slug: "data-analyst-sql",
    titulo: "Data Analyst",
    empresa: "Metrics Labs",
    ubicacion: "Híbrido",
    seniority: "Mid",
    resumen:
      "Convertirás datos en decisiones: dashboards, métricas de producto y reporting. Se valora experiencia con SQL, Looker Studio y pensamiento estadístico.",
    requisitos: ["SQL", "Looker Studio", "Excel avanzado", "Estadística", "Dashboards", "Storytelling con datos"],
  },
];

export function getOferta(slug: string): Oferta | undefined {
  return OFERTAS.find((o) => o.slug === slug);
}

export function formatOferta(o: Oferta): string {
  return `${o.titulo} — ${o.empresa} (${o.ubicacion}). ${o.resumen} Requisitos: ${o.requisitos.join(", ")}.`;
}
