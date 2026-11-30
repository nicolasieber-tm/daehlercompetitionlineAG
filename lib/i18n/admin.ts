// Interne Admin-Texte, ausschliesslich Deutsch (kein Locale-Switch, siehe
// CLAUDE.md: "interne Admin-Texte nur Deutsch in lib/i18n/admin.ts, kein en
// nötig"). Unabhängig von lib/i18n/de.ts / en.ts (keine Dictionary-Struktur).
//
// mail.inbox: Beschriftungen der internen Ticket-Zusammenfassung, wie in
// docs/vorschau.html, Funktion renderIntern().
export const admin = {
  nav: {
    brand: "dÄHLer",
    brandSub: "Competition Line · Admin",
    inquiries: "Anfragen",
    pricelists: "Preislisten",
    models: "Modelle",
    followups: "Follow-ups",
    quick: "Schnellweg",
    mailTexts: "Mailtexte",
    settings: "Einstellungen",
    translations: "Übersetzungen",
    logout: "Abmelden",
    loggedInAs: "Angemeldet als",
    menuOpen: "Menü öffnen",
    menuClose: "Menü schliessen",
  },
  login: {
    title: "Admin-Anmeldung",
    subtitle: "dÄHLer Competition Line AG",
    email: "E-Mail",
    password: "Passwort",
    submit: "Anmelden",
    submitPending: "Meldet an …",
    errorInvalid: "E-Mail oder Passwort ist falsch.",
    errorGeneric: "Anmeldung fehlgeschlagen. Bitte versuchen Sie es erneut.",
  },
  status: {
    neu: "Neu",
    in_bearbeitung: "In Bearbeitung",
    beantwortet: "Beantwortet",
    abgeschlossen: "Abgeschlossen",
  } as const,
  source: {
    web: "Web",
    quick: "Schnellweg",
  } as const,
  priceStatus: {
    priced: "Preis",
    in_preparation: "In Vorbereitung",
    on_request: "Auf Anfrage",
  } as const,
  // Rückmeldung erster Klicktest (CLAUDE.md Abschnitt "AUFGABE", Punkt 3):
  // Getriebe-Label für die Fahrzeug-Karte (components/admin/VehicleCard.tsx)
  // und das Ticket (lib/inquiry/summary.ts). "" (Modellauswahl-Wert null)
  // wird von den Aufrufern selbst gefiltert (admin.common.none), nicht hier.
  gearbox: {
    manual: "Handschalter",
    automatic: "Automat",
    unknown: "unbekannt",
  } as const,
  // Entscheid 21.09.2026 (Karosserieform/Antrieb): Labels für Fahrzeug-Karte,
  // Ticket, Inbox-Mail, Prüfhinweise und Schnellweg-Dropdowns. Dieselben
  // Schlüssel wie lib/db/rows.ts BodyStyle/Drive.
  bodyStyle: {
    limousine: "Limousine",
    touring: "Touring",
    gran_turismo: "Gran Turismo",
    coupe: "Coupé",
    cabrio: "Cabrio",
    gran_coupe: "Gran Coupé",
    dreituerer: "3-Türer",
    fuenftuerer: "5-Türer",
  } as const,
  drive: {
    rwd: "Heckantrieb",
    xdrive: "xDrive",
  } as const,
  emailType: {
    confirmation: "Bestätigung",
    inbox: "Anfrage-Mail",
    summary: "Zusammenfassung",
    reply: "Antwort",
    follow_up: "Follow-up",
  } as const,
  emailStatus: {
    sent: "Gesendet",
    failed: "Fehlgeschlagen",
  } as const,
  common: {
    yes: "Ja",
    no: "Nein",
    cancel: "Abbrechen",
    save: "Speichern",
    saved: "Gespeichert.",
    loading: "Lädt …",
    error: "Fehler",
    none: "keine Angabe",
    backToOverview: "Zur Übersicht",
    open: "Öffnen",
  },
  list: {
    title: "Anfragen",
    subtitle: "Alle eingegangenen Anfragen, neueste zuerst.",
    // Live-Refresh (CLAUDE.md Abschnitt "AUFGABE", Punkt 1):
    // components/admin/LiveRefresh.tsx.
    live: {
      refresh: "Aktualisieren",
      refreshing: "Aktualisiert …",
      lastUpdated: "zuletzt aktualisiert {time}",
      toastOne: "1 neue Anfrage",
      toastMany: "{count} neue Anfragen",
    },
    columns: {
      number: "Nummer",
      date: "Datum",
      customer: "Kunde",
      vehicle: "Fahrzeug",
      wish: "Wunsch",
      price: "Richtpreis",
      status: "Status",
      source: "Quelle",
    },
    filters: {
      statusAll: "Alle Status",
      family: "Baureihe",
      familyAll: "Alle Baureihen",
      dateFrom: "Von",
      dateTo: "Bis",
      search: "Suche",
      searchPlaceholder: "Nummer, Name, E-Mail, Ort",
      submit: "Filtern",
      reset: "Zurücksetzen",
    },
    empty: "Keine Anfragen gefunden.",
    onRequest: "auf Anfrage",
    pagination: {
      prev: "Zurück",
      next: "Weiter",
      pageOf: "Seite {page} von {total}",
      total: "{count} Anfragen",
    },
  },
  detail: {
    title: "Anfrage {number}",
    backToOverview: "Zur Übersicht",
    statusLabel: "Status",
    statusSaved: "Status gespeichert.",
    markAnswerReceived: "Antwort erhalten",
    markAnswerReceivedDone: "Antwort erhalten am {date}",
    markAnswerReceivedSaved: "Antwort erhalten: Status auf «In Bearbeitung» gesetzt, Follow-ups gestoppt.",
    complete: "Abschliessen",
    completeDone: "Abgeschlossen",
    delete: "Löschen",
    deleteConfirmTitle: "Anfrage {number} löschen?",
    deleteConfirmText:
      "Die Anfrage wird endgültig gelöscht, samt Antwortentwurf, Mail-Protokoll und geplanten Follow-ups. Der geteilte Link funktioniert danach nicht mehr. Das lässt sich nicht rückgängig machen.",
    deleteConfirm: "Endgültig löschen",
    deleteDone: "Anfrage {number} gelöscht.",
    repliedAt: "Beantwortet am {date}",
    summary: {
      title: "Zusammenfassung",
      copy: "Kopieren",
      copied: "Kopiert.",
    },
    customer: {
      title: "Kunde",
      name: "Name",
      city: "Ort",
      phone: "Telefon",
      email: "E-Mail",
      channel: "Bevorzugter Kanal",
      relationship: "Beziehung",
      newCustomer: "Neukunde",
      existingCustomer: "Bestandskunde",
    },
    vehicle: {
      title: "Fahrzeug",
      year: "Baujahr",
      series: "Serie",
      // Rückmeldung erster Klicktest (CLAUDE.md Abschnitt "AUFGABE", Punkt
      // 3): eigene Zeile in components/admin/VehicleCard.tsx, nur wenn die
      // Getriebefrage gestellt wurde (inquiry.gearbox nicht null).
      gearbox: "Getriebe",
      // Entscheid 21.09.2026: eigene Zeilen, nur wenn die jeweilige Frage
      // gestellt bzw. die Angabe aus der Modellwahl abgeleitet wurde.
      bodyStyle: "Karosserieform",
      drive: "Antrieb",
      noPricelist: "Ohne Preisliste (Kurzablauf)",
    },
    package: {
      title: "Paket",
      category: "Kategorie",
      item: "Position",
      price: "Preis",
      total: "Richtpreis",
      // Ab zwei bzw. drei Positionen mit Preis (lib/catalog/package.ts).
      totalMultiple: "Summe der Einzelpreise",
      totalPackage: "Summe der Einzelpreise · Sonderpreis im Entwurf eintragen",
      empty: "Keine Positionen gewählt.",
      adviceRequested: "Komplettpaket, Beratung gewünscht",
    },
    checks: {
      title: "Prüfhinweise",
      empty: "Keine Prüfhinweise.",
    },
    message: {
      title: "Freitext des Kunden",
    },
    rawText: {
      title: "Rohtext (Schnellweg)",
    },
    draft: {
      title: "Antwortentwurf",
      subject: "Betreff",
      body: "Text",
      // Rückmeldung dÄHLer 30.11.2026: die Mail, wie sie beim Kunden ankommt.
      preview: "So sieht es der Kunde",
      save: "Speichern",
      saved: "Entwurf gespeichert.",
      regenerate: "Entwurf neu erzeugen",
      regenerated: "Entwurf neu erzeugt, noch nicht gespeichert.",
      copy: "Kopieren",
      copied: "In Zwischenablage kopiert.",
      copyFailed: "Kopieren nicht möglich, bitte manuell markieren.",
      send: "Senden",
      sending: "Wird gesendet …",
      sent: "Antwort gesendet.",
      sendFailed: "Versand fehlgeschlagen: {error}",
      confirmTitle: "Antwort senden?",
      confirmBody: "Die Mail geht an {email}. Status wird auf «Beantwortet» gesetzt, konfigurierte Follow-ups werden geplant.",
      confirmSend: "Jetzt senden",
      hintBcc: "Kopie (BCC) geht an {bcc}.",
      hintReplyTo: "Antworten des Kunden gehen an {replyTo}.",
      hintOverride: "Testmodus aktiv: alle Mails gehen tatsächlich an {override}.",
    },
    mailLog: {
      title: "Mail-Protokoll",
      empty: "Noch keine Mails versendet.",
      columns: { type: "Typ", to: "Empfänger", status: "Status", error: "Fehler", sentAt: "Zeit" },
    },
    followups: {
      title: "Follow-ups",
      empty: "Keine Follow-ups geplant.",
      columns: { rule: "Regel", status: "Status" },
      scheduled: "Geplant für {date}",
      sent: "Gesendet am {date}",
      cancelled: "Storniert",
    },
    share: {
      title: "Teilen-Link",
      description: "Read-only Ansicht der Anfrage für den Kunden.",
    },
  },
  settings: {
    title: "Einstellungen",
    subtitle: "Absender, Signatur und Firmenadresse für Mails und Antwortentwurf.",
    save: "Speichern",
    saved: "Einstellungen gespeichert.",
    fields: {
      mail_from_name: { label: "Absendername", help: "Anzeigename im Mailclient des Kunden, z.B. «dÄHLer Competition Line AG»." },
      mail_from: { label: "Absenderadresse", help: "Von-Adresse auf daehler.com. Solange RESEND_FROM_OVERRIDE gesetzt ist, überschreibt diese Umgebungsvariable die tatsächliche Absenderadresse." },
      mail_inbox: { label: "Anfrage-Posteingang", help: "Empfänger der internen Anfrage-Mail mit Zusammenfassung und Antwortentwurf." },
      mail_bcc: { label: "BCC", help: "Kopie jeder an den Kunden gesendeten Mail (Bestätigung, Antwort, Follow-up)." },
      mail_reply_to: { label: "Reply-To", help: "Antworten des Kunden landen an dieser Adresse." },
      signature_name: { label: "Signatur, Name", help: "Unterschrift im Antwortentwurf, z.B. «Christoph Dähler»." },
      signature_phone: { label: "Signatur, Telefon", help: "Telefonnummer in der Signatur." },
      company_address: { label: "Firmenadresse", help: "Firmenzeile in Signatur und Mail-Fusszeile." },
    },
    // Die Mailtexte haben seit 28.10.2026 eine eigene Seite (admin.mailTexts).
    mailTextsHint: {
      title: "Mailtexte",
      text: "Einleitung, Charaktersätze, Rückfragen, Termin und Schluss der Mails an Ihre Kunden bearbeiten Sie auf der eigenen Seite «Mailtexte», mit Live-Vorschau.",
      link: "Zu den Mailtexten",
    },
    overrides: {
      title: "Testmodus (Umgebungsvariablen)",
      description: "Wird nicht hier, sondern in der Server-Umgebung gesetzt. Nur zur Kontrolle sichtbar.",
      mailToActive: "MAIL_TO_OVERRIDE aktiv: alle Mails gehen tatsächlich an {value}.",
      mailToInactive: "MAIL_TO_OVERRIDE nicht gesetzt.",
      resendFromActive: "RESEND_FROM_OVERRIDE aktiv: Absenderadresse überschrieben auf {value}.",
      resendFromInactive: "RESEND_FROM_OVERRIDE nicht gesetzt.",
    },
  },
  // Seite «Mailtexte» (Rückmeldung dÄHLer 14.10.2026, eigene Seite mit
  // Live-Vorschau seit 28.10.2026), siehe lib/mail/texts.ts und
  // components/admin/MailTextsEditor.tsx.
  mailTexts: {
    title: "Mailtexte",
    subtitle: "Die Texte, die Ihre Mails an Kunden einrahmen, mit Live-Vorschau.",
    intro:
      "Diese Texte rahmen die Mails an Ihre Kunden ein. Fahrzeug, Positionen, Preise, Vorher/Nachher und Richtsumme fügt das Tool automatisch dazwischen ein (in der Vorschau grau hinterlegt). Ein leeres Feld verwendet den Standardtext. Änderungen gelten für neue Anfragen und für «Entwurf neu erzeugen».",
    languageLabel: "Sprache der Mailtexte",
    languages: { de: "Deutsch", en: "Englisch" },
    languageHint: {
      de: "Für Anfragen, die auf Deutsch gestellt wurden.",
      en: "Für Anfragen, die auf Englisch gestellt wurden (Sprachumschaltung im Flow). Positionen bleiben die Excel-Texte bzw. deren Übersetzungen.",
    },
    sections: {
      draft: "Antwortentwurf",
      confirmation: "Bestätigungsmail",
      emphasis: "Schwerpunkt-Wendungen",
    },
    sectionsLabel: "Bereich",
    draftIntro: "Der Antwortentwurf, den Sie in der Anfrage bearbeiten und senden. Die Felder stehen in der Reihenfolge der Mail.",
    confirmationIntro:
      "Die Bestätigung, die der Kunde automatisch nach dem Absenden erhält. Der Antwortentwurf knüpft daran an und wiederholt Dank und Schwerpunktsatz nicht.",
    fullBeforeAfter: {
      label: "Vollständige Vorher/Nachher-Tabelle zeigen",
      help: "Standard ist aus: Die Bestätigungsmail zeigt dann nur die Leistung (Serie und nachher). Eingeschaltet kommen Sound, Fahrwerk, Räder usw. dazu.",
    },
    placeholders: {
      title: "Platzhalter",
      hint: "Ein Klick fügt den Platzhalter an der Cursorposition des zuletzt angeklickten Felds ein.",
      noField: "Klicken Sie zuerst in ein Textfeld.",
      explanations: {
        anrede: "Herr Dähler (bzw. Frau Muster). Ohne Angabe des Kunden: Vorname Name",
        vorname: "Vorname des Kunden, z.B. Max",
        name: "Nachname des Kunden, z.B. Muster",
        fahrzeug: "Fahrzeug mit Baureihencode, z.B. BMW M2 (G87)",
        modell: "Fahrzeug ohne Baureihencode, z.B. BMW M2",
        jahrgang: "Baujahr, z.B. «, Jahrgang 2025», oder leer",
        nummer: "Anfragenummer, z.B. 2026-0912",
        schwerpunkt: "Wendungen aus den gewählten Bereichen, z.B. «spürbar mehr Leistung und eine kräftige Klangkulisse»",
      } as Record<string, string>,
    },
    restoreDefault: "Standardtext wiederherstellen",
    toolBlock: {
      positions: "Hier fügt das Tool die Positionen mit Preisen ein, dazu bei Motor den Leistungssatz und bei mehreren Positionen die Richtpreiszeile.",
      overview: "Hier fügt das Tool Fahrzeug, Wunsch, Termin, Kontakt, die Leistung vorher/nachher, die Positionen und den Richtpreis ein. Bei zwei oder mehr Positionen mit Preis steht statt des Richtpreises der Paket-Hinweis unten.",
    },
    preview: {
      title: "Vorschau",
      subjectLabel: "Betreff",
      scenarioLabel: "Beispielanfrage",
      scenarios: {
        single: "Ein Produkt: Räder BMW M2 (G87), Herr",
        multi: "Paket: Motor Stufe 1 + Auspuff, Frau",
        noSalutation: "Ohne Anrede",
      },
      legendText: "Ihr Mailtext",
      legendGenerated: "Vom Tool erzeugt",
      note: "Die Vorschau nutzt dieselbe Logik wie der Versand, mit erfundenen Beispieldaten. Die Beispielprodukte sind nur Platzhalter.",
      signatureNote: "Signatur aus den Einstellungen.",
    },
    emphasis: {
      intro:
        "Diese Wendungen setzt das Tool für {{schwerpunkt}} ein, je nachdem, was der Kunde gewählt hat. Mehrere Wendungen werden mit «und» verbunden, höchstens drei. Beispiel: Wählt der Kunde Motor und Auspuff, steht im Schwerpunktsatz «Spürbar mehr Leistung und eine sportliche Klangkulisse, technisch sauber umgesetzt, …». Bitte klein beginnen und im Nominativ schreiben (mit «ein/eine»), die Wendung steht oft mitten im Satz.",
      colWhen: "Wenn der Kunde wählt",
      colPhrase: "Wendung",
      rows: {
        text_emph_motor: "Motor",
        text_emph_auspuff_dezent: "Auspuff, Lautstärke {auspuff.dezent}",
        text_emph_auspuff_kraeftig: "Auspuff, Lautstärke {auspuff.kraeftig}",
        text_emph_auspuff_rennstrecke: "Auspuff, Lautstärke {auspuff.rennstrecke}",
        text_emph_auspuff_default: "Auspuff",
        text_emph_fahrwerk_pass: "Fahrwerk, Einsatz {fahrwerk.pass}",
        text_emph_fahrwerk_track: "Fahrwerk, Einsatz {fahrwerk.track}",
        text_emph_fahrwerk_default: "Fahrwerk",
        text_emph_look: "Räder oder Exterieur",
        text_emph_interieur: "Interieur",
        text_emph_fallback: "nichts davon (nur «Komplettpaket, beraten Sie mich»)",
      } as Record<string, string>,
    },
    save: "Mailtexte speichern (beide Sprachen)",
    saved: "Mailtexte gespeichert.",
    fields: {
      text_draft_intro: {
        label: "1. Begrüssung und Einleitung",
        help: "Beginnt mit «Guten Tag {{anrede}}». Der Entwurf knüpft an die Bestätigungsmail an, Dank und Charaktersatz stehen bereits dort. {{jahrgang}} ergibt z.B. «, Jahrgang 2025» oder bleibt leer.",
      },
      text_draft_character_dezent: {
        label: "2. Charaktersatz bei «Dezent»",
        help: "Je nach Wahl des Kunden im Schritt Charakter. {{schwerpunkt}} setzt das Tool aus den gewählten Bereichen zusammen (Reiter «Schwerpunkt-Wendungen»). Am Satzanfang wird er automatisch gross geschrieben.",
      },
      text_draft_character_sportlich: {
        label: "2. Charaktersatz bei «Sportlich»",
        help: "Wie oben.",
      },
      text_draft_character_maximum: {
        label: "2. Charaktersatz bei «Maximum»",
        help: "Wie oben.",
      },
      text_draft_character_none: {
        label: "2. Schwerpunktsatz",
        help: "{{schwerpunkt}} setzt das Tool aus den gewählten Bereichen zusammen (Reiter «Schwerpunkt-Wendungen»). Am Satzanfang wird er automatisch gross geschrieben.",
      },
      text_package_offer: {
        label: "4. Sonderpreis-Hinweis",
        help: "Steht ab drei Positionen mit Preis unter der Summe der Einzelpreise, in der Bestätigungsmail, auf der Abschlussseite und auf der geteilten Paketseite. Bei zwei Positionen steht nur die Summe der Einzelpreise, bei einer einzelnen Position der Richtpreis.",
      },
      text_draft_items_intro: {
        label: "2. Überleitung zu den Positionen",
        help: "Eigener Absatz, danach folgen die Positionen.",
      },
      text_draft_question_fahrwerk: {
        label: "3a. Rückfrage bei Fahrwerk oder Räder",
        help: "Steht nach den Positionen und dem Richtpreis, wenn der Kunde Fahrwerk oder Räder gewählt hat.",
      },
      text_draft_question_motor_auspuff: {
        label: "3b. Rückfrage bei Motor und Auspuff",
        help: "Wenn der Kunde Motor und Auspuff gewählt hat (und nicht Fahrwerk oder Räder).",
      },
      text_draft_question_generic: {
        label: "3c. Rückfrage in allen anderen Fällen",
        help: "Alle übrigen Auswahlen.",
      },
      text_draft_timing: {
        label: "4. Werkstatttermin",
        help: "Ein Text für alle Zeiträume.",
      },
      text_draft_closing: {
        label: "5. Schluss und Grüsse",
        help: "Danach folgt die Signatur (Name, Firma, Telefon aus den Einstellungen).",
      },
      text_confirmation_intro: {
        label: "1. Begrüssung und Einleitung",
        help: "Danach folgen der Schwerpunktsatz und die Überleitung.",
      },
      text_confirmation_lead: {
        label: "3. Überleitung zur Übersicht",
        help: "Steht direkt nach dem Schwerpunktsatz, vor Fahrzeug, Wunsch und Paket.",
      },
      text_confirmation_closing: {
        label: "5. Schluss und Grüsse",
        help: "Steht direkt nach dem Richtpreis bzw. dem Paket-Hinweis.",
      },
    } as Record<string, { label: string; help: string }>,
  },
  confirm: {
    yes: "Ja",
    cancel: "Abbrechen",
  },
  pricelists: {
    title: "Preislisten",
    subtitle: "Excel-Preislisten importieren, Änderungen prüfen und übernehmen. Das Kundendokument bleibt das PDF auf der Website.",
    upload: {
      title: "Preislisten hochladen",
      dropHint: "Dateien hierher ziehen oder auswählen",
      dropHintActive: "Loslassen zum Hochladen",
      pickButton: "Dateien auswählen",
      fileTypes: ".xls, .xlsx – maximal 50 Dateien, je maximal 10 MB",
      selectedCount: "{count} Datei(en) ausgewählt",
      submit: "Hochladen und Diff berechnen",
      submitting: "Wird hochgeladen …",
      clear: "Auswahl leeren",
      tooMany: "Höchstens 50 Dateien auf einmal.",
      tooLarge: "«{name}» ist grösser als 10 MB.",
      wrongType: "«{name}» ist keine .xls/.xlsx-Datei.",
      noFiles: "Bitte mindestens eine Datei auswählen.",
      resultOk: "{families} Familie(n) verarbeitet, {errors} Datei(en) mit Fehler.",
      resultFailed: "Hochladen fehlgeschlagen: {error}",
      fileErrorsTitle: "Nicht gelesene Dateien",
    },
    pending: {
      title: "Zu prüfen",
      empty: "Keine offenen Importe.",
      uploadedAt: "Hochgeladen am {date}",
      files: "Dateien: {files}",
      apply: "Übernehmen",
      applying: "Wird übernommen …",
      discard: "Verwerfen",
      discarding: "Wird verworfen …",
      confirmApplyTitle: "Import übernehmen?",
      confirmApplyBody: "Die Änderungen werden in die Datenbank übernommen. Dies kann nicht rückgängig gemacht werden.",
      confirmDiscardTitle: "Import verwerfen?",
      confirmDiscardBody: "Der berechnete Diff wird verworfen, es ändert sich nichts an der Datenbank.",
      applyResultTitle: "Ergebnis",
      applyResultOk: "{count} Familie(n) übernommen.",
      applyResultErrors: "{count} Familie(n) mit Fehler.",
      close: "Schliessen",
      counters: {
        familiesNew: "{count} neue Baureihe(n)",
        familiesExisting: "{count} bestehende Baureihe(n)",
        models: "Modelle: +{added} / -{removed}",
        products: "Produkte: +{added} ~{changed} -{removed} ={unchanged}",
        notes: "{count} Hinweistext(e)",
        warnings: "{count} Warnung(en)",
      },
    },
    family: {
      new: "Neu",
      existing: "Bestehend",
      matchedByFallback: "Über Dateiname zugeordnet (Slug abweichend)",
      modelsAdded: "Neue Modelle",
      modelsRemoved: "Entfernte Modelle",
      productsAdded: "Neue Produkte",
      productsChanged: "Geänderte Produkte",
      productsRemoved: "Entfernte Produkte",
      warnings: "Parser-Warnungen",
      notes: "Hinweistexte",
      columns: {
        name: "Name",
        category: "Kategorie",
        price: "Preis",
        status: "Status",
        field: "Feld",
        old: "Vorher",
        new: "Nachher",
      },
    },
    fields: {
      category: "Kategorie",
      source_category: "Excel-Kategorie",
      group_label: "Gruppe",
      description: "Beschreibung",
      article_no: "Artikelnummer",
      rc: "RC",
      price_parts: "Teilepreis",
      price_install: "Montagepreis",
      price_approval: "Gutachten",
      price_total: "Komplettpreis",
      price_status: "Preisstatus",
      price_note: "Preishinweis",
      ps_base: "Basis-PS",
      ps_to: "Ziel-PS",
      nm_to: "Ziel-Nm",
      variant_group: "Variantengruppe",
      fits: "Passend für",
    },
    history: {
      title: "Import-Historie",
      empty: "Noch keine Importe.",
      columns: { date: "Datum", files: "Dateien", status: "Status", counts: "Zähler" },
      status: { pending: "Offen", applied: "Übernommen", discarded: "Verworfen", failed: "Fehlgeschlagen" } as const,
    },
  },
  models: {
    title: "Modelle",
    subtitle: "Fotos, Kurzbeschriebe und Serienwerte pflegen.",
    list: {
      columns: {
        photo: "Foto",
        name: "Baureihe",
        brand: "Marke",
        pricelist: "Preisliste",
        active: "Aktiv",
        models: "Modelle",
        products: "Produkte",
      },
      noPhoto: "Foto fehlt",
      pricelistYes: "Ja",
      pricelistNo: "Nein (Platzhalter)",
      empty: "Keine Baureihen gefunden.",
    },
    detail: {
      back: "Zu den Modellen",
      photo: {
        title: "Foto",
        current: "Aktuelles Foto",
        none: "Kein Foto hinterlegt.",
        upload: "Foto hochladen",
        replace: "Foto ersetzen",
        remove: "Foto entfernen",
        uploading: "Wird hochgeladen …",
        removing: "Wird entfernt …",
        hint: "JPG, PNG oder WebP, maximal 8 MB.",
        tooLarge: "Datei ist grösser als 8 MB.",
        wrongType: "Bitte JPG, PNG oder WebP wählen.",
        uploaded: "Foto gespeichert.",
        removed: "Foto entfernt.",
      },
      meta: {
        title: "Angaben",
        name: "Name",
        nameHint: "Nur bei Platzhalter-Baureihen ohne Preisliste editierbar.",
        shortText: "Kurzbeschrieb",
        sort: "Sortierung",
        active: "Aktiv (im Kundenflow sichtbar)",
        save: "Speichern",
        saved: "Gespeichert.",
      },
      placeholderBadge: "Platzhalter ohne Preisliste",
      models: {
        title: "Modelle",
        empty: "Keine Modelle in dieser Baureihe.",
        columns: {
          name: "Name",
          fuel: "Kraftstoff",
          seriesPs: "Serien-PS",
          seriesNm: "Serien-Nm",
          active: "Aktiv",
          products: "Produkte",
        },
        suggested: "Vorschläge",
        save: "Speichern",
        saved: "Gespeichert.",
      },
      fuel: { benzin: "Benzin", diesel: "Diesel", elektro: "Elektro" } as const,
    },
  },
  followups: {
    title: "Follow-ups",
    subtitle: "Regeln für automatische Nachfassmails nach einer beantworteten Anfrage.",
    table: {
      columns: { name: "Name", days: "Tage nach Antwort", maxCount: "Max. Anzahl", active: "Aktiv" },
      empty: "Keine Regeln angelegt.",
      edit: "Bearbeiten",
      new: "Neue Regel",
      delete: "Löschen",
      deleteConfirmTitle: "Regel löschen?",
      deleteConfirmBody: "Die Regel wird endgültig gelöscht.",
      deleted: "Regel gelöscht.",
      deactivated: "Regel deaktiviert (offene Follow-ups vorhanden, Löschen daher nicht möglich).",
    },
    form: {
      titleNew: "Neue Regel",
      titleEdit: "Regel bearbeiten",
      name: "Name",
      daysAfterReply: "Tage nach Antwort",
      maxCount: "Maximale Anzahl",
      subject: "Betreff",
      body: "Text",
      sort: "Sortierung",
      active: "Aktiv",
      placeholdersHint: "Platzhalter: {{anrede}} (Herr Muster, ohne Angabe Vorname Name), {{vorname}}, {{name}}, {{fahrzeug}}, {{nummer}}",
      unknownPlaceholder: "Unbekannter Platzhalter: {placeholder}",
      previewTitle: "Vorschau mit Beispielwerten",
      previewSubject: "Betreff",
      previewBody: "Text",
      save: "Speichern",
      cancel: "Abbrechen",
      saved: "Regel gespeichert.",
      saveFailed: "Speichern fehlgeschlagen: {error}",
    },
    upcoming: {
      title: "Anstehende Follow-ups (30 Tage)",
      empty: "Keine anstehenden Follow-ups.",
      columns: { date: "Fällig am", inquiry: "Anfrage", rule: "Regel", customer: "Kunde" },
      openLink: "Öffnen",
    },
    run: {
      title: "Fällige jetzt senden",
      description: "Sendet alle fälligen, noch nicht gesendeten Follow-ups sofort (sonst über den täglichen Cron).",
      button: "Fällige Follow-ups senden",
      running: "Wird gesendet …",
      result: "{sent} gesendet, {skipped} übersprungen, {failed} fehlgeschlagen.",
    },
  },
  translations: {
    title: "Übersetzungen",
    subtitle:
      "Englische Fassung der Produkttexte aus der Excel-Preisliste. Wird nach jedem Import automatisch ergänzt, hier prüfen und korrigieren. Fehlt eine Übersetzung, zeigt das Tool den deutschen Text.",
    stats: {
      total: "{count} Texte im Katalog",
      translated: "{count} übersetzt",
      auto: "{count} automatisch",
      manual: "{count} geprüft",
      missing: "{count} fehlend",
    },
    run: {
      button: "Fehlende übersetzen",
      buttonCount: "Fehlende übersetzen ({count})",
      running: "Übersetzt …",
      nothing: "Alle Texte sind übersetzt.",
      noKey: "Kein ANTHROPIC_API_KEY gesetzt, automatische Übersetzung nicht verfügbar.",
      joined: "Ein Übersetzungslauf war bereits aktiv, Ergebnis übernommen.",
      done: "{translated} von {missing} Texten übersetzt.",
      doneWithProblems: "{translated} von {missing} Texten übersetzt, {rejected} verworfen, {failed} Batch(es) fehlgeschlagen.",
      failed: "Übersetzen fehlgeschlagen: {error}",
    },
    filter: {
      label: "Filter",
      all: "Alle",
      auto: "Automatisch",
      manual: "Geprüft",
      missing: "Fehlend",
      search: "Suche",
      searchPlaceholder: "Deutsch oder Englisch …",
      apply: "Anwenden",
      reset: "Zurücksetzen",
    },
    table: {
      columns: {
        source: "Deutsch (Excel)",
        target: "Englisch",
        origin: "Herkunft",
      },
      kind: {
        name: "Produkt",
        description: "Beschrieb",
        detail: "Stufen-Detail",
        group: "Gruppentitel",
        category: "Kategorie",
        note: "Hinweis",
      },
      usage: "{count}× im Katalog",
      originAuto: "automatisch",
      originManual: "geprüft",
      originMissing: "fehlt",
      missingHint: "Noch keine Übersetzung, der Flow zeigt den deutschen Text.",
      save: "Speichern",
      saving: "Speichert …",
      saved: "Gespeichert.",
      clearHint: "Leer speichern entfernt die Übersetzung, der nächste Lauf übersetzt den Text neu.",
      empty: "Keine Texte für diesen Filter.",
    },
    pagination: {
      total: "{count} Texte",
      prev: "Zurück",
      next: "Weiter",
      pageOf: "Seite {page} von {total}",
    },
  },
  quick: {
    title: "Schnellweg",
    subtitle: "Freitext (Mail oder Telefonnotiz) auswerten und als Anfrage anlegen. Es wird keine Mail an den Kunden versendet.",
    input: {
      label: "Text",
      placeholder: "Mail- oder Telefonnotiz hier einfügen …",
      analyze: "Auswerten",
      analyzing: "Wird ausgewertet …",
      analyzeError: "Auswertung fehlgeschlagen: {error}",
    },
    uncertainBadge: "Unsicher",
    openQuestions: "Offene Fragen",
    form: {
      resultTitle: "Ergebnis, bitte prüfen und korrigieren",
      vehicleTitle: "Fahrzeug",
      family: "Baureihe",
      familyNone: "Keine Auswahl",
      model: "Modell",
      modelNone: "Keine Auswahl",
      // Kundenentscheid 17.09.2026 ("bei X1 und X2 gibt es dieselben
      // Motorisierungen, das Modell ist X1 oder X2"): nur sichtbar, wenn
      // die Baureihe für die gewählte Motorisierung mehrdeutig ist (siehe
      // QuickInquiryForm.tsx lineOptions).
      line: "Modell (Baureihe mehrdeutig)",
      lineNone: "Keine Auswahl",
      // Entscheid 21.09.2026: nur sichtbar, wenn das Modell Produkte mit
      // unterschiedlichen Karosserieformen bzw. Antrieben hat (siehe
      // QuickInquiryForm.tsx bodyStyleOptions/driveOptions).
      bodyStyle: "Karosserieform",
      bodyStyleNone: "Keine Auswahl",
      drive: "Antrieb",
      driveNone: "Keine Auswahl",
      vehicleText: "Fahrzeugtext (frei, z.B. wenn kein Modell zuordenbar)",
      year: "Baujahr",
      categoriesTitle: "Kategorien",
      categories: {
        motor: "Motor",
        auspuff: "Auspuff",
        fahrwerk: "Fahrwerk",
        raeder: "Räder",
        exterieur: "Exterieur",
        interieur: "Interieur",
      } as const,
      productsTitle: "Produkte",
      productsSearchPlaceholder: "Produkt suchen …",
      productsEmpty: "Bitte zuerst ein Modell wählen.",
      productsNoneInCategory: "Keine Produkte in dieser Kategorie.",
      consulting: "Komplettpaket, Beratung gewünscht",
      characterTitle: "Charakter",
      character: { dezent: "Dezent", sportlich: "Sportlich", maximum: "Maximum" } as const,
      timingTitle: "Termin",
      timing: {
        asap: "So bald wie möglich",
        m1_2: "In 1 bis 2 Monaten",
        m3_6: "In 3 bis 6 Monaten",
        flexible: "Flexibel",
      } as const,
      contactTitle: "Kontakt",
      // Rückmeldung dÄHLer 28.10.2026: nur übernommen, wenn im Text ausdrücklich
      // «Herr»/«Frau» steht, nie aus dem Vornamen abgeleitet.
      salutation: "Anrede",
      salutationNone: "Keine Angabe",
      salutations: { herr: "Herr", frau: "Frau" } as const,
      firstName: "Vorname",
      lastName: "Name",
      city: "Ort",
      phone: "Telefon",
      email: "E-Mail",
      channel: "Bevorzugter Kanal",
      channelNone: "Keine Auswahl",
      channels: { phone: "Telefon", email: "E-Mail", whatsapp: "WhatsApp" } as const,
      message: "Nachricht",
      missingTitle: "Fehlende oder ungültige Angaben",
      // Mapping zod-Feldpfad (toInquiryPayload()/QuickInquiryPayloadSchema,
      // lib/ai/to-payload.ts, `missing`: ein Eintrag je zod-issue-Pfad, z.B.
      // "familyId", "phone") -> deutsche Bezeichnung (Prüfbefund
      // admin-quick, Punkt 5: "keine rohen Pfade" in der UI). Deckt alle
      // Felder aus InquiryPayloadObjectSchema/QuickInquiryPayloadSchema ab;
      // missingFieldFallback greift nur, falls das Schema künftig ein
      // weiteres Feld bekommt, das hier noch nicht nachgetragen wurde.
      missingFieldLabels: {
        locale: "Sprache",
        familyId: "Baureihe",
        modelId: "Modell",
        vehicleText: "Fahrzeugtext",
        year: "Baujahr",
        beenHere: "Schon einmal bei uns gewesen",
        gearbox: "Getriebe",
        // Kundenentscheid 17.09.2026: line ist in InquiryPayloadObjectSchema
        // optional (siehe lib/inquiry/schema.ts) und wird von
        // QuickInquiryPayloadSchema unverändert übernommen - zod meldet es
        // nie als fehlend, der Eintrag deckt trotzdem das Schema vollständig
        // ab (Test tests/admin/quick-missing-labels.test.ts), analog seriesPs.
        line: "Modell (Baureihe mehrdeutig)",
        // Entscheid 21.09.2026: beide optional im Schema, zod meldet sie nie
        // als fehlend - Eintrag der Vollständigkeit halber (Test
        // tests/admin/quick-missing-labels.test.ts).
        bodyStyle: "Karosserieform",
        drive: "Antrieb",
        // Rückmeldung zweiter Klicktest (CLAUDE.md Abschnitt "AUFGABE",
        // Punkt 3): seriesPs ist in InquiryPayloadObjectSchema optional
        // (siehe lib/inquiry/schema.ts), zod meldet es deshalb nie als
        // fehlend - der Eintrag deckt trotzdem das Schema vollständig ab
        // (Test tests/admin/quick-missing-labels.test.ts).
        seriesPs: "Serienleistung",
        categories: "Kategorien",
        consulting: "Komplettpaket, Beratung gewünscht",
        selections: "Produktauswahl",
        followUpAnswers: "Rückfragen",
        character: "Charakter",
        timing: "Termin",
        // Optional im Schema (Rückmeldung dÄHLer 30.11.2026, fehlt = mit Einbau).
        fitting: "Einbau",
        // Optional im Schema (Rückmeldung dÄHLer 28.10.2026), zod meldet es nie als fehlend.
        salutation: "Anrede",
        firstName: "Vorname",
        lastName: "Name",
        city: "Ort",
        phone: "Telefon",
        email: "E-Mail",
        channel: "Bevorzugter Kanal",
        message: "Nachricht",
        privacyAccepted: "Datenschutz",
      } as Record<string, string>,
      missingFieldFallback: "Weitere Pflichtangabe",
      create: "Anfrage anlegen",
      creating: "Wird angelegt …",
      createError: "Anfrage anlegen fehlgeschlagen: {error}",
    },
  },
  mail: {
    inbox: {
      button: "Im Admin öffnen",
      draftHeading: "Antwortentwurf",
      ticket: {
        request: "ANFRAGE",
        received: "EINGANG",
        customer: "KUNDE",
        contactVia: "KONTAKT VIA",
        existingCustomer: "Bestandskunde",
        newCustomer: "Neukunde",
        vehicle: "FAHRZEUG",
        wish: "GEWÜNSCHT",
        goal: "ZIEL",
        // Rückmeldung dÄHLer 14.10.2026: gewählte Bereiche ohne Produkt.
        withoutProducts: "OHNE PRODUKT",
        character: "CHARAKTER",
        timing: "TERMIN",
        fitting: "EINBAU",
        package: "GESCHÄTZTES PAKET",
        // Überschrift über dem Klartext-Block der Vorher/Nachher-Übersicht
        // (lib/mail/render.ts monoBlock()), direkt nach GESCHÄTZTES PAKET -
        // Kundenwunsch (CLAUDE.md Abschnitt "AUFGABE"): dÄHLer soll intern
        // dasselbe Vorher/Nachher sehen wie der Kunde in der Mail.
        beforeAfter: "VORHER / NACHHER",
        checks: "ZU PRÜFEN",
        customerWrites: "KUNDE SCHREIBT",
        viaWeb: "via daehler.com",
        viaQuick: "via Schnellweg",
        estimate: "Richtpreis",
        estimateMultiple: "Summe der Einzelpreise",
        // Bewusst ohne Gedankenstrich (siehe CLAUDE.md): definitionList()
        // blendet leere Zeilen ohnehin aus, dieser Fallback greift nur bei
        // Werten, die als Textbaustein (nicht als eigene Zeile) verwendet
        // werden, z.B. "GEWÜNSCHT" ohne Kategorien.
        none: "keine Angabe",
      },
    },
  },
} as const;

