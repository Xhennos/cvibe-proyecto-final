import type { CvSectionKind, CvSourceLine, CvSourceSection, CvSourceSnapshot, CvSourceWarning } from "./types";

export type CvSection = {
  title: string;
  body: string[];
};

export type CvProfile = {
  sections: CvSection[];
  skills: string[];
  experienceYears: number;
  searchText: string;
  cleanText: string;
  promptText: string;
};

const SECTION_LABELS: Record<string, string> = {
  header: "Datos generales",
  summary: "Perfil",
  experience: "Experiencia laboral",
  education: "Educación",
  skills: "Habilidades",
  languages: "Idiomas",
  projects: "Proyectos",
  certifications: "Certificaciones",
  contact: "Contacto",
  references: "Referencias",
};

const HEADER_PATTERNS: Array<[CvSectionKind, RegExp]> = [
  ["summary", /^(?:perfil profesional|perfil|resumen profesional|resumen|objetivo profesional|objetivo|sumario|summary|profile|about me|about|acerca de m)\s*:?\s*$/i],
  ["experience", /^(?:experiencia laboral|experiencia profesional|historial laboral|trayectoria profesional|experiencia|trayectoria|empleos|empleo|trabajos|trabajo|work experience|professional experience|experience|career)\s*:?\s*$/i],
  ["education", /^(?:formacion academica|formación académica|educacion universitaria|educación universitaria|educacion|educación|formacion|formación|estudios|education|academic background)\s*:?\s*$/i],
  ["skills", /^(?:habilidades tecnicas|habilidades técnicas|conocimientos tecnicos|conocimientos técnicos|stack tecnologico|stack tecnológico|hard skills|soft skills|habilidades|skills|competencias|aptitudes|conocimientos|tecnologias|tecnologías|stack|herramientas|dominio)\s*:?\s*$/i],
  ["languages", /^(?:idiomas|lenguas|languages|language)\s*:?\s*$/i],
  ["projects", /^(?:proyectos personales|proyectos|projects)\s*:?\s*$/i],
  ["certifications", /^(?:cursos y certificaciones|certificaciones|certificados|cursos|formacion complementaria|formación complementaria|certifications|courses)\s*:?\s*$/i],
  ["contact", /^(?:datos personales|datos de contacto|informacion personal|información personal|información de contacto|contacto|contact)\s*:?\s*$/i],
  ["references", /^(?:referencias|references)\s*:?\s*$/i],
];

const SEARCH_KEYS = new Set(["header", "summary", "skills", "experience", "projects", "certifications"]);

function detectSection(line: string): CvSectionKind | null {
  for (const [key, re] of HEADER_PATTERNS) {
    if (re.test(line)) return key;
  }
  return null;
}

function isPageArtifact(line: string): boolean {
  if (/^\d{1,4}$/.test(line)) return true;
  if (/^\d{1,4}\s*\/\s*\d{1,4}$/.test(line)) return true;
  if (/^\d{1,4}\s+(?:de|of)\s+\d{1,4}$/i.test(line)) return true;
  if (/^(?:p[aá]gina|page|p[aá]g|p)\s*\d+\s*(?:(?:de|of)\s*\d+)?$/i.test(line)) return true;
  return false;
}

function stripNoise(lines: string[]): string[] {
  const counts = new Map<string, number>();
  for (const line of lines) {
    if (line) counts.set(line, (counts.get(line) ?? 0) + 1);
  }
  const keptOnce = new Set<string>();
  const out: string[] = [];
  for (const line of lines) {
    if (!line) continue;
    if (isPageArtifact(line)) continue;
    if (/^[_*•·=\-]{3,}$/.test(line)) continue;
    const count = counts.get(line) ?? 0;
    if (count >= 3) {
      if (keptOnce.has(line)) continue;
      keptOnce.add(line);
    }
    out.push(line);
  }
  return out;
}

function monthIndex(token: string): number | null {
  const t = token.toLowerCase().replace(/\.$/, "").slice(0, 3);
  const map: Record<string, number> = {
    ene: 0, jan: 0, feb: 1, mar: 2, apr: 3, abr: 3, may: 4, jun: 5, jul: 6,
    ago: 7, aug: 7, sep: 8, oct: 9, nov: 10, dic: 11, dec: 11,
  };
  return t in map ? map[t] : null;
}

