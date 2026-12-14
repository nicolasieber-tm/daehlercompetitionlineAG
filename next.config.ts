import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Verhindert, dass Next.js die Workspace-Root falsch erkennt, wenn
  // ausserhalb des Repos (z. B. im Home-Verzeichnis) ein weiteres
  // package-lock.json liegt.
  outputFileTracingRoot: path.join(__dirname),

  // Security-Header (Sicherheitsprüfung 11.12.2026, Befund hdr-1). Die App
  // wird nirgends eingebettet (CLAUDE.md: kein Embed, nur Buttons auf
  // daehler.com), Einbetten in fremde Seiten ist deshalb ganz verboten.
  // Keine vollständige CSP: Next.js braucht Inline-Scripts, eine CSP mit
  // Nonces wäre ein eigener Umbau.
  async headers() {
    const common = [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
      { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    return [
      { source: "/:path*", headers: [...common, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] },
      // Teilen-Link: Token nie per Referer an fremde Seiten weitergeben.
      { source: "/p/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
      { source: "/api/p/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};

export default nextConfig;
