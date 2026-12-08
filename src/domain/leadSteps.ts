import type { Lead, LeadStatus } from "./lead";
import { TERMINAL_STATUSES } from "./lifecycle";

// 006: the state of each work step of a lead, derived from its status only
// (FR-001, SC-001; research R1). Nothing about steps is stored.

export type WorkStep =
  | "pruefen"
  | "anschreiben"
  | "freigabe"
  | "paket"
  | "vorbereitung";

export const WORK_STEPS: readonly WorkStep[] = [
  "pruefen",
  "anschreiben",
  "freigabe",
  "paket",
  "vorbereitung",
];

export type StepState = "done" | "current" | "open";

/** How many work steps are done, and whether the next one is current. */
function progress(status: LeadStatus): { done: number; next: boolean } {
  switch (status) {
    case "review":
      return { done: 0, next: true };
    case "ready":
      return { done: 3, next: true };
    case "sent":
    case "interview":
      return { done: 4, next: true };
    case "accepted":
    case "rejected":
      return { done: 5, next: false };
    case "withdrawn":
    case "failed":
      return { done: 0, next: false };
  }
}

/**
 * The status a withdrawn or failed lead had before: the latest active
 * history entry that is not terminal.
 */
function statusBefore(lead: Lead): LeadStatus {
  const active = lead.history.filter((entry) => !entry.undoneAt);
  for (let i = active.length - 1; i >= 0; i--) {
    const status = active[i]?.status;
    if (status && !TERMINAL_STATUSES.includes(status)) return status;
  }
  return "review";
}

/**
 * Done, current or open per work step. Prüfen, Anschreiben and Freigabe are
 * done with the release, Paket from "sent", Vorbereitung with an acceptance
 * or rejection. A withdrawn or failed lead keeps what was done before and
 * has no current step.
 */
export function leadStepStates(lead: Lead): Record<WorkStep, StepState> {
  const stopped = lead.status === "withdrawn" || lead.status === "failed";
  const { done, next } = progress(stopped ? statusBefore(lead) : lead.status);
  const current = next && !stopped ? done : -1;
  return Object.fromEntries(
    WORK_STEPS.map((step, index) => [
      step,
      index < done ? "done" : index === current ? "current" : "open",
    ]),
  ) as Record<WorkStep, StepState>;
}

/** Where a lead opens from the lead list (US4, FR-010). */
export function landingStep(lead: Lead): WorkStep | "verlauf" {
  switch (lead.status) {
    case "review":
      return "pruefen";
    case "ready":
      return "paket";
    case "sent":
    case "interview":
      return "vorbereitung";
    default:
      return "verlauf";
  }
}
