import { ImageResponse } from "next/og";

export const alt = "ATS CV Optimizer — Optimiza tu CV para pasar filtros ATS";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#ffffff",
          color: "#111111",
          fontFamily: "sans-serif",
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontSize: 28, fontWeight: 400 }}>ATS CV OPTIMIZER</span>
          <span style={{ fontSize: 28, fontWeight: 700, color: "#E30613" }}>·</span>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            maxWidth: 900,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 64,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1,
            }}
          >
            Pasa el filtro ATS
            <br />
            de cada vacante.
          </div>
          <div style={{ fontSize: 32, color: "#525252", fontWeight: 400 }}>
            Score de afinidad, CV reescrito con palabras clave y PDF listo.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            width: "100%",
            height: 16,
            background: "#E30613",
            marginBottom: -32,
          }}
        />
      </div>
    ),
    size
  );
}