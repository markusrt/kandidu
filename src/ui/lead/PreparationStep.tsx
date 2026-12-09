import { type ReactNode, useId, useState } from "react";
import {
  type Interview,
  LEAD_LIMITS,
  type Lead,
  LeadError,
  setPreparationNote,
} from "../../domain/lead";
import { allowedTransitions, nextInterview } from "../../domain/lifecycle";
import { isHttpUrl } from "../../domain/profile";
import { focusOnMount, useReturnFocus } from "../focus";
import { useMessages } from "../i18n";
import { LazyMarkdown } from "../LazyMarkdown";
import { Link } from "../router";
import { useApp } from "../state";
import { localNow, nowIso } from "../time";
import { useUnsavedGuard } from "../unsaved";
import { LeadLinks } from "./LeadLinks";
import {
  addressLines,
  CompanySection,
  ContactSection,
  MarkdownSection,
  PositionSection,
} from "./LeadSections";

// 006 US2: everything for an interview on one page (SC-003): the next
// appointment, the person's own notes and the lead's facts, read-only.

export function PreparationStep({ lead }: { lead: Lead }) {
  const m = useMessages();
  return (
    <>
      <h1>{m.preparation.heading}</h1>
      <Appointment lead={lead} />
      <Notes lead={lead} />
      <p>{m.preparation.factsIntro}</p>
      {/* 005 sections without ReviewEditProvider are read-only (FR-004). */}
      <div className="card review-sections">
        <CompanySection lead={lead} />
        <PositionSection lead={lead} />
        <ContactSection lead={lead} />
        <LeadLinks lead={lead} />
        {lead.process.trim() && <MarkdownSection lead={lead} field="process" />}
        {lead.research.trim() && (
          <MarkdownSection lead={lead} field="research" />
        )}
      </div>
      {/* FR-011: the full read view is one click away. */}
      <p>
        <Link
          to={{
            name: "lead",
            projectId: lead.projectId,
            leadId: lead.id,
            step: "pruefen",
          }}
        >
          {m.preparation.allFacts}
        </Link>
      </p>
    </>
  );
}

function Appointment({ lead }: { lead: Lead }) {
  const m = useMessages();
  const t = m.preparation;
  const headingId = useId();
  const upcoming = nextInterview(lead, localNow());
  const canInvite = allowedTransitions(lead.status).includes("interview");
  const beforeSending = lead.status === "review" || lead.status === "ready";
  return (
    <section className="card review-section" aria-labelledby={headingId}>
      <h2 id={headingId}>{t.appointmentHeading}</h2>
      {upcoming ? (
        <AppointmentFacts lead={lead} interview={upcoming} />
      ) : beforeSending ? (
        <p>{t.afterSending}</p>
      ) : (
        <p>{t.noAppointment}</p>
      )}
      {!upcoming && (canInvite || beforeSending) && (
        <p>
          {/* Before sending, the way to an appointment goes through Paket. */}
          <Link
            className="button"
            to={{
              name: "lead",
              projectId: lead.projectId,
              leadId: lead.id,
              step: canInvite ? "verlauf" : "paket",
            }}
          >
            {canInvite ? t.addInvitation : t.toPackage}
          </Link>
        </p>
      )}
    </section>
  );
}

function AppointmentFacts({
  lead,
  interview,
}: {
  lead: Lead;
  interview: Interview;
}) {
  const m = useMessages();
  const t = m.preparation;
  const place = interview.location?.trim();
  const company = addressLines(lead.company.address);
  const link = interview.link?.trim();
  let whereLabel = t.place;
  let where: ReactNode = place || t.noPlace;
  if (interview.mode === "online") {
    whereLabel = t.link;
    where =
      link && isHttpUrl(link) ? (
        <a href={link} target="_blank" rel="noopener noreferrer">
          {t.openLink}
        </a>
      ) : (
        t.noLink
      );
  } else if (!place && company.length > 0) {
    // FR-005: no place entered, so the company address, named as such.
    whereLabel = t.companyAddress;
    where = (
      <>
        {company.map((line) => (
          <span className="line" key={line}>
            {line}
          </span>
        ))}
        <span className="line hint">{t.companyAddressHint}</span>
      </>
    );
  }
  return (
    <dl className="facts">
      <div>
        <dt>{t.when}</dt>
        <dd>{m.format.dateTime(interview.dateTime)}</dd>
      </div>
      <div>
        <dt>{t.mode}</dt>
        <dd>
          {interview.mode === "online"
            ? m.history.modeOnline
            : m.history.modeOnsite}
        </dd>
      </div>
      <div>
        <dt>{whereLabel}</dt>
        <dd>{where}</dd>
      </div>
    </dl>
  );
}

