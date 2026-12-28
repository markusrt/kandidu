import type { DemoParagraph } from "../../files/demoTemplates";

// German (de-DE) catalog: the default locale (constitution XII). Every
// user-facing string, including prompt text, demo template wording, file-name
// words and letter phrases, lives here. Parameterized text is a function so a
// translator controls word order.

// 012 FR-001, FR-002: one form for every date the app shows, "1. Dez. 2026",
// with a time only where one is stored: "14. Jan. 2027, 10:30".
const day = {
  day: "numeric",
  month: "short",
  year: "numeric",
} as const;
const time = { hour: "2-digit", minute: "2-digit" } as const;
/** Calendar days and local date-times are stored without a zone. */
const dateFormat = new Intl.DateTimeFormat("de-DE", {
  ...day,
  timeZone: "UTC",
});
const dateTimeFormat = new Intl.DateTimeFormat("de-DE", {
  ...day,
  ...time,
  timeZone: "UTC",
});
/** Instants are shown in the device's zone. */
const dayFormat = new Intl.DateTimeFormat("de-DE", day);
const timestampFormat = new Intl.DateTimeFormat("de-DE", { ...day, ...time });
// The cover letter follows letter convention, not the app (012 FR-005).
const letterDateFormat = new Intl.DateTimeFormat("de-DE", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const letterBirthDateFormat = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});
const numberFormat = new Intl.NumberFormat("de-DE", {
  maximumFractionDigits: 1,
});
const percentFormat = new Intl.NumberFormat("de-DE", {
  style: "percent",
  maximumFractionDigits: 0,
});

