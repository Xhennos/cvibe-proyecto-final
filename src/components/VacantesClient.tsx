"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import CvUploadButton from "@/components/CvUploadButton";
import SiteHeader from "@/components/SiteHeader";
import { useKanban } from "@/hooks/useKanban";
import type { OfertaRow } from "@/lib/matchTypes";
import styles from "./VacantesClient.module.css";

function Icon({ kind }: { kind: "text" | "upload" | "search" | "lock" }) {
  const paths = {
    text: "M4 5h10M4 10h8M4 15h5m4 4 7-7 3 3-7 7h-3v-3Z",
    upload: "M12 16V4m-4 4 4-4 4 4M4 15v5h16v-5",
    search: "M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
    lock: "M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5V10Z",
  };
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[kind]} /></svg>;
}

export default function VacantesClient({ children }: { children: ReactNode }) {
  const kanban = useKanban();
  const [cvText, setCvText] = useState("");
  const [results, setResults] = useState<OfertaRow[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [tracked, setTracked] = useState<Set<string>>(new Set());
  const [inputMode, setInputMode] = useState<"text" | "pdf">("text");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  async function handleMatch() {
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_cv_text: cvText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error desconocido");
      setResults(data.ofertas);
      setTracked(new Set());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  function handleTrack(o: OfertaRow) {
    if (tracked.has(o.id)) return;
    const created = kanban.addItem({
      titulo: o.titulo,
      empresa: o.empresa,
      slug: o.slug,
      affinity: o.affinity,
    });
    if (created) setTracked((prev) => new Set(prev).add(o.id));
  }

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") next = 1 - index;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = 1;
    else return;
    event.preventDefault();
    setInputMode(next === 0 ? "text" : "pdf");
    tabRefs.current[next]?.focus();
  }

  return (
    <div className={styles.page}>
      <SiteHeader active="vacantes" />
      <main className={styles.container}>
        <section className={styles.hero} aria-labelledby="vacantes-title">
          <div className={styles.intro}>
            <div className={styles.topline}>
              <p className={styles.eyebrow}><span className={styles.square} />[Explorador de vacantes]</p>
              <p className={styles.mode}>Modo: afinidad orientativa</p>
            </div>
            <h1 id="vacantes-title" className={styles.heading}>Busca vacantes para tu CV</h1>
            <p className={styles.description}>CVibe compara tu currículum con ofertas laborales mediante embeddings y coincidencias de habilidades. La afinidad es orientativa: no constituye una probabilidad de contratación ni garantiza entrevistas de empleo.</p>
          </div>
          <section className={styles.console} aria-label="Búsqueda de vacantes" aria-busy={loading}>
            <div className={styles.consoleHeader}>
              <div role="tablist" aria-label="Cómo introducir tu CV" className={styles.tabs}>
                {(["text", "pdf"] as const).map((mode, index) => (
                  <button key={mode} ref={(element) => { tabRefs.current[index] = element; }} type="button" role="tab" id={`vacantes-tab-${mode}`} aria-controls={`vacantes-panel-${mode}`} aria-selected={inputMode === mode} tabIndex={inputMode === mode ? 0 : -1} onClick={() => setInputMode(mode)} onKeyDown={(event) => handleTabKey(event, index)} className={styles.tab}>
                    <Icon kind={mode === "text" ? "text" : "upload"} />{mode === "text" ? "Pegar texto del CV" : "Subir PDF / DOCX"}
                  </button>
                ))}
              </div>
              <span className={styles.aux}>Catálogo de Panamá</span>
            </div>
            <div role="tabpanel" id="vacantes-panel-text" aria-labelledby="vacantes-tab-text" tabIndex={0} hidden={inputMode !== "text"}>
              <div className={styles.inputHeader}>
                <label htmlFor="match-cv"># Contenido del currículum</label>
                <span className={styles.aux}>{cvText.length.toLocaleString("es-PA")} caracteres</span>
              </div>
              <textarea id="match-cv" value={cvText} onChange={(event) => setCvText(event.target.value)} rows={7} aria-label="Contenido de tu CV" placeholder="Pega el contenido plano de tu currículum vitae..." className={styles.textarea} />
            </div>
            <div role="tabpanel" id="vacantes-panel-pdf" aria-labelledby="vacantes-tab-pdf" tabIndex={0} hidden={inputMode !== "pdf"}>
              <p className={styles.inputHeader}># Archivo de currículum (.PDF / .DOCX)</p>
              <div className={styles.upload}>
                <Icon kind="upload" />
                <CvUploadButton onText={(text) => { setCvText(text); setInputMode("text"); }} onError={setPdfError} />
              </div>
              <p className={styles.extractionHint}>Revisa el texto extraído antes de buscar. Las columnas, tablas o páginas escaneadas pueden extraerse incompletas; no usamos OCR.</p>
            </div>
            {pdfError && <p role="alert" className={styles.error}>{pdfError}</p>}
            <div className={styles.consoleFooter}>
              <p className={styles.privacy}><Icon kind="lock" /><span>Al buscar, el texto se envía al servicio de IA para calcular coincidencias. El optimizador guarda tu perfil automáticamente; puedes borrar ese perfil desde <Link href="/cuenta">Cuenta</Link>.</span></p>
              <button type="button" onClick={handleMatch} disabled={cvText.trim().length < 20 || loading} className={styles.search}><Icon kind="search" />{loading ? "Buscando..." : "Buscar coincidencias"}</button>
            </div>
            {loading && <p role="status" className={styles.loading}><span className={styles.spinner} />Comparando tu CV con las vacantes. El tiempo de respuesta puede variar.</p>}
            {error && <p role="alert" className={styles.error}>{error}</p>}
          </section>
          {results && results.length > 0 && (
            <section className={styles.results} aria-label="Resultados de la búsqueda">
              <div className={styles.resultsHeader} role="status"><h2>{results.length} {results.length === 1 ? "oferta compatible" : "ofertas compatibles"}</h2><p className={styles.aux}>Afinidad orientativa · embeddings + habilidades</p></div>
              <div className={styles.resultList}>
                {results.map((o) => (
                  <article key={o.id} className={styles.resultCard}>
                    <div className={styles.resultTop}><p>{o.empresa}</p><span className={styles.score}>{Math.round(o.affinity ?? 0)}% afinidad estimada</span></div>
                    <div className={styles.resultBody}>
                      <div><h3>{o.titulo}</h3><p className={styles.resultLocation}>{o.ubicacion}{o.salario && <span className={styles.salary}> · {o.salario}</span>}</p>
                        {o.requisitos.length > 0 && <div className={styles.requirements}><p>Requisitos detectados en la oferta</p><div>{o.requisitos.slice(0, 5).map((r) => <span key={r}>{r}</span>)}</div></div>}
                      </div>
                      <div className={styles.actions}>
                        <Link href={`/ofertas/${o.slug}`}>Ver oferta →</Link>
                        <Link href={`/?oferta=${encodeURIComponent(o.slug)}`} className={styles.primary}>Optimizar para esta oferta</Link>
                        <button type="button" onClick={() => handleTrack(o)} disabled={tracked.has(o.id)}>{tracked.has(o.id) ? "Guardada en el tablero" : "Guardar en el tablero"}</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
          {results && results.length === 0 && <div role="status" className={styles.empty}><h2>No encontramos vacantes para comparar</h2><p>Prueba con un CV que incluya más información sobre tu experiencia y habilidades.</p></div>}
        </section>
        {children}
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}><p>© {new Date().getFullYear()} CVIBE. Un CV para cada oferta.</p><nav aria-label="Enlaces del pie de página"><Link href="/guia">Guías ATS</Link><Link href="/planes">Planes</Link><Link href="/cuenta">Cuenta</Link></nav></div>
      </footer>
    </div>
  );
}
