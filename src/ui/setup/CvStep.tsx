import { useEffect, useRef, useState } from "react";
import {
  type DocumentRecord,
  documentSource,
  findCvDocument,
} from "../../domain/documents";
import { datedName } from "../../domain/fileNames";
import { buildCvData, missingValues } from "../../domain/letterData";
import { splitMissing } from "../../domain/placeholders";
import { MAX_PDF_BYTES } from "../../files/errors";
import { DOCX_MIME } from "../../files/mime";
import { downloadBytes } from "../download";
import { FileField } from "../FileField";
import {
  activeTemplateBytes,
  activeTemplateTags,
  loadDocx,
  loadPdf,
  readPicked,
} from "../files";
import { focusOnMount, revealOnMount, useReturnFocus } from "../focus";
import { errorMessage, letterFormatter, useMessages } from "../i18n";
import { pdfAvailability } from "../isolation";
import { PdfButton } from "../PdfButton";
import { Link } from "../router";
import { useApp, useSnapshot, useTask } from "../state";
import { newId, nowIso, todayIso } from "../time";

export function CvStep() {
  const m = useMessages();
  const snapshot = useSnapshot();
  const { commit, busy, store } = useApp();
  const { running, run } = useTask();
  const [missing, setMissing] = useState<readonly string[]>([]);
  const [askDelete, setAskDelete] = useState(false);
  const [fileError, setFileError] = useState("");
  const deleteFocus = useReturnFocus(askDelete);
  const uploadInput = useRef<HTMLInputElement>(null);
  const cv = findCvDocument(snapshot.documents);
  // What the package uses without an upload: own template, demo template, or
  // nothing in a browser that cannot generate PDFs. An upload always wins
  // (003 FR-015, FR-018 as changed by 008 FR-017).
  const fallback = documentSource({
    uploaded: false,
    ownTemplate: Boolean(snapshot.templates.cv),
    canGenerate: pdfAvailability() !== "unsupported",
  });
  const { profile } = snapshot;

  // biome-ignore lint/correctness/useExhaustiveDependencies: recompute when the template or profile changes
  useEffect(() => {
    let cancelled = false;
    void run(async () => {
      const bytes = await activeTemplateBytes("cv", snapshot, store, m);
      const tags = await activeTemplateTags("cv", bytes);
      const found = missingValues(
        tags,
        buildCvData(profile, letterFormatter(m), todayIso()),
      );
      if (!cancelled) setMissing(found);
    });
    return () => {
      cancelled = true;
    };
  }, [profile, snapshot.templates.cv, store, m]);

  async function filledDocx() {
    const bytes = await activeTemplateBytes("cv", snapshot, store, m);
    const { renderTemplate } = await loadDocx();
    return renderTemplate(
      bytes,
      buildCvData(profile, letterFormatter(m), todayIso()),
    );
  }
  const fileName = (extension: "docx" | "pdf") =>
    datedName(
      todayIso(),
      [
        profile?.firstName ?? "",
        profile?.lastName ?? "",
        m.letter.fileWords.cv,
      ],
      extension,
    );

  async function download() {
    await run(async () => {
      downloadBytes(await filledDocx(), fileName("docx"), DOCX_MIME);
    });
  }

  async function upload(file: File) {
    setFileError("");
    // A file that cannot be read is reported below the picker, not in the
    // page banner out of view (008 C3 review S1); loading the PDF module
    // and saving stay with the banner.
    const checked = await run(async () => {
      const { inspectPdf } = await loadPdf();
      try {
        const bytes = await readPicked(file, MAX_PDF_BYTES);
        return { bytes, info: await inspectPdf(bytes) };
      } catch (cause) {
        setFileError(errorMessage(cause, m));
        return undefined;
      }
    });
    if (!checked) return;
    const record: DocumentRecord = {
      id: cv?.id ?? newId(),
      role: "cv",
      name: m.cv.defaultName,
      fileName: file.name.slice(0, 200) || `${m.cv.defaultName}.pdf`,
      tags: [],
      fileId: newId(),
      size: checked.bytes.byteLength,
      pageCount: checked.info.pageCount,
      uploadedAt: nowIso(),
    };
    await commit(
      (s) => s.saveDocument(record, checked.bytes),
      (s) => ({
        ...s,
        documents: [...s.documents.filter((d) => d.role !== "cv"), record],
      }),
      m.cv.uploaded,
    );
  }

  // Deleting the CV keeps releases; packages with the CV wait for a new
  // upload (FR-028, spec edge cases).
  const released = snapshot.leads.filter((l) => l.status !== "review").length;
  async function remove(id: string) {
    const done = await commit(
      (s) => s.deleteDocument(id, []),
      (s) => ({ ...s, documents: s.documents.filter((d) => d.id !== id) }),
      m.cv.deleted,
    );
    if (done) {
      setAskDelete(false);
      // Nothing to delete any more; the next step is a new upload.
      uploadInput.current?.focus();
    }
  }

  // Only empty required data needs a deliberate "anyway" (FR-025).
  const { required, optional } = splitMissing(missing);
  const tagList = (names: readonly string[]) => (
    <ul className="tag-list">
      {names.map((name) => (
        <li key={name}>
          <code>{`{${name}}`}</code>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      {/* The name follows the path: with an own template the PDF is optional (008 FR-013). */}
      <h1>{fallback === "own" ? m.cv.headingOwnTemplate : m.cv.heading}</h1>
      <p>
        {fallback === "own"
          ? m.cv.introOwnTemplate
          : fallback === "demo"
            ? m.cv.introDemo
            : m.cv.intro}
      </p>
      <section className="card">
        {required.length > 0 && (
          <div className="warning">
            <p>{m.cv.missingHeading}</p>
            {tagList(required)}
            <p className="hint">{m.cv.missingHint}</p>
            <p>
              <Link to={{ name: "setup", step: "profil" }}>
                {m.cv.toProfile}
              </Link>
            </p>
          </div>
        )}
        {optional.length > 0 && (
          <div className="info">
            <p>{m.cv.optionalHeading}</p>
            {tagList(optional)}
            <p className="hint">{m.cv.optionalHint}</p>
            {required.length === 0 && (
              <p>
                <Link to={{ name: "setup", step: "profil" }}>
                  {m.cv.toProfile}
                </Link>
              </p>
            )}
          </div>
        )}
        <div className="actions">
          <button
            type="button"
            className={required.length > 0 ? "secondary" : undefined}
            disabled={busy || running}
            onClick={() => void download()}
          >
            {required.length > 0 ? m.cv.downloadAnyway : m.cv.downloadFilled}
          </button>
        </div>
        <PdfButton
          docx={filledDocx}
          fileName={() => fileName("pdf")}
          anyway={required.length > 0}
          disabled={busy || running}
        />
        <p className="hint">{m.cv.pdfHowTo}</p>
      </section>
      <section className="card">
        <p>
          {cv
            ? m.cv.current(
                cv.fileName,
                m.format.pages(cv.pageCount),
                m.format.bytes(cv.size),
                m.format.timestamp(cv.uploadedAt),
              )
            : fallback === "own"
              ? m.cv.noneOwnTemplate
              : fallback === "demo"
                ? m.cv.noneDemo
                : m.cv.none}
        </p>
        {cv &&
          (askDelete ? (
            <div className="confirm" role="alert" ref={revealOnMount}>
              <p>
                {fallback === "own"
                  ? m.cv.deletePromptOwnTemplate
                  : fallback === "demo"
                    ? m.cv.deletePromptDemo
                    : m.cv.deletePrompt(released)}
              </p>
              <div className="actions">
                <button
                  type="button"
                  className="danger"
                  disabled={busy}
                  onClick={() => void remove(cv.id)}
                >
                  {m.cv.deleteConfirm}
                </button>
                <button
                  type="button"
                  className="secondary"
                  ref={focusOnMount}
                  onClick={() => {
                    deleteFocus.returnFocus();
                    setAskDelete(false);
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
                ref={deleteFocus.opener}
                onClick={() => setAskDelete(true)}
              >
                {m.cv.deleteStart}
              </button>
            </div>
          ))}
        {cv && <p className="warning">{m.cv.replaceWarning}</p>}
        <FileField
          label={m.cv.uploadLabel}
          hint={m.fileLimits.pdf}
          accept=".pdf,application/pdf"
          disabled={busy || running}
          inputRef={uploadInput}
          error={
            fileError ? <p className="field-error">{fileError}</p> : undefined
          }
          onFile={(file) => void upload(file)}
        />
      </section>
    </>
  );
}
