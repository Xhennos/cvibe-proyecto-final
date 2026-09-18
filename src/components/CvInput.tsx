"use client";

import { useState } from "react";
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
  const skills = extractSkills(value);
  const wordCount = countWords(value);

  return (
    <div className={`flex flex-col bg-brand-card/70 ${wide ? "col-span-12" : "col-span-12 lg:col-span-1"}`}>
      <div className="flex items-center justify-between border-b border-brand-border bg-brand-surface px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="mr-1 flex h-[22px] w-[22px] items-center justify-center rounded-none bg-brand-accent font-mono text-[10px] font-bold text-white">01</span>
          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">Tu Currículum Actual</h2>
            <p className="text-[11px] text-brand-textSubtle">Pega texto o importa un PDF/Word</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <CvUploadButton onText={onChange} onError={setError} compact />
          {onSample && (
            <button type="button" onClick={onSample} className="rounded-none border border-brand-border bg-brand-border/60 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-brand-textMuted transition-colors hover:bg-brand-border hover:text-white">
              Ejemplo
            </button>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-6">
        <div className="relative flex-1">
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label="Contenido de tu CV"
            placeholder="Pega aquí el contenido de tu currículum..."
            rows={14}
            className="w-full resize-none rounded-none border border-brand-border bg-brand-black/60 p-4 font-mono text-xs leading-relaxed text-white placeholder:text-brand-textSubtle transition-colors focus:border-brand-accent focus:ring-1 focus:ring-brand-accent focus:outline-none"
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-brand-border/70 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[10px] uppercase text-brand-textSubtle">Detectado:</span>
            {skills.length > 0 ? skills.map((s) => (
              <span key={s} className="rounded-none border border-brand-border bg-brand-surface px-2 py-0.5 font-mono text-[10px] text-brand-textMuted">{s}</span>
            )) : (
              <span className="font-mono text-[10px] text-brand-textSubtle">—</span>
            )}
          </div>
          <span className="font-mono text-[11px] text-brand-textSubtle">{wordCount} PALABRAS</span>
        </div>
        {error && <p role="alert" className="mt-2 text-sm font-medium text-brand-accent">{error}</p>}
      </div>
    </div>
  );
}
