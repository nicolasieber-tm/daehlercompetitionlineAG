// Layout und Bausteine für HTML-Mails im dÄHLer-Brand-Look: dunkler Kopf
// mit dem originalen dÄHLer-Schriftzug, seit 30.11.2026 als ein Bild samt
// Hintergrund (public/img/mail-header.png, siehe layoutHtml()). Der Inhalt
// darunter ist schlicht schwarz auf weiss, ohne Farbakzente (ausser dem
// grünen PS-Zuwachs), graue Rahmen und Fusszeile (Wunsch dÄHLer 30.11.2026:
// antwortet er aus Outlook, läuft der Verlauf wie normaler Mailverkehr
// weiter). Tabellen-Layout, Inline-CSS,
// max. 600px, mobil lesbar. Siehe CLAUDE.md (Brand: Rot #E21014, Dunkelgrau
// #181D1E, Weiss) und docs/architektur.md, Abschnitt "Mail".
//
// Jeder Baustein liefert sowohl die HTML- als auch die Text-Variante
// (MailBlock), damit renderMail() beide Fassungen aus derselben Bausteinliste
// zusammensetzen kann und sie nie auseinanderlaufen.
import { getDictionary, tf } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/dictionaries";
import { chfPrice } from "@/lib/i18n/format";
import { vehicleDisplayLabel } from "@/lib/catalog/vehicle-label";
import { formatPowerPlusText } from "@/lib/catalog/power-before-after";
import type { BeforeAfterRow } from "@/lib/catalog/before-after";
import type { Model, ModelFamily } from "@/lib/db/rows";
import type { MailInquiryItem } from "./types";

const BRAND_RED = "#e21014";
const BRAND_DARK = "#243140"; // Hintergrund des Mail-Kopfs, wie im dÄHLer-Newsletter (Entscheid 16.12.2026)
const TEXT = "#000000";
const BORDER = "#e6e6e6";
const WHITE = "#ffffff";
// Einzige Farbe im Inhalt: der grüne PS-Zuwachs (Wunsch dÄHLer 30.11.2026).
const OK_GREEN_TEXT = "#1f7a4d";
const OK_GREEN_BG = "#e7f8ef";
const FONT = "Arial, Helvetica, sans-serif";
const MONO = "'Courier New', Courier, monospace";
// Wie das Display-Font (Barlow Condensed) im Flow (docs/architektur.md,
// Abschnitt "Design"), mit Arial/Helvetica-Fallback: Mailclients laden
// keine Google Fonts zuverlässig, Barlow steht deshalb nur an erster
// Stelle für Clients, die die Schrift lokal kennen oder <style>@font-face
// unterstützen - alle anderen fallen unverändert auf FONT zurück.
const DISPLAY_FONT = "'Barlow Condensed', Arial, Helvetica, sans-serif";

