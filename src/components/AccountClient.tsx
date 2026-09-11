"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { CvProfile } from "@/lib/cvProfile";
import PrivateShell from "@/components/PrivateShell";

type AccountClientProps = {
  email: string;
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

export default function AccountClient({ email }: AccountClientProps) {
  const [profile, setProfile] = useState<{ sourceText: string; profile: CvProfile } | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/profile").then((response) => response.json()),
      fetch("/api/usage", { cache: "no-store" }).then((response) => response.json()),
    ])
      .then(([profileData, usageData]) => {
        if (profileData.exists) setProfile(profileData);
        setUsage(usageData);
      })
      .catch(() => setMessage("No se pudo cargar toda la información de tu cuenta."))
      .finally(() => setLoading(false));
  }, []);

  async function deleteProfile() {
    if (!window.confirm("¿Quieres borrar el CV guardado? Esta acción no se puede deshacer.")) return;
    const response = await fetch("/api/profile", { method: "DELETE" });
    if (!response.ok) {
      setMessage("No se pudo borrar el CV guardado.");
      return;
    }
    setProfile(null);
    localStorage.removeItem("atscv_profile_text");
    setMessage("CV guardado eliminado.");
  }

  return (
    <PrivateShell active="cuenta">
      <main>

      <section className="grid grid-cols-12 gap-6 border-b-2 border-black py-14 dark:border-[#333] md:py-20">
        <div className="col-span-12 md:col-span-8">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">Mi cuenta</p>
          <h1 className="mt-4 text-5xl font-black leading-[0.9] tracking-[-0.06em] md:text-7xl">Tu perfil, listo para volver.</h1>
        </div>
        <div className="col-span-12 self-end md:col-span-3 md:col-start-10">
          <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">Gestiona tu cuenta, recupera tu CV y revisa lo que tienes disponible para tu próxima postulación.</p>
          <p className="mt-4 truncate text-xs font-bold uppercase tracking-widest text-[#111] dark:text-[#f5f5f5]" title={email}>{email}</p>
        </div>
      </section>

      <div className="grid grid-cols-12 gap-10 pt-12">
        <section className="col-span-12 space-y-8 lg:col-span-7">
          <div className="flex flex-col items-start gap-3 border-b border-black pb-4 sm:flex-row sm:items-end sm:justify-between sm:gap-4 dark:border-[#333]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">Perfil profesional</p>
              <h2 className="mt-2 text-2xl font-black tracking-tight">Tu CV guardado</h2>
            </div>
            {profile && <span className="max-w-full break-words text-xs text-neutral-500">Se guarda automáticamente</span>}
          </div>

          {loading && <p className="text-sm text-neutral-500">Cargando tu perfil…</p>}
          {!loading && !profile && (
            <div className="border border-black bg-[#f4f1ed] p-8 dark:border-[#737373] dark:bg-[#111111]">
              <p className="text-3xl font-black tracking-tight">Todavía no has guardado un CV.</p>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">Carga tu CV en el optimizador y lo dejaremos listo para usarlo en cada oferta.</p>
              <Link href="/" className="mt-6 inline-flex bg-black px-6 py-3 text-xs font-bold uppercase tracking-widest text-white hover:bg-[#e30613] dark:bg-[#f5f5f5] dark:text-[#0a0a0a]">Cargar mi CV →</Link>
            </div>
          )}
          {!loading && profile && (
            <>
              <div className="grid grid-cols-1 gap-px border border-black bg-black dark:border-[#737373] dark:bg-[#737373] sm:grid-cols-2">
                <div className="bg-white p-5 dark:bg-[#111111]"><span className="text-3xl font-black text-[#e30613]">{profile.profile.experienceYears || "—"}</span><p className="mt-2 text-[11px] font-semibold uppercase tracking-widest text-neutral-500">Años estimados</p></div>
                <div className="bg-white p-5 dark:bg-[#111111]"><span className="text-3xl font-black text-[#e30613]">{profile.profile.sections.length}</span><p className="mt-2 text-[11px] font-semibold uppercase tracking-widest text-neutral-500">Secciones detectadas</p></div>
              </div>
              <div className="space-y-6">
                {profile.profile.sections.filter((section) => section.title !== "Datos generales").map((section) => (
                  <article key={section.title} className="border-t border-black pt-4 dark:border-[#333]">
                    <h3 className="text-xs font-bold uppercase tracking-widest">{section.title}</h3>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{section.body.join("\n")}</p>
                  </article>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-5 border-t-2 border-black pt-6 dark:border-[#333]">
                <Link href="/" className="bg-black px-5 py-3 text-xs font-bold uppercase tracking-widest text-white hover:bg-[#e30613] dark:bg-[#f5f5f5] dark:text-[#0a0a0a]">Editar CV →</Link>
                 <button type="button" onClick={deleteProfile} className="inline-flex min-h-11 items-center text-xs font-bold uppercase tracking-widest text-[#b0000a] underline underline-offset-4 hover:text-[#e30613] dark:text-[#ff3b30] dark:hover:text-[#ff3b30]">Borrar CV guardado</button>
              </div>
            </>
          )}
          {message && <p role="status" className="text-sm text-[#b0000a] dark:text-[#ff3b30]">{message}</p>}
        </section>

        <aside className="col-span-12 space-y-8 lg:col-span-5">
          {usage && (
            <>
              <section className="brand-panel border border-black bg-black p-6 text-white dark:border-[#737373] dark:bg-[#f5f5f5] dark:text-[#0a0a0a]">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#f87171] dark:text-[#b0000a]">Tu plan</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight">{usage.subscribed ? "PRO" : usage.pdf_unlocked ? "Plan activo" : "Plan gratuito"}</h2>
                <p className="mt-3 text-sm leading-relaxed opacity-70">{usage.subscribed ? "Optimizaciones ilimitadas y carta de presentación." : `${usage.remaining} usos disponibles para seguir adaptando tu CV.`}</p>
               <Link href="/planes" className="mt-6 inline-flex min-h-11 items-center border border-white px-5 py-3 text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black dark:border-black dark:hover:bg-black dark:hover:text-white">Ver planes →</Link>
              </section>

              <section className="border border-black p-6 dark:border-[#737373]">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#e30613]">Inventario</p>
                <h2 className="mt-3 text-2xl font-black tracking-tight">Lo que tienes ahora</h2>
                <div className="mt-6 grid grid-cols-1 gap-px border border-black bg-black dark:border-[#737373] dark:bg-[#737373] sm:grid-cols-2">
                  <div className="bg-white p-4 dark:bg-[#111111]">
                    <p className="text-2xl font-black text-[#e30613]">{usage.subscribed ? "∞" : usage.paidCredits}</p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-neutral-500">{usage.subscribed ? "Optimizaciones PRO" : "Créditos comprados"}</p>
                  </div>
                  <div className="bg-white p-4 dark:bg-[#111111]">
                    <p className="text-2xl font-black text-[#e30613]">{Math.max(0, usage.limit - usage.count)}</p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-neutral-500">Usos gratis</p>
                  </div>
                  <div className="bg-white p-4 dark:bg-[#111111]">
                    <p className="text-sm font-black uppercase">{usage.pdf_unlocked ? "Desbloqueado" : "Bloqueado"}</p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-neutral-500">PDF permanente</p>
                  </div>
                  <div className="bg-white p-4 dark:bg-[#111111]">
                    <p className="text-sm font-black uppercase">{usage.cover_letter_unlocked ? "Desbloqueada" : "Bloqueada"}</p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-neutral-500">Carta de presentación</p>
                  </div>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {usage.subscribed ? "Tu suscripción PRO está activa y te da optimizaciones ilimitadas." : "Los créditos comprados no caducan y se conservan en este navegador."}
                </p>
              </section>
            </>
          )}
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && (
            <section>
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">Cuenta CVibe</p>
              <div className="border border-black bg-[#f4f1ed] p-6 dark:border-[#737373] dark:bg-[#111111]">
                <div className="flex items-center gap-4">
                  <span className="inline-flex size-14 items-center justify-center rounded-full border-2 border-black bg-white p-1 dark:border-[#737373] dark:bg-[#0a0a0a]">
                    <UserButton
                      appearance={{
                        elements: {
                          avatarBox: "size-10",
                        },
                      }}
                    />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-xl font-black tracking-tight">Tu identidad</h2>
                    <p className="mt-1 truncate text-sm text-neutral-600 dark:text-neutral-400" title={email}>{email}</p>
                  </div>
                </div>
                <p className="mt-6 border-t border-black pt-4 text-sm leading-relaxed text-neutral-600 dark:border-[#333] dark:text-neutral-400">Gestiona tu correo, seguridad y métodos de acceso desde el menú de tu avatar.</p>
              </div>
            </section>
          )}
        </aside>
      </div>
      </main>
    </PrivateShell>
  );
}
