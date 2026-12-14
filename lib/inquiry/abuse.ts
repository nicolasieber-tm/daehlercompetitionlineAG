// Schutz gegen Missbrauch des öffentlichen Formulars (Sicherheitsprüfung
// 11.12.2026, Befund mail-1): Ohne Captcha konnte ein Bot fremde Adressen
// eintragen und dÄHLer Bestätigungsmails an Dritte senden lassen.
//
// 1. Honeypot: ein für Menschen unsichtbares Feld (components/flow/steps/
//    ContactStep.tsx). Ist es befüllt, war es ein Bot: die Route antwortet
//    mit einem scheinbaren Erfolg, speichert aber nichts und sendet nichts.
// 2. Limit pro Empfängeradresse, in der DB gezählt (übersteht Neustarts und
//    gilt für alle IPs): ab MAX_CONFIRMATIONS_PER_DAY Web-Anfragen derselben
//    Adresse in 24 h wird die Anfrage weiterhin gespeichert und an info@
//    gemeldet, die Bestätigungsmail an den Kunden aber nicht mehr gesendet.
//    So geht keine echte Anfrage verloren.
import { sql } from "@/lib/db/client";

// Bewusst kein Name wie "website" oder "url": Browser-Autofill und
// Passwortmanager befüllen solche Felder, dann ginge eine echte Anfrage verloren.
export const HONEYPOT_FIELD = "hpCheck";
export const MAX_CONFIRMATIONS_PER_DAY = 3;

/** true, wenn der rohe Request-Body das Honeypot-Feld befüllt hat. */
export function isHoneypotFilled(body: unknown): boolean {
  if (!body || typeof body !== "object") return false;
  const value = (body as Record<string, unknown>)[HONEYPOT_FIELD];
  return typeof value === "string" && value.trim() !== "";
}

/** Darf an diese Adresse noch eine Bestätigungsmail gehen? */
export async function mayConfirmTo(email: string): Promise<boolean> {
  const [row] = await sql<{ n: number }[]>`
    select count(*)::int as n from inquiries
    where source = 'web'
      and lower(email) = lower(${email})
      and created_at > now() - interval '24 hours'
  `;
  return (row?.n ?? 0) < MAX_CONFIRMATIONS_PER_DAY;
}
