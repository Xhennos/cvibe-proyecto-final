import type { MetadataRoute } from "next";
import { getAllOfertas } from "@/lib/data";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const ofertas = getAllOfertas().map((o) => ({
    url: `${base}/ofertas/${o.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.7,
  }));
  return [
    { url: base, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/tablero`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    ...ofertas,
  ];
}
