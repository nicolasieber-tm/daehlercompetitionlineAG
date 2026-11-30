// Zustand des Kundenflows: Typen, Reducer, Ableitungen (Schrittfolge,
// Richtsumme). Siehe docs/architektur.md, Abschnitt "Kundenflow", und
// docs/vorschau.html (Referenz für Ablauf/Verhalten, dort als einfaches
// S-Objekt + Funktionen statt useReducer, siehe Skript dort).
//
// Der aktuelle Schritt wird bewusst als StepId (nicht als Zahlenindex)
// gehalten: die Schrittfolge selbst hängt vom State ab (Kurzablauf,
// gewählte Kategorien, siehe buildSteps()), ein Index würde bei jeder
// Änderung der Kategorien neu geclamped werden müssen. Als StepId bleibt
// der aktuelle Schritt automatisch gültig, ausser der Nutzer entfernt genau
// den Schritt, auf dem er gerade steht - das passiert im Flow nie (siehe
// ADD_UPSELL_CATEGORY/REMOVE_UPSELL_CATEGORY unten: "Doch nicht" steht immer
// auf einem ANDEREN Kategorie-Schritt als dem vorgeschlagenen).
import type { CatalogProduct, CategoryNote, ProductGroup, ProductTranslations } from "@/lib/catalog/queries";
import { bodyStyleFromText, bodyStyleProductVisible } from "@/lib/catalog/body-style";
import { driveProductVisible } from "@/lib/catalog/drive";
import { gearboxProductVisible } from "@/lib/catalog/gearbox";
import { hasVmaxLift, isStageProduct } from "@/lib/catalog/product-display";
import { variantsConflict } from "@/lib/catalog/variant-groups";
import { isFromPriceNote } from "@/lib/i18n/format";
import { vehicleLineOptions } from "@/lib/catalog/vehicle-label";
import type { VehicleLabelFamily, VehicleLabelModel } from "@/lib/catalog/vehicle-label";
import type { Salutation } from "@/lib/mail/anrede";
import type { BodyStyle, Brand, Channel, Drive, Fitting, FlowCategory, InquiryGearbox, Timing } from "@/lib/db/rows";

export type StepId = "car" | "wish" | `cat:${FlowCategory}` | "contact" | "done";

export function categoryOfStep(step: StepId): FlowCategory | null {
  return step.startsWith("cat:") ? (step.slice(4) as FlowCategory) : null;
}

export interface ContactFields {
  firstName: string;
  lastName: string;
  city: string;
  phone: string;
  email: string;
}

export interface SubmitResult {
  id: string;
  number: string;
  shareToken: string;
  estimatedTotal: number | null;
}

export interface FlowState {
  // Schritt 1: Fahrzeug
  selectedBrand: Brand | null;
  familyId: string | null;
  familyHasPricelist: boolean;
  modelId: string | null;
  seriesPsChoice: number | null;
  /** Antwort auf die Getriebefrage (nur gefragt, wenn das Modell mindestens
   * ein getriebespezifisches Produkt hat, siehe CatalogModel.
   * hasGearboxSpecificProducts); null solange unbeantwortet bzw. wenn die
   * Frage für dieses Modell gar nicht gestellt wird. Rückmeldung erster
   * Klicktest, CLAUDE.md Abschnitt "AUFGABE", Punkt 3. */
  gearboxChoice: InquiryGearbox | null;
  /** Kundenentscheid 17.09.2026 ("bei X1 und X2 gibt es dieselben
   * Motorisierungen, das Modell ist X1 oder X2"): gewählte Alternative bei
   * mehrdeutiger Baureihe (vehicleLineOptions()-id, z.B. "x2"), null solange
   * unbeantwortet bzw. wenn die Baureihe für die gewählte Motorisierung
   * nicht mehrdeutig ist (siehe CarStep.tsx). */
  line: string | null;
  /** Entscheid 21.09.2026 (Karosserieform, lib/catalog/body-style.ts):
   * Antwort auf die Karosserie-Frage (nur gefragt, wenn das Modell
   * Produkte mit unterschiedlichen Karosserieformen hat, siehe
   * CatalogModel.bodyStyleOptions, und die Modellwahl `line` die
   * Karosserie nicht schon festlegt, siehe effectiveBodyStyle()). */
  bodyStyleChoice: BodyStyle | null;
  /** Antwort auf die Antriebs-Frage (lib/catalog/drive.ts), nur gefragt bei
   * CatalogModel.driveOptions mit zwei Einträgen. */
  driveChoice: Drive | null;
  year: string;
  beenHere: boolean;