const isoToDate = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00Z`);

const MONTHS = [
  "januar",
  "februar",
  "märz",
  "april",
  "mai",
  "juni",
  "juli",
  "august",
  "september",
  "oktober",
  "november",
  "dezember",
];

/**
 * 012 UX S1: deadline and start are free text from the language model. Only
 * a text that is exactly one valid date ("31.01.2027", "30. April 2027") is
 * shown in the app's form; anything else stays as written.
 */
function freeDate(text: string): string {
  const trimmed = text.trim();
  const found =
    /^(?<day>\d{1,2})\.(?<month>\d{1,2})\.(?<year>\d{4})$/.exec(trimmed) ??
    /^(?<day>\d{1,2})\.\s*(?<name>\p{L}+)\s+(?<year>\d{4})$/u.exec(trimmed);
  if (!found?.groups) return text;
  const { groups } = found;
  const day = Number(groups.day);
  const year = Number(groups.year);
  const month = groups.name
    ? MONTHS.indexOf(groups.name.toLocaleLowerCase("de-DE")) + 1
    : Number(groups.month);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    month < 1 ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return text;
  }
  return dateFormat.format(date);
}

function bytes(size: number): string {
  if (size < 1024) return `${numberFormat.format(size)} B`;
  if (size < 1024 * 1024) return `${numberFormat.format(size / 1024)} KB`;
  return `${numberFormat.format(size / (1024 * 1024))} MB`;
}

const plural = (n: number, one: string, many: string) =>
  `${numberFormat.format(n)} ${n === 1 ? one : many}`;

const listFormat = new Intl.ListFormat("de-DE", { type: "conjunction" });

/** "Entfernt wird: A." or "Entfernt werden: A, B und C." (013 FR-002). */
const removed = (parts: readonly string[]) =>
  `${parts.length === 1 ? "Entfernt wird" : "Entfernt werden"}: ${listFormat.format(parts)}.`;

const keptOnDelete =
  "Profil, Vorlagen, Nachweise und das Lebenslauf-PDF bleiben erhalten.";

export const de = {
  locale: "de-DE",
  documentTitle: "Kandidu",

  format: {
    /** A stored `YYYY-MM-DD` day. */
    date: (iso: string) => dateFormat.format(isoToDate(iso)),
    /** The local day of an instant, without time (007 FR-005). */
    day: (iso: string) => dayFormat.format(new Date(iso)),
    timestamp: (iso: string) => timestampFormat.format(new Date(iso)),
    freeDate,
    /** A local `YYYY-MM-DDTHH:mm` value, shown as typed (no zone shift). */
    dateTime: (local: string) =>
      dateTimeFormat.format(new Date(`${local}:00Z`)),
    bytes,
    percent: (ratio: number) => percentFormat.format(ratio),
    pages: (n: number) => plural(n, "Seite", "Seiten"),
  },

  common: {
    appName: "Kandidu",
    tagline: "Dein Bewerbungs-Assistent – alles bleibt in diesem Browser.",
    skipToContent: "Zum Inhalt springen",
    save: "Speichern",
    saving: "Wird gespeichert …",
    saved: "Gespeichert.",
    unsaved: "Ungespeicherte Änderungen",
    unsavedConfirm:
      "Du hast ungespeicherte Änderungen. Seite trotzdem verlassen? Die Änderungen gehen dann verloren.",
    cancel: "Abbrechen",
    close: "Schließen",
    confirm: "Bestätigen",
    delete: "Löschen",
    retry: "Erneut versuchen",
    working: "Bitte warten …",
    loaded: "Daten geladen.",
    back: "Zurück",
    optional: "optional",
    required: "Pflichtfeld",
    download: "Herunterladen",
    upload: "Hochladen",
    replace: "Ersetzen",
    copied: "In die Zwischenablage kopiert.",
    notFoundHeading: "Nicht gefunden",
    notFoundText: "Diese Seite gibt es nicht (mehr).",
    toHome: "Zur Startseite",
    staleBanner:
      "Kandidu wurde in einem anderen Tab geändert. Bitte lade die Seite neu, bevor du weiterarbeitest.",
    reload: "Neu laden",
    stepOf: (current: number, total: number) =>
      `Schritt ${numberFormat.format(current)} von ${numberFormat.format(total)}`,
    localNotice:
      "Deine Daten liegen nur in diesem Browser auf diesem Gerät. Wer die Browserdaten löscht, löscht auch Kandidu.",
    version: (version: string) => `Version ${version}`,
  },

  nav: {
    label: "Hauptnavigation",
    home: "Start",
    setup: "Einrichtung",
    data: "Daten",
  },

  data: {
    heading: "Daten und Speicher",
    localHeading: "Wo deine Daten liegen",
    localText:
      "Kandidu speichert alles nur in diesem Browser auf diesem Gerät, nichts liegt auf einem Server. Wenn du die Browserdaten löschst, einen anderen Browser nutzt oder der Browser bei Speichermangel aufräumt, sind die Daten weg. Lege deshalb regelmäßig eine Sicherung an.",
    usageHeading: "Speicherstand",
    usage: (used: string, quota: string, percent: string) =>
      `Belegt: ${used} von ${quota} (${percent}).`,
    usageUnknown: "Dieser Browser meldet keinen Speicherstand.",
    usageWarning:
      "Der Speicher ist fast voll. Lege eine Sicherung an und lösche nicht mehr benötigte Dateien, bevor du weitere Dateien hochlädst.",
    persistenceHeading: "Dauerhafter Speicher",
    persistenceGranted:
      "Dauerhafter Speicher ist aktiv: Der Browser löscht die Kandidu-Daten nicht von sich aus, wenn der Speicher knapp wird.",
    persistenceDenied:
      "Der Browser darf die Kandidu-Daten bei Speichermangel von sich aus löschen.",
    persistenceUnsupported:
      "Dieser Browser bietet keinen dauerhaften Speicher an. Lege regelmäßig eine Sicherung an.",
    persistenceExplain:
      "Mit „Speicher dauerhaft anfordern“ bittest du den Browser, die Kandidu-Daten nicht von sich aus zu löschen. Manche Browser fragen dich dann, andere entscheiden selbst. Dabei wird nichts übertragen.",
    persistenceRequest: "Speicher dauerhaft anfordern",
    persistenceGrantedNow: "Der Browser hat dauerhaften Speicher gewährt.",
    persistenceDeniedNow:
      "Der Browser hat dauerhaften Speicher abgelehnt. Deine Daten können bei Speichermangel verloren gehen, lege regelmäßig eine Sicherung an.",
    resetHeading: "Alle Kandidu-Daten löschen",
    resetIntro:
      "Löscht alle Kandidu-Daten in diesem Browser. Lege vorher eine Sicherung an, wenn du sie noch brauchst.",
    uploadWarning: (percent: string) =>
      `Der Speicher dieses Browsers ist zu ${percent} belegt. Lege eine Sicherung an oder räume auf, bevor du weitere Dateien hochlädst.`,
    toData: "Zu „Daten und Speicher“",
  },

  backup: {
    heading: "Sicherung",
    intro:
      "Die Sicherung ist eine ZIP-Datei mit allen Kandidu-Daten und Dateien dieses Browsers. Damit stellst du alles in einem anderen Browser oder nach dem Löschen der Browserdaten wieder her.",
    personalData:
      "Die Sicherung enthält persönliche Daten: dein Profil, deine Vorlagen, deinen Lebenslauf, Nachweise und Bewerbungen. Bewahre sie sicher auf und gib sie nicht weiter.",
    export: "Sicherung herunterladen",
    exporting: "Sicherung wird erstellt …",
    exported: (name: string) => `${name} heruntergeladen.`,
    fileWord: "Sicherung",
    importHeading: "Sicherung importieren",
    importLabel: "Sicherungs-ZIP auswählen",
    importHint:
      "Eine ZIP-Datei, die Kandidu erstellt hat. Sie wird vollständig geprüft, bevor etwas geändert wird.",
    importing: "Sicherung wird geprüft …",
    replacePrompt: (name: string) =>
      `In diesem Browser sind schon Kandidu-Daten gespeichert. Sollen sie vollständig durch die Sicherung „${name}“ ersetzt werden? Das kann nicht rückgängig gemacht werden. Lade vorher eine Sicherung des aktuellen Stands herunter, wenn du ihn noch brauchst.`,
    replaceConfirm: "Ja, aktuellen Stand ersetzen",
    imported: "Sicherung importiert. Alle Daten wurden wiederhergestellt.",
    newerVersion:
      "Diese Sicherung stammt aus einer neueren Kandidu-Version. Lade die Seite neu, damit die aktuelle Version geladen wird, und versuche es dann erneut. Es wurde nichts geändert.",
    recoveryHint:
      "Wenn du eine Sicherung hast, kannst du sie hier importieren. Sie ersetzt den gespeicherten Stand.",
    readme:
      "Kandidu-Sicherung\r\n\r\nDiese ZIP-Datei enthält persönliche Daten: dein Profil, deine Vorlagen, deinen Lebenslauf, Nachweise und Bewerbungen. Bewahre sie sicher auf und gib sie nicht weiter.\r\n\r\nWiederherstellen: Öffne Kandidu, gehe zu „Daten“ und wähle „Sicherung importieren“. Verändere die Dateien in dieser ZIP-Datei nicht, sonst wird die Sicherung abgelehnt.\r\n",
  },

  recovery: {
    heading: "Gespeicherte Daten konnten nicht gelesen werden",
    intro:
      "Kandidu hat nichts überschrieben. Du kannst es erneut versuchen, eine Sicherung importieren oder, wenn die Daten beschädigt sind, die Kandidu-Daten in diesem Browser bewusst zurücksetzen.",
    resetPrompt:
      "Wirklich alle Kandidu-Daten in diesem Browser löschen? Andere Websites sind nicht betroffen. Das kann nicht rückgängig gemacht werden.",
    resetStart: "Kandidu-Daten zurücksetzen …",
    resetConfirm: "Ja, alle Kandidu-Daten löschen",
    resetDone: "Kandidu wurde zurückgesetzt.",
  },

  home: {
    heading: "Deine Bewerbungen",
    setupHeading: "Einrichtung",
    setupOpen:
      "Ausprobieren kannst du sofort. Für echte Bewerbungen brauchst du:",
    setupLabels: {
      profile: "Persönliche Daten",
      cv: "Lebenslauf",
      coverLetter: "Anschreiben",
    },
    setupStates: {
      done: "erledigt",
      open: "offen",
      recommended: "empfohlen",
    },
    // One sentence per item and source: purpose and next action (FR-004).
    setupText: {
      profile: {
        done: "Kandidu setzt Name, Adresse und Kontakt in Anschreiben und Lebenslauf ein.",
        open: "Trag Name, Adresse und Kontakt ein; Kandidu setzt sie in Anschreiben und Lebenslauf ein.",
      },
      cv: {
        upload: "Kandidu verwendet dein hochgeladenes Lebenslauf-PDF.",
        own: "Kandidu erzeugt den Lebenslauf als PDF aus deiner eigenen Vorlage.",
        demo: "Der Demo-Lebenslauf enthält Beispieltext und reicht nur zum Ausprobieren. Lade eine eigene Lebenslauf-Vorlage hoch (Kandidu erzeugt dann das PDF) oder ein fertiges Lebenslauf-PDF.",
        none: "Dieser Browser kann keine PDFs erzeugen. Lade ein fertiges Lebenslauf-PDF hoch.",
      },
      coverLetter: {
        upload: "",
        own: "Kandidu erzeugt das Anschreiben als PDF aus deiner eigenen Vorlage.",
        demo: "Demo-Vorlage aktiv, eigene Vorlage empfohlen: Damit bekommt dein Anschreiben dein eigenes Aussehen.",
        none: "Dieser Browser kann keine PDFs erzeugen. Lade das Anschreiben bei der Freigabe als PDF hoch.",
      },
    },
    setupLinks: {
      profile: "Persönliche Daten eintragen",
      profileDone: "Persönliche Daten ändern",
      cv: "Zum Lebenslauf",
      coverLetter: "Zu den Vorlagen",
    },
    continueWith: (item: string) => `Weiter mit: ${item}`,
    projectsHeading: "Projekte",
    noProjects: "Noch keine Projekte. Lege dein erstes Bewerbungs-Projekt an.",
    newProjectHeading: "Neues Projekt",
    newProjectLabel: "Titel des Projekts",
    newProjectHint: "Zum Beispiel „Ausbildung zum Industriekaufmann“.",
    createProject: "Projekt anlegen",
    leadCount: (n: number) => plural(n, "Lead", "Leads"),
    pendingResponse: "Antwort ausstehend",
    statusCountsLabel: (project: string) => `Leads nach Status: ${project}`,
    statusCount: (status: string, n: number) =>
      `${status}: ${numberFormat.format(n)}`,
    nextInterview: (when: string) => `Nächster Gesprächstermin: ${when}`,
    deleteLabel: (project: string) => `Löschen: Projekt ${project}`,
    /** Names only the parts that exist; lead parts summed (013 FR-003, FR-004). */
    deletePrompt: (
      project: string,
      parts: {
        links: number;
        responses: number;
        leads: number;
        comments: number;
        notes: number;
        packages: number;
        coverPdfs: number;
      },
    ) => {
      const one = parts.leads === 1;
      // The leads' own parts, in a second sentence (013 UX review S1).
      const withLeads = [
        ...(parts.comments > 0
          ? [plural(parts.comments, "Kommentar", "Kommentare")]
          : []),
        ...(parts.notes > 0
          ? [
              plural(
                parts.notes,
                "Notiz zur Vorbereitung",
                "Notizen zur Vorbereitung",
              ),
            ]
          : []),
        ...(parts.packages > 0
          ? [plural(parts.packages, "Paket", "Pakete")]
          : []),
        ...(parts.coverPdfs > 0
          ? [plural(parts.coverPdfs, "Anschreiben-PDF", "Anschreiben-PDFs")]
          : []),
      ];
      // "wird" only for exactly one thing, such as "1 Kommentar".
      const single =
        parts.comments + parts.notes + parts.packages + parts.coverPdfs === 1;
      const alsoDeleted =
        parts.leads > 0 && withLeads.length > 0
          ? ` Mit ${one ? "ihm" : "ihnen"} ${single ? "wird" : "werden"} auch ${listFormat.format(withLeads)} gelöscht.`
          : "";
      return `Projekt „${project}“ endgültig löschen? ${removed([
        "das Projekt",
        ...(parts.links > 0 ? [plural(parts.links, "Link", "Links")] : []),
        ...(parts.responses > 0
          ? [
              plural(
                parts.responses,
                "gespeicherte Antwort",
                "gespeicherte Antworten",
              ),
            ]
          : []),
        ...(parts.leads > 0
          ? [
              `${plural(parts.leads, "Lead", "Leads")} mit ${one ? "seinem" : "ihrem"} Verlauf`,
            ]
          : []),
      ])}${alsoDeleted} ${keptOnDelete}`;
    },
    deleteConfirm: "Ja, Projekt löschen",
    deleted: (project: string) => `Projekt „${project}“ gelöscht.`,
    created: "Projekt angelegt.",
  },

  intro: {
    heading: "So funktioniert Kandidu",
    summary:
      "Kandidu bereitet deine Bewerbungen vor und behält den Überblick. Ein Sprachmodell deiner Wahl recherchiert passende Stellen und schreibt Entwürfe; Kandidu macht daraus Anschreiben und ein fertiges Bewerbungspaket als PDF. Alles bleibt in diesem Browser.",
    stepsHeading: "In vier Schritten",
    steps: [
      [
        "Einrichten:",
        "Persönliche Daten eintragen, Lebenslauf und Vorlagen festlegen. Das machst du einmal.",
      ],
      [
        "Stellen recherchieren lassen:",
        "Links zu Stellenanzeigen sammeln, den Prompt kopieren und die Antwort des Sprachmodells einfügen.",
      ],
      [
        "Prüfen und Anschreiben erzeugen:",
        "Jede gefundene Stelle prüfen, das Anschreiben erzeugen und freigeben.",
      ],
      [
        "Paket versenden und verfolgen:",
        "Anschreiben, Lebenslauf und Nachweise als ein PDF herunterladen, versenden und den Stand festhalten.",
      ],
    ] as readonly (readonly [string, string])[],
    termsHeading: "Begriffe",
    terms: [
      [
        "Projekt",
        "Eine Suche nach einer Art von Stelle, zum Beispiel „Ausbildung zum Industriekaufmann“.",
      ],
      [
        "Lead",
        "Eine konkrete Stelle bei einem Unternehmen, die das Sprachmodell gefunden hat und die du prüfst.",
      ],
      [
        "Sprachmodell",
        "Ein KI-Dienst wie ChatGPT, Claude oder Gemini, den du selbst öffnest; Kandidu ist nicht mit ihm verbunden.",
      ],
    ] as readonly (readonly [string, string])[],
    privacy:
      "In den Prompt gehen nie deine persönlichen Daten, dein Lebenslauf oder deine Nachweise – nur der Projekttitel, die Links und, wenn du willst, ein zusätzlicher Kontext.",
    startSetup: "Einrichtung starten",
    more: "Begriffe und mehr",
    link: "So funktioniert Kandidu",
    backHome: "Zurück zur Startseite",
  },

  setup: {
    heading: "Einrichtung",
    stepsLabel: "Schritte der Einrichtung",
    steps: {
      profile: "Persönliche Daten",
      templates: "Vorlagen",
      cv: "Lebenslauf-PDF",
      cvOwnTemplate: "Lebenslauf",
      evidence: "Nachweise",
    },
  },

  profile: {
    heading: "Persönliche Daten",
    saveAndNext: "Speichern und weiter",
    intro:
      "Diese Angaben setzt Kandidu in deine Vorlagen ein. Sie werden nie in den Prompt für das Sprachmodell übernommen.",
    fields: {
      firstName: "Vorname",
      lastName: "Nachname",
      street: "Straße und Hausnummer",
      postalCode: "PLZ",
      city: "Ort",
      phone: "Telefon",
      email: "E-Mail",
      birthDate: "Geburtsdatum",
      birthPlace: "Geburtsort",
      nationality: "Staatsangehörigkeit",
      website: "Website oder Profil-Link",
    },
    issues: {
      required: "Bitte ausfüllen.",
      "too-long": "Dieser Eintrag ist zu lang.",
      "invalid-format": "Bitte prüfe das Format.",
    },
    issueHints: {
      postalCode: "4 bis 10 Zeichen, Ziffern und Buchstaben.",
      phone: "Nur Ziffern, Leerzeichen und + ( ) / -.",
      email: "Zum Beispiel name@example.org.",
      birthDate: "Ein gültiges Datum in der Vergangenheit.",
      website: "Beginnt mit https:// oder http://.",
    } as Readonly<Record<string, string>>,
    fixErrors: (n: number) =>
      `Bitte korrigiere ${plural(n, "Angabe", "Angaben")}.`,
  },

  templates: {
    heading: "Vorlagen",
    intro:
      "Kandidu füllt Word-Vorlagen (DOCX) mit deinen Daten. Solange du keine eigene hochlädst, nutzt Kandidu die Demo-Vorlage.",
    benefit:
      "Mit einer eigenen Vorlage sehen Lebenslauf und Anschreiben so aus, wie du es willst, und enthalten deinen Text statt Beispieltext. Die PDFs erzeugt Kandidu daraus selbst, jeweils mit dem Datum des Tages.",
    kinds: { cv: "Lebenslauf", coverLetter: "Anschreiben" },
    activeDemo: "Aktiv: Demo-Vorlage",
    activeOwn: "Eigene Vorlage aktiv:",
    uploadedAt: (date: string) => `hochgeladen am ${date}`,
    next: "Weiter zum Lebenslauf",
    downloadDemo: "Demo-Vorlage herunterladen",
    adjustStep:
      "In Word oder LibreOffice anpassen: Text und Aussehen ändern, die Platzhalter in geschweiften Klammern stehen lassen.",
    downloadOwn: "Eigene Vorlage herunterladen",
    uploadLabel: (kind: string) =>
      `Eigene Vorlage für ${kind} hochladen (.docx)`,
    replaceLabel: (kind: string) => `Vorlage für ${kind} ersetzen (.docx)`,
    checking: "Vorlage wird geprüft …",
    accepted: "Vorlage geprüft und gespeichert.",
    rejectedHeading: "Die Vorlage wurde nicht übernommen",
    rejectedIntro:
      "Bitte korrigiere diese Stellen in Word und lade die Datei erneut hoch. Die bisher aktive Vorlage bleibt aktiv.",
    usedSummary: (count: number) => `Verwendete Platzhalter (${count})`,
    noneUsed: "Diese Vorlage enthält keine Platzhalter.",
    removeOwn: "Eigene Vorlage entfernen",
    removePrompt:
      "Eigene Vorlage entfernen und wieder die Demo-Vorlage nutzen?",
    removed: "Eigene Vorlage entfernt. Die Demo-Vorlage ist wieder aktiv.",
    helpLink: "Wie funktionieren Platzhalter?",
    demoFileName: (kind: string) => `Kandidu_Vorlage_${kind}.docx`,
    issue: {
      "unknown-placeholder": (tag: string) =>
        `Unbekannter Platzhalter {${tag}}.`,
      "wrong-template": (tag: string) =>
        `{${tag}} gibt es nur im Anschreiben, nicht im Lebenslauf.`,
      "block-misused": (tag: string) =>
        `„${tag}“ ist hier nicht erlaubt. Der Motivationsteil wird als Block geschrieben: {#Motivation}, {Absatz}, {/Motivation} – jeweils in einem eigenen Absatz.`,
      "block-item-outside": (tag: string) =>
        `{${tag}} steht außerhalb des Motivations-Blocks. Setze es zwischen {#Motivation} und {/Motivation}.`,
      "unopened-tag": (tag: string) =>
        `Bei „${tag}“ fehlt die öffnende Klammer {.`,
      "unclosed-tag": (tag: string) =>
        `Bei „${tag}“ fehlt die schließende Klammer }.`,
      "duplicate-open": (tag: string) =>
        `Bei „${tag}“ steht eine öffnende Klammer { zu viel.`,
      "duplicate-close": (tag: string) =>
        `Bei „${tag}“ steht eine schließende Klammer } zu viel.`,
      "loop-mismatch": (tag: string) =>
        `Ein Block wird mit dem falschen Namen geschlossen (${tag}). Öffnen und Schließen müssen gleich heißen, z. B. {#Motivation} … {/Motivation}.`,
      "unclosed-block": (tag: string) =>
        `Der Block „${tag}“ wird nicht geschlossen. Ergänze {/Motivation}.`,
      "unopened-block": (tag: string) =>
        `Der Block „${tag}“ wird geschlossen, aber nie geöffnet. Ergänze {#Motivation}.`,
      "syntax-other": (tag: string) =>
        `Die Vorlage enthält einen Fehler bei „${tag}“.`,
    },
    issueUnknownTag: "(unbekannte Stelle)",
    suggestion: (name: string) => `Meinten Sie {${name}}?`,
    context: (text: string) => `Fundstelle: „${text}“`,
  },

  placeholderHelp: {
    heading: "Platzhalter in Vorlagen",
    backToTemplates: "Zurück zu den Vorlagen",
    intro:
      "Ein Platzhalter ist ein Name in geschweiften Klammern, zum Beispiel {Vorname}. Beim Erzeugen ersetzt Kandidu ihn durch deinen Wert. Formatierung (fett, Schriftart, Farbe) bleibt erhalten.",
    rules: [
      "Schreibe den Namen genau wie in der Liste, mit Groß- und Kleinschreibung: {Vorname}, nicht {vorname}.",
      "Leerzeichen innerhalb der Klammern sind erlaubt: { Vorname } funktioniert auch.",
      "Word zerlegt Text intern manchmal in mehrere Stücke (etwa nach Rechtschreibkorrektur). Das macht nichts: Kandidu erkennt den Platzhalter trotzdem.",
      "Im Lebenslauf sind nur persönliche Daten erlaubt. Firmen- und Stellendaten gibt es nur im Anschreiben.",
      "Steht ein Platzhalter in der Vorlage, aber der Wert fehlt, bleibt die Stelle leer. Kandidu warnt dich vor dem Herunterladen.",
    ],
    blockHeading: "Der Motivationsteil",
    blockText:
      "Der Motivationsteil hat bis zu zwei Absätze. Schreibe in deiner Vorlage drei eigene Absätze untereinander:",
    blockExample: ["{#Motivation}", "{Absatz}", "{/Motivation}"],
    blockAfter:
      "Kandidu wiederholt den mittleren Absatz für jeden Absatz deines Motivationsteils.",
    listHeading: "Alle Platzhalter",
    columnName: "Platzhalter",
    columnMeaning: "Bedeutung",
    columnExample: "Beispiel",
    columnWhere: "Verwendbar in",
    whereBoth: "Lebenslauf und Anschreiben",
    whereCover: "nur Anschreiben",
    entries: {
      Vorname: ["Dein Vorname", "Erika"],
      Nachname: ["Dein Nachname", "Musterfrau"],
      Name: ["Vor- und Nachname", "Erika Musterfrau"],
      Strasse: ["Straße und Hausnummer", "Musterweg 1"],
      PLZ: ["Postleitzahl", "12345"],
      Ort: ["Wohnort", "Musterstadt"],
      Telefon: ["Telefonnummer", "+49 30 1234567"],
      EMail: ["E-Mail-Adresse", "erika@example.org"],
      Geburtsdatum: ["Geburtsdatum", "30.04.2001"],
      Geburtsort: ["Geburtsort", "Beispielhausen"],
      Staatsangehoerigkeit: ["Staatsangehörigkeit", "deutsch"],
      Website: ["Website oder Profil-Link", "https://example.org/erika"],
      Datum: ["Heutiges Datum", "18. Oktober 2026"],
      Stelle: [
        "Stelle im Anschreiben: der Wert des Leads, sonst die Stelle des Projekts, sonst die Stellenbezeichnung aus der Anzeige",
        "Industriekaufmann",
      ],
      Referenznummer: ["Kennziffer der Anzeige", "IK-2027"],
      Firma: ["Name des Unternehmens", "Beispiel GmbH"],
      FirmaStrasse: ["Straße des Unternehmens", "Hauptstraße 5"],
      FirmaPLZ: ["PLZ des Unternehmens", "54321"],
      FirmaOrt: ["Ort des Unternehmens", "Beispielstadt"],
      Ansprechpartner: ["Ansprechperson komplett", "Frau Dr. Eva Muster"],
      AnsprechpartnerAnrede: ["Anrede der Ansprechperson", "Frau"],
      AnsprechpartnerTitel: ["Titel der Ansprechperson", "Dr."],
      AnsprechpartnerVorname: ["Vorname der Ansprechperson", "Eva"],
      AnsprechpartnerNachname: ["Nachname der Ansprechperson", "Muster"],
      AnsprechpartnerFunktion: [
        "Funktion der Ansprechperson",
        "Ausbildungsleitung",
      ],
      Briefanrede: ["Anrede-Zeile des Briefs", "Sehr geehrte Frau Dr. Muster,"],
      Motivation: [
        "Block für den Motivationsteil",
        "{#Motivation} … {/Motivation}",
      ],
      Absatz: [
        "Ein Absatz des Motivationsteils (nur im Block)",
        "Ihre Ausbildung …",
      ],
    } as Readonly<Record<string, readonly [string, string]>>,
  },

  demo: {
    cv: [
      { text: "Lebenslauf", style: "Title" },
      { text: "**{Name}**", spaceAfter: 0 },
      { text: "{Strasse}, {PLZ} {Ort}", spaceAfter: 0 },
      { text: "{Telefon} · {EMail}" },
      { text: "Persönliche Daten", style: "Heading1" },
      { text: "Geboren am {Geburtsdatum} in {Geburtsort}", spaceAfter: 0 },
      { text: "Staatsangehörigkeit: {Staatsangehoerigkeit}", spaceAfter: 0 },
      { text: "Web: {Website}" },
      { text: "Schulbildung", style: "Heading1" },
      {
        text: "2017–2027  Beispiel-Realschule, Musterstadt (Beispieltext – bitte ersetzen)",
      },
      { text: "Praktika", style: "Heading1" },
      {
        text: "2025  Zweiwöchiges Praktikum im Büro der Muster AG (Beispieltext – bitte ersetzen)",
      },
      { text: "Kenntnisse", style: "Heading1" },
      {
        text: "Textverarbeitung, Tabellenkalkulation, Englisch (gut) (Beispieltext – bitte ersetzen)",
      },
      { text: "{Ort}, {Datum}", align: "right" },
    ] as readonly DemoParagraph[],
    coverLetter: [
      { text: "{Name}", spaceAfter: 0, style: "Small" },
      { text: "{Strasse} · {PLZ} {Ort}", style: "Small", spaceAfter: 0 },
      { text: "{Telefon} · {EMail}", style: "Small" },
      { text: "{Firma}", spaceAfter: 0 },
      { text: "{FirmaStrasse}", spaceAfter: 0 },
      { text: "{FirmaPLZ} {FirmaOrt}" },
      { text: "{Ort}, {Datum}", align: "right" },
      // No {Referenznummer} or {Ansprechpartner}: many ads have neither, and
      // the release needs every placeholder of the demo filled (008 US5).
      { text: "**Bewerbung als {Stelle}**" },
      { text: "{Briefanrede}" },
      { text: "{#Motivation}" },
      { text: "{Absatz}" },
      { text: "{/Motivation}" },
      {
        text: "Über eine Einladung zu einem persönlichen Gespräch freue ich mich sehr.",
      },
      { text: "Mit freundlichen Grüßen" },
      { text: "{Name}" },
      { text: "Anlagen: Lebenslauf, Zeugnisse", style: "Small" },
    ] as readonly DemoParagraph[],
  },

  letter: {
    /** "18. Oktober 2026" for `YYYY-MM-DD`. */
    date: (iso: string) => letterDateFormat.format(isoToDate(iso)),
    /** "30.04.2001" for `YYYY-MM-DD`. */
    birthDate: (iso: string) => letterBirthDateFormat.format(isoToDate(iso)),
    female: (title: string, lastName: string) =>
      `Sehr geehrte Frau ${title ? `${title} ` : ""}${lastName},`,
    male: (title: string, lastName: string) =>
      `Sehr geehrter Herr ${title ? `${title} ` : ""}${lastName},`,
    neutral: "Sehr geehrte Damen und Herren,",
    fileWords: {
      coverLetter: "Anschreiben",
      cv: "Lebenslauf",
      application: "Bewerbung",
      coverLetterAndCv: "Anschreiben_Lebenslauf",
      certificates: "Zeugnisse",
    },
  },

  cv: {
    heading: "Lebenslauf-PDF",
    headingOwnTemplate: "Lebenslauf (PDF optional)",
    intro:
      "Kandidu verwendet für alle Bewerbungen dasselbe Lebenslauf-PDF. So geht es: ausgefüllten Lebenslauf herunterladen, in Word oder LibreOffice prüfen, als PDF speichern und hier hochladen.",
    introOwnTemplate:
      "Kandidu erzeugt den Lebenslauf beim Paket aus deiner Vorlage, mit dem Datum des Erstellungstags. Ein hochgeladenes Lebenslauf-PDF ist optional: Es hat Vorrang vor der Vorlage, sein Datum bleibt fest.",
    introDemo:
      "Ohne Lebenslauf-PDF erzeugt Kandidu den Lebenslauf beim Paket aus der Demo-Vorlage. Sie enthält Beispieltext und reicht nur zum Ausprobieren. Für echte Bewerbungen lade unter „Vorlagen“ eine eigene Lebenslauf-Vorlage hoch (Kandidu erzeugt dann das PDF) oder hier ein fertiges Lebenslauf-PDF.",
    downloadFilled: "Ausgefüllten Lebenslauf (DOCX) herunterladen",
    missingHeading: "Diese Platzhalter für Pflichtangaben bleiben leer:",
    missingHint:
      "Ergänze die Angaben unter „Persönliche Daten“ oder lade trotzdem herunter.",
    optionalHeading: "Diese optionalen Platzhalter bleiben leer:",
    optionalHint:
      "Das ist in Ordnung. Wenn du sie im Lebenslauf haben möchtest, ergänze sie unter „Persönliche Daten“.",
    toProfile: "Persönliche Daten ergänzen",
    downloadAnyway: "Trotzdem herunterladen",
    pdfHowTo:
      "PDF selbst erstellen: In Word „Datei → Speichern unter → PDF“, in LibreOffice „Datei → Exportieren als → Als PDF exportieren“.",
    uploadLabel: "Lebenslauf-PDF hochladen",
    current: (name: string, pages: string, size: string, date: string) =>
      `Aktuell: ${name} (${pages}, ${size}, hochgeladen am ${date})`,
    none: "Noch kein Lebenslauf-PDF hochgeladen.",
    noneOwnTemplate:
      "Kein Lebenslauf-PDF hochgeladen – Pakete erzeugen den Lebenslauf aus deiner Vorlage.",
    noneDemo:
      "Kein Lebenslauf-PDF hochgeladen – Pakete erzeugen den Lebenslauf aus der Demo-Vorlage mit Beispieltext.",
    deletePromptDemo:
      "Lebenslauf-PDF wirklich löschen? Pakete erzeugen den Lebenslauf danach aus der Demo-Vorlage, die Beispieltext enthält.",
    deletePromptOwnTemplate:
      "Lebenslauf-PDF wirklich löschen? Pakete erzeugen den Lebenslauf danach aus deiner Vorlage, mit dem Datum des Erstellungstags.",
    replaceWarning:
      "Das neue PDF gilt für alle künftig erzeugten Pakete, auch für bereits versendete Bewerbungen.",
    uploaded: "Lebenslauf-PDF gespeichert.",
    defaultName: "Lebenslauf",
    deleteStart: "Lebenslauf-PDF löschen …",
    deletePrompt: (released: number) =>
      `Lebenslauf-PDF wirklich löschen? ${
        released > 0
          ? `${plural(released, "freigegebener Lead bleibt", "freigegebene Leads bleiben")} freigegeben, aber `
          : ""
      }Pakete mit Lebenslauf kannst du erst wieder erstellen, wenn du ein neues Lebenslauf-PDF hochlädst.`,
    deleteConfirm: "Ja, Lebenslauf-PDF löschen",
    deleted: "Lebenslauf-PDF gelöscht.",
  },

  evidence: {
    heading: "Nachweise",
    intro:
      "Zeugnisse, Zertifikate und andere Nachweise als PDF. Du kannst sie später pro Bewerbung ins Paket aufnehmen. Mit Tags behältst du den Überblick.",
    uploadHeading: "Nachweis hochladen",
    nameLabel: "Name des Nachweises",
    nameHint: (max: number) => `Höchstens ${numberFormat.format(max)} Zeichen.`,
    fileLabel: "PDF-Datei",
    upload: "Hochladen",
    picked: (fileName: string) => `Gewählte Datei: ${fileName}`,
    uploaded: "Nachweis gespeichert.",
    listHeading: "Gespeicherte Nachweise",
    none: "Noch keine Nachweise hochgeladen.",
    filterLabel: "Nach Tag filtern",
    filterAll: "Alle",
    filterEmpty: "Kein Nachweis mit diesem Tag.",
    noTags: "Keine Tags",
    tagsLine: (tags: readonly string[]) => `Tags: ${tags.join(", ")}`,
    meta: (pages: string, size: string, date: string) =>
      `${pages}, ${size}, hochgeladen am ${date}`,
    edit: "Bearbeiten",
    editHeading: (name: string) => `Nachweis bearbeiten: ${name}`,
    save: "Speichern",
    saved: "Nachweis aktualisiert.",
    cancel: "Abbrechen",
    delete: "Löschen …",
    deleteHeading: (name: string) => `Nachweis „${name}“ löschen?`,
    usedIn: "Wird verwendet in:",
    usageItem: (company: string, files: string) => `${company} – ${files}`,
    notUsed: "Wird in keinem Paket verwendet.",
    deleteWarning:
      "Der Nachweis wird auch aus diesen Paketen entfernt. Das lässt sich nicht rückgängig machen.",
    confirmDelete: "Ja, löschen",
    deleted: "Nachweis gelöscht.",
    tagInputLabel: "Tag hinzufügen",
    tagInputHint:
      "Mit Enter eigenen Tag hinzufügen oder einen Vorschlag auswählen.",
    pendingTag: "Der eingegebene Text wird beim Speichern als Tag übernommen.",
    chosenTagsLabel: "Gewählte Tags",
    removeTag: (tag: string) => `Tag entfernen: ${tag}`,
    addTag: (tag: string) => `Tag hinzufügen: ${tag}`,
    suggestionsLabel: "Vorschläge",
    suggestionCount: (n: number) => plural(n, "Vorschlag", "Vorschläge"),
  },

  project: {
    stepsLabel: "Schritte des Projekts",
    steps: {
      links: "Links",
      prompt: "Prompt",
      response: "Antwort",
      leads: "Leads",
    },
    titleLabel: "Titel des Projekts",
    rename: "Titel speichern",
    positionHeading: "Stelle im Anschreiben (optional)",
    positionLabel: "Stelle ({Stelle})",
    positionHint:
      "So, wie sie im Anschreiben stehen soll, z. B. „Industriekaufmann“ für „Bewerbung um einen Ausbildungsplatz zum {Stelle}“. Gilt für alle Leads dieses Projekts; im Lead kannst du sie ändern. Ohne Angabe steht im Anschreiben die Stellenbezeichnung aus der Anzeige. Geht nicht in den Prompt.",
    positionSave: "Stelle speichern",
    linksHeading: "Links zu Stellenausschreibungen",
    linksIntro:
      "Füge einen oder mehrere Links zu Stellenanzeigen ein. Nur diese Links, der Titel und dein optionaler Kontext gehen in den Prompt.",
    linkLabel: "Link zur Stellenanzeige",
    linkListLabel: (n: number) => `Link ${n}`,
    addLink: "Link hinzufügen",
    removeLink: (url: string) => `Link entfernen: ${url}`,
    remove: "Entfernen",
    edit: "Bearbeiten",
    editLink: (url: string) => `Link bearbeiten: ${url}`,
    editLinkLabel: (n: number) => `Link ${n} bearbeiten`,
    linkUpdated: "Link geändert.",
    linkRemoved: "Link entfernt.",
    noLinks: "Noch keine Links.",
    toPrompt: "Weiter zum Prompt",
    contextHeading: "Zusätzlicher Kontext (optional)",
    contextIntro:
      "Standardmäßig leer. Wenn du möchtest, beschreibe hier kurz, was das Sprachmodell über dich wissen soll, zum Beispiel deine Qualifikationen oder Interessen. Kandidu übernimmt nie automatisch deine persönlichen Daten.",
    contextNotice:
      "Dieser Text wird mit dem Prompt an das externe Sprachmodell übermittelt. Schreibe nichts hinein, was du dort nicht teilen möchtest.",
    contextLabel: "Kontext für den Prompt",
    contextCount: (used: number, max: number) =>
      `${numberFormat.format(used)} von ${numberFormat.format(max)} Zeichen`,
    contextSave: "Kontext speichern",
  },

  prompt: {
    heading: "Prompt für das Sprachmodell",
    intro:
      "Kopiere diesen Text vollständig in ein Sprachmodell deiner Wahl (mit Internetzugang). Er enthält keine persönlichen Daten – nur den Projekttitel, die Links und, falls du ihn ausgefüllt hast, deinen zusätzlichen Kontext.",
    label: "Vollständiger Prompt",
    copy: "Prompt kopieren",
    copyFailed:
      "Kopieren ist in diesem Browser nicht erlaubt. Markiere den Text mit Strg+A und kopiere ihn mit Strg+C, dann bestätige unten.",
    copiedManually: "Ich habe den Prompt kopiert",
    noLinks: "Füge zuerst mindestens einen Link hinzu.",
    changedSinceCopy:
      "Prompt geändert: Du hast Titel, Links oder Kontext seit dem letzten Kopieren geändert. Bitte kopiere den Prompt erneut.",
    contextIncluded:
      "Der Prompt enthält deinen zusätzlichen Kontext. Dieser Text wird an das externe Sprachmodell übermittelt.",
    toResponse: "Weiter zur Antwort",
    afterCopy:
      "Füge den Prompt jetzt in ein Sprachmodell deiner Wahl ein und kopiere dessen komplette Antwort mit den gefundenen Stellen; die fügst du im Schritt „Antwort“ ein. Du kannst Kandidu solange schließen, dein Stand bleibt gespeichert.",
    build: (input: {
      title: string;
      links: readonly string[];
      context: string;
      schemaJson: string;
    }) =>
      [
        "Du hilfst mir bei einer Bewerbung. Recherchiere bitte jede der folgenden Stellenanzeigen und das jeweilige Unternehmen.",
        "",
        `Projekt: ${input.title}`,
        "",
        "Stellenanzeigen:",
        ...input.links.map((link, i) => `${i + 1}. ${link}`),
        ...(input.context.trim()
          ? [
              "",
              "Zusätzlicher Kontext der bewerbenden Person:",
              input.context.trim(),
            ]
          : []),
        "",
        "Regeln für deine Antwort:",
        "- Antworte ausschließlich mit einem einzigen JSON-Objekt, das dem Schema unten entspricht. Kein Text davor oder danach.",
        '- Escape in den Werten nur, was JSON verlangt: \\", \\\\ und Zeilenumbrüche als \\n. Schreibe alle anderen Zeichen wie : / ( ) - und Umlaute direkt, ohne Backslash davor, zum Beispiel "https://example.org".',
        '- Lege in "leads" für jede Stellenanzeige genau einen Eintrag an.',
        "- Schreibe auf Deutsch.",
        '- "sourceUrl": der Link der Stellenanzeige aus der Liste oben, genau so, wie er dort steht.',
        '- "originalPostingUrl": Suche möglichst die Original-Ausschreibung auf der Website des Unternehmens, zum Beispiel auf dessen Karriereseite. Dort stehen oft mehr und genauere Angaben als auf Jobportalen, etwa zur Vergütung; nutze dann diese Angaben. Gib den Link nur an, wenn du sicher bist, dass es dieselbe Stelle ist; sonst lass das Feld weg.',
        '- "position": Stellenbezeichnung und, falls angegeben, Kennziffer, Ort, Beginn und Art der Anstellung.',
        '- "company" und "contact": Name, Anschrift und Website des Unternehmens und die Ansprechperson laut Anzeige. Nennt die Anzeige nur Firmenname und Ort, recherchiere Anschrift und Website, zum Beispiel im Impressum oder auf der Kontaktseite des Unternehmens. Erfinde keine Anschrift und keine Ansprechperson; lass Felder weg, die du nicht sicher weißt.',
        '- "application": der Bewerbungsweg ("portal", "email", "post" oder "other") mit Portal-Link oder E-Mail-Adresse, Frist und Hinweisen. Gib "postalAddress" nur an, wenn die Bewerbung an eine andere Anschrift geht als die Firmenanschrift, sonst lass das Feld weg.',
        '- "process": Infos zum Bewerbungsprozess (Markdown).',
        '- "research": Unternehmensrecherche passend zur Stelle als Markdown, mit Quellenlinks im Format [Titel](https://…).',
        '- "sources": alle Seiten, die du genutzt hast, als Liste mit "title" und "url" (höchstens 20), auch die Original-Ausschreibung und die Seite, auf der du die Anschrift gefunden hast.',
        '- "motivation": ein Vorschlag für den Motivationsteil eines Anschreibens, höchstens zwei Absätze, getrennt durch eine Leerzeile, zugeschnitten auf das Unternehmen. Erfinde nichts über mich.',
        "",
        "JSON-Schema:",
        input.schemaJson,
      ].join("\n"),
  },

  response: {
    heading: "Antwort einfügen",
    intro:
      "Füge die komplette Antwort des Sprachmodells ein. Text vor oder nach dem JSON und Code-Blöcke (```) sind kein Problem.",
    label: "Antwort des Sprachmodells",
    draftSaved: "Entwurf gespeichert.",
    submit: "Antwort einlesen",
    reading: "Antwort wird gelesen …",
    created: (n: number) => `${plural(n, "Lead", "Leads")} angelegt.`,
    toLeads: "Zu den Leads",
    errorHeading: "Die Antwort konnte nicht übernommen werden",
    keptHint:
      "Dein eingefügter Text ist gespeichert und bleibt im Feld. Du kannst ihn korrigieren oder das Sprachmodell um eine neue Antwort bitten.",
    errors: {
      "no-json-found":
        "In der Antwort steht kein JSON. Bitte das Sprachmodell, ausschließlich mit dem JSON-Objekt zu antworten.",
      "json-invalid":
        "Das JSON ist unvollständig oder fehlerhaft. Oft fehlt das Ende der Antwort – kopiere sie vollständig.",
      "response-too-large":
        "Die Antwort ist zu lang (höchstens 500 000 Zeichen).",
      "schema-invalid": "Die Antwort passt nicht zum erwarteten Aufbau:",
    },
    jsonPosition: (position: number) =>
      `Fehler ungefähr bei Zeichen ${numberFormat.format(position)}.`,
    issue: (
      entry: number,
      field: string,
      kind: "missing" | "wrong-type" | "invalid",
    ) =>
      `${entry > 0 ? `Eintrag ${entry}: ` : ""}${field} ${
        kind === "missing"
          ? "fehlt."
          : kind === "wrong-type"
            ? "hat den falschen Typ."
            : "ist ungültig."
      }`,
    warning: {
      "motivation-too-long": (entry: number) =>
        `Eintrag ${entry}: Der Motivationsteil hat mehr als zwei Absätze. Bitte kürze ihn im Lead.`,
      "url-dropped": (entry: number) =>
        `Eintrag ${entry}: Ein Link ohne http(s) wurde weggelassen.`,
      "channel-unknown": (entry: number) =>
        `Eintrag ${entry}: Unbekannter Bewerbungsweg – als „Sonstiges“ übernommen.`,
      "sources-truncated": (entry: number) =>
        `Eintrag ${entry}: Mehr als 20 Quellen – nur die ersten 20 wurden übernommen.`,
      "sources-invalid": (entry: number) =>
        `Eintrag ${entry}: Die Quellenliste war keine Liste und wurde weggelassen.`,
    },
    fields: {
      leads: "Die Liste „leads“",
      sourceUrl: "Link zur Anzeige",
      position: "Stelle",
      "position.title": "Stellenbezeichnung",
      company: "Unternehmen",
      "company.name": "Firmenname",
      "company.website": "Website des Unternehmens",
      "company.address": "Firmenanschrift",
      originalPostingUrl: "Original-Ausschreibung",
      sources: "Quellen",
      contact: "Ansprechperson",
      application: "Bewerbungsweg",
      "application.channel": "Art des Bewerbungswegs",
      "application.notes": "Hinweise zum Bewerbungsweg",
      process: "Bewerbungsprozess",
      research: "Recherche",
      motivation: "Motivationsteil",
    } as Readonly<Record<string, string>>,
    fieldFallback: (path: string) => `Feld „${path}“`,
    historyHeading: "Bisherige Antworten",
    historyItem: (date: string, ok: boolean) =>
      `${date} – ${ok ? "übernommen" : "nicht übernommen"}`,
    showText: "Text anzeigen",
    duplicatePrompt: (date: string, leads: number) =>
      `Diese Antwort hast du am ${date} schon eingelesen (${plural(leads, "Lead", "Leads")}). Noch einmal einlesen legt die Leads doppelt an.`,
    duplicateConfirm: "Trotzdem erneut einlesen",
    importValid: (valid: number, total: number) =>
      `Nur gültige Einträge übernehmen (${numberFormat.format(valid)} von ${numberFormat.format(total)})`,
  },

  leads: {
    heading: "Leads",
    empty: "Noch keine Leads. Füge die Antwort des Sprachmodells ein.",
    columnCompany: "Unternehmen",
    columnPosition: "Stelle",
    columnStatus: "Status",
    columns: {
      company: "Unternehmen",
      position: "Stelle",
      status: "Status",
      next: "Nächster Termin",
      activity: "Letzte Aktivität",
      actions: "Aktionen",
    },
    none: "–",
    filterLabel: "Status anzeigen",
    filterAll: "Alle",
    sortLabel: "Sortieren nach",
    sortActivity: "Letzter Aktivität (neueste zuerst)",
    sortNext: "Nächstem Termin (früheste zuerst)",
    shown: (shown: number, total: number) =>
      shown === total
        ? plural(total, "Lead", "Leads")
        : `${numberFormat.format(shown)} von ${plural(total, "Lead", "Leads")}`,
    filteredEmpty: "Keine Leads mit diesem Status.",
    deleteLabel: (company: string) => `Löschen: Lead ${company}`,
    /** Names only the parts the lead has (013 FR-001, FR-002). */
    deletePrompt: (
      company: string,
      lead: {
        comments: number;
        note: boolean;
        packages: number;
        coverPdf: boolean;
      },
    ) =>
      `Lead „${company}“ endgültig löschen? ${removed([
        "der Lead mit seinem Verlauf",
        ...(lead.comments > 0
          ? [plural(lead.comments, "Kommentar", "Kommentare")]
          : []),
        ...(lead.note ? ["seine Notiz zur Vorbereitung"] : []),
        ...(lead.packages > 0
          ? [plural(lead.packages, "Paket", "Pakete")]
          : []),
        ...(lead.coverPdf ? ["das hochgeladene Anschreiben-PDF"] : []),
      ])} ${keptOnDelete}`,
    deleteConfirm: "Ja, Lead löschen",
    deleted: (company: string) => `Lead „${company}“ gelöscht.`,
    open: (company: string) => `Lead öffnen: ${company}`,
    status: {
      review: "Review (Entwurf)",
      ready: "Bereit zum Versenden",
      sent: "Versendet",
      interview: "Einladung zum Gespräch",
      accepted: "Zusage",
      rejected: "Absage",
      withdrawn: "Zurückgezogen",
      failed: "Fehlgeschlagen",
    },
  },

  lead: {
    stepsLabel: "Schritte des Leads",
    steps: {
      pruefen: "Prüfen",
      anschreiben: "Anschreiben",
      freigabe: "Freigabe",
      paket: "Paket",
      vorbereitung: "Vorbereitung",
    },
    /** Read after each step name (006 FR-002); "aktuell" is the open page. */
    stepState: {
      done: "erledigt",
      current: "als Nächstes",
      open: "offen",
    },
    statusAndHistory: "Status und Verlauf",
    headingFallback: "Lead",
    backToProject: (project: string) => `Zurück zu den Leads von „${project}“`,
    /** Read before the status badge (006 FR-013); shown only as the word. */
    statusPrefix: "Status:",
    lockedNotice:
      "Dieser Lead ist freigegeben. Zum Ändern gehe in der Freigabe „Zurück in den Review“.",
  },

  review: {
    heading: "Lead prüfen und bearbeiten",
    /** 006 FR-011: outside review the same page only reads. */
    readHeading: "Angaben zum Lead",
    positionHeading: "Stelle",
    positionTitle: "Stellenbezeichnung",
    referenceNumber: "Kennziffer",
    location: "Arbeitsort",
    startDate: "Beginn",
    employmentType: "Art der Anstellung",
    sourceUrl: "Link zur Anzeige",
    links: {
      heading: "Links",
      checkNotice:
        "Prüfe vom Sprachmodell gefundene Links und Angaben wie die Firmenanschrift, bevor du die Bewerbung versendest.",
      sourceUrl: "Eingegebener Link zur Anzeige",
      originalPostingUrl: "Original-Ausschreibung des Unternehmens",
      portalUrl: "Bewerbungsportal",
      companyWebsite: "Website des Unternehmens",
      newTab: "(neuer Tab)",
      notLink: "Kein gültiger Link",
      notGiven: "nicht angegeben",
      none: "Keine Links vorhanden.",
      sourcesHeading: "Quellen der Recherche",
      noSources: "Noch keine Quellen.",
      sourceTitle: (n: number) => `Titel der Quelle ${n} (optional)`,
      sourceRowUrl: (n: number) => `Link der Quelle ${n}`,
      editSource: (n: number) => `Bearbeiten: Quelle ${n}`,
      newSource: "Neue Quelle",
      remove: "Entfernen",
      removePrompt: (n: number) => `Quelle ${n} wirklich entfernen?`,
      removeConfirm: "Ja, entfernen",
      removeSource: (n: number) => `Entfernen: Quelle ${n}`,
      addSource: "Quelle hinzufügen",
      sourcesHint: (max: number) => `Höchstens ${max} Quellen.`,
      sourcesFull: (max: number) =>
        `Die Liste ist voll (höchstens ${max} Quellen). Entferne eine Quelle, um eine neue hinzuzufügen.`,
      errors: {
        "link-invalid":
          "Bitte gib einen vollständigen Link ein, der mit https:// oder http:// beginnt.",
        "link-duplicate": "Diese Quelle steht schon in der Liste.",
        "too-long": "Das ist zu lang.",
      },
    },
    letterPosition: "Stelle im Anschreiben ({Stelle})",
    letterPositionRead: "Stelle im Anschreiben",
    letterPositionHint: (inherited: string) =>
      `Nur ausfüllen, wenn es für diesen Lead anders heißen soll. Leer gelassen steht im Anschreiben: „${inherited}“.`,
    companyHeading: "Unternehmen",
    companyName: "Firmenname",
    website: "Website",
    address: "Anschrift",
    street: "Straße und Hausnummer",
    postalCode: "PLZ",
    city: "Ort",
    country: "Land",
    contactHeading: "Ansprechperson",
    contactName: "Name",
    noContact: "Keine Ansprechperson angegeben.",
    salutation: "Anrede",
    salutationNone: "keine Angabe",
    salutationFemale: "Frau",
    salutationMale: "Herr",
    title: "Titel",
    firstName: "Vorname",
    lastName: "Nachname",
    role: "Funktion",
    email: "E-Mail",
    phone: "Telefon",
    applicationHeading: "Bewerbungsweg",
    channel: "Art",
    channels: {
      portal: "Online-Portal",
      email: "E-Mail",
      post: "Post",
      other: "Sonstiges",
    },
    portalUrl: "Portal-Link",
    applicationEmail: "E-Mail-Adresse für die Bewerbung",
    recipient: "Anschreiben an",
    recipientPostal: "Anschreiben an (abweichende Postanschrift)",
    addressMissing:
      "Anschrift fehlt. Ergänze sie unter „Unternehmen“ mit „Bearbeiten“; das Anschreiben braucht sie.",
    postalDiffers:
      "Für diese Bewerbung ist eine abweichende Postanschrift gespeichert. Das Anschreiben geht an sie statt an die Firmenanschrift.",
    postalHeading: "Abweichende Postanschrift",
    postalAdd: "Abweichende Postanschrift hinzufügen",
    postalExplain:
      "Die Anschrift des Empfängers, nur wenn die Bewerbung an eine andere Adresse geht als die Firmenanschrift, etwa an eine Personalabteilung. Nicht deine eigene Adresse. Das Anschreiben geht dann an diese Anschrift.",
    postalRemove: "Postanschrift entfernen",
    postalIsOwn:
      "Das ist deine eigene Anschrift aus den persönlichen Daten. Das Anschreiben wäre dann an dich adressiert.",
    postalOwnConfirm: "Trotzdem speichern",
    deadline: "Frist",
    notes: "Hinweise",
    processHeading: "Bewerbungsprozess",
    researchHeading: "Recherche",
    markdownHint: "Markdown: **fett**, - Liste, [Linktext](https://…)",
    noText: "Noch kein Text.",
    motivationHeading: "Motivationsteil",
    motivationHint:
      "Reiner Text, höchstens zwei Absätze. Trenne Absätze durch eine Leerzeile.",
    paragraphCount: (n: number) => plural(n, "Absatz", "Absätze"),
    tooManyParagraphs:
      "Mehr als zwei Absätze: Bitte kürze den Motivationsteil.",
    salutationHeading: "Briefanrede",
    salutationSuggestion: (text: string) => `Vorschlag: ${text}`,
    salutationSuggestedLabel: "Vorschlag",
    salutationOwnLabel: "Eigene Briefanrede",
    salutationOverride: "Eigene Briefanrede (leer lassen für den Vorschlag)",
    edit: "Bearbeiten",
    add: "Hinzufügen",
    editSection: (section: string) => `Bearbeiten: ${section}`,
    addTo: (section: string) => `Hinzufügen: ${section}`,
    saveSection: "Speichern",
    discard: "Verwerfen",
    missing: (field: string) => `${field} fehlt. Bitte ausfüllen.`,
    sectionInvalid:
      "Bitte prüfe die Angaben: Ein Wert ist zu lang oder ungültig.",
  },

  coverLetter: {
    heading: "Anschreiben erzeugen",
    intro:
      "Kandidu füllt deine aktive Anschreiben-Vorlage mit den Daten dieses Leads.",
    download: "Anschreiben (DOCX) herunterladen",
    missingHeading: "Diese Platzhalter bleiben leer:",
    missingHint:
      "Ergänze die Angaben im Lead oder in deinen persönlichen Daten – oder lade trotzdem herunter.",
    toReview: "Lead bearbeiten",
    toProfile: "Persönliche Daten",
    downloadAnyway: "Trotzdem herunterladen",
    pdfHowTo:
      "Du kannst das PDF auch selbst erstellen: Öffne die DOCX-Datei in Word oder LibreOffice, prüfe sie und speichere sie als PDF.",
    downloaded: "Anschreiben heruntergeladen.",
    toGate: "Weiter zur Freigabe",
  },

  gate: {
    heading: "Freigabe",
    intro:
      "Lade das geprüfte Anschreiben als PDF hoch und gib den Lead bewusst frei. Danach ist er nicht mehr im Review.",
    introTemplate:
      "Prüfe, woher Anschreiben und Lebenslauf kommen, und gib den Lead bewusst frei. Danach ist er nicht mehr im Review. Aus den Vorlagen erzeugt Kandidu die PDFs erst beim Paket, jeweils mit dem Datum dieses Tages.",
    coverUpload: "Anschreiben-PDF hochladen",
    coverUploadOptional: "Anschreiben-PDF hochladen (optional)",
    coverCurrent: (name: string, pages: string, size: string) =>
      `Anschreiben-PDF: ${name} (${pages}, ${size})`,
    coverFromTemplate:
      "Anschreiben: wird beim Paket aus deiner Vorlage erzeugt, mit dem Datum des Erstellungstags.",
    coverFromDemo:
      "Anschreiben: wird beim Paket aus der Demo-Vorlage erzeugt, mit dem Datum des Erstellungstags.",
    coverTemplateGaps:
      "Deiner Anschreiben-Vorlage fehlen für diesen Lead noch Angaben. Ergänze sie oder lade ein Anschreiben-PDF hoch:",
    coverDemoGaps:
      "Für das Anschreiben fehlen noch diese Angaben. Ergänze sie oder lade ein Anschreiben-PDF hoch:",
    gapToLead: "Lead bearbeiten",
    gapToProfile: "Persönliche Daten ergänzen",
    coverNoEngine:
      "Dieser Browser kann keine PDFs erzeugen. Lade das Anschreiben als PDF hoch.",
    uploadOptional:
      "Optional: Ein hochgeladenes PDF hat Vorrang vor der Vorlage, sein Datum bleibt fest.",
    uploadWins: "Hat Vorrang vor der Vorlage, das Datum bleibt fest.",
    uploadFixedDate: "Das Datum im PDF bleibt fest.",
    releasedCvNoEngine:
      "Lebenslauf: Dieser Browser kann keine PDFs erzeugen. Lade in der Einrichtung ein Lebenslauf-PDF hoch.",
    releasedCoverNoEngine:
      "Anschreiben: Dieser Browser kann keine PDFs erzeugen. Lade nach „Zurück in den Review“ ein Anschreiben-PDF hoch.",
    clearStart: "Erzeugte Fassung verwenden …",
    clearPrompt:
      "Das hochgeladene Anschreiben-PDF entfernen? Das Paket erzeugt das Anschreiben dann aus der Vorlage, mit dem Datum des Erstellungstags.",
    clearConfirm: "Ja, erzeugte Fassung verwenden",
    clearDone:
      "Anschreiben-PDF entfernt. Das Anschreiben wird aus der Vorlage erzeugt.",
    cvFromTemplate:
      "Lebenslauf: wird beim Paket aus deiner Vorlage erzeugt, mit dem Datum des Erstellungstags.",
    cvFromDemo:
      "Lebenslauf: wird beim Paket aus der Demo-Vorlage erzeugt, mit dem Datum des Erstellungstags.",
    demoCv:
      "Der Demo-Lebenslauf enthält Beispieltext (Schulbildung, Praktika, Kenntnisse). Er reicht zum Ausprobieren; vor einer echten Bewerbung lade eine eigene Lebenslauf-Vorlage oder ein Lebenslauf-PDF hoch.",
    toTemplates: "Zu den Vorlagen",
    cvNoEngine:
      "Dieser Browser kann keine PDFs erzeugen. Lade den Lebenslauf als PDF hoch.",
    ownRemoved: {
      cv: "Deine eigene Vorlage für den Lebenslauf wurde seit der Freigabe entfernt. Das Paket verwendet jetzt die Demo-Vorlage.",
      coverLetter:
        "Deine eigene Vorlage für das Anschreiben wurde seit der Freigabe entfernt. Das Paket verwendet jetzt die Demo-Vorlage.",
    },
    ownAdded: {
      cv: "Seit der Freigabe ist deine eigene Vorlage für den Lebenslauf aktiv. Das Paket verwendet sie statt der Demo-Vorlage.",
      coverLetter:
        "Seit der Freigabe ist deine eigene Vorlage für das Anschreiben aktiv. Das Paket verwendet sie statt der Demo-Vorlage.",
    },
    templateChanged: (kinds: readonly string[]) =>
      `Seit der Freigabe wurde die Vorlage geändert: ${kinds.join(", ")}. Das Paket verwendet die aktuelle Fassung.`,
    coverSaved: "Anschreiben-PDF gespeichert.",
    cvPresent: (name: string, pages: string) =>
      `Lebenslauf-PDF: ${name} (${pages})`,
    toCv: "Lebenslauf-PDF hochladen",
    confirmLabel:
      "Ich habe Anschreiben und Lebenslauf geprüft und gebe diesen Lead frei.",
    release: "Lead freigeben",
    released: "Lead freigegeben – Status „Bereit zum Versenden“.",
    incomplete: "Für die Freigabe fehlt noch:",
    missingCover: "das Anschreiben-PDF",
    missingCoverOrTemplate:
      "die oben genannten Angaben für das Anschreiben – oder ein hochgeladenes Anschreiben-PDF",
    missingCv: "das Lebenslauf-PDF",
    missingConfirmation: "deine Bestätigung (Häkchen oben)",
    defaultFileName: "Anschreiben.pdf",
    releasedNotice: "Dieser Lead ist freigegeben.",
    backToReview: "Zurück in den Review …",
    backPrompt:
      "Zurück in den Review? Das hochgeladene Anschreiben-PDF wird dabei entfernt, damit du ein korrigiertes hochlädst.",
    backPromptGenerated:
      "Zurück in den Review? Du prüfst den Lead dann erneut und gibst ihn wieder frei.",
    backConfirm: "Ja, zurück in den Review",
    backDone: "Der Lead ist wieder im Review.",
    toPackage: "Weiter zum Paket",
  },

  package: {
    heading: "Paket zusammenstellen",
    intro:
      "Kandidu fügt die gewählten PDFs in der angegebenen Reihenfolge zu einem PDF zusammen und packt es in eine ZIP-Datei. Alles passiert in deinem Browser.",
    notReleased: "Erst nach der Freigabe kannst du ein Paket zusammenstellen.",
    toGate: "Zur Freigabe",
    fileNameLabel: "Dateiname des PDFs",
    itemsLabel: "Inhalt in dieser Reihenfolge",
    items: {
      coverLetter: "Anschreiben-PDF",
      cv: "Lebenslauf-PDF",
      document: (name: string) => `Dokument: ${name}`,
    },
    moveUp: (item: string) => `${item} nach oben`,
    moveDown: (item: string) => `${item} nach unten`,
    removeItem: (item: string) => `${item} aus dem Paket entfernen`,
    lastItemHint: "Ein Paket braucht mindestens ein PDF.",
    addHeading: "PDF hinzufügen",
    tagFilter: "Nachweise nach Tag filtern",
    tagFilterAll: "Alle Tags",
    addLabel: "PDF auswählen",
    addButton: "Hinzufügen",
    nothingToAdd: "Alle vorhandenen PDFs sind schon in diesem Paket.",
    noEvidence: "Noch keine Nachweise hochgeladen.",
    toEvidence: "Nachweise verwalten",
    documentMissing: (name: string) =>
      `„${name}“ gibt es nicht mehr. Entferne es aus dem Paket.`,
    added: (item: string) => `${item} hinzugefügt.`,
    packageHeading: (n: number) => `Paket-PDF ${n}`,
    removePackage: (n: number) => `Paket-PDF ${n} entfernen`,
    packageAdded: (n: number) => `Paket-PDF ${n} hinzugefügt.`,
    packageRemoved: (n: number) => `Paket-PDF ${n} entfernt.`,
    addPackageHeading: "Weiteres Paket-PDF",
    addPackageHint:
      "Jedes Paket-PDF landet als eigene Datei in derselben ZIP-Datei, zum Beispiel „Anschreiben und Lebenslauf“ und „Zeugnisse“ getrennt.",
    presetLabel: "Vorlage für das neue Paket-PDF",
    presets: {
      coverLetterAndCv: "Anschreiben und Lebenslauf",
      evidence: "Alle Nachweise (Zeugnisse)",
      all: "Alles in einem PDF",
    },
    addPackage: "Paket-PDF hinzufügen",
    builtMany: (n: number, pages: string) =>
      `ZIP mit ${n} PDFs erstellt (zusammen ${pages}).`,
    saveDefinition: "Zusammenstellung speichern",
    download: "ZIP herunterladen",
    building: "Paket wird erstellt …",
    built: (name: string, pages: string) => `${name} erstellt (${pages}).`,
    generated: (kinds: readonly string[]) =>
      `Aus deiner Vorlage erzeugt, mit heutigem Datum: ${kinds.join(", ")}.`,
    containsDemoCv: "Enthält den Demo-Lebenslauf mit Beispieltext.",
    generatedDemo: (kinds: readonly string[]) =>
      `Aus der Demo-Vorlage erzeugt, mit heutigem Datum: ${kinds.join(", ")}.`,
    fixedDate: (kinds: readonly string[]) =>
      `Hochgeladenes PDF, Datum bleibt fest: ${kinds.join(", ")}.`,
    noEngine: (kinds: readonly string[]) =>
      `Dieser Browser kann keine PDFs erzeugen (${kinds.join(", ")}). Lade die Dokumente als PDF hoch – den Lebenslauf in der Einrichtung, das Anschreiben nach „Zurück in den Review“ in der Freigabe.`,
    missingHint:
      "Ergänze die Angaben im Lead oder in deinen persönlichen Daten – oder erstelle das Paket trotzdem.",
    downloadAnyway: "Trotzdem ZIP herunterladen",
    // 006 US6: where the application goes, then marking it sent.
    targetHeading: "Wohin die Bewerbung geht",
    target: "Ziel",
    openPortal: "Portal öffnen (neuer Tab)",
    noTarget: "Für diesen Weg ist kein Ziel eingetragen.",
    toFacts: "Angaben zum Lead",
    alreadySent: "Schon versendet?",
    toSending: "Zum Versand",
    sentHeading: "Versand",
    sentDate: "Versanddatum",
    markSent: "Als versendet markieren",
    markSentHint:
      "Markiere den Lead, sobald die Bewerbung weg ist, auch ohne Download hier.",
    sentOn: (date: string) => `Versendet am ${date}.`,
  },

  history: {
    /** 006 US3: its own area, no numbered step; status, history, comments. */
    heading: "Status und Verlauf",
    nextInterview: (when: string, where: string) =>
      `Nächste Einladung: ${when} (${where})`,
    changeHeading: "Status ändern",
    inReview:
      "Im Review kannst du den Lead nur zurückziehen. Bereit zum Versenden wird er über die Freigabe.",
    toGate: "Zur Freigabe",
    terminal:
      "Dieser Status ist abgeschlossen. Du kannst nur den letzten Statuswechsel rückgängig machen.",
    dateLabel: "Datum des Statuswechsels",
    newStatus: "Neuer Status",
    interviewHeading: "Einladung zum Gespräch eintragen",
    interviewDateTime: "Datum und Uhrzeit",
    modeLegend: "Art des Gesprächs",
    modeOnsite: "Vor Ort",
    modeOnline: "Online",
    location: "Ort",
    linkOptional: "Link zum Online-Gespräch (optional)",
    interviewSubmit: "Einladung eintragen",
    changed: (status: string) => `Status geändert: ${status}.`,
    interviewDetail: {
      onsite: (place: string) => (place ? `Vor Ort: ${place}` : "Vor Ort"),
      online: "Online",
      openLink: "Link öffnen (neuer Tab)",
    },
    errors: {
      dateRequired: "Bitte gib ein Datum an.",
      dateTimeRequired: "Bitte gib Datum und Uhrzeit an.",
      linkInvalid:
        "Bitte gib einen vollständigen Link ein, der mit https:// oder http:// beginnt.",
    },
    undo: "Letzten Statuswechsel rückgängig machen",
    undoPrompt: (status: string, when: string) =>
      `Den Eintrag „${status}“ (${when}) rückgängig machen? Er bleibt im Verlauf als rückgängig gemacht stehen.`,
    undoPromptReady: (status: string, when: string) =>
      `Den Eintrag „${status}“ (${when}) rückgängig machen? Der Lead geht zurück in den Review, das hochgeladene Anschreiben-PDF wird entfernt und muss danach neu hochgeladen werden.`,
    undoConfirm: "Ja, rückgängig machen",
    undone: "Statuswechsel rückgängig gemacht.",
    listHeading: "Verlauf",
    entryUndone: (when: string) => `rückgängig gemacht am ${when}`,
    commentsHeading: "Kommentare",
    noComments: "Noch keine Kommentare.",
    commentDate: "Datum",
    commentText: "Kommentar",
    commentCount: (used: number, max: number) =>
      `${numberFormat.format(used)} von ${numberFormat.format(max)} Zeichen`,
    addComment: "Kommentar hinzufügen",
    commentAdded: "Kommentar hinzugefügt.",
    commentSaved: "Kommentar gespeichert.",
    commentDeleted: "Kommentar gelöscht.",
    edit: "Bearbeiten",
    editLabel: (n: number) => `Kommentar ${n} bearbeiten`,
    editDateLabel: (n: number) => `Datum von Kommentar ${n}`,
    editTextLabel: (n: number) => `Text von Kommentar ${n}`,
    deleteLabel: (n: number) => `Kommentar ${n} löschen`,
    deletePrompt: "Diesen Kommentar wirklich löschen?",
    deleteConfirm: "Ja, löschen",
  },

  preparation: {
    heading: "Vorbereitung auf das Gespräch",
    appointmentHeading: "Nächster Termin",
    when: "Wann",
    mode: "Art",
    place: "Ort",
    companyAddress: "Firmenanschrift",
    companyAddressHint: "Für den Termin ist kein Ort eingetragen.",
    noPlace: "Kein Ort bekannt",
    link: "Link",
    openLink: "Gespräch öffnen (neuer Tab)",
    noLink: "Kein Link eingetragen",
    noAppointment: "Kein kommender Termin eingetragen.",
    addInvitation: "Einladung eintragen",
    afterSending:
      "Einen Gesprächstermin trägst du ein, sobald die Bewerbung versendet ist.",
    toPackage: "Zum Paket",
    notesHeading: "Deine Notizen",
    noNotes: "Noch keine Notizen.",
    writeNote: "Notiz schreiben",
    edit: "Bearbeiten",
    editNotes: "Bearbeiten: Deine Notizen",
    noteCount: (used: number, max: number) =>
      `${numberFormat.format(used)} von ${numberFormat.format(max)} Zeichen`,
    noteSaved: "Notiz gespeichert.",
    noteCleared: "Notiz gelöscht.",
    noteTooLong: "Die Notiz ist zu lang (höchstens 5.000 Zeichen).",
    factsIntro: "Das Wichtigste aus den Angaben zum Lead:",
    allFacts: "Alle Angaben zum Lead",
  },

  markdown: {
    empty: "Noch kein Text.",
  },

  // PDF generation in the browser (003 spike, ADR 012).
  pdf: {
    download: "Als PDF herunterladen",
    downloadAnyway: "Trotzdem als PDF herunterladen",
    enable: "PDF-Erzeugung aktivieren",
    enableHint:
      "Kandidu kann PDFs direkt in diesem Browser erzeugen, ohne dass eine Datei dein Gerät verlässt. Dafür lädt die Seite einmal neu; deine gespeicherten Daten bleiben erhalten. Beim ersten PDF lädt Kandidu die PDF-Erzeugung einmalig herunter (etwa 45 MB).",
    unsupported:
      "In diesem Browser kann Kandidu keine PDFs erzeugen (z. B. auf dem Smartphone oder in einem privaten Fenster). Lade stattdessen das Word-Dokument herunter.",
    starting: "PDF-Erzeugung wird gestartet …",
    loading: (percent: number) => `PDF-Erzeugung wird geladen … ${percent} %`,
    converting: "PDF wird erzeugt …",
    downloaded: "PDF heruntergeladen.",
  },

  errors: {
    "read-failed": "Die gespeicherten Daten konnten nicht gelesen werden.",
    "data-invalid":
      "Die gespeicherten Daten sind beschädigt oder unvollständig.",
    "save-failed":
      "Nicht gespeichert: Speichern ist fehlgeschlagen. Deine Eingaben sind noch da, bitte versuche es erneut.",
    "quota-exceeded":
      "Nicht gespeichert: Der Speicher dieses Browsers ist voll. Deine Eingaben sind noch da. Lösche nicht mehr benötigte Dateien oder lege eine Sicherung an, dann versuche es erneut.",
    conflict:
      "Kandidu wurde in einem anderen Tab geändert. Bitte lade die Seite neu und wiederhole die Änderung.",
    "file-missing": "Eine benötigte Datei fehlt im Speicher.",
    "delete-failed": "Löschen ist fehlgeschlagen. Bitte versuche es erneut.",
    "unsupported-version":
      "Die gespeicherten Daten stammen aus einer neueren Kandidu-Version.",
    "store-blocked":
      "Speichern ist gesperrt, solange die gespeicherten Daten nicht gelesen werden konnten.",
    "record-invalid": "Die Daten sind ungültig und wurden nicht gespeichert.",
    "backup-invalid":
      "Die Sicherung ist unvollständig, beschädigt oder keine Kandidu-Sicherung. Es wurde nichts geändert.",
    "file-too-large":
      "Die Datei ist zu groß. Erlaubt sind höchstens 20 MB je PDF und 10 MB je Word-Vorlage.",
    "docx-invalid":
      "Das ist keine gültige Word-Datei (.docx). Speichere sie in Word als „Word-Dokument (.docx)“.",
    "pdf-invalid": "Das ist keine gültige PDF-Datei.",
    "pdf-encrypted":
      "Diese PDF ist mit einem Passwort zum Öffnen geschützt. Bitte lade eine Version ohne Öffnen-Passwort hoch.",
    "render-failed":
      "Die Vorlage konnte nicht ausgefüllt werden. Prüfe sie unter „Vorlagen“.",
    "zip-failed": "Die ZIP-Datei konnte nicht erstellt werden.",
    "pdf-engine-unsupported":
      "Dieser Browser kann in Kandidu keine PDFs erzeugen (z. B. auf dem Smartphone oder in einem privaten Fenster). Lade das Word-Dokument herunter, speichere es in Word als PDF und lade das PDF hoch.",
    "pdf-engine-load":
      "Die PDF-Erzeugung konnte nicht geladen werden. Prüfe die Internetverbindung und versuche es erneut, oder lade ein selbst erstelltes PDF hoch.",
    "pdf-convert-failed":
      "Aus dieser Vorlage konnte kein PDF erzeugt werden. Lade das Word-Dokument herunter, speichere es in Word als PDF und lade das PDF hoch.",
    "pdf-convert-timeout":
      "Die PDF-Erzeugung hat zu lange gedauert und wurde abgebrochen. Versuche es erneut, oder lade ein selbst erstelltes PDF hoch.",
    "profile-invalid": "Bitte prüfe deine persönlichen Daten.",
    "title-invalid": "Bitte gib einen Titel mit höchstens 120 Zeichen ein.",
    "link-invalid":
      "Bitte gib einen vollständigen Link ein, der mit https:// oder http:// beginnt.",
    "tag-invalid": "Ein Tag darf höchstens 40 Zeichen haben.",
    "link-duplicate": "Diesen Link gibt es in diesem Projekt schon.",
    "too-many-links": "Ein Projekt kann höchstens 20 Links haben.",
    "no-links": "Füge zuerst mindestens einen Link hinzu.",
    "context-too-long": "Der Zusatztext darf höchstens 2 000 Zeichen haben.",
    "draft-too-large": "Die Antwort ist zu lang (höchstens 500 000 Zeichen).",
    "link-not-found": "Dieser Link existiert nicht mehr.",
    "position-too-long": "Die Stelle darf höchstens 200 Zeichen haben.",
    "not-in-review":
      "Dieser Lead ist freigegeben und kann nicht mehr bearbeitet werden.",
    "gate-incomplete": "Für die Freigabe fehlt noch etwas.",
    "transition-not-allowed": "Dieser Statuswechsel ist nicht möglich.",
    "nothing-to-undo": "Es gibt nichts rückgängig zu machen.",
    "lead-invalid": "Bitte prüfe die Angaben des Leads.",
    "already-imported": "Aus dieser Antwort wurden bereits Leads angelegt.",
    "comment-invalid":
      "Bitte gib ein gültiges Datum und einen Text mit höchstens 2 000 Zeichen ein.",
    "comment-not-found": "Diesen Kommentar gibt es nicht mehr.",
    unexpected: "Etwas ist schiefgelaufen. Bitte versuche es erneut.",
  },

  fileLimits: {
    pdf: "PDF, höchstens 20 MB.",
    docx: "Word-Datei (.docx), höchstens 10 MB.",
    tooLarge: (limit: string) => `Die Datei ist größer als ${limit}.`,
  },
};

export type Messages = typeof de;
