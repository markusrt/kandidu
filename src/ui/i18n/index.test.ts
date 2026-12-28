import { describe, expect, it } from "vitest";
import { LeadError } from "../../domain/lead";
import { buildCoverLetterData } from "../../domain/letterData";
import { PLACEHOLDERS, placeholdersFor } from "../../domain/placeholders";
import { ProjectError } from "../../domain/project";
import { TagError } from "../../domain/tags";
import { sampleLead, sampleProfile } from "../../domain/testing";
import { buildDemoTemplate } from "../../files/demoTemplates";
import { inspectTemplate } from "../../files/docx";
import { FileError } from "../../files/errors";
import { StoreError } from "../../storage/port";
import { catalogs, errorMessage, letterFormatter } from "./index";

const { de } = catalogs;

describe("message catalogs", () => {
  it("maps typed error codes from every layer to catalog text", () => {
    expect(errorMessage(new StoreError("save-failed"), de)).toBe(
      de.errors["save-failed"],
    );
    expect(errorMessage(new FileError("pdf-encrypted"), de)).toBe(
      de.errors["pdf-encrypted"],
    );
    expect(errorMessage(new ProjectError("link-invalid"), de)).toBe(
      de.errors["link-invalid"],
    );
    expect(errorMessage(new LeadError("gate-incomplete"), de)).toBe(
      de.errors["gate-incomplete"],
    );
    expect(errorMessage(new TagError("tag-invalid"), de)).toBe(
      de.errors["tag-invalid"],
    );
  });

  it("never shows raw technical messages to users", () => {
    expect(errorMessage(new Error("ZodError: internal"), de)).toBe(
      de.errors.unexpected,
    );
    expect(errorMessage("thrown string", de)).toBe(de.errors.unexpected);
  });

  it("has non-empty error texts", () => {
    for (const text of Object.values(de.errors)) {
      expect(text.trim()).not.toBe("");
    }
  });

  it("describes every placeholder", () => {
    for (const placeholder of PLACEHOLDERS) {
      expect(de.placeholderHelp.entries[placeholder.name]?.[0]).toBeTruthy();
    }
  });
});

const DEMO_CORE = {
  cv: [
    "Name",
    "Strasse",
    "PLZ",
    "Ort",
    "Telefon",
    "EMail",
    "Geburtsdatum",
    "Datum",
  ],
  coverLetter: [
    "Name",
    "Datum",
    "Stelle",
    "Firma",
    "FirmaStrasse",
    "FirmaPLZ",
    "FirmaOrt",
    "Briefanrede",
    "Motivation",
    "Absatz",
  ],
} as const;

describe("demo templates (FR-003)", () => {
  it.each(["cv", "coverLetter"] as const)(
    "%s demo validates and contains the core placeholders",
    (kind) => {
      const bytes = buildDemoTemplate(
        kind === "cv" ? de.demo.cv : de.demo.coverLetter,
      );
      const result = inspectTemplate(bytes, kind);
      if (!result.ok) throw new Error(JSON.stringify(result.issues));
      expect(result.tags).toEqual(expect.arrayContaining([...DEMO_CORE[kind]]));
      const allowed = placeholdersFor(kind).map((p) => p.name);
      expect(result.tags.every((tag) => allowed.includes(tag))).toBe(true);
      // Many ads have neither; the release needs every demo placeholder (008 US5).
      if (kind === "coverLetter") {
        expect(result.tags).not.toContain("Referenznummer");
        expect(result.tags).not.toContain("Ansprechpartner");
      }
    },
  );
});

describe("date wording (012 FR-001, FR-002)", () => {
  it("shows every date as day, short month and year", () => {
    expect(de.format.date("2026-12-01")).toBe("1. Dez. 2026");
    expect(de.format.date("2026-09-30")).toBe("30. Sept. 2026");
    expect(de.format.date("2027-03-15")).toBe("15. März 2027");
  });

  it("adds the time only where a time is stored", () => {
    expect(de.format.dateTime("2027-01-14T10:05")).toBe("14. Jan. 2027, 10:05");
    // Instants are shown in the device's zone, so build one from local parts.
    const local = new Date(2026, 11, 13, 9, 30);
    expect(de.format.timestamp(local.toISOString())).toBe(
      "13. Dez. 2026, 09:30",
    );
    expect(de.format.day(local.toISOString())).toBe("13. Dez. 2026");
  });
});

describe("free-text dates from the answer (012 FR-005, UX S1)", () => {
  it("shows a text that is exactly one valid date in the app's form", () => {
    expect(de.format.freeDate("31.01.2027")).toBe("31. Jan. 2027");
    expect(de.format.freeDate("1.8.2027")).toBe("1. Aug. 2027");
    expect(de.format.freeDate(" 31.12.2026 ")).toBe("31. Dez. 2026");
    expect(de.format.freeDate("30. April 2027")).toBe("30. Apr. 2027");
    expect(de.format.freeDate("1. september 2027")).toBe("1. Sept. 2027");
    expect(de.format.freeDate("29.02.2028")).toBe("29. Feb. 2028");
  });

  it("keeps everything else as written", () => {
    for (const text of [
      "ab sofort",
      "Ende Januar 2027",
      "31.02.2027",
      "29.02.2027",
      "31. Juni 2027",
      "13.13.2027",
      "31.12.26",
      "31.12.2026 (verlängert)",
      "bis 31.12.2026",
      "31. Dez. 2026",
      "",
    ]) {
      expect(de.format.freeDate(text)).toBe(text);
    }
  });
});