export interface MailBlock {
  html: string;
  text: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function nl2br(value: string): string {
  // Führende Leerzeichen einer Zeile (eingerückte Unterzeilen, z.B. die
  // Achsen eines Radsatzes im Antwortentwurf) bleiben als geschützte
  // Leerzeichen erhalten, sonst fasst HTML sie zusammen.
  return escapeHtml(value)
    .split("\n")
    .map((line) => line.replace(/^ +/, (spaces) => "&nbsp;".repeat(spaces.length)))
    .join("<br>");
}

// --- Kategorie- und Fahrzeug-Hilfen -----------------------------------------

/** Löst eine FlowCategory über das Dictionary auf ("motor" -> "Motor" / "Engine"). */
export function categoryLabel(category: string, locale: Locale): string {
  const dict = getDictionary(locale);
  const categories = dict.steps.wish.categories as Record<string, { title: string }>;
  return categories[category]?.title ?? category;
}

/** Löst eine ID aus einer {id,label}-Optionsliste des Dictionaries auf (Termin, Kanal, Charakter, Folgefragen). */
export function optionLabel(
  options: readonly { id: string; label: string }[] | undefined,
  id: string | null | undefined,
): string | null {
  if (!id || !options) return null;
  return options.find((o) => o.id === id)?.label ?? null;
}

/**
 * Erkennt die drei Kurzablauf-Platzhalterfamilien aus db/seed.sql
 * («Älteres Modell», «Älteres MINI-Modell», «Anderes Toyota-Modell», siehe
 * docs/architektur.md "has_pricelist bool (false für Wiesmann und «Älteres
 * Modell»-Platzhalter)"). Es gibt dafür kein eigenes DB-Flag (has_pricelist
 * ist auch bei Wiesmann false, dessen Familiennamen aber echte Modellnamen
 * sind, kein Platzhalter) - deshalb Namensmuster statt has_pricelist.
 *
 * Wird von vehicleLabel()/vehicleDisplayLabel() nicht (mehr) verwendet: die
 * Formel unterscheidet seit Prüfung Punkt 3 nicht mehr zwischen "echter"
 * Platzhalterfamilie und einer Familie ohne Modell-Katalog wie Wiesmann
 * (siehe lib/catalog/vehicle-label.ts) - bleibt aber exportiert, falls
 * andere Stellen (z.B. Admin-Filter) gezielt nach diesen drei Namen
 * unterscheiden wollen.
 */
export function isPlaceholderFamilyName(name: string): boolean {
  return /^(Älteres|Anderes)\b.*\bModell$/.test(name.trim());
}

/**
 * Kundensichtbare Fahrzeugbezeichnung aus Familie/Modell, oder
 * inquiries.vehicle_text als Fallback. Dünner Wrapper um vehicleDisplayLabel()
 * (lib/catalog/vehicle-label.ts) gegen die vollen ModelFamily/Model-Row-Typen
 * - die eigentliche Formel (samt den fünf Regeln aus docs/architektur.md,
 * Abschnitt "Fahrzeugbezeichnung") steht nur noch dort, damit
 * lib/inquiry/share.ts und components/flow/vehicleLabel.ts dieselbe Funktion
 * aufrufen statt eigene, auseinanderlaufende Kopien zu pflegen. Behält
 * bewusst die bisherige Objekt-Signatur ({family, model, vehicleText}) bei
 * (statt der positionalen Signatur von vehicleDisplayLabel()): sie wird an
 * gut einem Dutzend Stellen in lib/ und tests/ so aufgerufen, eine
 * Signaturänderung hier hätte keinen funktionalen Nutzen, nur unnötigen Diff.
 *
 * Korrektur 15.09.2026 (Kundenrückmeldung "BMW M2 G87, M2 liest sich
 * doppelt"): Linie und Modellname werden jetzt zu einem Satz verschmolzen
 * statt komma-getrennt aneinandergehängt, Codes stehen in Klammern am Ende
 * ("BMW M2 (G87)" statt "BMW M2 G87, M2") - siehe lib/catalog/vehicle-label.ts.
 */
export function vehicleLabel(params: {
  family: ModelFamily | null;
  model: Model | null;
  vehicleText: string | null;
  /** Kundenentscheid 17.09.2026: gewählte Alternative bei mehrdeutiger
   * Baureihe (inquiries.line), siehe vehicleDisplayLabel(). Optional
   * (Aufrufer ohne Anfrage-Kontext, z.B. Follow-up-Vorschau, liefern sie
   * nicht mit - verhält sich dann wie bisher). */
  line?: string | null;
}): string {
  return vehicleDisplayLabel(params.family, params.model, params.vehicleText, params.line);
}

/**
 * Firmenzeile für die Signatur (Antwortentwurf lib/draft/template.ts,
 * Follow-up-Mail lib/mail/templates/follow_up.ts): Firmenname
 * (settings.mail_from_name) plus Adresse (settings.company_address), Komma-
 * getrennt, Adresse nur wenn gesetzt.
 *
 * Befund «polish» #1 (Prüfung Phase B, Punkt 6 nachgebessert): der
 * ausgelieferte Seed-Wert für company_address ist selbst bereits
 * "dÄHLer Competition Line AG, Belp" (voller Firmenname inklusive), nicht
 * nur die reine Adresse "Belp" - mail_from_name unbedingt davorzusetzen
 * ergab dort "dÄHLer Competition Line AG, dÄHLer Competition Line AG,
 * Belp" (jede Follow-up-Mail betroffen, solange niemand company_address in
 * den Einstellungen von Hand kürzt). Statt company_address selbst
 * umzustellen (Migration/Seed/Admin-Hilfetext liegen ausserhalb der für
 * diese Korrektur zugewiesenen Dateien) hängt companyLine() den Namen nur
 * an, wenn die Adresse ihn nicht bereits selbst als Anfang enthält -
 * funktioniert unverändert für eine künftig auf die reine Adresse
 * gekürzte company_address ("Belp" -> "dÄHLer Competition Line AG, Belp"),
 * verdoppelt den Namen aber nicht mehr, wenn er schon Teil der Adresse ist.
 */
export function companyLine(name: string, address: string): string {
  if (!address) return name;
  if (!name) return address;
  return address.toLowerCase().startsWith(name.toLowerCase()) ? address : `${name}, ${address}`;
}

// --- Positionszeile (wiederverwendet die draft.*-Textbausteine, siehe
// docs/architektur.md "• Motor: Stufe 1 (620 PS / 740 Nm), ab CHF 4'180") ---

/**
 * products.description enthält bei allen Radsätzen echte Zeilenumbrüche aus
 * der Excel-Zelle (z.B. "10 x 20\" mit 275/30 20\n10 x 20\" mit 285/30 20"
 * für Vorder-/Hinterachse, siehe docs/excel-import.md). Roh in die
 * Positionszeile eingesetzt landete der Zeilenumbruch mitten in der
 * Klammer ("bestehend aus: (10 x 20\" ...\n10 x 20\" ...), ab CHF ...") -
 * Befund #2 der Anfrage-Prüfung. Für Kundentext (Antwortentwurf, Mails)
 * stattdessen zu einer Zeile zusammenfassen.
 */
/** Die Rohteile einer Positionszeile, ohne Zusammensetzung zu einer einzelnen Zeile. */
interface ItemLineParts {
  category: string;
  /** Name ohne trailing ":" (siehe itemLineText-Kommentar), unverändert. */
  name: string;
  /** Beschreibung in einzelne, getrimmte Zeilen zerlegt (leer, wenn keine Beschreibung). */
  descriptionLines: string[];
  /** Fertig formatierter Preis-Suffix (", ab CHF 4'180" / ", in Vorbereitung" / ", auf Anfrage" / ""). */
  price: string;
}

/**
 * Entfernt ein abschliessendes «bestehend aus:» (Radsätze der Excel,
 * «CDC1 FORGED Radsatz geschmiedet bestehend aus:») und einen verbleibenden
 * Doppelpunkt am Namensende. Für Darstellungen, in denen die Achsen als
 * eigene Zeilen folgen (Rückmeldung dÄHLer 28.10.2026).
 */
export function stripConsistsOf(name: string): string {
  return name
    .replace(/\s*bestehend aus\s*:?\s*$/i, "")
    .replace(/:\s*$/, "")
    .trim();
}

function itemLineParts(item: MailInquiryItem, locale: Locale): ItemLineParts {
  const dict = getDictionary(locale);
  const category = categoryLabel(item.category, locale);
  // Produktnamen wie "CDC1 FORGED Radsatz geschmiedet bestehend aus:" enden
  // in der Excel-Preisliste mit einem Doppelpunkt, der auf die anschliessend
  // umklammerte Beschreibung verweisen sollte ("... aus: (10 x 20\" ...)"),
  // vor der Klammer aber wie ein zweites Satzzeichen wirkt. Nur am
  // Namensende, nicht mitten im Namen (z.B. "Stufe 1: (Basis 480 PS) ...").
  const name = item.name.replace(/:\s*$/, "");
  const descriptionLines = item.description
    ? item.description
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean)
    : [];
  let price = "";
  if (item.price_status === "priced" && item.price_total != null) {
    price = tf(dict.draft.itemPrice, { price: chfPrice(item.price_total, locale, item.price_from === true) });
  } else if (item.price_status === "in_preparation") {
    price = dict.draft.itemPriceInPreparation;
  } else if (item.price_status === "on_request") {
    price = dict.draft.itemPriceOnRequest;
  }
  return { category, name, descriptionLines, price };
}

