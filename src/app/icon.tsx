import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#111111",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "#E30613",
            width: "100%",
            height: "100%",
            color: "#ffffff",
            fontSize: 36,
            fontWeight: 800,
            fontFamily: "sans-serif",
          }}
        >
          CV
        </div>
      </div>
    ),
    size
  );
}