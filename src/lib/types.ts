export interface ChangelogEntry {
  original_phrase: string;
  optimized_phrase: string;
  reason: string;
}

export interface OptimizedExperience {
  company: string;
  role: string;
  bullet_points: string[];
}

export interface TailoredCv {
  professional_summary: string;
  optimized_experience: OptimizedExperience[];
}

export interface AtsResponse {
  ats_affinity_score: number;
  technical_skill_gaps: string[];
  changelog: ChangelogEntry[];
  tailored_cv: TailoredCv;
}

export interface OptimizeRequest {
  user_cv_text: string;
  job_description_text: string;
}

export interface ScanRequest {
  user_cv_text: string;
}

export interface ScanResponse {
  ats_score: number;
  structure_issues: string[];
  parse_warnings: string[];
  keyword_suggestions: string[];
  strengths: string[];
  changelog: ChangelogEntry[];
  scan_summary: string;
}

export interface OptimizeError {
  error: string;
}

export type CvSectionKind = "header" | "summary" | "experience" | "education" | "skills" | "languages" | "projects" | "certifications" | "contact" | "references";

export type CvSourceLine = Readonly<{
  id: string;
  text: string;
}>;

export type CvSourceSection = Readonly<{
  id: string;
  kind: CvSectionKind;
  heading: CvSourceLine | null;
  lines: readonly CvSourceLine[];
}>;

export type CvSourceWarning = "insufficient_text" | "uncertain_structure" | "possible_layout_noise" | "analysis_truncated";

export type CvSourceSnapshot = Readonly<{
  version: 1;
  text: string;
  sections: readonly CvSourceSection[];
  warnings: readonly CvSourceWarning[];
}>;

export type CvChangeStatus = "verified" | "user_applied" | "unchanged" | "unmatched" | "ambiguous" | "conflict" | "protected" | "unverified" | "invalid";

export type CvChangeDecision = Readonly<{
  proposalIndex: number;
  sourceLineId: string | null;
  status: CvChangeStatus;
}>;

export type CvDocumentLine = CvSourceLine & Readonly<{
  sourceText: string;
  proposalIndex: number | null;
}>;

export type CvDocumentSection = Readonly<{
  id: string;
  kind: CvSectionKind;
  heading: CvSourceLine | null;
  lines: readonly CvDocumentLine[];
}>;

export type CvDocument = Readonly<{
  source: CvSourceSnapshot;
  sections: readonly CvDocumentSection[];
  changes: readonly CvChangeDecision[];
  pdfUnavailableReason: string | null;
}>;

export type OptimizeSubmission = Readonly<{
  source: CvSourceSnapshot;
  request: Readonly<OptimizeRequest>;
}>;

export type OptimizeResult = Omit<AtsResponse, "changelog"> & {
  changelog: readonly Readonly<ChangelogEntry>[];
  remaining?: number;
  pdf_allowed?: boolean;
  cover_letter_available?: boolean;
  submission: OptimizeSubmission;
  document: CvDocument;
};