/**
 * Eine Positionszeile als reiner Text, exakt wie im Antwortentwurf
 * (lib/draft/template.ts): mehrzeilige Beschreibungen (Radsätze) werden zu
 * EINER Zeile mit Komma-Trennung zusammengefasst - der Antwortentwurf ist
 * reiner Fliesstext ohne die Einrückung, die itemList() (unten) für die
 * Mailvorlagen verwendet.
 */
export function itemLineText(item: MailInquiryItem, locale: Locale, opts?: { grouped?: boolean }): string {
  const dict = getDictionary(locale);
  const { category, name, descriptionLines, price } = itemLineParts(item, locale);
  const description =
    descriptionLines.length > 0
      ? tf(dict.draft.itemDescription, { description: descriptionLines.join(", ") })
      : "";
  // grouped: Zeile unter einer Bereichsüberschrift im Antwortentwurf
  // («- Stufe 1 ..., ab CHF 4'580»), ohne den Kategorienamen davor.
  return tf(opts?.grouped ? dict.draft.itemLineGrouped : dict.draft.itemLine, { category, name, description, price });
}

// --- Bausteine ---------------------------------------------------------------

export function paragraph(text: string): MailBlock {
  if (!text) return { html: "", text: "" };
  return {
    html: `<p style="margin:0 0 16px;">${nl2br(text)}</p>`,
    text,
  };
}

/** Mehrere durch Leerzeile getrennte Absätze (z.B. der Antwortentwurf) als eine Baustein-Liste. */
export function paragraphs(text: string): MailBlock[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map(paragraph);
}

export interface DefinitionRow {
  label: string;
  value: string;
}

/** Label/Wert-Zeilen, z.B. für die interne Ticket-Ansicht (inbox). */
export function definitionList(rows: DefinitionRow[]): MailBlock {
  const visible = rows.filter((r) => r.value);
  if (visible.length === 0) return { html: "", text: "" };
  const html =
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;font-size:14px;">` +
    visible
      .map(
        (r) =>
          `<tr><td style="padding:3px 12px 3px 0;color:${TEXT};white-space:nowrap;vertical-align:top;font-weight:bold;">${escapeHtml(r.label)}</td><td style="padding:3px 0;color:${TEXT};vertical-align:top;">${nl2br(r.value)}</td></tr>`,
      )
      .join("") +
    `</table>`;
  const text = visible.map((r) => `${r.label}: ${r.value}`).join("\n");
  return { html, text };
}

/**
 * Schritte untereinander (Kundenwunsch, Bestätigungsmail «nächste Schritte»):
 * je Eintrag die Beschriftung («Jetzt», «Innert 1 Arbeitstag», «Dann») als
 * eigene Zeile, der Text darunter - nicht nebeneinander wie definitionList().
 */
export function stepsList(rows: DefinitionRow[]): MailBlock {
  const visible = rows.filter((r) => r.value);
  if (visible.length === 0) return { html: "", text: "" };
  const html =
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;font-size:14px;">` +
    visible
      .map(
        (r) =>
          `<tr><td style="padding:0 0 10px;vertical-align:top;">` +
          `<div style="font-family:${DISPLAY_FONT};font-size:12px;text-transform:uppercase;letter-spacing:.06em;font-weight:bold;color:${TEXT};margin:0 0 2px;">${escapeHtml(r.label)}</div>` +
          `<div style="color:${TEXT};line-height:1.5;">${nl2br(r.value)}</div>` +
          `</td></tr>`,
      )
      .join("") +
    `</table>`;
  const text = visible.map((r) => `${r.label}\n  ${r.value}`).join("\n");
  return { html, text };
}

/**
 * Positionsliste für die Mailvorlagen (inbox, confirmation, summary; nicht
 * für den Antwortentwurf, der itemLineText() direkt verwendet). Leer ->
 * Fallback-Absatz. Prüfung Phase B, Punkt 2: eine EINZEILIGE Beschreibung
 * bleibt wie bisher in Klammern auf derselben Zeile ("Name (Beschreibung),
 * Preis"); eine MEHRZEILIGE Beschreibung (Radsätze mit getrennter Vorder-/
 * Hinterachsen-Zeile, siehe docs/excel-import.md) wird stattdessen unter der
 * Name/Preis-Zeile dargestellt - in der HTML-Fassung mit <br> zwischen den
 * Zeilen, in der Text-Fassung eingerückt -, statt (wie itemLineText() für
 * den Antwortentwurf) zu einer Komma-Zeile zusammengefasst zu werden.
 */
