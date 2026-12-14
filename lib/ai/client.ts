// Anthropic-Client für Posten 3 (Schnellweg) und optional das Antwortentwurf-
// Polishing (lib/draft/polish.ts, ausserhalb dieser Aufgabe). Lazy erzeugt
// wie lib/mail/resend.ts: der Client (und die Prüfung des SDK, ob ein
// Api-Key vorliegt) entsteht erst beim ersten tatsächlichen Aufruf, nicht
// beim Import dieses Moduls, damit Tests und `npm run build` auch ohne
// ANTHROPIC_API_KEY laufen.
//
// Modell-IDs und Tool-Use-Konventionen aus dem Skill "claude-api" (siehe
// docs/architektur.md, Abschnitt "Posten 3, Schnellweg": "Vor dem Schreiben
// des Codes den Skill claude-api laden").
import Anthropic from "@anthropic-ai/sdk";

/**
 * Standardmodell für alle Anthropic-Aufrufe (Schnellweg, Übersetzungen,
 * Entwurf-Glättung): `claude-sonnet-5-5` (Entscheid 11.12.2026, aktuelle
 * Sonnet-Generation, $2/$10 pro 1M Token). Sonnet 5.5 lehnt erzwungene
 * Tool-Aufrufe (tool_choice "tool"/"any") mit 400 ab, die Aufrufe nutzen
 * deshalb tool_choice "auto" mit strict-Tools und ausdrücklicher Anweisung
 * im Prompt. Überschreibbar über AI_MODEL.
 */
export const DEFAULT_AI_MODEL = "claude-sonnet-5-5" as const;

export function getAiModel(): string {
  return process.env.AI_MODEL?.trim() || DEFAULT_AI_MODEL;
}

/** Anweisung für tool_choice "auto": ausschliesslich den einen Werkzeugaufruf liefern. */
export function toolOnly(toolName: string): string {
  return `\n\nAntworten Sie ausschliesslich mit genau einem Aufruf des Werkzeugs "${toolName}", ohne weiteren Text.`;
}

let client: Anthropic | null = null;

/**
 * Liefert den (lazy erzeugten) Anthropic-Client. Wirft erst hier, nicht
 * beim Import, wenn ANTHROPIC_API_KEY fehlt - Posten 3 ist gemäss
 * docs/architektur.md optional ("Optional Anthropic API für Posten 3").
 */
export function getAnthropicClient(): Anthropic {
  if (client) return client;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "getAnthropicClient: ANTHROPIC_API_KEY ist nicht gesetzt. Posten 3 (Schnellweg) ist ohne diesen Schlüssel nicht verfügbar.",
    );
  }
  client = new Anthropic({ apiKey });
  return client;
}

/** Nur für Tests: erzwingt, dass getAnthropicClient() den Client neu erzeugt. */
export function resetAnthropicClient(): void {
  client = null;
}
