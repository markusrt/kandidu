import { useRef, useState } from "react";
import { TEMPLATE_KINDS, type TemplateKind } from "../../domain/documents";
import type { TemplateIssue } from "../../domain/placeholders";
import { MAX_DOCX_BYTES } from "../../files/errors";
import { DOCX_MIME } from "../../files/mime";
import { downloadBytes } from "../download";
import { FileField } from "../FileField";
import { loadDemo, loadDocx, readPicked } from "../files";
import { focusOnMount, revealOnMount } from "../focus";
import { errorMessage, type Messages, useMessages } from "../i18n";
import { Link } from "../router";
import { useApp, useSnapshot, useTask } from "../state";
import { newId, nowIso } from "../time";

export function issueText(issue: TemplateIssue, m: Messages): string {
  const tag = issue.tag ?? issue.context ?? m.templates.issueUnknownTag;
  return m.templates.issue[issue.code](tag);
}

export function TemplatesStep() {
  const m = useMessages();
  const snapshot = useSnapshot();
  // With an own template on every card nothing is open here: replacing is
  // rare, so moving on becomes the one main action (008 C3 S2, SC-004).
  const allOwn = TEMPLATE_KINDS.every((kind) => snapshot.templates[kind]);
  return (
    <>
      <h1>{m.templates.heading}</h1>
      <p>{m.templates.intro}</p>
      <p>{m.templates.benefit}</p>
      <p>
        <Link to={{ name: "placeholders" }}>{m.templates.helpLink}</Link>
      </p>
      {TEMPLATE_KINDS.map((kind) => (
        <TemplateCard key={kind} kind={kind} done={allOwn} />
      ))}
      <p>
        <Link
          to={{ name: "setup", step: "lebenslauf" }}
          className={allOwn ? "button" : "button secondary"}
        >
          {m.templates.next}
        </Link>
      </p>
    </>
  );
}

