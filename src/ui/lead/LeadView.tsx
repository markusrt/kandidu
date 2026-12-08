import { leadStepStates, WORK_STEPS } from "../../domain/leadSteps";
import { useMessages } from "../i18n";
import { NotFound } from "../NotFound";
import { href, type LeadStep, Link } from "../router";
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
      <p className="eyebrow">
        {m.lead.eyebrow(project.title, lead.company.name)}
      </p>
      <p>
        <Link to={{ name: "project", projectId, step: "leads" }}>
          {m.lead.backToProject(project.title)}
        </Link>
      </p>
      {/* 006 FR-007: "Status und Verlauf" next to the status, on every page
          and unnumbered; here it costs no extra row on phones (UX S1). */}
      <p className="status-line">
        <span>{m.lead.statusLine(m.leads.status[lead.status])}</span>
        <span aria-hidden="true"> · </span>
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
