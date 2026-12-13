import { useEffect, useId, useRef, useState } from "react";
import {
  documentSource,
  findCvDocument,
  type TemplateKind,
} from "../../domain/documents";
import {
  clearCoverLetterPdf,
  type Lead,
  setCoverLetterPdf,
} from "../../domain/lead";
import { buildCoverLetterData, missingValues } from "../../domain/letterData";
import { backToReview, confirmGate, gateMissing } from "../../domain/lifecycle";
import { placeholderSource } from "../../domain/placeholders";
import { MAX_PDF_BYTES } from "../../files/errors";
import { FileField } from "../FileField";
import {
  activeTemplateBytes,
  activeTemplateTags,
  loadPdf,
  readPicked,
} from "../files";
import { focusOnMount, revealOnMount, useReturnFocus } from "../focus";
import { errorMessage, letterFormatter, useMessages } from "../i18n";
import { pdfAvailability } from "../isolation";
import { Link, type Route } from "../router";
import { useApp, useSnapshot, useTask } from "../state";
import { newId, nowIso, todayIso } from "../time";
import {
  activeTemplateHashes,
  driftMessages,
  useActiveTags,
  useTemplateDrift,
} from "./letterSources";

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
  // The active template (own, else demo) generates every document without
  // an upload (003 FR-014, FR-015 as changed by 008 FR-017, FR-018).
  const ownCover = snapshot.templates.coverLetter;
  const ownCv = snapshot.templates.cv;
  const coverSource = documentSource({
    uploaded: Boolean(lead.coverLetterPdf),
    ownTemplate: Boolean(ownCover),
    canGenerate: canConvert,
  });
  const cvSource = documentSource({
    uploaded: Boolean(cv),
    ownTemplate: Boolean(ownCv),
    canGenerate: canConvert,
  });
  const coverTags = useActiveTags("coverLetter");
  const project = snapshot.projects.find((p) => p.id === lead.projectId);
  const coverGaps = coverTags
    ? missingValues(
        coverTags,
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
    canConvert && coverTags !== undefined && coverGaps.length === 0;
  const cvFromTemplate = cvSource === "own" || cvSource === "demo";
  // Template copy and "Erzeugte Fassung verwenden" only where this browser
  // can actually generate; otherwise the upload is required (FR-020).
  const coverGenerates = canConvert;
  const cvPresent = cvSource !== "none";
  const toTemplates: Route = { name: "setup", step: "vorlagen" };
  // The demo CV holds example text; it may be used, but not unnoticed (008 FR-019).
  const demoCvNotice = cvSource === "demo" && (
    <p className="warning">
      {m.gate.demoCv} <Link to={toTemplates}>{m.gate.toTemplates}</Link>
    </p>
  );
  const coverTemplateLine =
    coverSource === "demo" ? m.gate.coverFromDemo : m.gate.coverFromTemplate;
  const cvTemplateLine =
    cvSource === "demo" ? m.gate.cvFromDemo : m.gate.cvFromTemplate;
  const toReview = {
    name: "lead" as const,
    projectId: lead.projectId,
    leadId: lead.id,
    step: "pruefen" as const,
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
    // The demo's tags load lazily; check them here instead of refusing a
    // release while they load or after a failed load (review finding 1).
    let ready = coverTemplateReady;
    if (!lead.coverLetterPdf && canConvert && coverTags === undefined) {
      const tags = await run(async () =>
        activeTemplateTags(
          "coverLetter",
          await activeTemplateBytes("coverLetter", snapshot, store, m),
        ),
      );
      if (!tags) return;
      ready =
        missingValues(
          tags,
          buildCoverLetterData(
            snapshot.profile,
            project,
            lead,
            todayIso(),
            letterFormatter(m),
          ),
        ).length === 0;
    }
    const input = {
      coverTemplateReady: ready,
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
      activeTemplateHashes(generated, snapshot, store, m),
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
          ) : coverSource === "none" ? (
            <p className="warning">{m.gate.releasedCoverNoEngine}</p>
          ) : (
            <p>{coverTemplateLine}</p>
          )}
          {cv ? (
            <p>
              {m.gate.cvPresent(cv.fileName, m.format.pages(cv.pageCount))}{" "}
              {m.gate.uploadFixedDate}
            </p>
          ) : (
            <p className={cvFromTemplate ? undefined : "warning"}>
              {cvFromTemplate ? cvTemplateLine : m.gate.releasedCvNoEngine}
            </p>
          )}
          {demoCvNotice}
          {driftMessages(drift, m).map((text) => (
            <p key={text} className="warning">
              {text}
            </p>
          ))}
          <p>
            <Link to={toPackage} className="button">
              {m.gate.toPackage}
            </Link>
          </p>
          {lead.status === "ready" &&
            (askBack ? (
              <div className="confirm" role="alert" ref={revealOnMount}>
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
                {coverGenerates && <> {m.gate.uploadWins}</>}
              </p>
              {coverGenerates &&
                (askClear ? (
                  <div className="confirm" role="alert" ref={revealOnMount}>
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
          ) : !canConvert ? (
            <p className="warning">{m.gate.coverNoEngine}</p>
          ) : coverTags === undefined || coverTemplateReady ? (
            <p>{coverTemplateLine}</p>
          ) : (
            <div className="warning">
              <p>
                {coverSource === "demo"
                  ? m.gate.coverDemoGaps
                  : m.gate.coverTemplateGaps}
              </p>
              {/* Plain words first: demo users never saw a placeholder (UX review S1). */}
              <ul>
                {coverGaps.map((name) => (
                  <li key={name}>
                    {m.placeholderHelp.entries[name]?.[0] ?? name}{" "}
                    <code>{`{${name}}`}</code>
                  </li>
                ))}
              </ul>
              <p>
                {coverGaps.some((n) => placeholderSource(n) !== "profile") && (
                  <Link to={toReview}>{m.gate.gapToLead}</Link>
                )}{" "}
                {coverGaps.some((n) => placeholderSource(n) === "profile") && (
                  <Link to={{ name: "setup", step: "profil" }}>
                    {m.gate.gapToProfile}
                  </Link>
                )}
              </p>
            </div>
          )}
        </div>
        <FileField
          label={
            coverGenerates ? m.gate.coverUploadOptional : m.gate.coverUpload
          }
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
            {canConvert && <> {m.gate.uploadWins}</>}
          </p>
        ) : cvFromTemplate ? (
          <p>{cvTemplateLine}</p>
        ) : (
          <p className="warning">
            {m.gate.cvNoEngine}{" "}
            <Link to={{ name: "setup", step: "lebenslauf" }}>
              {m.gate.toCv}
            </Link>
          </p>
        )}
        {demoCvNotice}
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
