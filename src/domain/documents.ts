export type TemplateKind = "cv" | "coverLetter";

export const TEMPLATE_KINDS: readonly TemplateKind[] = ["cv", "coverLetter"];

/** A user-uploaded template that passed validation (FR-008). */
export interface TemplateRecord {
  readonly kind: TemplateKind;
  readonly fileName: string;
  readonly fileId: string;
  readonly size: number;
  readonly uploadedAt: string;
  readonly tags: readonly string[];
}

export type DocumentRole = "evidence" | "cv";

/** A stored PDF: evidence (Nachweis) or the single global CV PDF. */
export interface DocumentRecord {
  readonly id: string;
  readonly role: DocumentRole;
  readonly name: string;
  readonly fileName: string;
  readonly tags: readonly string[];
  readonly fileId: string;
  readonly size: number;
  readonly pageCount: number;
  readonly uploadedAt: string;
}

/** Reference to a stored PDF file owned by another record. */
export interface FileRef {
  readonly fileId: string;
  readonly fileName: string;
  readonly size: number;
  readonly pageCount: number;
  readonly uploadedAt: string;
}

export const DOCUMENT_NAME_MAX = 120;

/**
 * Where a cover letter or CV comes from: an uploaded PDF wins, then the
 * person's own template, then the demo template (008 FR-017, FR-018).
 * Templates count only where this browser can generate PDFs (003 FR-020);
 * otherwise only an upload helps ("none").
 */
export type DocumentSource = "upload" | "own" | "demo" | "none";

export function documentSource(input: {
  readonly uploaded: boolean;
  readonly ownTemplate: boolean;
  readonly canGenerate: boolean;
}): DocumentSource {
  if (input.uploaded) return "upload";
  if (!input.canGenerate) return "none";
  return input.ownTemplate ? "own" : "demo";
}

export function findCvDocument(
  documents: readonly DocumentRecord[],
): DocumentRecord | undefined {
  return documents.find((document) => document.role === "cv");
}
