import { documentSource } from "../../domain/documents";
import { useMessages } from "../i18n";
import { pdfAvailability } from "../isolation";
import type { SetupStep } from "../router";
import { Stepper } from "../Stepper";
import { useSnapshot } from "../state";
import { CvStep } from "./CvStep";
import { EvidenceStep } from "./EvidenceStep";
import { ProfileStep } from "./ProfileStep";
import { TemplatesStep } from "./TemplatesStep";

export function SetupView({ step }: { step: SetupStep }) {
  const m = useMessages();
  const snapshot = useSnapshot();
  // Same rule as the CV step's heading (008 FR-013); an upload does not
  // rename the step, the PDF stays optional.
  const ownCv =
    documentSource({
      uploaded: false,
      ownTemplate: Boolean(snapshot.templates.cv),
      canGenerate: pdfAvailability() !== "unsupported",
    }) === "own";
  return (
    <>
      <p className="eyebrow">{m.setup.heading}</p>
      <Stepper
        label={m.setup.stepsLabel}
        current={step}
        steps={[
          {
            key: "profil",
            label: m.setup.steps.profile,
            to: { name: "setup", step: "profil" },
          },
          {
            key: "vorlagen",
            label: m.setup.steps.templates,
            to: { name: "setup", step: "vorlagen" },
          },
          {
            key: "lebenslauf",
            label: ownCv ? m.setup.steps.cvOwnTemplate : m.setup.steps.cv,
            to: { name: "setup", step: "lebenslauf" },
          },
          {
            key: "nachweise",
            label: m.setup.steps.evidence,
            to: { name: "setup", step: "nachweise" },
          },
        ]}
      />
      {step === "nachweise" && <EvidenceStep />}
      {step === "profil" && <ProfileStep />}
      {step === "vorlagen" && <TemplatesStep />}
      {step === "lebenslauf" && <CvStep />}
    </>
  );
}