function TemplateCard({ kind, done }: { kind: TemplateKind; done: boolean }) {
  const m = useMessages();
  const snapshot = useSnapshot();
  const { commit, busy, announce, clearNotice, store } = useApp();
  const { running, run } = useTask();
  const [issues, setIssues] = useState<readonly TemplateIssue[]>([]);
  const [fileError, setFileError] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);
  // After the demo download, uploading is the next demo step (US3 AS1).
  const [downloaded, setDownloaded] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const removeButton = useRef<HTMLButtonElement>(null);

  function cancelRemove() {
    setConfirmRemove(false);
    // Runs after the button is back in the DOM.
    requestAnimationFrame(() => removeButton.current?.focus());
  }
  const record = snapshot.templates[kind];
  const kindLabel = m.templates.kinds[kind];
  const headingId = `template-${kind}`;

  async function downloadDemo() {
    await run(async () => {
      const { buildDemoTemplate } = await loadDemo();
      const bytes = buildDemoTemplate(
        kind === "cv" ? m.demo.cv : m.demo.coverLetter,
      );
      downloadBytes(bytes, m.templates.demoFileName(kindLabel), DOCX_MIME);
      setDownloaded(true);
    });
  }

  async function downloadOwn(fileId: string, fileName: string) {
    await run(async () => {
      downloadBytes(await store.readFile(fileId), fileName, DOCX_MIME);
    });
  }

  async function upload(file: File) {
    setIssues([]);
    setFileError("");
    announce(m.templates.checking);
    // A file that cannot be read is reported in the card, below the picker
    // the person just used, not in the page banner out of view (008 C3 S1).
    // Loading the DOCX module can fail too; that is no file problem and
    // stays with the page banner.
    const checked = await run(async () => {
      const { inspectTemplate } = await loadDocx();
      try {
        const bytes = await readPicked(file, MAX_DOCX_BYTES);
        return { bytes, result: inspectTemplate(bytes, kind) };
      } catch (cause) {
        clearNotice(); // "wird geprüft" is over
        setFileError(errorMessage(cause, m));
        return undefined;
      }
    });
    if (!checked) return;
    if (!checked.result.ok) {
      clearNotice();
      setIssues(checked.result.issues);
      return;
    }
    const firstOwn = !record;
    const next = {
      kind,
      fileName: file.name.slice(0, 200) || `${kindLabel}.docx`,
      fileId: newId(),
      size: checked.bytes.byteLength,
      uploadedAt: nowIso(),
      tags: [...checked.result.tags],
    };
    const ok = await commit(
      (store) => store.saveTemplate(next, checked.bytes),
      (s) => ({ ...s, templates: { ...s.templates, [kind]: next } }),
      m.templates.accepted,
    );
    // The demo steps make way for the own card: the picker that had focus is
    // gone, so focus moves to the card heading (like after removing).
    if (ok && firstOwn) heading.current?.focus();
  }

  async function remove() {
    const ok = await commit(
      (store) => store.deleteTemplate(kind),
      (s) => {
        const templates = { ...s.templates };
        delete templates[kind];
        return { ...s, templates };
      },
      m.templates.removed,
    );
    if (ok) {
      setConfirmRemove(false);
      setFileError("");
      setIssues([]);
      // The demo is active again; the remove button is gone.
      heading.current?.focus();
    }
  }

  const accept =
    ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  const uploadError = fileError ? (
    <p className="field-error">{fileError}</p>
  ) : (
    issues.length > 0 && (
      <div className="issues">
        <h3>{m.templates.rejectedHeading}</h3>
        <p>{m.templates.rejectedIntro}</p>
        <ul>
          {issues.map((issue) => (
            <li key={`${issue.code}-${issue.tag ?? ""}-${issue.context ?? ""}`}>
              {issueText(issue, m)}
              {issue.suggestion && (
                <> {m.templates.suggestion(issue.suggestion)}</>
              )}
              {issue.context && issue.context !== issue.tag && (
                <span className="hint">
                  {" "}
                  {m.templates.context(issue.context)}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    )
  );

  return (
    <section className="card template-card" aria-labelledby={headingId}>
      <h2 id={headingId} ref={heading} tabIndex={-1}>
        {kindLabel}
      </h2>
      <p className="template-state">
        {record ? (
          <>
            <strong>{m.templates.activeOwn}</strong>{" "}
            <span className="template-file">{record.fileName}</span>{" "}
            <span className="hint">
              {m.templates.uploadedAt(m.format.timestamp(record.uploadedAt))}
            </span>
          </>
        ) : (
          <strong>{m.templates.activeDemo}</strong>
        )}
      </p>
      {record ? (
        <>
          <FileField
            primary={!done}
            label={m.templates.replaceLabel(kindLabel)}
            hint={m.fileLimits.docx}
            accept={accept}
            disabled={busy || running}
            error={uploadError}
            onFile={(file) => void upload(file)}
          />
          <details className="template-tags">
            <summary>{m.templates.usedSummary(record.tags.length)}</summary>
            {record.tags.length === 0 ? (
              <p>{m.templates.noneUsed}</p>
            ) : (
              <ul className="tag-list">
                {record.tags.map((tag) => (
                  <li key={tag}>
                    <code>{`{${tag}}`}</code>
                  </li>
                ))}
              </ul>
            )}
          </details>
          {confirmRemove ? (
            <div className="confirm" role="alert" ref={revealOnMount}>
              <p>{m.templates.removePrompt}</p>
              <div className="actions">
                <button
                  type="button"
                  className="danger"
                  disabled={busy}
                  onClick={() => void remove()}
                >
                  {m.common.confirm}
                </button>
                <button
                  type="button"
                  className="secondary"
                  ref={focusOnMount}
                  onClick={cancelRemove}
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
                disabled={running}
                onClick={() => void downloadOwn(record.fileId, record.fileName)}
              >
                {m.templates.downloadOwn}
              </button>
              <button
                type="button"
                className="secondary"
                disabled={running}
                onClick={() => void downloadDemo()}
              >
                {m.templates.downloadDemo}
              </button>
              <button
                type="button"
                className="secondary"
                disabled={busy}
                ref={removeButton}
                onClick={() => setConfirmRemove(true)}
              >
                {m.templates.removeOwn}
              </button>
            </div>
          )}
        </>
      ) : (
        <ol className="template-steps">
          <li aria-current={downloaded ? undefined : "step"}>
            <button
              type="button"
              className={downloaded ? "secondary" : undefined}
              disabled={running}
              onClick={() => void downloadDemo()}
            >
              {m.templates.downloadDemo}
            </button>
          </li>
          <li>{m.templates.adjustStep}</li>
          <li aria-current={downloaded ? "step" : undefined}>
            <FileField
              primary={downloaded}
              label={m.templates.uploadLabel(kindLabel)}
              hint={m.fileLimits.docx}
              accept={accept}
              disabled={busy || running}
              error={uploadError}
              onFile={(file) => void upload(file)}
            />
          </li>
        </ol>
      )}
    </section>
  );
}
