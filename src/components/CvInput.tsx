"use client";

import { useId, useState } from "react";
import CvUploadButton from "@/components/CvUploadButton";

interface Props {
  value: string;
  onChange: (v: string) => void;
  wide?: boolean;
  onSample?: () => void;
}

function extractSkills(text: string): string[] {
  if (!text.trim()) return [];
  const keywords = [
    "TypeScript", "JavaScript", "Python", "Java", "Go", "Golang", "Rust", "C++", "C#",
    "React", "Next.js", "Node.js", "Vue", "Angular", "Django", "Flask", "Spring",
    "AWS", "GCP", "Azure", "Docker", "Kubernetes", "K8s", "Terraform", "Ansible",
    "PostgreSQL", "MySQL", "MongoDB", "Redis", "Kafka", "RabbitMQ",
    "GraphQL", "REST", "Git", "CI/CD", "Jenkins", "GitHub Actions",
    "OpenTelemetry", "Prometheus", "Grafana", "Datadog",
    "SQL", "NoSQL", "HTML", "CSS", "Tailwind",
    "Scrum", "Agile", "Linux", "Nginx",
  ];
  const found = new Set<string>();
  const lower = text.toLowerCase();
  for (const kw of keywords) {
    if (lower.includes(kw.toLowerCase())) found.add(kw);
  }
  return [...found].slice(0, 8);
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export default function CvInput({ value, onChange, wide, onSample }: Props) {
  const [error, setError] = useState<string | null>(null);
  const extractionHintId = useId();
  const skills = extractSkills(value);
  const wordCount = countWords(value);

  return (
    <div className={`min-w-0 flex flex-col bg-surface ${wide ? "col-span-full" : "col-span-full lg:col-span-1"}`}>
      <div className="flex min-h-[76px] items-center border-b border-ui-border bg-surface-raised px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="mr-1 flex h-[22px] w-[22px] items-center justify-center rounded-none bg-accent font-mono text-[10px] font-bold text-on-accent">01</span>
          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-content">Tu Currículum Actual</h2>
            <p className="text-[11px] text-content-subtle">Pega texto o importa un PDF/Word</p>
          </div>
        </div>
      </div>
        <div className="flex flex-1 flex-col gap-3 p-4 sm:p-6">
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-3 border-b border-ui-border pb-3">
            <CvUploadButton onText={onChange} onError={setError} compact />
            {onSample && (
              <button type="button" onClick={onSample} className="min-h-11 border border-ui-border bg-surface px-3 py-1 text-sm font-semibold text-content-muted transition-colors hover:bg-surface-raised hover:text-content">
                Cargar ejemplo
              </button>
            )}
          </div>
          <div className="relative flex-1">
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              aria-label="Contenido de tu CV"
              aria-describedby={extractionHintId}
              placeholder="Pega aquí el contenido de tu currículum..."
              className="h-[280px] w-full resize-none rounded-none border border-ui-border bg-canvas p-4 font-mono text-xs leading-relaxed text-content placeholder:text-content-subtle transition-colors focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none sm:h-[320px] lg:h-[300px]"
            />
          </div>
          <p id={extractionHintId} className="text-xs leading-relaxed text-content-muted">Revisa el texto antes de enviarlo: columnas, tablas o páginas escaneadas pueden extraerse incompletas o fuera de orden. No usamos OCR ni reproducimos el diseño original.</p>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ui-border pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-[10px] uppercase text-content-subtle">Detectado:</span>
              {skills.length > 0 ? skills.map((s) => (
                <span key={s} className="rounded-none border border-ui-border bg-surface-raised px-2 py-0.5 font-mono text-[10px] text-content-muted">{s}</span>
              )) : (
                <span className="font-mono text-[10px] text-content-subtle">—</span>
              )}
            </div>
            <span className="font-mono text-[11px] text-content-subtle">{wordCount} PALABRAS</span>
          </div>
          {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
        </div>
    </div>
  );
}
