import type { Lead } from "../../domain/lead";
import { useMessages } from "../i18n";
import { LeadLinks } from "./LeadLinks";
import {
  ApplicationSection,
  CompanySection,
  ContactSection,
  MarkdownSection,
  MotivationSection,
  PositionSection,
  SalutationSection,
} from "./LeadSections";
import { ReviewEditProvider } from "./reviewEdit";

// 005: the lead for reading; in review each section opens for editing and
// saves on its own (FR-001, FR-006). Outside review the same view is
// read-only (FR-014).

export function ReviewStep({ lead }: { lead: Lead }) {
  const m = useMessages();
  const sections = (
    <div className="card review-sections">
      <LeadLinks lead={lead} />
      <PositionSection lead={lead} />
      <CompanySection lead={lead} />
      <ContactSection lead={lead} />
      <ApplicationSection lead={lead} />
      <MarkdownSection lead={lead} field="process" />
      <MarkdownSection lead={lead} field="research" />
      <MotivationSection lead={lead} />
      <SalutationSection lead={lead} />
    </div>
  );
  return (
    <>
      <h1>
        {lead.status === "review" ? m.review.heading : m.review.readHeading}
      </h1>
      {lead.status === "review" ? (
        <>
          <p className="warning">{m.review.links.checkNotice}</p>
          <ReviewEditProvider lead={lead}>{sections}</ReviewEditProvider>
        </>
      ) : (
        <>
          <p className="warning">{m.lead.lockedNotice}</p>
          {sections}
        </>
      )}
    </>
  );
}
