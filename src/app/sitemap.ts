import type { MetadataRoute } from "next";
import { getAllOfertas } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://ats-cv-optimizer.vercel.app";
  const ofertas = getAllOfertas().map((o) => ({
    url: `${base}/ofertas/${o.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.7,
  }));
  return [
    { url: base, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    ...ofertas,
  ];
}
