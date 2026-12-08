import { describe, expect, it } from "vitest";
import { sampleLead, sampleProject } from "../domain/testing";
import {
  documentSchema,
  leadSchema,
  metaSchema,
  profileSchema,
  projectSchema,
  templateSchema,
} from "./schema";

describe("persisted schemas", () => {
  it("accept valid records", () => {
    expect(
      metaSchema.safeParse({ schemaVersion: 1, revision: 0 }).success,
    ).toBe(true);
    expect(
      profileSchema.safeParse({
        firstName: "Erika",
        lastName: "Musterfrau",
        street: "Musterweg 1",
        postalCode: "12345",
        city: "Musterstadt",
        phone: "030 1234567",
        email: "erika@example.org",
        updatedAt: "2026-10-18T10:00:00.000Z",
      }).success,
    ).toBe(true);
    expect(
      templateSchema.safeParse({
        kind: "cv",
        fileName: "cv.docx",
        fileId: "f1",
        size: 10,
        uploadedAt: "t",
        tags: ["Vorname"],
      }).success,
    ).toBe(true);
    expect(leadSchema.safeParse(sampleLead()).success).toBe(true);
    expect(projectSchema.safeParse(sampleProject()).success).toBe(true);
  });

  it("reject unknown status, missing history and duplicate ids", () => {
    expect(
      leadSchema.safeParse({ ...sampleLead(), status: "lost" }).success,
    ).toBe(false);
    expect(leadSchema.safeParse({ ...sampleLead(), history: [] }).success).toBe(
      false,
    );
    const lead = sampleLead();
    const duplicated = { ...lead, comments: [comment("c"), comment("c")] };
    expect(leadSchema.safeParse(duplicated).success).toBe(false);
  });

  it("enforce limits", () => {
    expect(
      projectSchema.safeParse({ ...sampleProject(), title: "x".repeat(121) })
        .success,
    ).toBe(false);
    expect(
      projectSchema.safeParse({
        ...sampleProject(),
        promptContext: "x".repeat(2001),
      }).success,
    ).toBe(false);
    expect(
      documentSchema.safeParse({
        id: "d",
        role: "evidence",
        name: "",
        fileName: "a.pdf",
        tags: [],
        fileId: "f",
        size: 1,
        pageCount: 1,
        uploadedAt: "t",
      }).success,
    ).toBe(false);
  });

  it("reject unexpected fields", () => {
    expect(leadSchema.safeParse({ ...sampleLead(), secret: "x" }).success).toBe(
      false,
    );
  });

  it("accept the optional v2 fields and enforce their limits", () => {
    const source = (n: number) => ({ url: `https://example.org/q/${n}` });
    const lead = (patch: object) =>
      leadSchema.safeParse({ ...sampleLead(), ...patch }).success;
    const project = (patch: object) =>
      projectSchema.safeParse({ ...sampleProject(), ...patch }).success;

    expect(
      lead({
        letterPosition: "Industriekaufmann",
        originalPostingUrl: "https://karriere.example.org/1",
        sources: [{ title: "Impressum", ...source(1) }, source(2)],
      }),
    ).toBe(true);
    expect(lead({ sources: [] })).toBe(true);
    expect(project({ position: "Industriekaufmann" })).toBe(true);

    expect(lead({ letterPosition: "" })).toBe(false);
    expect(lead({ letterPosition: "x".repeat(201) })).toBe(false);
    expect(project({ position: "" })).toBe(false);
    expect(project({ position: "x".repeat(201) })).toBe(false);
    expect(
      lead({ sources: Array.from({ length: 21 }, (_, i) => source(i)) }),
    ).toBe(false);
    expect(lead({ sources: [source(1), source(1)] })).toBe(false);
    expect(lead({ sources: [{ ...source(1), title: "x".repeat(201) }] })).toBe(
      false,
    );
    expect(lead({ sources: [{ ...source(1), extra: 1 }] })).toBe(false);
    expect(lead({ originalPostingUrl: "x".repeat(2001) })).toBe(false);
    // Untrusted data (backups): the new link fields must be http(s).
    expect(lead({ originalPostingUrl: "javascript:alert(1)" })).toBe(false);
    expect(lead({ sources: [{ url: "javascript:alert(1)" }] })).toBe(false);
    const interview = (link: string) =>
      lead({
        history: [
          { id: "h1", status: "review", at: "t" },
          {
            id: "h2",
            status: "interview",
            at: "t",
            interview: { dateTime: "2026-11-03T10:00", mode: "online", link },
          },
        ],
      });
    expect(interview("https://meet.example.org/a")).toBe(true);
    expect(interview("javascript:alert(1)")).toBe(false);
  });

  it("accept release template hashes and reject malformed ones (003 FR-016, FR-021)", () => {
    const lead = (releasedTemplates: object) =>
      leadSchema.safeParse({ ...sampleLead(), releasedTemplates }).success;
    const hash = "0123456789abcdef".repeat(4);
    expect(lead({ coverLetter: hash, cv: hash })).toBe(true);
    expect(lead({ cv: hash })).toBe(true);
    expect(lead({})).toBe(true);
    expect(lead({ coverLetter: hash.toUpperCase() })).toBe(false);
    expect(lead({ coverLetter: hash.slice(1) })).toBe(false);
    expect(lead({ coverLetter: `${hash}0` })).toBe(false);
    expect(lead({ evidence: hash })).toBe(false);
  });

  it("accept a preparation note up to 5 000 characters (006 FR-017)", () => {
    const lead = (preparationNote: string) =>
      leadSchema.safeParse({ ...sampleLead(), preparationNote }).success;
    expect(leadSchema.safeParse(sampleLead()).success).toBe(true);
    expect(lead("Fragen notieren")).toBe(true);
    expect(lead("x".repeat(5000))).toBe(true);
    expect(lead("x".repeat(5001))).toBe(false);
    expect(lead("")).toBe(false);
  });
});

function comment(id: string) {
  return { id, date: "2026-10-18", text: "x", createdAt: "t", updatedAt: "t" };
}
