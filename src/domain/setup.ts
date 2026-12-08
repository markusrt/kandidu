import { type DocumentSource, documentSource } from "./documents";

// Setup list on the start page (008 US2, FR-004–FR-007). Derived from the
// stored state only; nothing about the list is stored.

export type SetupKey = "profile" | "cv" | "coverLetter";
/** "recommended": works, but an own template would be better; never blocks. */
export type SetupState = "done" | "open" | "recommended";

export interface SetupItem {
  readonly key: SetupKey;
  readonly state: SetupState;
  /** Where the document comes from; profile has none. */
  readonly source?: DocumentSource;
}

export interface SetupInput {
  readonly hasProfile: boolean;
  readonly cvUploaded: boolean;
  readonly ownCv: boolean;
  readonly ownCover: boolean;
  /** This browser can generate PDFs (003 FR-013). */
  readonly canGenerate: boolean;
}

/**
 * Profile and CV are required: the CV counts with an uploaded PDF or an own
 * template this browser can generate from (FR-005); the demo CV holds
 * example text and does not count (FR-006). The cover letter is only
 * recommended. `requiredDone` hides the list (FR-007).
 */
export function setupItems(input: SetupInput): {
  readonly items: readonly SetupItem[];
  readonly requiredDone: boolean;
} {
  const cv = documentSource({
    uploaded: input.cvUploaded,
    ownTemplate: input.ownCv,
    canGenerate: input.canGenerate,
  });
  const cover = documentSource({
    uploaded: false,
    ownTemplate: input.ownCover,
    canGenerate: input.canGenerate,
  });
  const items: SetupItem[] = [
    { key: "profile", state: input.hasProfile ? "done" : "open" },
    {
      key: "cv",
      state: cv === "upload" || cv === "own" ? "done" : "open",
      source: cv,
    },
    {
      key: "coverLetter",
      state: cover === "own" ? "done" : "recommended",
      source: cover,
    },
  ];
  return {
    items,
    requiredDone: items.every((item) => item.state !== "open"),
  };
}