/** FR-006: one note per lead, Markdown, writable in every status. */
function Notes({ lead }: { lead: Lead }) {
  const m = useMessages();
  const t = m.preparation;
  const { commit, busy } = useApp();
  const id = useId();
  const [draft, setDraft] = useState<string>();
  const [error, setError] = useState("");
  const stored = lead.preparationNote ?? "";
  const open = draft !== undefined;
  const dirty = open && draft.trim() !== stored;
  useUnsavedGuard(dirty, m.common.unsavedConfirm);
  const back = useReturnFocus(open);

  function close() {
    back.returnFocus();
    setError("");
    setDraft(undefined);
  }

  async function save(text: string) {
    setError("");
    // Nothing changed: nothing to write or to announce.
    if (!dirty) {
      close();
      return;
    }
    const now = nowIso();
    let next: Lead;
    try {
      next = setPreparationNote(lead, text, now);
    } catch (cause) {
      if (!(cause instanceof LeadError)) throw cause;
      setError(t.noteTooLong);
      return;
    }
    // Applied to the lead as the queued write sees it (like 005 sections).
    const apply = (current: Lead) =>
      current.id === lead.id ? setPreparationNote(current, text, now) : current;
    const ok = await commit(
      // A lead deleted by an earlier queued write is not re-created.
      (store, snapshot) =>
        store.saveLeads(
          (snapshot?.leads ?? [lead])
            .filter((l) => l.id === lead.id)
            .map(apply),
        ),
      (s) => ({ ...s, leads: s.leads.map(apply) }),
      next.preparationNote ? t.noteSaved : t.noteCleared,
    );
    if (ok) close();
  }

  return (
    <section className="card review-section" aria-labelledby={`${id}-heading`}>
      <div className="section-head">
        <h2 id={`${id}-heading`}>{t.notesHeading}</h2>
        {!open && (
          <button
            type="button"
            className="secondary small"
            ref={back.opener}
            aria-label={stored ? t.editNotes : undefined}
            onClick={() => setDraft(stored)}
          >
            {stored ? t.edit : t.writeNote}
          </button>
        )}
      </div>
      {open ? (
        <form
          className="section-editor"
          aria-label={t.editNotes}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void save(draft);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !dirty && !busy) {
              event.preventDefault();
              close();
            }
          }}
        >
          <div className="field">
            <label htmlFor={id} className="visually-hidden">
              {t.notesHeading}
            </label>
            <textarea
              id={id}
              ref={focusOnMount}
              rows={8}
              value={draft}
              maxLength={LEAD_LIMITS.preparationNote}
              aria-invalid={error ? true : undefined}
              aria-describedby={`${id}-hint ${id}-count${error ? ` ${id}-error` : ""}`}
              onChange={(event) => setDraft(event.target.value)}
            />
            <p id={`${id}-hint`} className="hint">
              {m.review.markdownHint}
            </p>
            <p id={`${id}-count`} className="hint">
              {t.noteCount(draft.length, LEAD_LIMITS.preparationNote)}
            </p>
            {error && (
              <p id={`${id}-error`} role="alert" className="field-error">
                {error}
              </p>
            )}
          </div>
          <div className="actions">
            <button type="submit" disabled={busy}>
              {m.review.saveSection}
            </button>
            <button
              type="button"
              className="secondary"
              disabled={busy}
              onClick={close}
            >
              {m.review.discard}
            </button>
          </div>
        </form>
      ) : stored ? (
        <LazyMarkdown text={stored} />
      ) : (
        <p className="hint">{t.noNotes}</p>
      )}
    </section>
  );
}
