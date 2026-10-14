"use client";

import { useState } from "react";
import Link from "next/link";
import type { Guia } from "@/lib/guia";
import styles from "./GuiaHub.module.css";

type Category = "adaptar" | "ia" | "ats" | "keywords";
type Filter = "all" | Category;
type GuideSummary = Pick<Guia, "slug" | "titulo" | "descripcion">;

const CATEGORIES: { id: Filter; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "adaptar", label: "Adaptar CV" },
  { id: "ia", label: "Escribir con IA" },
  { id: "ats", label: "Sistemas ATS" },
  { id: "keywords", label: "Palabras clave" },
];

const GUIDE_CATEGORIES: Record<string, Category> = {
  "como-adaptar-cv-a-cada-oferta": "adaptar",
  "mejorar-cv-con-ia": "ia",
  "generador-resumen-profesional-ia": "ia",
  "que-es-un-ats": "ats",
  "como-optimizar-cv-para-ats": "ats",
  "palabras-clave-ats-panama": "keywords",
  "errores-cv-descartados-por-ats": "ats",
  "ejemplo-cv-optimizado-ats": "ats",
};

const CATEGORY_LABELS: Record<Category, string> = {
  adaptar: "Adaptar tu CV",
  ia: "Escribir con IA",
  ats: "Formato y sistemas ATS",
  keywords: "Palabras clave",
};

export default function GuiaLibrary({ guides }: { guides: GuideSummary[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const visibleGuides = guides.filter((guide) => filter === "all" || GUIDE_CATEGORIES[guide.slug] === filter);

  return (
    <section aria-label="Biblioteca de guías">
      <div className={styles.toolbar}>
        <div className={styles.filters} role="group" aria-label="Filtrar guías por tema">
          {CATEGORIES.map((category) => {
            const count = category.id === "all" ? guides.length : guides.filter((guide) => GUIDE_CATEGORIES[guide.slug] === category.id).length;
            return (
              <button key={category.id} type="button" className={styles.filter} aria-pressed={filter === category.id} aria-controls="guides-grid" onClick={() => setFilter(category.id)}>
                {category.label} [{String(count).padStart(2, "0")}]
              </button>
            );
          })}
        </div>
        <span className={styles.filterStatus} role="status" aria-live="polite" aria-atomic="true">
          {visibleGuides.length} {visibleGuides.length === 1 ? "guía disponible" : "guías disponibles"}
        </span>
      </div>
      <div id="guides-grid" className={`${styles.grid} ${filter !== "all" ? styles.filteredGrid : ""}`}>
        {visibleGuides.map((guide) => {
          const index = guides.findIndex((item) => item.slug === guide.slug);
          const featured = guide.slug === "como-adaptar-cv-a-cada-oferta";
          const category = GUIDE_CATEGORIES[guide.slug] ?? "ats";
          return (
            <article key={guide.slug} className={`${styles.card} ${featured ? styles.featured : ""} ${index === guides.length - 1 ? styles.lastCard : ""}`}>
              <div className={styles.cardTop}>
                <span className={styles.badge}>{featured ? "Empieza aquí · Adaptar tu CV" : CATEGORY_LABELS[category]}</span>
                <span className={styles.ordinal} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <h2 className={styles.cardTitle}>{guide.titulo}</h2>
              <p className={styles.cardDescription}>{guide.descripcion}</p>
              {featured ? (
                <ul className={styles.checklist}>
                  {["Palabras clave", "Perfil profesional", "Logros cuantificados", "Revisión final"].map((topic) => (
                    <li key={topic}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>
                      {topic}
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className={styles.cardFooter}>
                <span>{featured ? "Guía paso a paso" : "Lectura libre"}</span>
                <Link href={`/guia/${guide.slug}`} className={styles.readLink} aria-label={`Leer guía: ${guide.titulo}`}>
                  {featured ? "Leer guía" : "Leer"}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      {visibleGuides.length === 0 ? (
        <div className={styles.empty}>
          <p>No hay guías en esta categoría.</p>
          <button type="button" className={styles.filter} onClick={() => setFilter("all")}>Ver todas las guías</button>
        </div>
      ) : null}
    </section>
  );
}