  // Produkte des gewählten Modells (einmal geladen, siehe app/api/catalog/products)
  productsStatus: "idle" | "loading" | "loaded" | "error";
  productsError: string | null;
  productGroups: ProductGroup[];
  productNotes: CategoryNote[];
  /** Übersetzungen der Produkttexte je Sprache (Posten 4), aus /api/catalog/products, siehe lib/catalog/queries.ts. */
  productTranslations: ProductTranslations;

  // Schritt 2: Wunsch
  categories: FlowCategory[];
  consulting: boolean;
  upsoldCategories: FlowCategory[];

  // Schritt 3: je Kategorie
  selections: Partial<Record<FlowCategory, CatalogProduct[]>>;
  // Folgefragen je Kategorie und Charakter-Schritt seit 26.11.2026 entfernt
  // (Rückmeldung dÄHLer). Freitext jetzt im Kontakt-Schritt.
  message: string;

  // Schritt 5: Termin und Kontakt
  timing: Timing;
  /** Mit Einbau in Belp oder nur Teile (Rückmeldung dÄHLer 30.11.2026). */
  fitting: Fitting;
  channel: Channel;
  /** Optionale Anrede (Rückmeldung dÄHLer 28.10.2026), nichts vorausgewählt. */
  salutation: Salutation | null;
  contact: ContactFields;
  privacyAccepted: boolean;
  contactTouched: Partial<Record<keyof ContactFields | "privacy", boolean>>;
  submitAttempted: boolean;

  currentStep: StepId;

  submitStatus: "idle" | "submitting" | "error";
  submitError: string | null;
  result: SubmitResult | null;
}

export const YEAR_OPTIONS_BASE = ["2026", "2025", "2024", "2023", "2022", "2021", "2020"] as const;

export function initialFlowState(): FlowState {
  return {
    selectedBrand: null,
    familyId: null,
    familyHasPricelist: true,
    modelId: null,
    seriesPsChoice: null,
    gearboxChoice: null,
    line: null,
    bodyStyleChoice: null,
    driveChoice: null,
    year: YEAR_OPTIONS_BASE[0],
    beenHere: false,

    productsStatus: "idle",
    productsError: null,
    productGroups: [],
    productNotes: [],
    productTranslations: {},

    categories: [],
    consulting: false,
    upsoldCategories: [],

    selections: {},

    message: "",

    timing: "asap",
    fitting: "with_fitting",
    channel: "phone",
    salutation: null,
    contact: { firstName: "", lastName: "", city: "", phone: "", email: "" },
    privacyAccepted: false,
    contactTouched: {},
    submitAttempted: false,

    currentStep: "car",

    submitStatus: "idle",
    submitError: null,
    result: null,
  };
}

/** Kurzablauf: Familie ohne Preisliste, Baujahr "älter", oder kein Modell (siehe CLAUDE.md "Modelle ohne Preisliste"). */
export function isShortFlow(state: FlowState, yearOlderLabel: string): boolean {
  return !state.familyHasPricelist || state.year === yearOlderLabel || state.modelId === null;
}

/**
 * Schrittfolge car -> wish -> cat:<id>... -> contact -> done (Kurzablauf ohne
 * cat:-Schritte). Den Schritt «character» gibt es seit 26.11.2026 nicht mehr
 * (Rückmeldung dÄHLer), das Freitextfeld steht jetzt im Kontakt-Schritt.
 */
