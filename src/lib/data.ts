import { readFileSync } from "node:fs";
import path from "node:path";
import { OFERTAS, type Oferta } from "@/lib/ofertas";

type OfertaRaw = {
  slug: string;
  titulo: string;
  empresa: string;
  ubicacion: string;
  seniority?: string;
  resumen: string;
  requisitos: string[];
  url?: string;
  portal?: string;
  salario?: string;
  contrato?: string;
  publicada?: string;
  empresa_url?: string;
  actualizada?: string;
};

function loadFromJson(): Oferta[] {
  const file = path.join(process.cwd(), "data", "ofertas.json");
  const raw = JSON.parse(readFileSync(file, "utf8")) as { ofertas?: OfertaRaw[] };
  if (!Array.isArray(raw.ofertas)) return OFERTAS;
  const ofertas: Oferta[] = raw.ofertas.map((o) => ({
    slug: o.slug,
    titulo: o.titulo,
    empresa: o.empresa,
    ubicacion: o.ubicacion,
    seniority: o.seniority ?? "",
    resumen: o.resumen,
    requisitos: Array.isArray(o.requisitos) ? o.requisitos : [],
    url: o.url,
    portal: o.portal,
    salario: o.salario,
    contrato: o.contrato,
    publicada: o.publicada,
    empresa_url: o.empresa_url,
    actualizada: o.actualizada,
  }));
  return ofertas.length > 0 ? ofertas : OFERTAS;
}

let cache: Oferta[] | null = null;

export function getAllOfertas(): Oferta[] {
  if (cache) return cache;
  try {
    cache = loadFromJson();
  } catch {
    cache = OFERTAS;
  }
  return cache;
}

export function getOfertaBySlug(slug: string): Oferta | undefined {
  return getAllOfertas().find((o) => o.slug === slug);
}
