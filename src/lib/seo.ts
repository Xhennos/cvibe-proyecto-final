import type { Oferta } from "@/lib/ofertas";
import type { Guia } from "@/lib/guia";

const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://ats-cv-optimizer.vercel.app";

export const siteFaqItems: { q: string; a: string }[] = [
  {
    q: "¿Qué es un ATS?",
    a: "Un Applicant Tracking System es el software que filtra currículums antes de llegar a un humano: analiza palabras clave, formato y coincidencia con la vacante.",
  },
  {
    q: "¿Optimizar mi CV cambia mi experiencia real?",
    a: "No. La IA reformula tus logros existentes con el lenguaje y las palabras clave de la vacante. Nunca inventa tecnologías o puestos que no estén en tu CV.",
  },
  {
    q: "¿Es gratis?",
    a: "Sí: 5 optimizaciones gratuitas sin cuentas ni tarjetas. Para más, elige un plan desde $5.",
  },
  {
    q: "¿Funciona para LinkedIn?",
    a: "Sí: puedes pegar la URL de una vacante de LinkedIn y la herramienta extrae la descripción automáticamente.",
  },
];

export function orgJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ATS CV Optimizer",
    url: SITE_URL,
    description:
      "Optimizador de CV para sistemas ATS con IA: score de afinidad, changelog de cambios y PDF descargable.",
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "ATS CV Optimizer",
    url: SITE_URL,
    description:
      "Optimiza tu CV para pasar filtros ATS. Score de afinidad, CV reescrito con palabras clave y PDF listo para enviar.",
    inLanguage: "es",
  };
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: i.a,
      },
    })),
  };
}

function employmentType(contrato?: string): string | undefined {
  const c = (contrato ?? "").toLowerCase();
  if (c.includes("término") || c.includes("plazo") || c.includes("obra")) return "CONTRACTOR";
  if (c.includes("medio tiempo") || c.includes("part time") || c.includes("media jornada")) return "PART_TIME";
  if (c.includes("práct")) return "INTERN";
  if (c.includes("indefinido") || c.includes("tiempo completo") || c.includes("full")) return "FULL_TIME";
  return undefined;
}

function jobLocationType(ubicacion: string): string {
  const u = ubicacion.toLowerCase();
  if (u.includes("remoto")) return "TELECOMMUTE";
  if (u.includes("hibri") || u.includes("híbr")) return "Mixed";
  return "TELECOMMUTE";
}

export function jobPostingJsonLd(o: Oferta) {
  const org: Record<string, unknown> = {
    "@type": "Organization",
    name: o.empresa,
  };
  if (o.empresa_url) org.url = o.empresa_url;

  const json: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: o.titulo,
    description: o.resumen,
    datePosted: o.publicada ?? new Date().toISOString(),
    hiringOrganization: org,
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: o.ubicacion,
        addressCountry: "PA",
      },
    },
    jobLocationType: jobLocationType(o.ubicacion),
    validForRecruitment: true,
  };
  const emp = employmentType(o.contrato);
  if (emp) json.employmentType = emp;
  if (o.requisitos.length > 0) json.skills = o.requisitos.join(", ");
  if (o.url) json.directApply = o.url;
  return json;
}

export function articleJsonLd(g: Guia) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.titulo,
    description: g.descripcion,
    url: `${SITE_URL}/guia/${g.slug}`,
    datePublished: g.fecha,
    dateModified: g.updated,
    inLanguage: "es",
    author: {
      "@type": "Organization",
      name: "ATS CV Optimizer",
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: "ATS CV Optimizer",
      url: SITE_URL,
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((i, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: i.name,
      item: i.url,
    })),
  };
}