export function itemList(items: MailInquiryItem[], locale: Locale): MailBlock {
  const dict = getDictionary(locale);
  if (items.length === 0) {
    return paragraph(dict.draft.itemsFallback);
  }
  const rows = items.map((item) => itemLineParts(item, locale));
  const html =
    `<ul style="margin:0 0 16px;padding:0;list-style:none;">` +
    rows
      .map((r) => {
        const head = `${escapeHtml(r.category)}: ${escapeHtml(r.name)}`;
        const price = escapeHtml(r.price);
        if (r.descriptionLines.length === 0) {
          return `<li style="margin:0 0 8px;padding:8px 0;border-bottom:1px solid ${BORDER};">${head}${price}</li>`;
        }
        if (r.descriptionLines.length === 1) {
          return `<li style="margin:0 0 8px;padding:8px 0;border-bottom:1px solid ${BORDER};">${head} (${escapeHtml(
            r.descriptionLines[0],
          )})${price}</li>`;
        }
        const description = r.descriptionLines.map((line) => escapeHtml(line)).join("<br>");
        return `<li style="margin:0 0 8px;padding:8px 0;border-bottom:1px solid ${BORDER};">${head}${price}<br>${description}</li>`;
      })
      .join("") +
    `</ul>`;
  const text = rows
    .map((r) => {
      const head = `• ${r.category}: ${r.name}`;
      if (r.descriptionLines.length === 0) return `${head}${r.price}`;
      if (r.descriptionLines.length === 1) return `${head} (${r.descriptionLines[0]})${r.price}`;
      const indented = r.descriptionLines.map((line) => `    ${line}`).join("\n");
      return `${head}${r.price}\n${indented}`;
    })
    .join("\n");
  return { html, text };
}

/** Preis einer Position ohne das führende Komma der Fliesstext-Zeile («CHF 4'180», «in Vorbereitung»). */
function bareItemPrice(price: string): string {
  return price.replace(/^,\s*/, "");
}

const TABLE_CELL = `font-family:${FONT};font-size:14px;line-height:1.45;color:${TEXT};vertical-align:top;`;
const PRICE_CELL = `${TABLE_CELL}text-align:right;white-space:nowrap;padding:3px 0 3px 16px;`;

/**
 * Eine Zeile mit hängendem Einzug: Aufzählungszeichen links, eine zweite
 * Zeile beginnt unter dem Text statt am Zeilenanfang (Rückmeldung dÄHLer
 * 30.11.2026). margin-left/text-indent auf <p> verstehen auch Outlook und
 * die Gmail-App.
 */
function hangingLine(html: string): string {
  return `<p style="margin:0 0 0 14px;text-indent:-14px;">&bull;&nbsp;&nbsp;${html}</p>`;
}

function headingRow(text: string, first: boolean): string {
  return `<tr><td colspan="2" style="${TABLE_CELL}font-weight:bold;padding:${first ? 0 : 10}px 0 3px;">${escapeHtml(text)}</td></tr>`;
}

function priceRow(labelHtml: string, price: string): string {
  return (
    `<tr><td style="${TABLE_CELL}padding:3px 0;">${hangingLine(labelHtml)}</td>` +
    `<td style="${PRICE_CELL}">${escapeHtml(price)}</td></tr>`
  );
}

function tableHtml(rows: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:0 0 16px;">${rows}</table>`;
}

/**
 * Positionen als Tabelle (Rückmeldung dÄHLer 30.11.2026, «Zahlen in
 * tabellarischer Form»): nach Bereich gruppiert, Bereich als fette Zeile,
 * je Position eine Zeile mit hängendem Einzug, Preise rechtsbündig
 * untereinander. Mit `total` darunter die Summenzeile, ab drei Positionen
 * mit Preis (`total.packageText`) der Sonderpreis-Hinweis. Bestätigungsmail
 * und interne Anfrage-Mail.
 */
export function itemTable(
  items: MailInquiryItem[],
  locale: Locale,
  total?: {
    estimatedTotal: number | null;
    estimatedFrom?: boolean;
    hasOnRequest: boolean;
    multiple: boolean;
    packageText?: string | null;
  },
): MailBlock {
  const dict = getDictionary(locale);
  if (items.length === 0) return paragraph(dict.draft.itemsFallback);
  const groups = new Map<string, ItemLineParts[]>();
  for (const r of items.map((item) => itemLineParts(item, locale))) {
    groups.set(r.category, [...(groups.get(r.category) ?? []), r]);
  }
  const label = (r: ItemLineParts) => {
    const name = stripConsistsOf(r.name);
    if (r.descriptionLines.length === 0) return escapeHtml(name);
    if (r.descriptionLines.length === 1) return `${escapeHtml(name)} (${escapeHtml(r.descriptionLines[0])})`;
    return `${escapeHtml(name)}<br>${r.descriptionLines.map((line) => escapeHtml(line)).join("<br>")}`;
  };
  const labelText = (r: ItemLineParts) => {
    const name = stripConsistsOf(r.name);
    if (r.descriptionLines.length === 0) return name;
    if (r.descriptionLines.length === 1) return `${name} (${r.descriptionLines[0]})`;
    return `${name}\n${r.descriptionLines.map((line) => `     ${line}`).join("\n")}`;
  };

  let rows = [...groups]
    .map(([category, list], gi) => headingRow(category, gi === 0) + list.map((r) => priceRow(label(r), bareItemPrice(r.price))).join(""))
    .join("");
  let text = [...groups]
    .map(([category, list]) => `${category}\n${list.map((r) => `  • ${labelText(r)}${r.price}`).join("\n")}`)
    .join("\n\n");

  let after: MailBlock | null = null;
  if (total) {
    const pkg = dict.steps.done.package;
    const totalLabel = total.multiple
      ? total.hasOnRequest
        ? pkg.totalSingleWithOnRequest
        : pkg.totalSingle
      : total.hasOnRequest
        ? pkg.totalWithOnRequest
        : pkg.total;
    const value =
      total.estimatedTotal != null ? chfPrice(total.estimatedTotal, locale, total.estimatedFrom === true) : pkg.onRequest;
    rows +=
      `<tr><td style="${TABLE_CELL}font-weight:bold;padding:8px 0 0;border-top:1px solid ${TEXT};">${escapeHtml(totalLabel)}</td>` +
      `<td style="${PRICE_CELL}font-weight:bold;padding-top:8px;border-top:1px solid ${TEXT};">${escapeHtml(value)}</td></tr>`;
    text += `\n\n${totalLabel}: ${value}`;
    if (total.packageText) after = paragraph(total.packageText);
  }
  const html = `<div style="margin:0 0 16px;">${tableHtml(rows)}</div>`;
  if (!after) return { html, text };
  return { html: html + after.html, text: `${text}\n\n${after.text}` };
}