export type Admin = typeof admin;

// Nachzug Prüfung Phase D, Punkt 5: der Fehler-Toast in
// components/admin/QuickInquiryForm.tsx handleCreate() und der von
// app/api/admin/quick/create/route.ts gebaute error-Text zeigten rohe
// zod-Feldpfade ("familyId, year, firstName ...") statt der deutschen
// Bezeichnung, obwohl die Liste im selben Formular (`missing`-Block) bereits
// über admin.quick.form.missingFieldLabels übersetzt. Gemeinsame Helfer
// hier (statt einer eigenen Kopie je Aufrufer, wie zuvor in
// QuickInquiryForm.tsx missingFieldLabel()), damit Formular-Liste,
// Fehler-Toast und die serverseitige Fehlermeldung dieselbe Übersetzung
// verwenden.

/** zod-Feldpfad (aus `missing`, siehe lib/ai/to-payload.ts toInquiryPayload()) -> deutsche Bezeichnung. */
export function missingFieldLabel(path: string): string {
  return admin.quick.form.missingFieldLabels[path] ?? admin.quick.form.missingFieldFallback;
}

/** Mehrere zod-Feldpfade zu einer deutschen, komma-getrennten Liste. */
export function formatMissingFields(missing: string[]): string {
  return missing.map(missingFieldLabel).join(", ");
}
