// Die vom Admin bearbeitete und gesendete Antwort (Antwortentwurf, siehe
// docs/architektur.md, Abschnitt "Antwortentwurf"). Betreff aus
// draft.subject, Text aus draft.body als Absätze. Kein zusätzlicher Inhalt,
// auch keine Fussnote (Wunsch dÄHLer 30.11.2026, sie passte im weiteren
// Mailverlauf nicht mehr): der Entwurf ist bereits vollständig (Anrede,
// Positionen, Preis, Termin, Signatur).
import type { MailInquiryContext } from "../types";
import { draftBlocks, renderMail } from "../render";

export function buildReply(ctx: MailInquiryContext): { subject: string; html: string; text: string } {
  const subject = ctx.draft.subject;

  // Aufzählungen mit hängendem Einzug, Preise rechtsbündig (draftBlocks()).
  const blocks = draftBlocks(ctx.draft.body);

  const { html, text } = renderMail({ blocks });
  return { subject, html, text };
}
