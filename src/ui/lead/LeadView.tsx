import { leadStepStates, WORK_STEPS } from "../../domain/leadSteps";
import { useMessages } from "../i18n";
import { NotFound } from "../NotFound";
import { href, type LeadStep } from "../router";
import { Stepper } from "../Stepper";
import { useSnapshot } from "../state";
import { CoverLetterStep } from "./CoverLetterStep";
import { GateStep } from "./GateStep";
import { HistoryView } from "./HistoryView";
import { PackageStep } from "./PackageStep";
import { PreparationStep } from "./PreparationStep";
import { ReviewStep } from "./ReviewStep";

export function LeadView({
  projectId,
  leadId,
  step,
}: {
  projectId: string;
  leadId: string;
  step: LeadStep;
}) {
  const m = useMessages();
  const snapshot = useSnapshot();
  const project = snapshot.projects.find((p) => p.id === projectId);
  const lead = snapshot.leads.find(
    (l) => l.id === leadId && l.projectId === projectId,
  );
  if (!project || !lead) return <NotFound />;
  const states = leadStepStates(lead);

  const to = (s: LeadStep) => ({
    name: "lead" as const,
    projectId,
    leadId,
    step: s,
  });
  return (
    <>
      {/* 006 FR-013: project (the way back to its leads) and company in one
          line, then the status as a badge with its word. */}
      <p className="eyebrow lead-head">
        <a
          href={href({ name: "project", projectId, step: "leads" })}
          aria-label={m.lead.backToProject(project.title)}
        >
          <span aria-hidden="true">← </span>
          {project.title}
        </a>
        <span aria-hidden="true"> · </span>
        <span>{lead.company.name}</span>
      </p>
      {/* 006 FR-007: "Status und Verlauf" next to the status, on every page
          and unnumbered; here it costs no extra row on phones (UX S1). */}
      <p className="status-line">
        <span className="status-chip">
          <span className="visually-hidden">{m.lead.statusPrefix} </span>
          {m.leads.status[lead.status]}
        </span>{" "}
        <a
          href={href(to("verlauf"))}
          aria-current={step === "verlauf" ? "page" : undefined}
        >
          {m.lead.statusAndHistory}
        </a>
      </p>
      {/* 006 FR-001: each step by the lead's state, the same on every page. */}
      <Stepper
        label={m.lead.stepsLabel}
        current={step}
        steps={WORK_STEPS.map((key) => ({
          key,
          label: m.lead.steps[key],
          to: to(key),
          state: states[key],
        }))}
      />
      {step === "pruefen" && <ReviewStep lead={lead} />}
      {step === "anschreiben" && <CoverLetterStep lead={lead} />}
      {step === "freigabe" && <GateStep lead={lead} />}
      {step === "paket" && <PackageStep lead={lead} />}
      {/* Keyed: an open note draft must never be saved into another lead. */}
      {step === "vorbereitung" && <PreparationStep key={lead.id} lead={lead} />}
      {step === "verlauf" && <HistoryView lead={lead} />}
    </>
  );
}
