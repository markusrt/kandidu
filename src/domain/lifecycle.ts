import {
  currentStatus,
  type Interview,
  LEAD_LIMITS,
  type Lead,
  LeadError,
  type LeadStatus,
  type ReleasedTemplates,
  type StatusEntry,
} from "./lead";
import { isHttpUrl, isIsoDate } from "./profile";

// Lead lifecycle (FR-029, FR-034), verbatim from data-model.md
// "StatusEntry and lifecycle". Review → ready only through the gate below.

/** States a person can choose by hand (ready only through the gate). */
export type TransitionTarget =
  | "sent"
  | "interview"
  | "accepted"
  | "rejected"
  | "withdrawn"
  | "failed";

const TRANSITIONS: Readonly<Record<LeadStatus, readonly TransitionTarget[]>> = {
  review: ["withdrawn"],
  ready: ["sent", "withdrawn", "failed"],
  sent: ["interview", "accepted", "rejected", "withdrawn", "failed"],
  interview: ["interview", "accepted", "rejected", "withdrawn"],
  accepted: [],
  rejected: [],
  withdrawn: [],
  failed: [],
};

/** Terminal states are left only by undoing (FR-034). */
export const TERMINAL_STATUSES: readonly LeadStatus[] = [
  "accepted",
  "rejected",
  "withdrawn",
  "failed",
];

export function allowedTransitions(
  status: LeadStatus,
): readonly TransitionTarget[] {
  return TRANSITIONS[status];
}

export type TransitionInput =
  | {
      readonly status: Exclude<TransitionTarget, "interview">;
      /** Calendar date of the change, `YYYY-MM-DD`. */
      readonly date: string;
    }
  | { readonly status: "interview"; readonly interview: Interview };

const DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

function validInterview(interview: Interview): Interview {
  const [day, time] = interview.dateTime.split("T");
  const [hours, minutes] = (time ?? "").split(":").map(Number);
  if (
    !DATE_TIME.test(interview.dateTime) ||
    !isIsoDate(day ?? "") ||
    (hours ?? 99) > 23 ||
    (minutes ?? 99) > 59
  ) {
    throw new LeadError("lead-invalid");
  }
  const location = interview.location?.trim();
  const link = interview.link?.trim();
  if (location && location.length > LEAD_LIMITS.shortText) {
    throw new LeadError("lead-invalid");
  }
  if (link && (link.length > LEAD_LIMITS.url || !isHttpUrl(link))) {
    throw new LeadError("lead-invalid");
  }
  return {
    dateTime: interview.dateTime,
    mode: interview.mode,
    ...(location ? { location } : {}),
    ...(link ? { link } : {}),
  };
}

/** Records a status change the current state allows (FR-034). */
export function applyTransition(
  lead: Lead,
  input: TransitionInput,
  entryId: string,
  now: string,
): Lead {
  if (!allowedTransitions(lead.status).includes(input.status)) {
    throw new LeadError("transition-not-allowed");
  }
  let entry: StatusEntry;
  if (input.status === "interview") {
    entry = {
      id: entryId,
      status: "interview",
      at: now,
      interview: validInterview(input.interview),
    };
  } else {
    if (!isIsoDate(input.date)) throw new LeadError("lead-invalid");
    entry = { id: entryId, status: input.status, at: now, date: input.date };
  }
  const history = [...lead.history, entry];
  return { ...lead, history, status: currentStatus(history), updatedAt: now };
}

/** The entry an undo would take back, if any (the initial review never). */
export function undoableEntry(lead: Lead): StatusEntry | undefined {
  const active = lead.history.filter((entry) => !entry.undoneAt);
  return active.length > 1 ? active[active.length - 1] : undefined;
}

/**
 * Takes back the latest status change after confirmation in the UI; the
 * previous state applies again and the history keeps the undone entry. Undoing
 * "ready" is "Zurück in den Review" and drops the cover letter PDF (FR-029).
 */
