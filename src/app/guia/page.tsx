import type { Metadata } from "next";
import Link from "next/link";
import { GUIAS } from "@/lib/guia";
import { getSiteUrl } from "@/lib/site";
import { breadcrumbJsonLd } from "@/lib/seo";
import SiteHeader from "@/components/SiteHeader";
import GuiaLibrary from "@/components/GuiaLibrary";
import styles from "@/components/GuiaHub.module.css";

export const metadata: Metadata = {
  title: "Guías para adaptar tu CV a cada oferta y conseguir entrevistas",
  description:
    "Aprende a adaptar tu hoja de vida a cada vacante, las palabras clave que buscan los reclutadores y los errores que descartan tu currículum antes de llegar a un humano.",
  alternates: { canonical: "/guia" },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: "/guia",
    title: "Guías para adaptar tu CV a cada puesto",
    description:
      "Adapta tu CV a cada oferta: palabras clave, errores de descarte y casos reales.",
  },
  twitter: {
    card: "summary",
    title: "Guías para adaptar tu CV a cada puesto",
    description:
      "Adapta tu CV a cada oferta, evita los descartes y consigue más entrevistas.",
  },
};

export default function GuiaIndex() {
  const url = `${getSiteUrl()}/guia`;
  const year = new Date().getFullYear();
  const updated = GUIAS.map((guide) => guide.updated).sort().at(-1);
  const recommendations = [
    { label: "01 // Estructura", title: "Tablas y columnas complejas", text: "Las columnas y tablas pueden alterar el orden del texto al extraerlo. Revisa que fechas, cargos y descripciones conserven un orden legible.", icon: "M3 4h18v16H3zM9 4v16M15 4v16" },
    { label: "02 // Habilidades", title: "Habilidades implícitas", text: "Nombra tus habilidades reales usando los términos pertinentes del aviso. Relaciónalas con tu experiencia y tus logros, sin inventar conocimientos.", icon: "m3 16 5-12 5 12M5 12h6m4 5 3 3 5-7" },
    { label: "03 // Formato", title: "PDF con texto seleccionable", text: "Comprueba que el texto del archivo se pueda seleccionar y copiar. Los documentos escaneados necesitan una extracción apropiada antes de revisar su contenido.", icon: "M14 2H5v20h14V7zm0 0v5h5M8 12h8M8 16h8" },
  ];

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Inicio", url: getSiteUrl() },
              { name: "Guías", url },
            ])
          ),
        }}
      />
      <SiteHeader active="guia" />
      <main className={styles.container}>
        <section className={styles.hero} aria-labelledby="guides-heading">
          <div className={styles.topline}>
            <div className={styles.eyebrow}>
              <span className={styles.square} aria-hidden="true" />
              <span>Guías ATS // Recursos editoriales</span>
            </div>
            <div className={styles.catalog}>
              <span>Lectura libre</span>
              <span className={styles.count}>{GUIAS.length} artículos</span>
            </div>
          </div>
          <div className={styles.heroGrid}>
            <div className={styles.intro}>
              <h1 id="guides-heading" className={styles.heroTitle}>Un CV para cada oferta.</h1>
              <p className={styles.heroDescription}>
                Aprende a adaptar tu experiencia, usar las palabras clave de cada
                vacante y presentar un CV claro para los sistemas ATS y las
                personas que reclutan.
              </p>
            </div>
            <aside className={styles.method} aria-labelledby="method-heading">
              <div className={styles.methodTop}>
                <h2 id="method-heading">Metodología ATS</h2>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 5h16M4 12h16M4 19h10" /></svg>
              </div>
              <p>Palabras clave, experiencia relevante y una estructura clara para presentar tu CV a los sistemas ATS y a las personas que reclutan.</p>
              <div className={styles.methodFooter}>
                <span>Guías de CV y postulaciones</span>
                {updated ? <span>Actualizado <time dateTime={updated}>{updated.slice(0, 4)}</time></span> : null}
              </div>
            </aside>
          </div>
        </section>
        <GuiaLibrary guides={GUIAS.map(({ slug, titulo, descripcion }) => ({ slug, titulo, descripcion }))} />
        <section className={styles.standards} aria-labelledby="standards-heading">
          <div className={styles.standardsTop}>
            <div>
              <p className={styles.sectionLabel}>Recomendaciones de formato</p>
              <h2 id="standards-heading" className={styles.sectionTitle}>Qué conviene revisar en tu CV</h2>
            </div>
            <span className={styles.mono}>Revisión de estructura y formato</span>
          </div>
          <div className={styles.recommendations}>
            {recommendations.map((item) => (
              <div key={item.label} className={styles.recommendation}>
                <div className={styles.recommendationTop}>
                  <span>{item.label}</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d={item.icon} /></svg>
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </section>
        <section className={styles.cta} aria-labelledby="cta-heading">
          <div className={styles.ctaContent}>
            <div className={styles.ctaLabels}>
              <p className={styles.sectionLabel}>Siguiente paso</p>
              <span aria-hidden="true">/</span>
              <span>Acceso gratuito inicial</span>
            </div>
            <h2 id="cta-heading" className={styles.sectionTitle}>Aplica la guía a tu próxima vacante.</h2>
            <p className={styles.ctaDescription}>
              Pega tu CV y la oferta para revisar la afinidad y los cambios
              propuestos. Tu perfil se guarda automáticamente y puedes
              eliminarlo desde tu cuenta cuando quieras.
            </p>
            <div className={styles.ctaActions}>
              <Link href="/#optimizador" className={styles.primary}>
                Optimizar mi CV
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>
              </Link>
              <span>Sin tarjeta de crédito</span>
            </div>
          </div>
        </section>
        <div className={styles.legal}>
          <span>CVibe · Guías para preparar cada postulación</span>
          <span>Recursos editoriales // {year}</span>
        </div>
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}><span className={styles.square} aria-hidden="true" /><span>© {year} CVibe · Un CV para cada oferta</span></div>
          <nav aria-label="Navegación al pie de página">
            <Link href="/guia" aria-current="page">Guías ATS</Link>
            <Link href="/planes">Planes</Link>
            <Link href="/cuenta">Cuenta</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
