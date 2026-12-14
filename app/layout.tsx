import type { Metadata } from "next";
import { Barlow, Barlow_Condensed, IBM_Plex_Mono } from "next/font/google";
import { getLocaleFromCookies, LocaleProvider } from "@/lib/i18n";
import "./globals.css";

// Fonts aus docs/architektur.md, Abschnitt "Design", als CSS-Variablen
// eingebunden. Die Variablen werden in app/globals.css im @theme-Block
// auf --font-display / --font-body / --font-mono gemappt.
const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const TITLE = "Anfrage | dÄHLer Competition Line AG";
const DESCRIPTION =
  "Stellen Sie Ihr Paket für BMW, MINI, Toyota oder Wiesmann zusammen: Motor, Auspuff, Fahrwerk, Räder, Exterieur und Interieur, mit unverbindlichen Richtpreisen. dÄHLer Competition Line AG, Belp.";

// Link-Vorschau (Open Graph, 14.12.2026): Titel, Beschreibung und Bild
// (app/opengraph-image.tsx), wenn der Link geteilt wird. Die Seite bleibt
// für Suchmaschinen gesperrt (robots), Link-Vorschauen von WhatsApp & Co.
// funktionieren trotzdem. metadataBase macht die Bild-URL absolut.
// Robust gegen eine App-URL ohne Protokoll (z. B. "anfrage.daehler.com"):
// new URL() würde sonst den Build abbrechen.
function appBaseUrl(): URL {
  const raw = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").trim();
  try {
    return new URL(/^https?:\/\//.test(raw) ? raw : `https://${raw}`);
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata: Metadata = {
  metadataBase: appBaseUrl(),
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    siteName: "dÄHLer Competition Line AG",
    title: TITLE,
    description: DESCRIPTION,
    locale: "de_CH",
    alternateLocale: ["en_GB"],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getLocaleFromCookies();

  return (
    // Die next/font-Variablenklassen müssen auf <html> (== :root) sitzen,
    // nicht auf <body>: app/globals.css setzt --font-display/--font-body/
    // --font-mono im @theme-Block auf :root und referenziert dort
    // --font-barlow-condensed usw. per var(...) OHNE Fallback-Argument. Ein
    // var()-Verweis auf eine an diesem Element (hier :root) nicht
    // deklarierte Eigenschaft macht die GANZE Deklaration am Punkt ihrer
    // eigenen Zuweisung ungültig ("guaranteed-invalid value") - dieser
    // ungültige Wert vererbt sich dann unverändert an alle Nachfahren
    // (body, h1, ...), unabhängig davon, dass --font-barlow-condensed dort
    // (vormals nur auf <body>) durchaus definiert war: Custom Properties
    // werden pro deklarierendem Element aufgelöst, nicht pro Verwendung.
    // Ergebnis: --font-display/--font-body/--font-mono griffen im gesamten
    // Kundenflow nie, der Browser fiel auf die Fallback-Schriften
    // ("Arial Narrow"/"Helvetica Neue"/Menlo) zurück (Prüfung, Befund 1).
    <html lang={lang} data-theme="dark" className={`${barlowCondensed.variable} ${barlow.variable} ${ibmPlexMono.variable}`}>
      <body className="antialiased">
        <LocaleProvider initialLocale={lang}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
