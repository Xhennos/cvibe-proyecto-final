import { normalizeCvSource } from "./cvProfile";
import type { CvSourceSnapshot } from "./types";

type CvTailoringUnit = Readonly<{
  sourceLineId: string;
  text: string;
  start: number;
  end: number;
  sourceEnd: number;
  kind: "line" | "inline_experience";
  editable: boolean;
  unique: boolean;
}>;

const INLINE_LABELS = /(^|\. )(Experiencia(?: laboral| profesional)?|Educación|Educacion|Formación|Formacion|Habilidades|Idiomas|Proyectos|Certificaciones|Contacto|Referencias|Perfil|Resumen): /giu;
const MONTH = "(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)";
const INLINE_EMPLOYMENT = new RegExp(`^[\\p{L}\\p{M}][\\p{L}\\p{M} \\-]+, [\\p{L}\\p{M}][\\p{L}\\p{M} \\-]+, ${MONTH} ?\\d{4} a ${MONTH} ?\\d{4}\\.$`, "iu");
const DUTY_START = /^(?:Registro|Revisión|Actualización|Atención|Coordinación|Organización|Apoyo|Mantenimiento|Control|Gestión|Elaboración) /u;
const ABBREVIATION_END = /\b(?:etc|sr|sra|srta|dr|dra|lic|ing|doc|adm|aprox|pág|tel|ext|ref)\.$/iu;

export function cvTailoringPhraseText(text: string): string {
  return normalizeCvSource(text).replace(/^[•·*\-–—] +(?=\p{L})/u, "");
}

export function isSafeInlineDuty(text: string): boolean {
  return DUTY_START.test(text) && /^[\p{L}\p{M}][\p{L}\p{M} ,-]*\.$/u.test(text) && !ABBREVIATION_END.test(text);
}

function hasUniqueLiteral(sourceText: string, text: string): boolean {
  const first = sourceText.indexOf(text);
  return first >= 0 && sourceText.indexOf(text, first + 1) < 0;
}

export function getCvTailoringUnits(source: CvSourceSnapshot): readonly CvTailoringUnit[] {
  const units: CvTailoringUnit[] = [];
  const phraseCounts = new Map<string, number>();
  for (const text of source.text.split("\n")) {
    const phrase = cvTailoringPhraseText(text);
    phraseCounts.set(phrase, (phraseCounts.get(phrase) ?? 0) + 1);
  }
  let sourceOffset = 0;
  for (const section of source.sections) {
    const lines = [...(section.heading ? [section.heading] : []), ...section.lines];
    for (const line of lines) {
      const lineStart = sourceOffset;
      sourceOffset += line.text.length + 1;
      const markers = [...line.text.matchAll(INLINE_LABELS)].map((match) => ({
        label: match[2],
        start: match.index + match[1].length,
        contentStart: match.index + match[0].length,
      }));
      const isHeading = section.heading?.id === line.id;
      units.push(Object.freeze({
        sourceLineId: line.id, text: line.text, start: 0, end: line.text.length, sourceEnd: lineStart + line.text.length, kind: "line",
        editable: !isHeading && markers.length === 0 && (section.kind === "summary" || (section.kind === "experience" && /^[•·*\-–—]\s+\p{L}/u.test(line.text))),
        unique: phraseCounts.get(cvTailoringPhraseText(line.text)) === 1,
      }));
      if (isHeading || !["header", "experience"].includes(section.kind)) continue;
      for (const [index, marker] of markers.entries()) {
        if (!/^Experiencia(?: laboral| profesional)?$/iu.test(marker.label)) continue;
        const end = markers[index + 1] ? markers[index + 1].start - 1 : line.text.length;
        const content = line.text.slice(marker.contentStart, end);
        const sentences = content.match(/^([^.]+\.) ([^.]+\.)$/u);
        if (!sentences || !INLINE_EMPLOYMENT.test(sentences[1]) || !isSafeInlineDuty(sentences[2])) continue;
        const start = marker.contentStart + sentences[1].length + 1;
        units.push(Object.freeze({
          sourceLineId: line.id, text: sentences[2], start, end, sourceEnd: lineStart + end, kind: "inline_experience",
          editable: true, unique: hasUniqueLiteral(source.text, sentences[2]),
        }));
      }
    }
  }
  return Object.freeze(units);
}

export function matchesCvTailoringUnit(unit: CvTailoringUnit, original: string): boolean {
  return unit.kind === "inline_experience"
    ? original === unit.text
    : Boolean(cvTailoringPhraseText(original)) && cvTailoringPhraseText(original) === cvTailoringPhraseText(unit.text);
}
