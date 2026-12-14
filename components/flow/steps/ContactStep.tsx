"use client";

// Schritt "Termin und Kontakt": Zeitraum-Chips, Kontaktfelder, Kanal-Chips,
// Datenschutz-Checkbox, Inline-Validierung. Siehe docs/vorschau.html
// viewContact() und CLAUDE.md Kundenflow Punkt 5.
import type { Dispatch, Ref } from "react";
import { Chip, Field, Question, StepLabel } from "@/components/ui";
import { useT } from "@/lib/i18n/provider";
import type { CatalogFamily, CatalogModel } from "@/lib/catalog/queries";
import type { Salutation } from "@/lib/mail/anrede";
import type { Channel, Fitting, FlowCategory, Timing } from "@/lib/db/rows";
import type { ContactFields, FlowAction, FlowState } from "../state";
import { vehicleDisplayName } from "../vehicleLabel";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Rückmeldung zweiter Klicktest (CLAUDE.md Abschnitt "AUFGABE", Punkt 2):
 * dieselben Pflichtfelder wie viewContact()/canNext() in docs/vorschau.html
 * (Vorname, Name, E-Mail) - Ort ist nie Pflicht, Telefon nur bei Kanal
 * "phone"/"whatsapp" (siehe lib/inquiry/schema.ts InquiryPayloadSchema,
 * dieselbe Regel serverseitig). `channel` optional, damit bestehende
 * Aufrufer ohne Kanalbezug (falls vorhanden) weiter kompilieren; ohne
 * Angabe gilt Telefon als optional.
 */
export function contactFieldError(
  field: keyof ContactFields,
  value: string,
  t: ReturnType<typeof useT>["t"],
  channel?: Channel,
): string | null {
  if (field === "city") return null;
  if (field === "phone") {
    if (value.trim().length === 0 && (channel === "phone" || channel === "whatsapp")) {
      return t.errors.phoneRequiredForChannel;
    }
    return null;
  }
  if (value.trim().length === 0) return t.errors.required;
  if (field === "email" && !EMAIL_PATTERN.test(value.trim())) return t.errors.invalidEmail;
  return null;
}

export function isContactValid(state: FlowState, t: ReturnType<typeof useT>["t"]): boolean {
  const fields: (keyof ContactFields)[] = ["firstName", "lastName", "city", "phone", "email"];
  const hasFieldError = fields.some((f) => contactFieldError(f, state.contact[f], t, state.channel) !== null);
  return !hasFieldError && state.privacyAccepted;
}

