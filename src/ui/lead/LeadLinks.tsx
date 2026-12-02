import { useEffect, useId, useRef, useState } from "react";
import {
  LEAD_LIMITS,
  type Lead,
  type LeadLinkField,
  leadLinkIssues,
} from "../../domain/lead";
import { isHttpUrl } from "../../domain/profile";
import { useMessages } from "../i18n";
import { useApp } from "../state";
import {
  draftFromForm,
  formFromLead,
  type LeadForm,
  type SourceRow,
} from "./leadForm";
import {
  type EditIssue,
  EditorForm,
  useEditor,
  useReviewEdit,
} from "./reviewEdit";

// "Links" block at the top of the lead (FR-050; 005 FR-002, FR-003): one row
// per link, each opens in a new tab and, in review, edits on its own.

const FIXED: readonly LeadLinkField[] = [
  "sourceUrl",
  "originalPostingUrl",
  "portalUrl",
  "companyWebsite",
];

/** The first link problem of one field or source after applying `patch`. */
function useLinkIssue(lead: Lead) {
  const t = useMessages().review.links;
  return (
    patch: Partial<LeadForm>,
    field: LeadLinkField | number,
  ): EditIssue | undefined => {
    const draft = draftFromForm({ ...formFromLead(lead), ...patch });
    const sources = draft.sources ?? [];
    const edited = typeof field === "number" ? sources[field]?.url : undefined;
    const issue = leadLinkIssues(draft).find((candidate) => {
      if (typeof field !== "number") return candidate.field === field;
      if (typeof candidate.field !== "object") return false;
      if (candidate.field.source === field) return true;
      // A duplicate is reported on the later row; it concerns this one too.
      return (
        candidate.code === "link-duplicate" &&
        sources[candidate.field.source]?.url === edited
      );
    });
    return issue ? { message: t.errors[issue.code] } : undefined;
  };
}

function ExternalLink({
  url,
  text,
  describedBy,
}: {
  url: string;
  text: string;
  describedBy?: string | undefined;
}) {
  const t = useMessages().review.links;
  if (!isHttpUrl(url)) {
    return (
      <span className="link-value">
        <span className="url">{url}</span>{" "}
        <span className="field-error">{t.notLink}</span>
      </span>
    );
  }
  return (
    <a
      className="link-value"
      aria-describedby={describedBy}
      title={url}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
    >
      {text}
      <span className="visually-hidden"> {t.newTab}</span>
    </a>
  );
}

