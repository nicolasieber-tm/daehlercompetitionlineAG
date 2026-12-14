// Vorschaubild für geteilte Links (WhatsApp, iMessage, LinkedIn, Facebook,
// Google-Button). Gilt für alle Seiten, auch für die Teilen-Links /p/…,
// Next.js setzt og:image und twitter:image automatisch. Dunkler Grund und
// weisses Logo wie der Mailkopf (public/img/mail-header.png), Brand-Rot als
// Akzent (CLAUDE.md: Rot #E21014, Dunkelgrau #181D1E).
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt = "dÄHLer Competition Line AG: Anfrage für Ihr Fahrzeug";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(path.join(process.cwd(), "public/img/daehler-logo-quality.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          background: "#181D1E",
          color: "#FFFFFF",
        }}
      >
        {/* Logo 440x103 (Originalgrösse), skaliert auf 560 Breite. */}
        <img src={logoSrc} width={560} height={131} alt="" />
        <div style={{ width: 120, height: 8, background: "#E21014", marginTop: 56, marginBottom: 40 }} />
        <div style={{ fontSize: 58, fontWeight: 700, lineHeight: 1.15 }}>
          Stellen Sie Ihr Paket zusammen.
        </div>
        <div style={{ fontSize: 32, marginTop: 20, color: "#C9CDCE" }}>
          Für BMW, MINI, Toyota und Wiesmann.
        </div>
      </div>
    ),
    size,
  );
}