export function buildSteps(state: FlowState, yearOlderLabel: string): StepId[] {
  if (isShortFlow(state, yearOlderLabel)) {
    return ["car", "wish", "contact", "done"];
  }
  return ["car", "wish", ...state.categories.map((c): StepId => `cat:${c}`), "contact", "done"];
}

/** Alle aktuell gewählten Produkte über alle Kategorien, in Kategorie-Reihenfolge. */
export function allSelectedProducts(state: FlowState): CatalogProduct[] {
  const out: CatalogProduct[] = [];
  for (const c of state.categories) {
    for (const p of state.selections[c] ?? []) out.push(p);
  }
  return out;
}

/** Richtsumme: Summe price_total der priced-Produkte, null ohne jede geprisste Position. */
export function selectionTotal(state: FlowState): number | null {
  const priced = allSelectedProducts(state).filter((p) => p.priceStatus === "priced" && p.priceTotal != null);
  if (priced.length === 0) return null;
  return priced.reduce((sum, p) => sum + (p.priceTotal ?? 0), 0);
}

/** true, wenn eine Position der Richtsumme in der Excel mit «ab» geführt wird (dann auch die Summe «ab»). */
export function selectionTotalIsFrom(state: FlowState): boolean {
  return allSelectedProducts(state).some(
    (p) => p.priceStatus === "priced" && p.priceTotal != null && isFromPriceNote(p.priceNote),
  );
}

/** true, wenn mindestens eine gewählte Position ohne Preis ist (in_preparation/on_request). */
export function hasUnpricedSelection(state: FlowState): boolean {
  return allSelectedProducts(state).some((p) => p.priceStatus !== "priced");
}

/**
 * Effektive Serienleistung: model.seriesPs, sonst der einzige Vorschlagswert,
 * sonst die Auswahl des Nutzers (state.seriesPsChoice), sonst null.
 */
export function effectiveSeriesPs(
  modelSeriesPs: number | null,
  seriesPsSuggested: number[],
  seriesPsChoice: number | null,
): number | null {
  if (modelSeriesPs != null) return modelSeriesPs;
  if (seriesPsSuggested.length === 1) return seriesPsSuggested[0];
  return seriesPsChoice;
}

/** Motor-Filter: ps_base leer ODER seriesPs in ps_base enthalten (siehe Aufgabenstellung). */
export function motorProductVisible(product: CatalogProduct, seriesPs: number | null): boolean {
  if (product.psBase.length === 0) return true;
  return seriesPs !== null && product.psBase.includes(seriesPs);
}

/**
 * Getriebe-Filter: getriebeneutrale Produkte (gearbox null) sind immer
 * sichtbar; ohne Antwort oder bei "unknown" ("Weiss ich nicht") bleiben
 * ALLE Produkte sichtbar; sonst nur die zur Wahl passenden. Rückmeldung
 * erster Klicktest, CLAUDE.md Abschnitt "AUFGABE", Punkt 3.
 */
export function gearboxSelectionVisible(product: CatalogProduct, gearboxChoice: InquiryGearbox | null): boolean {
  return gearboxProductVisible(product.gearbox, gearboxChoice);
}

/**
 * Karosserieform aus der Modellwahl (inquiries.line): bei Baureihen wie «4er
 * Coupé G22, Cabrio G23, Grand Coupé G26» legt die gewählte Alternative die
 * Karosserie bereits fest - dann wird die Karosserie-Frage nicht noch einmal
 * gestellt. null, wenn keine Modellwahl vorliegt oder ihr Label keine
 * Karosserieform nennt (z.B. «X2»).
 */
export function bodyStyleFromLine(
  family: VehicleLabelFamily | null,
  model: VehicleLabelModel | null,
  line: string | null,
): BodyStyle | null {
  if (!family || !model || !line) return null;
  const option = vehicleLineOptions(family, model).find((o) => o.id === line);
  return option ? bodyStyleFromText(option.label) : null;
}

