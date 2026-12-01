import { useEffect, useId, useRef, useState } from "react";
import { findCvDocument, type TemplateKind } from "../../domain/documents";
import {
  clearCoverLetterPdf,
  type Lead,
  setCoverLetterPdf,
} from "../../domain/lead";
import { buildCoverLetterData, missingValues } from "../../domain/letterData";
import { backToReview, confirmGate, gateMissing } from "../../domain/lifecycle";
import { MAX_PDF_BYTES } from "../../files/errors";
import { FileField } from "../FileField";
import { loadPdf, readPicked } from "../files";
import { focusOnMount, useReturnFocus } from "../focus";
import { errorMessage, letterFormatter, useMessages } from "../i18n";
import { pdfAvailability } from "../isolation";
import { Link } from "../router";
import { useApp, useSnapshot, useTask } from "../state";
import { newId, nowIso, todayIso } from "../time";
import { ownTemplateHashes, useTemplateDrift } from "./letterSources";

function replaceLead(leads: readonly Lead[], next: Lead) {
  return leads.map((lead) => (lead.id === next.id ? next : lead));
}

export function GateStep({ lead }: { lead: Lead }) {
  const m = useMessages();
  const snapshot = useSnapshot();
  const { commit, busy, store } = useApp();
  const { running, run } = useTask();
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [missing, setMissing] = useState<readonly string[]>([]);
  const errorId = useId();
  const [askBack, setAskBack] = useState(false);
  const backFocus = useReturnFocus(askBack);
  const [askClear, setAskClear] = useState(false);
  const clearFocus = useReturnFocus(askClear);
  const coverInfo = useRef<HTMLDivElement>(null);
  // Releasing or going back swaps the whole view; the clicked button is
  // gone, so focus moves to the heading of the new view (FR-047).
  const heading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs after the status change re-rendered the view
  useEffect(() => {
    if (!focusHeading.current) return;
    focusHeading.current = false;
    heading.current?.focus();
  }, [lead.status]);
  const checkId = useId();
  const cv = findCvDocument(snapshot.documents);
  const [availability] = useState(pdfAvailability);
  const canConvert = availability !== "unsupported";
  const drift = useTemplateDrift(lead);
  // Own templates generate the documents an upload does not cover (003
  // FR-014, FR-015); the demo templates never do.
  const ownCover = snapshot.templates.coverLetter;
  const ownCv = snapshot.templates.cv;
  const project = snapshot.projects.find((p) => p.id === lead.projectId);
  const coverGaps = ownCover
    ? missingValues(
        ownCover.tags,
        buildCoverLetterData(
          snapshot.profile,
          project,
          lead,
          todayIso(),
          letterFormatter(m),
        ),
      )
    : [];
  const coverTemplateReady =
    Boolean(ownCover) && coverGaps.length === 0 && canConvert;
  const cvFromTemplate = !cv && Boolean(ownCv) && canConvert;
  // Template copy and "Erzeugte Fassung verwenden" only where this browser
  // can actually generate; otherwise the upload is required (FR-020).
  const coverGenerates = Boolean(ownCover) && canConvert;
  const cvPresent = Boolean(cv) || cvFromTemplate;
  const toCoverLetter = {
    name: "lead" as const,
    projectId: lead.projectId,
    leadId: lead.id,
    step: "anschreiben" as const,
  };
  const toPackage = {
    name: "lead" as const,
    projectId: lead.projectId,
    leadId: lead.id,
    step: "paket" as const,
  };

  async function upload(file: File) {
    const checked = await run(async () => {
      const bytes = await readPicked(file, MAX_PDF_BYTES);
      const { inspectPdf } = await loadPdf();
      return { bytes, info: await inspectPdf(bytes) };
    });
    if (!checked) return;
    const next = setCoverLetterPdf(
      lead,
      {
        fileId: newId(),
        fileName: file.name.slice(0, 200) || m.gate.defaultFileName,
        size: checked.bytes.byteLength,
        pageCount: checked.info.pageCount,
        uploadedAt: nowIso(),
      },
      nowIso(),
    );
    await commit(
      (store) => store.saveLeadFile(next, checked.bytes),
      (s) => ({ ...s, leads: replaceLead(s.leads, next) }),
      m.gate.coverSaved,
    );
  }

  /** Back to the generated letter; storage deletes the uploaded file (003 FR-019). */
  async function switchToGenerated() {
    const next = clearCoverLetterPdf(lead, nowIso());
    const ok = await commit(
      (store) => store.saveLeads([next]),
      (s) => ({ ...s, leads: replaceLead(s.leads, next) }),
      m.gate.clearDone,
    );
    // The opening button is gone; focus the cover letter line that now says
    // where the letter comes from (FR-047).
    if (ok) {
      setAskClear(false);
      coverInfo.current?.focus();
    }
  }

  async function release() {
    setError("");
    const input = {
      coverTemplateReady,
      cvPresent,
      confirmed,
      templateHashes: {},
    };
    const gaps = gateMissing(lead, input);
    const labels = [
      gaps.coverLetter &&
        (coverGenerates ? m.gate.missingCoverOrTemplate : m.gate.missingCover),
      gaps.cv && m.gate.missingCv,
      gaps.confirmation && m.gate.missingConfirmation,
    ].filter((label): label is string => Boolean(label));
    setMissing(labels);
    if (labels.length > 0) {
      setError(m.gate.incomplete);
      return;
    }
    // Record the templates the package will generate from (003 FR-016).
    const generated: TemplateKind[] = [];
    if (!lead.coverLetterPdf) generated.push("coverLetter");
    if (cvFromTemplate) generated.push("cv");
    const templateHashes = await run(() =>
      ownTemplateHashes(generated, snapshot, store),
    );
    if (!templateHashes) return;
    let next: Lead;
    try {
      next = confirmGate(lead, { ...input, templateHashes }, newId(), nowIso());
    } catch (cause) {
      setError(errorMessage(cause, m));
      return;
    }
    // Set before the commit: the new status may render before it returns.
    focusHeading.current = true;
    const ok = await commit(
      (store) => store.saveLeads([next]),
      (s) => ({ ...s, leads: replaceLead(s.leads, next) }),
      m.gate.released,
    );
    if (!ok) focusHeading.current = false;
  }

  async function back() {
    const next = backToReview(lead, nowIso());
    focusHeading.current = true;
    const ok = await commit(
      (store) => store.saveLeads([next]),
      (s) => ({ ...s, leads: replaceLead(s.leads, next) }),
      m.gate.backDone,
    );
    if (ok) {
      setAskBack(false);
      setConfirmed(false);
    } else {
      focusHeading.current = false;
    }
  }

  if (lead.status !== "review") {
    return (
      <>
        <h1 ref={heading} tabIndex={-1}>
          {m.gate.heading}
        </h1>
        <section className="card">
          <p>{m.gate.releasedNotice}</p>
          {lead.coverLetterPdf ? (
            <p>
              {m.gate.coverCurrent(
                lead.coverLetterPdf.fileName,
                m.format.pages(lead.coverLetterPdf.pageCount),
                m.format.bytes(lead.coverLetterPdf.size),
              )}{" "}
              {m.gate.uploadFixedDate}
            </p>
          ) : ownCover ? (
            <p>{m.gate.coverFromTemplate}</p>
          ) : (
            <p className="warning">{m.gate.releasedCoverGone}</p>
          )}
          {cv ? (
            <p>
              {m.gate.cvPresent(cv.fileName, m.format.pages(cv.pageCount))}{" "}
              {m.gate.uploadFixedDate}
            </p>
          ) : (
            ownCv && <p>{m.gate.cvFromTemplate}</p>
          )}
          {drift.length > 0 && (
            <p className="warning">
              {m.gate.templateChanged(drift.map((k) => m.templates.kinds[k]))}
            </p>
          )}
          <p>
            <Link to={toPackage} className="button">
              {m.gate.toPackage}
            </Link>
          </p>
          {lead.status === "ready" &&
            (askBack ? (
              <div className="confirm" role="alert">
                <p>
                  {lead.coverLetterPdf
                    ? m.gate.backPrompt
                    : m.gate.backPromptGenerated}
                </p>
                <div className="actions">
                  <button
                    type="button"
                    className="danger"
                    disabled={busy}
                    onClick={() => void back()}
                  >
                    {m.gate.backConfirm}
                  </button>
                  <button
                    type="button"
                    className="secondary"
                    ref={focusOnMount}
                    onClick={() => {
                      backFocus.returnFocus();
                      setAskBack(false);
                    }}
                  >
                    {m.common.cancel}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="secondary"
                disabled={busy}
                ref={backFocus.opener}
                onClick={() => setAskBack(true)}
              >
                {m.gate.backToReview}
              </button>
            ))}
        </section>
      </>
    );
  }

  return (
    <>
      <h1 ref={heading} tabIndex={-1}>
        {m.gate.heading}
      </h1>
      <p>{coverGenerates ? m.gate.introTemplate : m.gate.intro}</p>
      <section className="card">
        <div ref={coverInfo} tabIndex={-1}>
          {lead.coverLetterPdf ? (
            <>
              <p>
                {m.gate.coverCurrent(
                  lead.coverLetterPdf.fileName,
                  m.format.pages(lead.coverLetterPdf.pageCount),
                  m.format.bytes(lead.coverLetterPdf.size),
                )}
                {ownCover && <> {m.gate.uploadWins}</>}
              </p>
              {ownCover &&
                (askClear ? (
                  <div className="confirm" role="alert">
                    <p>{m.gate.clearPrompt}</p>
                    <div className="actions">
                      <button
                        type="button"
                        className="danger"
                        disabled={busy}
                        onClick={() => void switchToGenerated()}
                      >
                        {m.gate.clearConfirm}
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        ref={focusOnMount}
                        onClick={() => {
                          clearFocus.returnFocus();
                          setAskClear(false);
                        }}
                      >
                        {m.common.cancel}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="actions">
                    <button
                      type="button"
                      className="secondary"
                      disabled={busy || running}
                      ref={clearFocus.opener}
                      onClick={() => setAskClear(true)}
                    >
                      {m.gate.clearStart}
                    </button>
                  </div>
                ))}
            </>
          ) : coverTemplateReady ? (
            <p>{m.gate.coverFromTemplate}</p>
          ) : !ownCover ? (
            <p>{m.gate.coverMissing}</p>
          ) : !canConvert ? (
            <p className="warning">{m.gate.coverNoEngine}</p>
          ) : (
            <div className="warning">
              <p>{m.gate.coverTemplateGaps}</p>
              <ul className="tag-list">
                {coverGaps.map((name) => (
                  <li key={name}>
                    <code>{`{${name}}`}</code>
                  </li>
                ))}
              </ul>
              <p>
                <Link to={toCoverLetter}>{m.gate.toCoverLetter}</Link>
              </p>
            </div>
          )}
        </div>
        <FileField
          label={m.gate.coverUpload}
          hint={
            coverGenerates
              ? `${m.gate.uploadOptional} ${m.fileLimits.pdf}`
              : m.fileLimits.pdf
          }
          accept=".pdf,application/pdf"
          disabled={busy || running}
          onFile={(file) => void upload(file)}
        />
        {cv ? (
          <p>
            {m.gate.cvPresent(cv.fileName, m.format.pages(cv.pageCount))}
            {ownCv && canConvert && <> {m.gate.uploadWins}</>}
          </p>
        ) : cvFromTemplate ? (
          <p>{m.gate.cvFromTemplate}</p>
        ) : (
          <p className="warning">
            {ownCv ? m.gate.cvNoEngine : m.gate.cvMissing}{" "}
            <Link to={{ name: "setup", step: "lebenslauf" }}>
              {m.gate.toCv}
            </Link>
          </p>
        )}
        <div className="check-field">
          <input
            id={checkId}
            type="checkbox"
            checked={confirmed}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) => setConfirmed(event.target.checked)}
          />
          <label htmlFor={checkId}>{m.gate.confirmLabel}</label>
        </div>
        {error && (
          <div id={errorId} role="alert" className="field-error">
            <p>{error}</p>
            {missing.length > 0 && (
              <ul>
                {missing.map((label) => (
                  <li key={label}>{label}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        <button
          type="button"
          disabled={busy || running}
          onClick={() => void release()}
        >
          {m.gate.release}
        </button>
      </section>
    </>
  );
}