describe("delete prompts name only what exists (013)", () => {
  const kept =
    "Profil, Vorlagen, Nachweise und das Lebenslauf-PDF bleiben erhalten.";
  const noLeadParts = {
    comments: 0,
    note: false,
    packages: 0,
    coverPdf: false,
  };

  it("lists a lead's parts that exist, with counted forms (FR-001, FR-002)", () => {
    expect(de.leads.deletePrompt("Muster AG", noLeadParts)).toBe(
      `Lead „Muster AG“ endgültig löschen? Entfernt wird: der Lead mit seinem Verlauf. ${kept}`,
    );
    expect(
      de.leads.deletePrompt("Muster AG", { ...noLeadParts, comments: 1 }),
    ).toBe(
      `Lead „Muster AG“ endgültig löschen? Entfernt werden: der Lead mit seinem Verlauf und 1 Kommentar. ${kept}`,
    );
    expect(
      de.leads.deletePrompt("Muster AG", {
        comments: 2,
        note: true,
        packages: 2,
        coverPdf: true,
      }),
    ).toBe(
      `Lead „Muster AG“ endgültig löschen? Entfernt werden: der Lead mit seinem Verlauf, 2 Kommentare, seine Notiz zur Vorbereitung, 2 Pakete und das hochgeladene Anschreiben-PDF. ${kept}`,
    );
    expect(
      de.leads.deletePrompt("Muster AG", {
        ...noLeadParts,
        comments: 1000,
        packages: 1,
      }),
    ).toBe(
      `Lead „Muster AG“ endgültig löschen? Entfernt werden: der Lead mit seinem Verlauf, 1.000 Kommentare und 1 Paket. ${kept}`,
    );
    expect(
      de.leads.deletePrompt("Muster AG", {
        ...noLeadParts,
        note: true,
        coverPdf: true,
      }),
    ).toBe(
      `Lead „Muster AG“ endgültig löschen? Entfernt werden: der Lead mit seinem Verlauf, seine Notiz zur Vorbereitung und das hochgeladene Anschreiben-PDF. ${kept}`,
    );
  });

  const emptyProject = {
    links: 0,
    responses: 0,
    leads: 0,
    comments: 0,
    notes: 0,
    packages: 0,
    coverPdfs: 0,
  };

  it("lists a project's parts and its leads' parts that exist (FR-003, FR-004)", () => {
    expect(de.home.deletePrompt("Ausbildung 2027", emptyProject)).toBe(
      `Projekt „Ausbildung 2027“ endgültig löschen? Entfernt wird: das Projekt. ${kept}`,
    );
    expect(
      de.home.deletePrompt("Ausbildung 2027", {
        ...emptyProject,
        links: 1,
        responses: 1,
        leads: 1,
      }),
    ).toBe(
      `Projekt „Ausbildung 2027“ endgültig löschen? Entfernt werden: das Projekt, 1 Link, 1 gespeicherte Antwort und 1 Lead mit seinem Verlauf. ${kept}`,
    );
    expect(
      de.home.deletePrompt("Ausbildung 2027", {
        links: 2,
        responses: 1,
        leads: 3,
        comments: 2,
        notes: 1,
        packages: 2,
        coverPdfs: 1,
      }),
    ).toBe(
      `Projekt „Ausbildung 2027“ endgültig löschen? Entfernt werden: das Projekt, 2 Links, 1 gespeicherte Antwort und 3 Leads mit ihrem Verlauf. Mit ihnen werden auch 2 Kommentare, 1 Notiz zur Vorbereitung, 2 Pakete und 1 Anschreiben-PDF gelöscht. ${kept}`,
    );
    expect(
      de.home.deletePrompt("Ausbildung 2027", {
        ...emptyProject,
        responses: 2,
        leads: 2,
        comments: 1,
        notes: 2,
        packages: 1,
        coverPdfs: 2,
      }),
    ).toBe(
      `Projekt „Ausbildung 2027“ endgültig löschen? Entfernt werden: das Projekt, 2 gespeicherte Antworten und 2 Leads mit ihrem Verlauf. Mit ihnen werden auch 1 Kommentar, 2 Notizen zur Vorbereitung, 1 Paket und 2 Anschreiben-PDFs gelöscht. ${kept}`,
    );
    expect(
      de.home.deletePrompt("Ausbildung 2027", {
        ...emptyProject,
        leads: 1,
        comments: 1,
      }),
    ).toBe(
      `Projekt „Ausbildung 2027“ endgültig löschen? Entfernt werden: das Projekt und 1 Lead mit seinem Verlauf. Mit ihm wird auch 1 Kommentar gelöscht. ${kept}`,
    );
    expect(
      de.home.deletePrompt("Ausbildung 2027", {
        ...emptyProject,
        links: 2,
        responses: 1,
      }),
    ).toBe(
      `Projekt „Ausbildung 2027“ endgültig löschen? Entfernt werden: das Projekt, 2 Links und 1 gespeicherte Antwort. ${kept}`,
    );
  });
});

describe("letter wording", () => {
  it("builds German salutations and dates", () => {
    const fmt = letterFormatter(de);
    const data = buildCoverLetterData(
      sampleProfile(),
      undefined,
      sampleLead(),
      "2026-10-18",
      fmt,
    );
    expect(data.Briefanrede).toBe("Sehr geehrte Frau Dr. Muster,");
    expect(data.Datum).toBe("18. Oktober 2026");
    expect(data.Ansprechpartner).toBe("Frau Dr. Eva Muster");
    expect(fmt.salutation("male", { lastName: "Muster" })).toBe(
      "Sehr geehrter Herr Muster,",
    );
    expect(fmt.salutation("neutral", undefined)).toBe(
      "Sehr geehrte Damen und Herren,",
    );
    expect(fmt.shortDate("2001-04-30")).toBe("30.04.2001");
  });
});
