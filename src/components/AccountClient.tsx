"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useEffect, useState } from "react";
import SiteHeader from "@/components/SiteHeader";
import type { CvProfile } from "@/lib/cvProfile";

type AccountClientProps = {
  email: string;
  authenticated: boolean;
};

type Usage = {
  count: number;
  limit: number;
  remaining: number;
  paidCredits: number;
  subscribed: boolean;
  pdf_unlocked: boolean;
  cover_letter_unlocked: boolean;
};

function StatusTag({ active }: { active: boolean }) {
  return (
    <span className={`border px-2 py-1 text-xs font-bold ${active ? "border-success bg-surface text-success" : "border-ui-border bg-surface-raised text-content-muted"}`}>
      [{active ? "activo" : "bloqueado"}]
    </span>
  );
}

export default function AccountClient({ email, authenticated }: AccountClientProps) {
  const [profile, setProfile] = useState<{ sourceText: string; profile: CvProfile } | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/profile").then((response) => {
        if (!response.ok) throw new Error("Perfil no disponible");
        return response.json();
      }),
      fetch("/api/usage", { cache: "no-store" }).then((response) => {
        if (!response.ok) throw new Error("Saldo no disponible");
        return response.json();
      }),
    ])
      .then(([profileData, usageData]) => {
        if (profileData.exists) setProfile(profileData);
        setUsage(usageData);
      })
      .catch(() => {
        setLoadFailed(true);
        setMessage("No se pudo cargar la información de tu cuenta. Tus datos no se han borrado.");
      })
      .finally(() => setLoading(false));
  }, [loadAttempt]);

  async function deleteProfile() {
    if (!window.confirm("¿Quieres borrar el CV guardado? Esta acción no se puede deshacer.")) return;
    setDeleting(true);
    try {
      const response = await fetch("/api/profile", { method: "DELETE" });
      if (!response.ok) throw new Error("No se pudo borrar");
      setProfile(null);
      localStorage.removeItem("atscv_profile_text");
      setMessage("CV guardado eliminado.");
    } catch {
      setMessage("No se pudo borrar el CV guardado.");
    } finally {
      setDeleting(false);
    }
  }

  const initials = email
    .split("@")[0]
    .split(/[._-]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "CV";
  const freeUsed = usage ? Math.min(usage.count, usage.limit) : 0;
  const freeRemaining = usage ? Math.max(0, usage.limit - freeUsed) : 0;
  const planName = usage?.subscribed
    ? "Suscripción Pro"
    : usage?.cover_letter_unlocked
      ? "Pack Premium"
      : usage?.pdf_unlocked
        ? "Pack Básico"
        : "Plan gratuito";
  const usagePercent = usage?.subscribed ? 0 : usage ? Math.round((freeUsed / usage.limit) * 100) : 0;
  const availableCredits = usage?.subscribed ? "Ilimitados" : usage ? usage.remaining : "...";
  const savedSections = profile?.profile.sections.filter((section) => section.body.length > 0) ?? [];
  const primaryButton = "inline-flex min-h-11 items-center justify-center bg-content px-4 py-3 text-sm font-bold text-canvas transition-colors hover:bg-accent hover:text-on-accent";

  return (
    <main className="flex w-full flex-1 flex-col bg-canvas text-content">
      <SiteHeader active="cuenta" />
      <div className="border-b border-ui-border bg-surface px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-content-subtle sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <span className="flex items-center gap-2"><span className="size-2 bg-success" />{authenticated ? "Cuenta autenticada" : "Perfil local"}</span>
          <span className="text-accent">CVIBE ATS</span>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        <header className="border-b border-ui-border-strong pb-5 sm:pb-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-accent sm:text-[11px] sm:tracking-[0.16em]">[ Gestión de cuenta // expediente local // créditos ]</p>
          <div className="mt-2 flex flex-col gap-3 lg:mt-3 lg:flex-row lg:items-end lg:justify-between lg:gap-4">
            <h1 className="text-3xl font-extrabold uppercase leading-none tracking-tight sm:text-5xl">Mi perfil</h1>
            <p className="max-w-xl text-sm leading-relaxed text-content-muted">Control de cuenta, créditos y CV guardado. Sin sesión se identifica con este navegador; con sesión, se asocia a tu cuenta.</p>
          </div>
        </header>

        <div className="mt-4 grid grid-cols-1 border border-ui-border-strong bg-surface lg:mt-6 lg:grid-cols-12">
          <section className="flex flex-col justify-between border-b border-ui-border p-4 sm:p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div>
              <div className="flex items-center justify-between border-b border-ui-border pb-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-content-subtle">
                <span>Usuario identificado</span>
                <span className="flex items-center gap-2 text-success"><span className="size-1.5 bg-success" />{authenticated ? "Activo" : "Local"}</span>
              </div>
              <div className="mt-5 flex items-center gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center border border-ui-border-strong bg-content font-mono text-lg font-bold text-canvas">{initials}</span>
                <div className="min-w-0">
                  <p className="truncate font-semibold" title={email}>{email}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-content-subtle">{authenticated ? "Sesión de cuenta activa" : "Perfil en este navegador"}</p>
                </div>
              </div>
            </div>
            {authenticated && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && (
              <div className="mt-6 flex items-center justify-between border-t border-ui-border pt-4">
                <span className="font-mono text-[10px] uppercase tracking-widest text-content-subtle">Administrar identidad</span>
                <UserButton appearance={{ elements: { avatarBox: "size-9" } }} />
              </div>
            )}
            {!authenticated && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && (
              <div className="mt-6 flex items-center justify-between border-t border-ui-border pt-4">
                <span className="font-mono text-[10px] uppercase tracking-widest text-content-subtle">¿Tienes una cuenta?</span>
                <Link href="/login" className="font-mono text-[10px] font-bold uppercase tracking-widest text-accent underline underline-offset-4 hover:text-content">Entrar -&gt;</Link>
              </div>
            )}
          </section>

          <section className="bg-surface-raised p-4 sm:p-6 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-ui-border pb-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-content-subtle">
              <span className="text-xs tracking-normal">Estado de suscripción</span>
              {usage && <span className="bg-accent px-2 py-1 text-sm tracking-normal text-on-accent">{usage.subscribed ? "Ilimitado" : `Créditos: ${availableCredits}`}</span>}
            </div>
            {usage ? (
              <>
                <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-content-subtle">Nivel asignado</p>
                    <h2 className="mt-1 text-2xl font-bold tracking-tight">{planName}</h2>
                  </div>
                  <div className="sm:text-right"><p className="font-mono text-[10px] uppercase tracking-widest text-content-subtle">Consumo del límite gratis</p><p className="font-mono text-2xl font-bold">{usage.subscribed ? "-" : `${usagePercent}%`}</p></div>
                </div>
                <div className="mt-5 h-3 border border-ui-border-strong bg-surface"><div className="h-full bg-accent" style={{ width: `${usagePercent}%` }} /></div>
                <div className="mt-2 flex justify-between gap-3 font-mono text-[10px] uppercase tracking-wider text-content-subtle"><span>{freeUsed} usos gratis consumidos</span><span className="text-right text-content">{usage.subscribed ? "Sin límite" : `${freeRemaining} de ${usage.limit} gratis`}</span></div>
                <div className="mt-5 flex flex-col gap-3 border-t border-ui-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-sm text-xs leading-relaxed text-content-muted">{usage.subscribed ? "Tu suscripción mantiene las optimizaciones ilimitadas mientras esté activa." : "Consulta los planes disponibles para desbloquear más opciones."}</p>
                  <Link href="/planes" className={primaryButton}>Ver planes -&gt;</Link>
                </div>
              </>
            ) : <p className="mt-5 text-sm text-content-muted">{loadFailed ? "Saldo no disponible." : "Cargando los datos del plan..."}</p>}
          </section>
        </div>

        <section className="mt-4 grid grid-cols-1 border border-ui-border-strong bg-surface md:grid-cols-2 lg:mt-6">
          <article className="flex flex-col justify-between border-b border-ui-border p-4 md:border-b-0 md:border-r sm:p-6">
            <div>
              <div className="flex items-center justify-between border-b border-ui-border pb-3 font-mono text-[10px] uppercase tracking-widest text-content-subtle"><span>Módulo 01 // Salida técnica</span><StatusTag active={Boolean(usage?.pdf_unlocked)} /></div>
              <h2 className="mt-4 text-lg font-bold">Descarga de CV en PDF</h2>
              <p className="mt-2 text-sm leading-relaxed text-content-muted">{usage?.pdf_unlocked ? "Puedes descargar tus CV optimizados sin volver a gastar créditos." : "Disponible con cualquier plan de pago tras usar los créditos gratuitos."}</p>
            </div>
          </article>
          <article className="flex flex-col justify-between bg-surface-raised p-4 sm:p-6">
            <div>
              <div className="flex items-center justify-between border-b border-ui-border pb-3 font-mono text-[10px] uppercase tracking-widest text-content-subtle"><span>Módulo 02 // Síntesis retórica</span><StatusTag active={Boolean(usage?.cover_letter_unlocked)} /></div>
              <h2 className="mt-4 text-lg font-bold">Carta de presentación</h2>
              <p className="mt-2 text-sm leading-relaxed text-content-muted">{usage?.cover_letter_unlocked ? "Genera cartas alineadas con tu CV y la vacante que estás preparando." : "Disponible con Pack Premium o Suscripción Pro."}</p>
            </div>
            {!usage?.cover_letter_unlocked && <Link href="/planes" className="mt-5 font-mono text-[10px] font-bold uppercase tracking-widest text-accent underline underline-offset-4 hover:text-content">Desbloquear ahora -&gt;</Link>}
          </article>
        </section>

        <section className="mt-4 border border-ui-border-strong bg-surface lg:mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ui-border bg-surface-raised px-4 py-3 sm:px-6 sm:py-4">
            <p className="text-sm font-bold"><span className={`mr-2 inline-block size-2 ${profile ? "bg-success" : "bg-content-subtle"}`} />Currículum guardado</p>
            <span className="text-sm text-content-muted">{loading ? "Consultando…" : loadFailed ? "No disponible" : profile ? "Perfil disponible" : "Sin archivo"}</span>
          </div>
          {loading && <p className="p-6 text-sm text-content-muted">Cargando tu perfil...</p>}
          {!loading && !loadFailed && !profile && (
            <div className="p-6 sm:p-8">
              <h2 className="text-2xl font-bold tracking-tight">Todavía no has guardado un CV.</h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-content-muted">{authenticated ? "Carga tu CV en el optimizador para asociarlo a tu cuenta y reutilizarlo en cada vacante." : "Carga tu CV para reutilizarlo en este navegador. Inicia sesión antes de guardarlo si quieres asociarlo a tu cuenta."}</p>
              <Link href="/" className={`mt-6 ${primaryButton}`}>Cargar mi CV -&gt;</Link>
            </div>
          )}
          {!loading && profile && (
            <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="flex items-start gap-4 border border-ui-border bg-surface-raised p-4">
                  <span className="flex size-12 shrink-0 items-center justify-center border border-ui-border bg-surface font-mono text-lg text-accent">CV</span>
                  <div className="min-w-0"><p className="truncate text-lg font-bold">CV base guardado</p><p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-content-subtle">{profile.sourceText.length.toLocaleString("es-PA")} caracteres procesados</p></div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-px border border-ui-border bg-ui-border">
                  <div className="bg-surface p-4"><p className="font-mono text-xl font-bold text-accent">{profile.profile.experienceYears || "-"}</p><p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-content-subtle">Años estimados</p></div>
                  <div className="bg-surface p-4"><p className="font-mono text-xl font-bold text-success">{savedSections.length}</p><p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-content-subtle">Secciones detectadas</p></div>
                </div>
                {savedSections.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{savedSections.map((section, index) => <span key={section.title} className="border border-ui-border bg-surface-raised px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-content-muted">{String(index + 1).padStart(2, "0")}: {section.title}</span>)}</div>}
              </div>
              <div className="flex flex-col justify-between border border-ui-border bg-surface-raised p-5 lg:col-span-5">
                <div><p className="border-b border-ui-border pb-3 font-mono text-[10px] uppercase tracking-widest text-content-subtle">Guardado de tu CV</p><p className="mt-4 text-sm leading-relaxed text-content-muted">Tu CV se guarda automáticamente. Sin iniciar sesión se identifica con este navegador; si lo guardas con una sesión activa, se asocia a tu cuenta. Puedes eliminarlo desde esta pantalla.</p></div>
                <div className="mt-6 grid gap-2"><Link href="/" className={primaryButton}>Editar CV</Link><button type="button" disabled={deleting} onClick={deleteProfile} className="min-h-11 border border-danger bg-surface px-4 py-3 text-sm font-bold text-danger transition-colors hover:bg-danger hover:text-on-accent disabled:opacity-50">{deleting ? "Borrando…" : "Borrar CV guardado"}</button></div>
              </div>
            </div>
          )}
        </section>

        {message && <p role="status" className="mt-4 text-sm text-danger">{message}</p>}
        {loadFailed && <button type="button" className="min-h-11 text-sm text-accent underline" onClick={() => {
          setLoading(true);
          setLoadFailed(false);
          setMessage(null);
          setLoadAttempt((attempt) => attempt + 1);
        }}>Reintentar carga</button>}
      </div>
    </main>
  );
}