export function ContactStep({
  family,
  model,
  state,
  dispatch,
  emptyCategories = [],
  honeypotRef,
}: {
  family: CatalogFamily | null;
  model: CatalogModel | null;
  state: FlowState;
  dispatch: Dispatch<FlowAction>;
  /** Gewählte Kategorien ohne Produkt (Flow.tsx), Kontrollhinweis vor dem Absenden. */
  emptyCategories?: FlowCategory[];
  /** Honeypot-Feld gegen Bots (lib/inquiry/abuse.ts), für Menschen unsichtbar. */
  honeypotRef?: Ref<HTMLInputElement>;
}) {
  const { t, tf } = useT();

  function showError(field: keyof ContactFields): string | null {
    const shouldShow = !!state.contactTouched[field] || state.submitAttempted;
    if (!shouldShow) return null;
    return contactFieldError(field, state.contact[field], t, state.channel);
  }

  const showPrivacyError = (!!state.contactTouched.privacy || state.submitAttempted) && !state.privacyAccepted;

  function field(name: keyof ContactFields, label: string, type = "text") {
    const error = showError(name);
    return (
      <div className="flex flex-col gap-1.5">
        <Field
          label={label}
          inputProps={{
            type,
            value: state.contact[name],
            onChange: (e) => dispatch({ type: "SET_CONTACT_FIELD", field: name, value: e.target.value }),
            onBlur: () => dispatch({ type: "TOUCH_CONTACT_FIELD", field: name }),
            "aria-invalid": error ? true : undefined,
            "aria-describedby": error ? `${name}-error` : undefined,
          }}
        />
        {error ? (
          <p id={`${name}-error`} className="text-[13px] text-warn">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      {/* Rückmeldung dÄHLer 14.10.2026: letzte Kontrolle vor dem Absenden,
          welche gewählten Bereiche noch ohne Produkt sind, mit Sprung
          zurück in den jeweiligen Schritt. */}
      {emptyCategories.length > 0 ? (
        <div className="mb-8 border border-warn bg-panel px-4 py-3.5" role="status">
          <b className="block font-display text-[17px] font-semibold uppercase tracking-[0.06em] text-warn">
            {t.steps.contact.emptyCategories.title}
          </b>
          <span className="mt-1 block text-[14px] text-text-soft">{t.steps.contact.emptyCategories.text}</span>
          <div className="mt-3 flex flex-wrap gap-2">
            {emptyCategories.map((c) => (
              <Chip key={c} onClick={() => dispatch({ type: "GO_TO", step: `cat:${c}` })}>
                {tf(t.steps.contact.emptyCategories.pick, { category: t.steps.wish.categories[c].title })}
              </Chip>
            ))}
          </div>
        </div>
      ) : null}

      <StepLabel>{t.steps.timing.label}</StepLabel>
      <Question>{t.steps.timing.question}</Question>
      <div className="mt-5 flex flex-wrap gap-2">
        {t.steps.timing.options.map((option) => (
          <Chip
            key={option.id}
            active={state.timing === option.id}
            onClick={() => dispatch({ type: "SET_TIMING", timing: option.id as Timing })}
          >
            {option.label}
          </Chip>
        ))}
      </div>

      {/* Rückmeldung dÄHLer 30.11.2026: mit Einbau oder nur die Teile. */}
      <div className="mt-6 mb-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-red-bright">
        {t.steps.timing.fittingLabel}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t.steps.timing.fittingLabel}>
        {t.steps.timing.fittingOptions.map((option) => (
          <Chip
            key={option.id}
            active={state.fitting === option.id}
            onClick={() => dispatch({ type: "SET_FITTING", fitting: option.id as Fitting })}
          >
            {option.label}
          </Chip>
        ))}
      </div>
      {state.fitting === "parts_only" ? (
        <p className="mt-3 text-[14px] text-text-soft" aria-live="polite">
          {t.steps.timing.fittingPartsOnlyHint}
        </p>
      ) : null}

      <div className="mt-8 mb-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-red-bright">
        {t.steps.contact.label}
      </div>
      {/* Rückmeldung dÄHLer 28.10.2026: optionale Anrede für «Guten Tag Herr Dähler»,
          nichts vorausgewählt, erneutes Antippen hebt die Auswahl auf. */}
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={t.steps.contact.salutationLabel}>
        {t.steps.contact.salutations.map((option) => (
          <Chip
            key={option.id}
            active={state.salutation === option.id}
            onClick={() => dispatch({ type: "SET_SALUTATION", salutation: option.id as Salutation })}
          >
            {option.label}
          </Chip>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 xs:grid-cols-2">
        {field("firstName", t.steps.contact.firstName)}
        {field("lastName", t.steps.contact.lastName)}
        {field("city", t.steps.contact.city)}
        {field("phone", t.steps.contact.phone, "tel")}
        <div className="xs:col-span-2">{field("email", t.steps.contact.email, "email")}</div>
      </div>

      <div className="mt-6 mb-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-red-bright">
        {t.steps.contact.channelLabel}
      </div>
      <div className="flex flex-wrap gap-2">
        {t.steps.contact.channels.map((option) => (
          <Chip
            key={option.id}
            active={state.channel === option.id}
            onClick={() => dispatch({ type: "SET_CHANNEL", channel: option.id as Channel })}
          >
            {option.label}
          </Chip>
        ))}
      </div>

      <div className="mt-6">
        <Field
          as="textarea"
          label={t.steps.contact.noteLabel}
          inputProps={{
            rows: 3,
            placeholder: t.steps.contact.notePlaceholder,
            value: state.message,
            onChange: (e) => dispatch({ type: "SET_MESSAGE", message: e.target.value }),
          }}
        />
      </div>

      {/* Honeypot (lib/inquiry/abuse.ts): ausserhalb des sichtbaren Bereichs,
          nicht fokussierbar, für Screenreader verborgen. Bleibt bei Menschen leer. */}
      <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
        <label>
          Bitte leer lassen
          <input
            ref={honeypotRef}
            type="text"
            name="hp_check"
            tabIndex={-1}
            autoComplete="off"
            data-lpignore="true"
            data-1p-ignore="true"
            data-bwignore="true"
            data-form-type="other"
            defaultValue=""
          />
        </label>
      </div>

      <div className="mt-6 flex flex-col gap-1.5">
        <label className="flex items-start gap-2.5 text-[13px] text-dim">
          <input
            type="checkbox"
            checked={state.privacyAccepted}
            onChange={(e) => dispatch({ type: "SET_PRIVACY", value: e.target.checked })}
            onBlur={() => dispatch({ type: "TOUCH_CONTACT_FIELD", field: "privacy" })}
            aria-invalid={showPrivacyError ? true : undefined}
            className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-red"
          />
          <span>
            {tf(t.steps.contact.privacyNote, { model: family ? vehicleDisplayName(family, model, state.line) : "" })}
          </span>
        </label>
        {showPrivacyError ? <p className="text-[13px] text-warn">{t.errors.privacyRequired}</p> : null}
      </div>
    </div>
  );
}