/** Wirksame Karosserieform: aus der Modellwahl, sonst die Chip-Antwort. */
export function effectiveBodyStyle(
  family: VehicleLabelFamily | null,
  model: VehicleLabelModel | null,
  state: Pick<FlowState, "line" | "bodyStyleChoice">,
): BodyStyle | null {
  return bodyStyleFromLine(family, model, state.line) ?? state.bodyStyleChoice;
}

/** Karosserie-Filter (Kategorie-Schritt): neutrale Produkte immer, sonst nur passende (siehe lib/catalog/body-style.ts). */
export function bodyStyleSelectionVisible(product: CatalogProduct, bodyStyle: BodyStyle | null): boolean {
  return bodyStyleProductVisible(product.bodyStyles, bodyStyle);
}

/** Antriebs-Filter (Kategorie-Schritt), siehe lib/catalog/drive.ts. */
export function driveSelectionVisible(product: CatalogProduct, drive: Drive | null): boolean {
  return driveProductVisible(product.drive, drive);
}

// ---------------------------------------------------------------------------
// V/max-Doppelung (Rückmeldung zweiter Klicktest, CLAUDE.md Abschnitt
// "AUFGABE", Punkt 1). Wählt der Kunde eine Motor-Leistungsstufe, deren
// Name die V/max-Aufhebung bereits enthält, ist jedes andere Motor-Produkt,
// das keine Leistungsstufe ist und V/max im Namen trägt (das eigenständige
// V/max-Produkt, z.B. M2 G87 "Aufhebung der serienmässigen V/max
// Begrenzung"), überflüssig: Kachel gesperrt (CategoryStep.tsx), bereits
// gewählt -> wird hier beim Wählen der Stufe automatisch entfernt.
// Umgekehrte Reihenfolge (Einzel-V/max zuerst gewählt, danach die Stufe)
// führt über denselben Weg zum selben Ergebnis (siehe PICK_PRODUCT unten).
// ---------------------------------------------------------------------------

/** Ein Motor-Zusatzprodukt mit V/max im Namen, das selbst KEINE Leistungsstufe ist (Sperr-Kandidat). */
function isVmaxAddonProduct(product: Pick<CatalogProduct, "category" | "variantGroup" | "name">): boolean {
  return product.category === "motor" && !isStageProduct(product) && hasVmaxLift(product.name);
}

/** Die aktuell gewählte Motor-Leistungsstufe mit V/max-Aufhebung im Namen, falls vorhanden. */
export function vmaxLiftStage(selections: FlowState["selections"]): CatalogProduct | null {
  const motorSelections = selections.motor ?? [];
  return motorSelections.find((p) => isStageProduct(p) && hasVmaxLift(p.name)) ?? null;
}

/**
 * true, wenn `product` wegen einer bereits gewählten Leistungsstufe mit
 * V/max-Aufhebung gesperrt ist (Kachel ausgegraut, nicht wählbar, Hinweis
 * "In {stage} enthalten"). Nur für Motor-Zusatzprodukte mit V/max im Namen,
 * die selbst keine Leistungsstufe sind - die Stufen-Kachel selbst (und
 * jedes andere Motor-Produkt) bleibt unberührt.
 */