function parseYearToken(token: string): { y: number; m: number } | null {
  const t = token.trim();
  const monthYear = t.match(/^([A-Za-záéíóúñ]{3,9})\.?\s+(\d{4})$/i);
  if (monthYear) {
    const month = monthYear[1];
    const year = monthYear[2];
    const m = month ? monthIndex(month) : null;
    if (month && year && m !== null) return { y: Number(year), m };
    return null;
  }
  if (/^\d{4}$/.test(t)) return { y: Number(t), m: 0 };
  return null;
}

function isOpenEnded(token: string): boolean {
  return /^(?:presente|actual|actualidad|hoy|now|current|today)$/i.test(token.trim());
}

const DATE_RANGE_RE = /(?:(\d{4})|([A-Za-záéíóúñ]{3,9}\.?\s+\d{4}))\s*(?:[–—\-~]|\s+(?:a|al|hasta)\s+)\s*((?:presente|actual|actualidad|hoy|now|current|today)|(?:\d{4})|(?:[A-Za-záéíóúñ]{3,9}\.?\s+\d{4}))/gi;

const YEARS_EXPERIENCE_RE = /(\d+(?:[.,]\d+)?)\s*(?:años?|anos?|years?)\s+de\s+experiencia/i;

function computeExperienceYears(text: string, referenceDate: Date): number {
  let months = 0;
  for (const m of text.matchAll(DATE_RANGE_RE)) {
    const startToken = m[1] ?? m[2];
    const endToken = m[3];
    if (!startToken || !endToken) continue;
    const start = parseYearToken(startToken);
    if (!start) continue;
    const end = isOpenEnded(endToken)
      ? { y: referenceDate.getFullYear(), m: referenceDate.getMonth() }
      : parseYearToken(endToken);
    if (!end) continue;
    const diff = (end.y - start.y) * 12 + (end.m - start.m);
    if (diff > 0) months += diff;
  }
  if (months === 0) {
    const explicit = text.match(YEARS_EXPERIENCE_RE);
    if (explicit) {
      const years = Number(explicit[1].replace(",", "."));
      if (!Number.isNaN(years)) return Math.max(0, Math.min(40, Math.round(years * 10) / 10));
    }
    return 0;
  }
  const years = months / 12;
  return Math.max(0, Math.min(40, Math.round(years * 10) / 10));
}

const STOPWORDS = new Set([
  "de", "la", "el", "en", "y", "o", "a", "con", "del", "al", "un", "una", "unos", "unas",
  "los", "las", "para", "por", "que", "como", "cómo", "se", "su", "sus", "mi", "mis",
  "sobre", "entre", "hasta", "desde", "más", "mas", "menos", "durante", "también", "tambien",
  "the", "and", "of", "with", "in", "to", "an", "or", "for", "on", "at", "no", "si", "etc", "so",
]);

function dedupe(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const k = item.toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      out.push(item);
    }
  }
  return out;
}

function isSkillPhrase(p: string): boolean {
  if (p.length < 2 || p.length > 40) return false;
  if (STOPWORDS.has(p.toLowerCase())) return false;
  if (/^[\d\s]+$/.test(p)) return false;
  if (p.includes(":")) return false;
  if (p.split(/\s+/).length > 5) return false;
  return true;
}

