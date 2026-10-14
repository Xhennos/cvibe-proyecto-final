import type { Metadata } from "next";
import Link from "next/link";
import VacantesClient from "@/components/VacantesClient";
import { getAllOfertas } from "@/lib/data";
import styles from "@/components/VacantesClient.module.css";

export const metadata: Metadata = {
  title: "Buscar vacantes para tu CV",
  description:
    "La IA compara tu CV con las ofertas activas en Panamá y te muestra las más afines con un score de compatibilidad. Busca vacantes gratis y guárdalas para darles seguimiento.",
  robots: { index: true, follow: true },
};

export default function VacantesPage() {
  const ofertas = getAllOfertas().slice(0, 12);
  return (
    <VacantesClient>
      <section className={styles.market} aria-labelledby="market-title">
        <div className={styles.marketHeader}>
          <p className={styles.marketEyebrow}>{"// Registro de mercado"} <span className={styles.count}>{ofertas.length} ofertas de muestra</span></p>
          <h2 id="market-title" className={styles.heading}>Ofertas de empleo activas en Panamá</h2>
        </div>
        <ul className={styles.offerGrid}>
          {ofertas.map((o, index) => (
            <li key={o.slug} className={styles.offerItem}>
              <Link href={`/ofertas/${o.slug}`} className={styles.offerCard}>
                <div className={styles.offerContent}>
                  <div className={styles.offerTop}><span>[VAC-{String(index + 1).padStart(2, "0")}]</span>{o.contrato && <span className={styles.chip}>{o.contrato}</span>}</div>
                  <h3>{o.titulo}</h3>
                  <p className={styles.company}>{o.empresa}</p>
                </div>
                <div className={styles.offerFooter}>
                  <span className={styles.location}>{o.ubicacion}</span>
                  <span className={styles.detail}>{index === 11 ? "Ver detalle" : [0, 1, 5, 6].includes(index) ? "Ver requisitos" : ""}<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg></span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <div className={styles.cta}>
          <div><p className={styles.eyebrow}><span className={styles.square} />Paso siguiente en tu candidatura</p><h2>¿Encontraste una vacante relevante? Adapta tu CV</h2><p className={styles.ctaDescription}>Destaca la experiencia y las habilidades que responden a los requisitos de la oferta antes de enviar tu postulación.</p></div>
          <Link href="/#optimizador" className={styles.primary}>Optimiza tu CV →</Link>
        </div>
      </section>
    </VacantesClient>
  );
}