function UrlField({
  id,
  label,
  value,
  issueId,
  invalid,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  issueId: string;
  invalid: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="url"
        inputMode="url"
        value={value}
        maxLength={LEAD_LIMITS.url}
        placeholder="https://"
        aria-invalid={invalid ? true : undefined}
        aria-describedby={invalid ? issueId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function FixedRow({
  lead,
  field,
  label,
}: {
  lead: Lead;
  field: LeadLinkField;
  label: string;
}) {
  const m = useMessages();
  const edit = useReviewEdit();
  const id = useId();
  const linkIssue = useLinkIssue(lead);
  const value = formFromLead(lead)[field].trim();
  const editor = useEditor<{ url: string }>({
    initial: () => ({ url: formFromLead(lead)[field] }),
    toPatch: ({ url }) => ({ [field]: url }),
    validate: ({ url }) => linkIssue({ [field]: url }, field),
  });
  if (!value && !edit) return null;
  if (editor.open) {
    return (
      <li className="link-row editing">
        <EditorForm editor={editor} label={m.review.editSection(label)}>
          <UrlField
            id={id}
            label={label}
            value={editor.values.url}
            issueId={editor.issueId}
            invalid={editor.issue !== undefined}
            onChange={(url) => editor.set({ url })}
          />
        </EditorForm>
      </li>
    );
  }
  return (
    <li className="link-row">
      <span className="link-label" id={`${id}-label`}>
        {label}
      </span>
      {value && (
        <ExternalLink url={value} text={value} describedBy={`${id}-label`} />
      )}
      {edit && (
        <button
          type="button"
          className="text-button"
          ref={editor.opener}
          aria-label={
            value ? m.review.editSection(label) : m.review.addTo(label)
          }
          onClick={editor.start}
        >
          {value ? m.review.edit : m.review.add}
        </button>
      )}
    </li>
  );
}

function withSource(
  rows: readonly SourceRow[],
  index: number,
  row: SourceRow | undefined,
): SourceRow[] {
  const next = [...rows];
  if (row) next[index] = row;
  else next.splice(index, 1);
  return next;
}

function SourceEditor({
  lead,
  index,
  editor,
  onRemove,
}: {
  lead: Lead;
  index: number;
  editor: ReturnType<typeof useSourceEditor>;
  onRemove?: (() => void) | undefined;
}) {
  const m = useMessages();
  const t = m.review.links;
  const { busy } = useApp();
  const id = useId();
  const n = index + 1;
  const [confirming, setConfirming] = useState(false);
  const removeButton = useRef<HTMLButtonElement>(null);
  const confirmButton = useRef<HTMLButtonElement>(null);
  const backToRemove = useRef(false);
  useEffect(() => {
    if (confirming) confirmButton.current?.focus();
    else if (backToRemove.current) {
      backToRemove.current = false;
      removeButton.current?.focus();
    }
  }, [confirming]);
  return (
    <EditorForm
      editor={editor}
      label={
        index < (lead.sources?.length ?? 0) ? t.editSource(n) : t.newSource
      }
    >
      <div className="field">
        <label htmlFor={`${id}-title`}>{t.sourceTitle(n)}</label>
        <input
          id={`${id}-title`}
          value={editor.values.title}
          maxLength={LEAD_LIMITS.sourceTitle}
          onChange={(event) => editor.set({ title: event.target.value })}
        />
      </div>
      <UrlField
        id={`${id}-url`}
        label={t.sourceRowUrl(n)}
        value={editor.values.url}
        issueId={editor.issueId}
        invalid={editor.issue !== undefined}
        onChange={(url) => editor.set({ url })}
      />
      {onRemove &&
        (confirming ? (
          <div className="confirm">
            <p>{t.removePrompt(n)}</p>
            <div className="actions compact">
              <button
                type="button"
                className="danger small"
                ref={confirmButton}
                disabled={busy}
                onClick={onRemove}
              >
                {t.removeConfirm}
              </button>
              <button
                type="button"
                className="secondary small"
                onClick={() => {
                  backToRemove.current = true;
                  setConfirming(false);
                }}
              >
                {m.common.cancel}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="secondary small"
            ref={removeButton}
            aria-label={t.removeSource(n)}
            disabled={busy}
            onClick={() => setConfirming(true)}
          >
            {t.remove}
          </button>
        ))}
    </EditorForm>
  );
}

function useSourceEditor(lead: Lead, index: number, onClosed?: () => boolean) {
  const linkIssue = useLinkIssue(lead);
  const t = useMessages().review.links;
  const rows = () => formFromLead(lead).sources;
  return useEditor<{ title: string; url: string }>({
    initial: () => {
      const row = rows()[index];
      return { title: row?.title ?? "", url: row?.url ?? "" };
    },
    toPatch: ({ title, url }) => ({
      sources: withSource(rows(), index, { key: `row-${index}`, title, url }),
    }),
    validate: ({ title, url }) => {
      if (!title.trim() && !url.trim()) {
        return { message: t.errors["link-invalid"] };
      }
      return linkIssue(
        {
          sources: withSource(rows(), index, {
            key: `row-${index}`,
            title,
            url,
          }),
        },
        index,
      );
    },
    onClosed,
  });
}

function SourceItem({
  lead,
  index,
  onRemove,
}: {
  lead: Lead;
  index: number;
  onRemove: (index: number) => Promise<boolean>;
}) {
  const m = useMessages();
  const t = m.review.links;
  const edit = useReviewEdit();
  const editor = useSourceEditor(lead, index);
  const source = lead.sources?.[index];
  if (!source) return null;
  const n = index + 1;
  if (editor.open) {
    return (
      <li className="link-row editing">
        <SourceEditor
          lead={lead}
          index={index}
          editor={editor}
          onRemove={() =>
            void onRemove(index).then((removed) => {
              if (removed) editor.dismiss();
            })
          }
        />
      </li>
    );
  }
  return (
    <li className="link-row source">
      <ExternalLink url={source.url} text={source.title || source.url} />
      {edit && (
        <button
          type="button"
          className="text-button"
          ref={editor.opener}
          aria-label={t.editSource(n)}
          onClick={editor.start}
        >
          {m.review.edit}
        </button>
      )}
    </li>
  );
}

function NewSource({ lead, onDone }: { lead: Lead; onDone: () => void }) {
  const index = lead.sources?.length ?? 0;
  const editor = useSourceEditor(lead, index, () => {
    onDone();
    return true;
  });
  const start = useRef(editor.start);
  useEffect(() => start.current(), []);
  if (!editor.open) return null;
  return (
    <li className="link-row editing">
      <SourceEditor lead={lead} index={index} editor={editor} />
    </li>
  );
}

/** The URL, plus its occurrence for (legacy) duplicates. */
function sourceKey(
  sources: readonly { url: string }[],
  index: number,
  url: string,
): string {
  const before = sources.slice(0, index).filter((s) => s.url === url).length;
  return `${url}#${before}`;
}

export function LeadLinks({ lead }: { lead: Lead }) {
  const m = useMessages();
  const t = m.review.links;
  const edit = useReviewEdit();
  const idBase = useId();
  const headingId = `${idBase}-heading`;
  const sourcesId = `${idBase}-sources`;
  const addButton = useRef<HTMLButtonElement>(null);
  const sourcesHeading = useRef<HTMLHeadingElement>(null);
  const [adding, setAdding] = useState(false);
  const [focusAdd, setFocusAdd] = useState(false);
  const sources = lead.sources ?? [];
  const full = sources.length >= LEAD_LIMITS.sources;

  const labels: Record<LeadLinkField, string> = {
    sourceUrl: t.sourceUrl,
    originalPostingUrl: t.originalPostingUrl,
    portalUrl: t.portalUrl,
    companyWebsite: t.companyWebsite,
  };

  // After adding, cancelling or removing a source, focus goes to "Quelle
  // hinzufügen", or to the sources heading when the list is full.
  useEffect(() => {
    if (!focusAdd || adding) return;
    setFocusAdd(false);
    const add = addButton.current;
    (add && !add.disabled ? add : sourcesHeading.current)?.focus();
  }, [focusAdd, adding]);

  async function remove(index: number): Promise<boolean> {
    if (!edit) return false;
    const rows = withSource(formFromLead(lead).sources, index, undefined);
    const saved = (await edit.save({ sources: rows })) === "saved";
    if (saved) setFocusAdd(true);
    return saved;
  }

  const fixedShown = FIXED.some((field) => formFromLead(lead)[field].trim());
  if (!edit && !fixedShown && sources.length === 0) {
    return (
      <section
        className="review-section links-section"
        aria-labelledby={headingId}
      >
        <h2 id={headingId}>{t.heading}</h2>
        <p className="hint">{t.none}</p>
      </section>
    );
  }

  return (
    <section
      className="review-section links-section"
      aria-labelledby={headingId}
    >
      <h2 id={headingId}>{t.heading}</h2>
      <ul className="link-list">
        {FIXED.map((field) => (
          <FixedRow
            key={field}
            lead={lead}
            field={field}
            label={labels[field]}
          />
        ))}
      </ul>
      {(edit || sources.length > 0) && (
        <>
          <h3 id={sourcesId} ref={sourcesHeading} tabIndex={-1}>
            {t.sourcesHeading}
          </h3>
          {sources.length === 0 && !adding && (
            <p className="hint">{t.noSources}</p>
          )}
          <ol className="link-list sources" aria-labelledby={sourcesId}>
            {sources.map((source, index) => (
              <SourceItem
                // An open editor stays with its source when another row is
                // removed; its index is read at save time (005 review B1).
                key={sourceKey(sources, index, source.url)}
                lead={lead}
                index={index}
                onRemove={remove}
              />
            ))}
            {adding && (
              <NewSource
                lead={lead}
                onDone={() => {
                  setFocusAdd(true);
                  setAdding(false);
                }}
              />
            )}
          </ol>
          {edit && !adding && (
            <div className="actions">
              <button
                type="button"
                className="secondary small"
                ref={addButton}
                disabled={full}
                aria-describedby={`${idBase}-sources-hint`}
                onClick={() => setAdding(true)}
              >
                {t.addSource}
              </button>
              <p id={`${idBase}-sources-hint`} className="hint">
                {full
                  ? t.sourcesFull(LEAD_LIMITS.sources)
                  : t.sourcesHint(LEAD_LIMITS.sources)}
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
