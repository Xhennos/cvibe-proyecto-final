const BOUNDARY_LEFT = "(^|[^a-záéíóúñ0-9])";
const BOUNDARY_RIGHT = "([^a-záéíóúñ0-9]|$)";

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function skillAppearsIn(skill: string, text: string): boolean {
  const needle = escapeRe(skill.toLowerCase());
  return new RegExp(`${BOUNDARY_LEFT}${needle}${BOUNDARY_RIGHT}`, "i").test(text.toLowerCase());
}

export function countOverlappingSkills(offerSkills: string[], cvText: string): number {
  return offerSkills.filter((s) => skillAppearsIn(s, cvText)).length;
}

export function computeAffinity(cosine: number, overlap: number, overlapCap = 3): number {
  const kw = Math.min(overlap / overlapCap, 1);
  const score = 0.6 * Math.max(0, Math.min(1, cosine)) + 0.4 * kw;
  return Math.round(score * 100);
}
