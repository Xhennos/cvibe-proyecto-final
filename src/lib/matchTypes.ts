export type OfertaRow = {
  id: string;
  slug: string;
  titulo: string;
  empresa: string;
  ubicacion: string;
  resumen: string;
  requisitos: string[];
  url: string;
  salario: string;
  contrato: string;
  publicada: string;
  affinity?: number;
};

export type MatchRow = {
  id: string;
  slug: string;
  titulo: string;
  empresa: string;
  ubicacion: string;
  resumen: string;
  requisitos: unknown;
  skills: unknown;
  url: string;
  salario: string;
  contrato: string;
  publicada: string;
  cos: number;
};

export const MATCH_LIMIT = 10;