export function isVmaxLocked(product: CatalogProduct, selections: FlowState["selections"]): boolean {
  if (!isVmaxAddonProduct(product)) return false;
  return vmaxLiftStage(selections) !== null;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export type FlowAction =
  | { type: "SET_BRAND"; brand: Brand }
  | { type: "SELECT_FAMILY"; familyId: string; hasPricelist: boolean }
  | { type: "SELECT_MODEL"; modelId: string }
  | { type: "SET_SERIES_PS"; ps: number }
  | { type: "SET_GEARBOX"; gearbox: InquiryGearbox }
  | { type: "SET_LINE"; line: string }
  | { type: "SET_BODY_STYLE"; bodyStyle: BodyStyle }
  | { type: "SET_DRIVE"; drive: Drive }
  | { type: "SET_YEAR"; year: string }
  | { type: "SET_BEEN_HERE"; beenHere: boolean }
  | { type: "PRODUCTS_LOADING" }
  | { type: "PRODUCTS_LOADED"; groups: ProductGroup[]; notes: CategoryNote[]; translations?: ProductTranslations }
  | { type: "PRODUCTS_ERROR"; error: string }
  | { type: "TOGGLE_CATEGORY"; category: FlowCategory }
  | { type: "SET_CONSULTING"; value: boolean }
  | { type: "PICK_PRODUCT"; category: FlowCategory; product: CatalogProduct }
  | { type: "ADD_UPSELL_CATEGORY"; category: FlowCategory; afterCategory: FlowCategory; firstProduct: CatalogProduct | null }
  | { type: "REMOVE_UPSELL_CATEGORY"; category: FlowCategory }
  | { type: "SET_MESSAGE"; message: string }
  | { type: "SET_TIMING"; timing: Timing }
  | { type: "SET_FITTING"; fitting: Fitting }
  | { type: "SET_CHANNEL"; channel: Channel }
  | { type: "SET_SALUTATION"; salutation: Salutation }
  | { type: "SET_CONTACT_FIELD"; field: keyof ContactFields; value: string }
  | { type: "TOUCH_CONTACT_FIELD"; field: keyof ContactFields | "privacy" }
  | { type: "SET_PRIVACY"; value: boolean }
  | { type: "GO_NEXT"; steps: StepId[] }
  | { type: "GO_BACK"; steps: StepId[] }
  | { type: "GO_TO"; step: StepId }
  | { type: "MARK_SUBMIT_ATTEMPTED" }
  | { type: "SUBMIT_START" }
  | { type: "SUBMIT_SUCCESS"; result: SubmitResult }
  | { type: "SUBMIT_ERROR"; error: string }
  | { type: "RESTART" };

export function flowReducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case "SET_BRAND":
      return { ...state, selectedBrand: action.brand };

    case "SELECT_FAMILY": {
      if (state.familyId === action.familyId) return state;
      return {
        ...state,
        familyId: action.familyId,
        familyHasPricelist: action.hasPricelist,
        modelId: null,
        seriesPsChoice: null,
        gearboxChoice: null,
        line: null,
        bodyStyleChoice: null,
        driveChoice: null,
        productsStatus: "idle",
        productsError: null,
        productGroups: [],
        productNotes: [],
        productTranslations: {},
        selections: {},
      };
    }

    case "SELECT_MODEL": {
      if (state.modelId === action.modelId) return state;
      return {
        ...state,
        modelId: action.modelId,
        seriesPsChoice: null,
        gearboxChoice: null,
        line: null,
        bodyStyleChoice: null,
        driveChoice: null,
        productsStatus: "idle",
        productsError: null,
        productGroups: [],
        productNotes: [],
        productTranslations: {},
        selections: {},
      };
    }

    case "SET_SERIES_PS": {
      // Prüfung: bereits gewählte Produkte, deren ps_base an die ALTE
      // Serienleistung gebunden ist, passen zur neu gewählten Basis nicht
      // mehr (motorProductVisible() wäre jetzt false) - sie müssen aus
      // state.selections verschwinden, sonst bliebe z.B. eine "Stufe 1
      // (Basis 460 PS)"-Auswahl nach einem Wechsel auf "480 PS Serie"
      // stehen, obwohl sie im Motor-Schritt gar nicht mehr angezeigt wird.
      // Modell-/Familienwechsel (SELECT_MODEL/SELECT_FAMILY) leeren
      // state.selections ohnehin bereits vollständig, hier reicht ein
      // gezielter Filter je Kategorie über alle bisher gewählten Produkte
      // (motorProductVisible prüft generisch über psBase, nicht nur für
      // category "motor").
      const selections = Object.fromEntries(
        Object.entries(state.selections).map(([category, products]) => [
          category,
          (products ?? []).filter((p) => motorProductVisible(p, action.ps)),
        ]),
      ) as FlowState["selections"];
      return { ...state, seriesPsChoice: action.ps, selections };
    }

    case "SET_GEARBOX": {
      // Analog SET_SERIES_PS oben: bereits gewählte getriebespezifische
      // Produkte, die zum neu gewählten Getriebe nicht mehr passen, müssen
      // aus state.selections verschwinden (Kraftübertragung-Schritt würde
      // sie sonst weiterhin anzeigen, obwohl der Kategorie-Schritt sie nach
      // der neuen Wahl ausblendet). Rückmeldung erster Klicktest, CLAUDE.md
      // Abschnitt "AUFGABE", Punkt 3.
      const selections = Object.fromEntries(
        Object.entries(state.selections).map(([category, products]) => [
          category,
          (products ?? []).filter((p) => gearboxSelectionVisible(p, action.gearbox)),
        ]),
      ) as FlowState["selections"];
      return { ...state, gearboxChoice: action.gearbox, selections };
    }

    case "SET_LINE":
      // Die Modellwahl kann die Karosserie festlegen (bodyStyleFromLine());
      // eine vorher gegebene Chip-Antwort wäre dann widersprüchlich. Bereits
      // gewählte Produkte gibt es zu diesem Zeitpunkt noch nicht (die
      // Frage steht im Fahrzeug-Schritt), deshalb kein Filter wie unten.
      return { ...state, line: action.line, bodyStyleChoice: null };

    case "SET_BODY_STYLE": {
      // Analog SET_GEARBOX: bereits gewählte karosseriespezifische Produkte,
      // die zur neuen Karosserieform nicht passen, aus state.selections
      // entfernen (Kategorie-Schritt blendet sie nach der Wahl aus).
      const selections = Object.fromEntries(
        Object.entries(state.selections).map(([category, products]) => [
          category,
          (products ?? []).filter((p) => bodyStyleSelectionVisible(p, action.bodyStyle)),
        ]),
      ) as FlowState["selections"];
      return { ...state, bodyStyleChoice: action.bodyStyle, selections };
    }

    case "SET_DRIVE": {
      const selections = Object.fromEntries(
        Object.entries(state.selections).map(([category, products]) => [
          category,
          (products ?? []).filter((p) => driveSelectionVisible(p, action.drive)),
        ]),
      ) as FlowState["selections"];
      return { ...state, driveChoice: action.drive, selections };
    }

    case "SET_YEAR":
      return { ...state, year: action.year };

    case "SET_BEEN_HERE":
      return { ...state, beenHere: action.beenHere };

    case "PRODUCTS_LOADING":
      return { ...state, productsStatus: "loading", productsError: null };

    case "PRODUCTS_LOADED":
      return {
        ...state,
        productsStatus: "loaded",
        productsError: null,
        productGroups: action.groups,
        productNotes: action.notes,
        productTranslations: action.translations ?? {},
      };

    case "PRODUCTS_ERROR":
      return { ...state, productsStatus: "error", productsError: action.error };

    case "TOGGLE_CATEGORY": {
      const has = state.categories.includes(action.category);
      const categories = has
        ? state.categories.filter((c) => c !== action.category)
        : [...state.categories, action.category];
      const upsoldCategories = state.upsoldCategories.filter((c) => categories.includes(c));
      const selections = { ...state.selections };
      if (has) delete selections[action.category];
      return { ...state, categories, upsoldCategories, selections };
    }

    case "SET_CONSULTING":
      return { ...state, consulting: action.value };

    case "PICK_PRODUCT": {
      const { category, product } = action;
      const current = state.selections[category] ?? [];
      const isSelected = current.some((p) => p.id === product.id);

      // V/max-Doppelung (siehe isVmaxLocked() oben): ein gesperrtes
      // Zusatzprodukt lässt sich nicht neu wählen. Die Kachel ist im UI
      // zusätzlich ausgegraut/deaktiviert (CategoryStep.tsx); dieser Check
      // greift zusätzlich, falls PICK_PRODUCT direkt angesprochen wird
      // (z.B. in einem Test).
      if (!isSelected && category === "motor" && isVmaxLocked(product, state.selections)) {
        return state;
      }

      // Exklusivität über variant_group, mit Achslogik (VA + HA bleibt
      // kombinierbar), siehe lib/catalog/variant-groups.ts variantsConflict().
      let next: CatalogProduct[];
      if (isSelected) {
        next = current.filter((p) => p.id !== product.id);
      } else {
        next = [...current.filter((p) => !variantsConflict(p, product)), product];
      }
      let selections: FlowState["selections"] = { ...state.selections, [category]: next };

      // Wählt der Kunde eine Leistungsstufe mit V/max-Aufhebung im Namen,
      // wird ein bereits gewähltes, jetzt gesperrtes V/max-Zusatzprodukt
      // automatisch entfernt (umgekehrte Reihenfolge: Einzel-V/max zuerst
      // gewählt, danach die Stufe - der obige Sperr-Check verhindert die
      // Neuauswahl in der anderen Reihenfolge bereits von vornherein).
      if (category === "motor" && !isSelected && isStageProduct(product) && hasVmaxLift(product.name)) {
        const motorNext = (selections.motor ?? []).filter((p) => !isVmaxAddonProduct(p));
        selections = { ...selections, motor: motorNext };
      }

      return { ...state, selections };
    }


    case "ADD_UPSELL_CATEGORY": {
      if (state.categories.includes(action.category)) return state;
      const idx = state.categories.indexOf(action.afterCategory);
      const categories = [...state.categories];
      categories.splice(idx + 1, 0, action.category);
      const selections = { ...state.selections };
      if (action.firstProduct) selections[action.category] = [action.firstProduct];
      return { ...state, categories, upsoldCategories: [...state.upsoldCategories, action.category], selections };
    }

    case "REMOVE_UPSELL_CATEGORY": {
      const categories = state.categories.filter((c) => c !== action.category);
      const upsoldCategories = state.upsoldCategories.filter((c) => c !== action.category);
      const selections = { ...state.selections };
      delete selections[action.category];
      return { ...state, categories, upsoldCategories, selections };
    }


    case "SET_MESSAGE":
      return { ...state, message: action.message };

    case "SET_TIMING":
      return { ...state, timing: action.timing };
    case "SET_FITTING":
      return { ...state, fitting: action.fitting };

    case "SET_SALUTATION":
      // Erneutes Antippen hebt die Auswahl wieder auf (optional, nichts vorausgewählt).
      return { ...state, salutation: state.salutation === action.salutation ? null : action.salutation };
    case "SET_CHANNEL":
      return { ...state, channel: action.channel };

    case "SET_CONTACT_FIELD":
      return { ...state, contact: { ...state.contact, [action.field]: action.value } };

    case "TOUCH_CONTACT_FIELD":
      return { ...state, contactTouched: { ...state.contactTouched, [action.field]: true } };

    case "SET_PRIVACY":
      return { ...state, privacyAccepted: action.value };

    case "GO_NEXT": {
      const idx = action.steps.indexOf(state.currentStep);
      const nextIdx = Math.min(idx + 1, action.steps.length - 1);
      return { ...state, currentStep: action.steps[nextIdx] };
    }

    case "GO_BACK": {
      const idx = action.steps.indexOf(state.currentStep);
      const prevIdx = Math.max(idx - 1, 0);
      return { ...state, currentStep: action.steps[prevIdx] };
    }

    case "GO_TO":
      return { ...state, currentStep: action.step };

    case "MARK_SUBMIT_ATTEMPTED":
      return { ...state, submitAttempted: true };

    case "SUBMIT_START":
      return { ...state, submitStatus: "submitting", submitError: null };

    case "SUBMIT_SUCCESS":
      return { ...state, submitStatus: "idle", submitError: null, result: action.result, currentStep: "done" };

    case "SUBMIT_ERROR":
      return { ...state, submitStatus: "error", submitError: action.error };

    case "RESTART":
      return initialFlowState();

    default:
      return state;
  }
}
