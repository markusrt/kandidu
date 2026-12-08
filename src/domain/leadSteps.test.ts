import { describe, expect, it } from "vitest";
import type { Lead, LeadStatus } from "./lead";
import { currentStatus } from "./lead";
import { landingStep, leadStepStates } from "./leadSteps";
import { backToReview, undoLast } from "./lifecycle";
import { sampleLead } from "./testing";

const NOW = "2026-12-08T12:00:00.000Z";

/** A lead whose history went through these statuses, review first. */
function through(...statuses: LeadStatus[]): Lead {
  const history = ["review" as LeadStatus, ...statuses].map((status, i) => ({
    id: `h${i}`,
    status,
    at: `2026-12-0${i + 1}T10:00:00.000Z`,
  }));
  return sampleLead({ history, status: currentStatus(history) });
}

const row = (lead: Lead) => Object.values(leadStepStates(lead)).join(" ");

describe("leadStepStates (FR-001, SC-001)", () => {
  it("in review only Prüfen is current; Freigabe is never done", () => {
    expect(row(through())).toBe("current open open open open");
  });

  it("the release marks the first three steps done and Paket current", () => {
    expect(row(through("ready"))).toBe("done done done current open");
  });

  it.each([[["ready", "sent"]], [["ready", "sent", "interview"]]] as const)(
    "after sending Vorbereitung is current (%j)",
    (statuses) => {
      expect(row(through(...statuses))).toBe("done done done done current");
    },
  );

  it.each(["accepted", "rejected"] as const)("%s marks all done", (status) => {
    expect(row(through("ready", "sent", status))).toBe(
      "done done done done done",
    );
  });

  it("withdrawn from review keeps nothing done and has no current step", () => {
    expect(row(through("withdrawn"))).toBe("open open open open open");
  });

  it("failed after the release keeps the release and has no current step", () => {
    expect(row(through("ready", "failed"))).toBe("done done done open open");
  });

  it("withdrawn after sending keeps Paket done", () => {
    expect(row(through("ready", "sent", "withdrawn"))).toBe(
      "done done done done open",
    );
  });

  it("undoing sent makes Paket current again", () => {
    expect(row(undoLast(through("ready", "sent"), NOW))).toBe(
      "done done done current open",
    );
  });

  it("back to review reopens Freigabe", () => {
    expect(row(backToReview(through("ready"), NOW))).toBe(
      "current open open open open",
    );
  });
});

describe("landingStep (FR-010)", () => {
  it.each([
    [[], "pruefen"],
    [["ready"], "paket"],
    [["ready", "sent"], "vorbereitung"],
    [["ready", "sent", "interview"], "vorbereitung"],
    [["ready", "sent", "accepted"], "verlauf"],
    [["ready", "sent", "rejected"], "verlauf"],
    [["withdrawn"], "verlauf"],
    [["ready", "failed"], "verlauf"],
  ] as const)("%j → %s", (statuses, step) => {
    expect(landingStep(through(...statuses))).toBe(step);
  });
});
