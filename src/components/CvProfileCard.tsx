"use client";

import { buildCvProfile } from "@/lib/cvProfile";

export default function CvProfileCard({ text, onClear }: { text: string; onClear: () => void }) {
  const profile = buildCvProfile(text);
  const header = profile.sections.find((section) => section.title === "Datos generales")?.body ?? [];

  return (
    <div className="border border-black bg-white p-4 dark:border-[#333] dark:bg-[#111111]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#b0000a] dark:text-[#ff3b30]">
            Perfil detectado
          </p>
          <h3 className="mt-2 text-lg font-bold tracking-tight">{header[0] || "Tu perfil profesional"}</h3>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            {profile.experienceYears > 0 ? `${profile.experienceYears} años estimados` : "Experiencia lista para analizar"}
            {profile.sections.length > 1 ? ` · ${profile.sections.length - 1} secciones` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="min-h-11 shrink-0 text-[11px] font-semibold uppercase tracking-widest text-neutral-600 underline decoration-1 underline-offset-4 hover:text-[#b0000a] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:text-neutral-400 dark:hover:text-[#ff3b30]"
        >
          Cambiar CV
        </button>
      </div>
      {profile.skills.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {profile.skills.slice(0, 12).map((skill) => (
            <span key={skill} className="border border-black px-2 py-1 text-xs dark:border-[#737373]">
              {skill}
            </span>
          ))}
          {profile.skills.length > 12 && <span className="px-2 py-1 text-xs text-neutral-500">+{profile.skills.length - 12} más</span>}
        </div>
      )}
    </div>
  );
}
