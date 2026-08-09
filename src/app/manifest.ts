import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ATS CV Optimizer",
    short_name: "ATS CV",
    description:
      "Optimiza tu CV para pasar filtros ATS: score de afinidad, CV reescrito con palabras clave y PDF descargable.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#E30613",
    icons: [
      { src: "/icon", sizes: "64x64", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}