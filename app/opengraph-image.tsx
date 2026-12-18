import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Interim share image in brand colours (typographic, no logo).
 * Replace with an approved image once the logo/photography is supplied.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#5c1b2f",
          color: "#f8f5ef",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 520,
            height: 520,
            borderRadius: 9999,
            border: "4px solid #ddc18c",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 496,
            height: 496,
            borderRadius: 9999,
            border: "2px solid #ddc18c",
            display: "flex",
          }}
        />
        <div style={{ fontSize: 120, fontFamily: "serif", letterSpacing: -2, display: "flex" }}>{site.name}</div>
        <div style={{ marginTop: 20, fontSize: 30, color: "#eadbd4", fontFamily: "serif", display: "flex" }}>
          {site.tagline}
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 40,
            fontSize: 22,
            letterSpacing: 4,
            color: "#eadbd4",
            display: "flex",
          }}
        >
          {`EST ${site.established} · BENGALURU`}
        </div>
      </div>
    ),
    size,
  );
}