export function undoLast(lead: Lead, now: string): Lead {
  const target = undoableEntry(lead);
  if (!target) throw new LeadError("nothing-to-undo");
  if (target.status === "ready") return backToReview(lead, now);
  const history = lead.history.map((entry) =>
    entry === target ? { ...entry, undoneAt: now } : entry,
  );
  return { ...lead, history, status: currentStatus(history), updatedAt: now };
}

/**
 * The earliest interview at or after `nowLocal` (`YYYY-MM-DDTHH:mm`). A lead
 * in a terminal state has no upcoming interview (US6 scenario 6).
 */
export function nextInterview(
  lead: Lead,
  nowLocal: string,
): Interview | undefined {
  if (TERMINAL_STATUSES.includes(lead.status)) return undefined;
  return lead.history
    .filter((entry) => !entry.undoneAt && entry.interview)
    .map((entry) => entry.interview as Interview)
    .filter((interview) => interview.dateTime >= nowLocal)
    .sort((a, b) => a.dateTime.localeCompare(b.dateTime))[0];
}

export interface GateInput {
  /**
   * The active cover letter template (own, else demo) has all its
   * placeholders filled for this lead, and the browser can convert it (003
   * FR-014 as changed by 008 FR-017).
   */
  readonly coverTemplateReady: boolean;
  /**
   * The global CV PDF exists, or the browser can generate the CV from the
   * active template (003 FR-015 as changed by 008 FR-017).
   */
  readonly cvPresent: boolean;
  /** The user explicitly confirmed leaving review (FR-029). */
  readonly confirmed: boolean;
  /** SHA-256 of each active template the package will generate from (003 FR-016). */
  readonly templateHashes: ReleasedTemplates;
}

const SHA256_HEX = /^[0-9a-f]{64}$/;

export function gateMissing(lead: Lead, input: GateInput) {
  return {
    coverLetter: !lead.coverLetterPdf && !input.coverTemplateReady,
    cv: !input.cvPresent,
    confirmation: !input.confirmed,
  };
}

/**
 * Leaves review with a cover letter (uploaded PDF or ready template), a CV
 * source and an explicit confirmation. Stores the hashes of the templates
 * the package will generate from; an uploaded cover letter PDF wins, so its
 * template is not recorded (003 FR-016, FR-018).
 */
export function confirmGate(
  lead: Lead,
  input: GateInput,
  entryId: string,
  now: string,
): Lead {
  if (lead.status !== "review") throw new LeadError("transition-not-allowed");
  const missing = gateMissing(lead, input);
  if (missing.coverLetter || missing.cv || missing.confirmation) {
    throw new LeadError("gate-incomplete");
  }
  const { coverLetter, cv } = input.templateHashes;
  const released: { coverLetter?: string; cv?: string } = {};
  if (!lead.coverLetterPdf) {
    if (!coverLetter) throw new LeadError("gate-incomplete");
    released.coverLetter = coverLetter;
  }
  if (cv) released.cv = cv;
  if (Object.values(released).some((hash) => !SHA256_HEX.test(hash))) {
    throw new LeadError("gate-incomplete");
  }
  const entry: StatusEntry = { id: entryId, status: "ready", at: now };
  const history = [...lead.history, entry];
  const { releasedTemplates: _old, ...rest } = lead;
  return {
    ...rest,
    ...(Object.keys(released).length > 0
      ? { releasedTemplates: released }
      : {}),
    history,
    status: currentStatus(history),
    updatedAt: now,
  };
}

/**
 * "Zurück in den Review": undoes the ready entry and drops the cover letter
 * PDF and the release's template hashes, so the lead is checked again.
 */
export function backToReview(lead: Lead, now: string): Lead {
  if (lead.status !== "ready") throw new LeadError("transition-not-allowed");
  let undone = false;
  const history = [...lead.history]
    .reverse()
    .map((entry) => {
      if (!undone && !entry.undoneAt && entry.status === "ready") {
        undone = true;
        return { ...entry, undoneAt: now };
      }
      return entry;
    })
    .reverse();
  if (!undone) throw new LeadError("nothing-to-undo");
  const { coverLetterPdf: _pdf, releasedTemplates: _hashes, ...rest } = lead;
  return { ...rest, history, status: currentStatus(history), updatedAt: now };
}