const DRAFT_BULLET = /^\s*[-•–]\s+/;
const DRAFT_PRICE = /,\s*((?:ab |from )?CHF\s?[\d'’.,]+(?:\.–|\.-)?|in Vorbereitung|auf Anfrage|in preparation|on request)\s*$/i;

/**
 * Text des Antwortentwurfs als Mail-Bausteine (Antwortmail, Entwurf in der
 * internen Anfrage-Mail). Absätze mit Aufzählung («Motor» / «- Stufe 1 …,
 * CHF 4'180») werden zur Tabelle wie itemTable(): Überschrift fett,
 * Aufzählungspunkt mit hängendem Einzug, ein Preis am Zeilenende in eine
 * eigene, rechtsbündige Spalte (Rückmeldung dÄHLer 30.11.2026). Alles
 * andere bleibt Absatz wie bisher. Die Textfassung bleibt der Entwurf
 * selbst, so wie er im Admin steht.
 */
export function draftBlocks(body: string): MailBlock[] {
  const blocks: MailBlock[] = [];
  let previousWasTable = false;
  for (const p of body.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean)) {
    // Summenabsatz direkt nach den Positionen («Summe der Einzelpreise: CHF
    // 17'060, inklusive …», «Ihr Sonderpreis für das Paket: CHF 15'900»):
    // als letzte Zeilen in dieselbe Preisspalte, mit Linie darüber
    // (Rückmeldung dÄHLer 30.11.2026). Hat dÄHLer die Zeile umformuliert und
    // passt sie nicht mehr, bleibt sie ein normaler Absatz.
    const totals = previousWasTable ? parseTotalLines(p) : null;
    if (totals) {
      const prev = blocks[blocks.length - 1];
      blocks[blocks.length - 1] = {
        html: prev.html.replace(/<\/table>$/, `${totals}</table>`),
        text: `${prev.text}\n\n${p}`,
      };
      previousWasTable = false;
      continue;
    }
    const block = draftBlock(p);
    previousWasTable = block.html.startsWith("<table");
    blocks.push(block);
  }
  return blocks;
}

const DRAFT_TOTAL = /^([^:\n]{3,60}):\s*((?:ab |from )?CHF\s?(?:[\d'’.,]+(?:\.–|\.-)?|\[[^\]]+\]))(?:,\s*(.*?))?\.?\s*$/i;

/** Zeilen eines Summenabsatzes als Tabellenzeilen (Label fett links, Betrag fett rechts, Zusatz klein darunter), sonst null. */
function parseTotalLines(p: string): string | null {
  const lines = p.split("\n");
  const matches = lines.map((line) => line.trim().match(DRAFT_TOTAL));
  if (matches.some((m) => !m)) return null;
  return (matches as RegExpMatchArray[])
    .map((m, i) => {
      const border = i === 0 ? `border-top:1px solid ${TEXT};` : "";
      const top = i === 0 ? 8 : 4;
      const note = m[3] ? `<br><span style="font-weight:normal;font-size:13px;">${escapeHtml(m[3])}</span>` : "";
      return (
        `<tr><td style="${TABLE_CELL}font-weight:bold;padding:${top}px 0 0;${border}">${escapeHtml(m[1])}${note}</td>` +
        `<td style="${PRICE_CELL}font-weight:bold;padding-top:${top}px;${border}">${escapeHtml(m[2])}</td></tr>`
      );
    })
    .join("");
}

/** Ein Absatz des Entwurfs: mit Aufzählung als Tabelle, sonst normaler Absatz. */
function draftBlock(p: string): MailBlock {
  const lines = p.split("\n");
  if (!lines.some((line) => DRAFT_BULLET.test(line))) return paragraph(p);
  // Zeilen ohne Aufzählungszeichen: eingerückt (Achszeilen eines
  // Radsatzes) gehören zur Position darüber, sonst Bereichsüberschrift.
  const entries: { kind: "heading" | "item"; label: string[]; price: string | null }[] = [];
  for (const line of lines) {
    const last = entries[entries.length - 1];
    if (DRAFT_BULLET.test(line)) {
      const content = line.replace(DRAFT_BULLET, "");
      const match = content.match(DRAFT_PRICE);
      entries.push(
        match && match.index !== undefined
          ? { kind: "item", label: [content.slice(0, match.index)], price: match[1] }
          : { kind: "item", label: [content], price: null },
      );
    } else if (/^\s+\S/.test(line) && last?.kind === "item") {
      last.label.push(line.trim());
    } else if (line.trim()) {
      entries.push({ kind: "heading", label: [line.trim()], price: null });
    }
  }
  const rows = entries
    .map((e, i) => {
      if (e.kind === "heading") return headingRow(e.label[0], i === 0);
      const labelHtml = e.label.map((part) => escapeHtml(part)).join("<br>");
      if (e.price === null) {
        return `<tr><td colspan="2" style="${TABLE_CELL}padding:3px 0;">${hangingLine(labelHtml)}</td></tr>`;
      }
      return priceRow(labelHtml, e.price);
    })
    .join("");
  return { html: tableHtml(rows), text: p };
}

/**
 * Kleine Zwischenüberschrift vor einem Block, z.B. "Vorher / Nachher"
 * (mail.shared.beforeAfterTitle) vor beforeAfterTable() unten.
 */
export function sectionHeading(text: string): MailBlock {
  if (!text) return { html: "", text: "" };
  return {
    html: `<div style="margin:0 0 8px;font-family:${FONT};font-size:13px;font-weight:bold;color:${TEXT};">${escapeHtml(
      text,
    )}</div>`,
    text: `${text}:`,
  };
}

/**
 * Grosse Zahlen-Zelle für die "Leistung"-Zeile der Vorher/Nachher-Tabelle
 * unten, wie .stat b / .delta .n in docs/vorschau.html und
 * components/ui/PowerValue.tsx im Flow: Zahl gross/fett in der
 * Display-Schrift, Einheit klein.
 */
function powerCellHtml(ps: number, nm: number | null, numberColor: string, unitColor: string): string {
  const unit = nm != null ? `PS · ${nm} Nm` : "PS";
  return (
    `<span style="font-family:${DISPLAY_FONT};font-size:28px;font-weight:bold;line-height:1;color:${numberColor};">${ps}</span>` +
    ` <span style="font-family:${DISPLAY_FONT};font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:.04em;color:${unitColor};white-space:nowrap;">${escapeHtml(
      unit,
    )}</span>`
  );
}

function powerTextValue(ps: number, nm: number | null): string {
  return nm != null ? `${ps} PS · ${nm} Nm` : `${ps} PS`;
}

/** Vorher/Nachher-Zellinhalt einer Zeile, für die dreispaltige und die gestapelte Variante gleichermassen (siehe beforeAfterTable() unten). */
function rowCellsHtml(row: BeforeAfterRow): { beforeHtml: string; afterHtml: string } {
  if (!row.power) {
    return { beforeHtml: escapeHtml(row.before), afterHtml: escapeHtml(row.after) };
  }
  const plus = formatPowerPlusText(row.power);
  const extrasHtml = row.extras
    ? `<br><span style="font-family:${FONT};font-size:12px;font-weight:normal;color:${TEXT};">${escapeHtml(
        row.extras,
      )}</span>`
    : "";
  return {
    beforeHtml: powerCellHtml(row.power.beforePs, null, TEXT, TEXT),
    afterHtml:
      powerCellHtml(row.power.afterPs, row.power.afterNm, TEXT, TEXT) +
      ` <span style="display:inline-block;padding:2px 7px;border-radius:3px;background:${OK_GREEN_BG};color:${OK_GREEN_TEXT};font-family:${MONO};font-size:12px;font-weight:bold;">${escapeHtml(
        plus,
      )}</span>` +
      extrasHtml,
  };
}

/**
 * Vorher/Nachher-Tabelle wie im Kundenflow (docs/vorschau.html,
 * beforeAfter(); components/ui/BeforeAfter.tsx), hier für die
 * Kundenmails (Kundenwunsch, siehe CLAUDE.md Abschnitt "AUFGABE"):
 * Bestätigung, Zusammenfassung, und (als kompakter Klartext-Block, siehe
 * monoBlock() unten) die interne Anfrage-Mail. `rows` kommt aus der
 * gemeinsamen Zeilen-Herleitung lib/catalog/before-after.ts
 * buildBeforeAfterRows() (dieselbe Semantik wie im Flow).
 *
 * Tabellen-Layout, ausschliesslich Inline-Styles auf `<table>`/`<td>` (wie
 * die übrigen Bausteine hier, z.B. definitionList()/estimateBox()) - KEIN
 * `<style>`-Block. **Korrektur 16.09.2026** (Prüfer-Befund, Beleg Anfrage
 * 2026-0272): eine frühere Fassung hielt zwei fertige Markup-Varianten pro
 * Zeile vor (dreispaltig + bereits gestapelt) und blendete die passende
 * über einen `<style>`-Block mit `@media`-Regel ein/aus. Mailclients, die
 * `<style>` verwerfen statt nur `@media` zu ignorieren (z.B. die Gmail-App
 * bei Nicht-Google-Konten, Gmail-Webmail, diverse Webmailer), zeigten dann
 * BEIDE Varianten gleichzeitig - jede Zeile doppelt, ohne die rote
 * "Nachher"-Kopfzeile und ohne die Spaltenbreiten aus dem verworfenen
 * `<style>`-Block, bei 2026-0272 dazu ein horizontaler Overflow bei 375px
 * (die gestapelte Variante war ohne dessen `word-wrap`-Regel ungebrochen
 * breit). Danach genau EINE Markup-Variante, aber als dreispaltige Tabelle
 * mit Prozentbreiten (Label 34%, Vorher/Nachher je 33%) - das behob
 * Verdopplung und Overflow, liess der Vorher/Nachher-Wertspalte auf
 * iPhone-Breiten (375-430px) aber nur ~74-92px Innenbreite. Mit der realen
 * Anfrage 2026-0272 brach dort ein grosser Teil der Wörter mitten im Wort
 * um, ohne Trennstrich ("Serienanla/ge", "Kompletta/nlage",
 * "Hochleistungskatalysat/oren") - zweiter Prüfer-Befund, siehe
 * docs/architektur.md.
 *
 * **Korrektur 2 (16.09.2026)**, Prüfer-Vorschlag: jede Zeile bekommt statt
 * dreier schmaler Spalten EINE volle Zeile für Kategorie-Label
 * (Kopfzeile), gefolgt von EINER weiteren vollen Zeile für den fliessenden
 * Text "Vorher → Nachher" (`colspan="2"`, wie components/ui/BeforeAfter.tsx
 * unter 600px stapelt: Kategorie als Überschrift, darunter Vorher/Nachher
 * in freiem Fliesstext statt in zwei starren Hälften). Dadurch steht auf
 * jeder Breite die GESAMTE Innenbreite der Mail (bei 375px rund 270-290px
 * statt zuvor 74-92px je Spalte) für den Umbruch zur Verfügung, echte
 * Leerzeichen-Wortgrenzen greifen also fast immer zuerst - nur einzelne,
 * sehr lange deutsche Komposita ohne Leerzeichen (z.B.
 * "Hochleistungskatalysatoren", 26 Zeichen) können auch so noch mitten im
 * Wort umbrechen; kein `<style>`-Block, keine `@media`-Regel, weiterhin nur
 * EIN Markup pro Zeile (kein Duplikat-Risiko). Die Kopfzeile "Vorher" /
 * "Vorher → Nachher · by dÄHLer" ist eine einzeilige Legende (colspan 2) - nur die
 * Datenzeilen sind jetzt volle Breite. Verifiziert mit
 * `scratchpad/verify-mail-ba/wrap.ts` (Playwright, `Range.getClientRects`
 * pro Wort) über die gerenderte confirmation von 2026-0272: siehe
 * docs/architektur.md für die gemessenen Werte. Das `class="ba-tbl"`-
 * Attribut auf dem `<table>` unten trägt bewusst KEIN CSS mehr (kein
 * Stylesheet definiert diese Klasse) - reiner, stabiler Hook für
 * Tests/Sichtprüfung, um die Tabelle im Markup zu finden.
 */
export function beforeAfterTable(rows: BeforeAfterRow[], locale: Locale): MailBlock {
  if (rows.length === 0) return { html: "", text: "" };
  const dict = getDictionary(locale);
  const ba = dict.steps.done.beforeAfter;

  // Je Kategorie ein Block, untereinander (Wunsch des Kunden): Kategorie-
  // Label, darunter "Vorher" mit Wert, darunter "Nachher · by dÄHLer"
  // mit dem Wert fett bzw. bei der Leistung mit grossen Zahlen und Plus.
  const subLabel = (text: string, color: string) =>
    `<div style="font-family:${FONT};font-size:10px;text-transform:uppercase;letter-spacing:.06em;font-weight:bold;color:${color};margin:6px 0 2px;">${escapeHtml(
      text,
    )}</div>`;
  const bodyRows = rows
    .map((row) => {
      const { beforeHtml, afterHtml } = rowCellsHtml(row);
      const labelHtml = `<div style="font-family:${DISPLAY_FONT};font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:${TEXT};font-weight:bold;">${escapeHtml(
        row.label,
      )}</div>`;
      const beforeBlock =
        subLabel(ba.before, TEXT) +
        `<div style="font-family:${FONT};font-size:14px;line-height:1.5;color:${TEXT};">${beforeHtml}</div>`;
      const afterBlock =
        subLabel(ba.after, TEXT) +
        `<div style="font-family:${FONT};font-size:14px;line-height:1.5;color:${TEXT};font-weight:bold;">${afterHtml}</div>`;
      return (
        `<tr><td colspan="2" style="padding:10px 8px 12px;text-align:left;vertical-align:top;border-top:1px solid ${BORDER};word-wrap:break-word;overflow-wrap:break-word;">` +
        labelHtml +
        beforeBlock +
        afterBlock +
        `</td></tr>`
      );
    })
    .join("");

  const html =
    `<table role="presentation" class="ba-tbl" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;border-collapse:collapse;margin:0 0 16px;table-layout:fixed;">` +
    `${bodyRows}</table>`;

  const text = rows
    .map((row) => {
      let beforeText = row.before;
      let afterText = row.after;
      if (row.power) {
        beforeText = powerTextValue(row.power.beforePs, null);
        afterText = `${powerTextValue(row.power.afterPs, row.power.afterNm)} (${formatPowerPlusText(row.power)})${
          row.extras ? ` · ${row.extras}` : ""
        }`;
      }
      return `${row.label}\n  ${ba.before}: ${beforeText}\n  ${ba.after}: ${afterText}`;
    })
    .join("\n\n");

  return { html, text };
}

/**
 * Klartext-Block in Monospace, z.B. für die kompakte Vorher/Nachher-
 * Übersicht in der internen Anfrage-Mail (inbox.ts, "damit dÄHLer dasselbe
 * sieht" wie der Kunde) - dieselben Zeilen wie beforeAfterTable().text
 * oben, hier ohne die farbige HTML-Tabelle.
 */
export function monoBlock(text: string): MailBlock {
  if (!text) return { html: "", text: "" };
  return {
    html: `<pre style="margin:0 0 16px;padding:12px 14px;background:${WHITE};border:1px solid ${BORDER};font-family:${MONO};font-size:12px;line-height:1.5;color:${TEXT};white-space:pre-wrap;overflow-x:auto;">${escapeHtml(
      text,
    )}</pre>`,
    text,
  };
}

/**
 * Richtpreis als normaler Absatz, ohne Box und roten Balken (Rückmeldung
 * dÄHLer 26.11.2026). Bei mehreren Positionen mit Preis (`packageText`
 * gesetzt, Mailtext text_package_offer) heisst die Summe «Summe der
 * Einzelpreise», darunter steht der Paket-Hinweis (lib/catalog/package.ts).
 * Ohne `packageText` (interne Anfrage-Mail, Einzelposition) nur die Summe.
 */
export function estimateBox(params: {
  estimatedTotal: number | null;
  /** «ab» vor der Summe, wenn eine der Positionen in der Excel «ab» führt. */
  estimatedFrom?: boolean;
  hasOnRequest: boolean;
  locale: Locale;
  packageText?: string | null;
  /** Ab zwei Positionen mit Preis: «Summe der Einzelpreise» (lib/catalog/package.ts). */
  multiple?: boolean;
}): MailBlock {
  const dict = getDictionary(params.locale);
  const pkg = dict.steps.done.package;
  const label = params.multiple || params.packageText
    ? params.hasOnRequest
      ? pkg.totalSingleWithOnRequest
      : pkg.totalSingle
    : params.hasOnRequest
      ? pkg.totalWithOnRequest
      : pkg.total;
  const value =
    params.estimatedTotal != null
      ? chfPrice(params.estimatedTotal, params.locale, params.estimatedFrom === true)
      : pkg.onRequest;
  const html =
    `<p style="margin:0 0 16px;">${escapeHtml(label)}: <b style="color:${TEXT};">${escapeHtml(value)}</b></p>`;
  const text = `${label}: ${value}`;
  if (!params.packageText) return { html, text };
  const note = paragraph(params.packageText);
  return { html: html + note.html, text: `${text}\n\n${note.text}` };
}

/** Prüfhinweise als Liste (nur intern, inbox). */
export function checklist(items: string[]): MailBlock {
  if (items.length === 0) return { html: "", text: "" };
  const html =
    `<ul style="margin:0 0 16px;padding-left:18px;color:${TEXT};">` +
    items.map((i) => `<li style="margin:0 0 6px;">${escapeHtml(i)}</li>`).join("") +
    `</ul>`;
  const text = items.map((i) => `▸ ${i}`).join("\n");
  return { html, text };
}

/** Antwortentwurf als Blockzitat in der internen Anfrage-Mail, mit derselben Struktur wie in der Antwortmail (draftBlocks()). */
export function draftQuote(body: string): MailBlock[] {
  if (!body) return [];
  const inner = draftBlocks(body);
  const html = `<blockquote style="margin:0 0 16px;padding:12px 16px;border-left:3px solid ${BORDER};background:${WHITE};color:${TEXT};">${inner
    .map((b) => b.html)
    .join("\n")}</blockquote>`;
  return [{ html, text: quote(body).text }];
}

/** Blockzitat, z.B. Kundennachricht oder Antwortentwurf-Vorschau in der internen Mail. */
export function quote(text: string): MailBlock {
  if (!text) return { html: "", text: "" };
  const html = `<blockquote style="margin:0 0 16px;padding:12px 16px;border-left:3px solid ${BORDER};background:${WHITE};color:${TEXT};">${nl2br(
    text,
  )}</blockquote>`;
  const quoted = text
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n");
  return { html, text: quoted };
}

/** Button-Link, bulletproof genug für die gängigen Mailclients (einfache Tabellenzelle statt Bild). */
export function buttonLink(label: string, url: string): MailBlock {
  if (!label || !url) return { html: "", text: "" };
  const html =
    `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 20px;">` +
    `<tr><td style="border-radius:4px;background:${BRAND_RED};">` +
    `<a href="${escapeHtml(url)}" style="display:inline-block;padding:12px 22px;font-family:${FONT};font-size:14px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:4px;">${escapeHtml(
      label,
    )}</a>` +
    `</td></tr></table>`;
  const text = `${label}: ${url}`;
  return { html, text };
}

// --- Layout --------------------------------------------------------------

function headerImageUrl(): string {
  const base = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
  return `${base}/img/mail-header.png`;
}

function layoutHtml(params: { title?: string; bodyHtml: string }): string {
  const heading = params.title
    ? `<h1 style="margin:0 0 18px;font-family:${FONT};font-size:19px;line-height:1.3;color:${TEXT};">${escapeHtml(
        params.title,
      )}</h1>`
    : "";
  return (
    `<div style="background:${WHITE};padding:24px 0;">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${WHITE};">` +
    `<tr><td align="center" style="padding:0 16px;">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:${WHITE};">` +
    // Kopf als ein Bild, dunkler Hintergrund und Logo zusammen
    // (public/img/mail-header.png, 1200 x 212 px für Retina, angezeigt mit
    // 600 px): die Gmail-App im Dunkelmodus kehrt Hintergrundfarben um, aus
    // dem dunklen Balken wurde ein heller (Rückmeldung dÄHLer 30.11.2026).
    // Bilder kehrt sie nicht um. Die Hintergrundfarbe bleibt für Clients
    // mit Bilder-Blocker, dort steht dann der Alt-Text.
    `<tr><td style="background:${BRAND_DARK};padding:0;line-height:0;font-size:0;">` +
    `<img src="${escapeHtml(headerImageUrl())}" width="600" alt="dÄHLer Competition Line AG" style="display:block;border:0;outline:none;width:100%;max-width:600px;height:auto;font-family:${FONT};font-size:18px;line-height:1.4;font-weight:bold;color:#ffffff;">` +
    `</td></tr>` +
    `<tr><td style="padding:28px;font-family:${FONT};color:${TEXT};font-size:15px;line-height:1.55;">` +
    heading +
    params.bodyHtml +
    `</td></tr>` +
    `</table></td></tr></table></div>`
  );
}

function layoutText(params: { title?: string; bodyText: string }): string {
  const lines = ["dÄHLer Competition Line AG", ""];
  if (params.title) lines.push(params.title, "");
  lines.push(params.bodyText);
  return lines.join("\n");
}

/** Setzt eine Bausteinliste (siehe oben) zu einer vollständigen HTML- und Text-Mail zusammen. */
export function renderMail(params: { title?: string; blocks: MailBlock[] }): { html: string; text: string } {
  const bodyHtml = params.blocks.map((b) => b.html).filter(Boolean).join("\n");
  const bodyText = params.blocks
    .map((b) => b.text)
    .filter(Boolean)
    .join("\n\n");
  return {
    html: layoutHtml({ title: params.title, bodyHtml }),
    text: layoutText({ title: params.title, bodyText }),
  };
}