function extractSkills(lines: string[]): string[] {
  const phrases: string[] = [];
  for (const line of lines) {
    for (const part of line.split(/[,;•·|\t]+/)) {
      const p = part.replace(/\s+/g, " ").replace(/^[\s\-•·*]+/, "").replace(/[:.\s]+$/g, "").trim();
      if (p) phrases.push(p);
    }
  }
  const cleaned = phrases.filter(isSkillPhrase);
  const phrasesOut = dedupe(cleaned);
  if (phrasesOut.length >= 3) return phrasesOut.slice(0, 40);
  const tokens = (phrases.join(" ").match(/[A-Za-zÁÉÍÓÚáéíóúñÑ][A-Za-zÁÉÍÓÚáéíóúñÑ0-9+#./-]{1,29}/g) ?? [])
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t.toLowerCase()) && !/^\d+$/.test(t));
  return dedupe(tokens).slice(0, 40);
}

function extractSkillsFromText(text: string): string[] {
  const tokens = text.match(/[A-Za-zÁÉÍÓÚáéíóúñÑ][A-Za-zÁÉÍÓÚáéíóúñÑ0-9+#./-]{1,29}/g) ?? [];
  return dedupe(
    tokens.filter((t) => t.length >= 2 && !STOPWORDS.has(t.toLowerCase()) && !/^\d+$/.test(t))
  ).slice(0, 40);
}

export function buildCvProfile(raw: string, referenceDate: Date = new Date()): CvProfile {
  const lines = raw.split("\n").map((l) => l.replace(/[ \t]+/g, " ").trim());
  const cleaned = stripNoise(lines);

  const sections: CvSection[] = [];
  const keys: string[] = [];
  sections.push({ title: SECTION_LABELS["header"], body: [] });
  keys.push("header");
  for (const line of cleaned) {
    const key = detectSection(line);
    if (key) {
      sections.push({ title: SECTION_LABELS[key] ?? line, body: [] });
      keys.push(key);
    } else {
      sections[sections.length - 1].body.push(line);
    }
  }

  const searchText = sections
    .filter((_, i) => SEARCH_KEYS.has(keys[i]))
    .map((s) => s.body.join("\n"))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const cleanText = sections
    .map((s) => `${s.title}\n${s.body.join("\n")}`)
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const skillsSection = sections[keys.indexOf("skills")];
  const skills = skillsSection
    ? extractSkills(skillsSection.body)
    : extractSkillsFromText(searchText);

  const expIndex = keys.indexOf("experience");
  const yearsText = expIndex >= 0 ? sections[expIndex].body.join("\n") : searchText;
  const experienceYears = computeExperienceYears(yearsText, referenceDate);

  const yearsLine = experienceYears > 0 ? `- Años de experiencia estimados: ${experienceYears}\n` : "";
  const skillsLine = skills.length > 0 ? `- Skills detectadas: ${skills.join(", ")}\n` : "";
  const sectionsText = sections.map((s) => `## ${s.title}\n${s.body.join("\n")}`).join("\n\n");
  const promptText = `PERFIL ESTRUCTURADO DEL CV:\n${yearsLine}${skillsLine}\nSECCIONES DEL CV:\n${sectionsText}`.trim();

  return { sections, skills, experienceYears, searchText, cleanText, promptText };
}

export const CV_ANALYSIS_MAX_LENGTH = 15_000;

export function normalizeCvSource(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.normalize("NFC").replace(/\r\n?/g, "\n")
    .split("\n").map((line) => line.replace(/[ \t]+/g, " ").trim()).join("\n").trim();
}

export function createCvSourceSnapshot(raw: unknown): CvSourceSnapshot {
  const text = normalizeCvSource(raw);
  const lines: CvSourceLine[] = text ? text.split("\n").map((line, index) => Object.freeze({ id: `line-${index}`, text: line })) : [];
  const sections: CvSourceSection[] = [];
  let kind: CvSectionKind = "header";
  let heading: CvSourceLine | null = null;
  let body: CvSourceLine[] = [];
  function finishSection() {
    if (!heading && body.length === 0) return;
    sections.push(Object.freeze({ id: `section-${sections.length}`, kind, heading, lines: Object.freeze(body) }));
  }
  for (const line of lines) {
    const detected = detectSection(line.text);
    if (detected) {
      finishSection();
      kind = detected;
      heading = line;
      body = [];
    } else {
      body.push(line);
    }
  }
  finishSection();

  const warnings: CvSourceWarning[] = [];
  if (text.replace(/\s/g, "").length < 20) warnings.push("insufficient_text");
  const headings = sections.filter((section) => section.heading);
  if (headings.length === 0 || new Set(headings.map((section) => section.kind)).size !== headings.length) {
    warnings.push("uncertain_structure");
  }
  const counts = new Map<string, number>();
  for (const line of lines) {
    if (line.text) counts.set(line.text, (counts.get(line.text) ?? 0) + 1);
  }
  if ((typeof raw === "string" && /\t| {4,}/.test(raw)) || lines.some((line) => /\uFFFD|\|/.test(line.text) || isPageArtifact(line.text)) || [...counts.values()].some((count) => count >= 3)) {
    warnings.push("possible_layout_noise");
  }
  if (text.length > CV_ANALYSIS_MAX_LENGTH) warnings.push("analysis_truncated");
  return Object.freeze({ version: 1, text, sections: Object.freeze(sections), warnings: Object.freeze(warnings) });
}
