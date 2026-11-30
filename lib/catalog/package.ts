// Mehrere Positionen (Rückmeldung dÄHLer 26.11.2026, präzisiert 27.11. und
// 30.11.2026): Ab zwei Positionen mit Preis zeigen Navigation,
// Abschluss-Screen, Teilen-Seite und Bestätigungsmail die «Summe der
// Einzelpreise». Ab drei Positionen gibt es bei dÄHLer einen Sonderpreis:
// darunter steht dann der Mailtext text_package_offer (lib/mail/texts.ts),
// und der Antwortentwurf bekommt eine Zeile für den Sonderpreis, die
// Christoph Dähler ausfüllt (die Excel führt keine Paketpreise).

/** Anzahl Positionen mit Preis, ab der die Summe «Summe der Einzelpreise» heisst. */
export const MULTIPLE_MIN_PRICED_ITEMS = 2;

/** Anzahl Positionen mit Preis, ab der es einen Sonderpreis gibt. */
export const PACKAGE_MIN_PRICED_ITEMS = 3;

function pricedCount(pricedFlags: readonly boolean[]): number {
  return pricedFlags.filter(Boolean).length;
}

/** true ab MULTIPLE_MIN_PRICED_ITEMS Positionen mit Preis: «Summe der Einzelpreise» statt Richtpreis. */
export function isMultiple(pricedFlags: readonly boolean[]): boolean {
  return pricedCount(pricedFlags) >= MULTIPLE_MIN_PRICED_ITEMS;
}

/** true ab PACKAGE_MIN_PRICED_ITEMS Positionen mit Preis: Sonderpreis-Hinweis. */
export function isPackage(pricedFlags: readonly boolean[]): boolean {
  return pricedCount(pricedFlags) >= PACKAGE_MIN_PRICED_ITEMS;
}
