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

export interface OptimizeError {
  error: string;
}
