import type { MetadataRoute } from "next";
import { getAllOfertas } from "@/lib/data";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const now = new Date();
  const ofertas = getAllOfertas().map((o) => ({
    url: `${base}/ofertas/${o.slug}`,
    lastModified: o.actualizada ? new Date(o.actualizada) : now,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));
  return [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1 },
    {
      url: `${base}/vacantes`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${base}/planes`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    { url: `${base}/tablero`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    ...ofertas,
  ];
}