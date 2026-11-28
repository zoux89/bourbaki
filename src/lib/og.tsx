import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "./site";

/** Link-preview images (Open Graph / Twitter cards), drawn in the site's style. */

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const font = (file: string) =>
  readFile(join(process.cwd(), "src/assets/fonts", file));

interface OgImageInput {
  title: string;
  subtitle?: string;
  /** Small chips above the title, e.g. tags. */
  chips?: string[];
  /** Line at the bottom left, e.g. "September 2026 · 25 min read". */
  footer?: string;
}

export async function renderOgImage({
  title,
  subtitle,
  chips = [],
  footer,
}: OgImageInput) {
  const [bold, regular] = await Promise.all([
    font("Lexend-Bold.ttf"),
    font("Lexend-Regular.ttf"),
  ]);
  const ink = "#0a0a0a";

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#0066ff",
        padding: 48,
        fontFamily: "Lexend",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#ffffff",
          border: `6px solid ${ink}`,
          boxShadow: `14px 14px 0 0 ${ink}`,
          padding: 56,
          color: ink,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#0066ff",
              border: `4px solid ${ink}`,
              color: "#ffffff",
              fontSize: 34,
              fontWeight: 700,
            }}
          >
            {">_"}
          </div>
          <div style={{ fontSize: 36, fontWeight: 700 }}>{site.name}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {chips.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {chips.slice(0, 3).map((chip) => (
                <div
                  key={chip}
                  style={{
                    background: "#ffffff",
                    color: ink,
                    border: `3px solid ${ink}`,
                    fontSize: 24,
                    fontWeight: 700,
                    padding: "4px 14px",
                  }}
                >
                  {chip}
                </div>
              ))}
            </div>
          )}
          <div
            style={{
              fontSize: title.length > 48 ? 56 : 68,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -1,
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div style={{ fontSize: 30, color: "#555555", lineHeight: 1.3 }}>
              {subtitle}
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 26,
            color: "#555555",
          }}
        >
          <div>{footer ?? site.tagline}</div>
          <div style={{ color: "#0052cc", fontWeight: 700 }}>
            {site.url.replace(/^https?:\/\//, "")}
          </div>
        </div>
      </div>
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: "Lexend", data: bold, weight: 700, style: "normal" },
        { name: "Lexend", data: regular, weight: 400, style: "normal" },
      ],
    },
  );
}
