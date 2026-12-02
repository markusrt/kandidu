import {
  createContext,
  type FormEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { type Lead, LeadError, reviseLead } from "../../domain/lead";
import { useMessages } from "../i18n";
import { useApp } from "../state";
import { nowIso } from "../time";
import { useUnsavedGuard } from "../unsaved";
import { draftFromForm, formFromLead, type LeadForm } from "./leadForm";

// 005: the review shows a lead for reading; a section or link row opens for
// editing only inside a ReviewEditProvider (lead in review). Without one,
// every section is read-only, e.g. a released lead or 006 "Vorbereitung".

export type SaveResult = "saved" | "invalid" | "failed";

interface ReviewEdit {
  readonly lead: Lead;
  /** Saves these form keys on top of the stored lead; other keys stay. */
  save(patch: Partial<LeadForm>): Promise<SaveResult>;
  setDirty(key: string, dirty: boolean): void;
}

const ReviewEditContext = createContext<ReviewEdit | undefined>(undefined);

export function useReviewEdit(): ReviewEdit | undefined {
  return useContext(ReviewEditContext);
}

function revise(lead: Lead, patch: Partial<LeadForm>, now: string): Lead {
  const form = { ...formFromLead(lead), ...patch };
  return reviseLead(
    lead,
    draftFromForm(form),
    {
      salutationOverride: form.salutationOverride,
      letterPosition: form.letterPosition,
    },
    now,
  );
}

export function ReviewEditProvider({
  lead,
  children,
}: {
  lead: Lead;
  children: ReactNode;
}) {
  const m = useMessages();
  const { commit } = useApp();
  const [dirtyKeys, setDirtyKeys] = useState<ReadonlySet<string>>(new Set());
  useUnsavedGuard(dirtyKeys.size > 0, m.common.unsavedConfirm);

  const setDirty = useCallback((key: string, dirty: boolean) => {
    setDirtyKeys((current) => {
      if (current.has(key) === dirty) return current;
      const next = new Set(current);
      if (dirty) next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);

  const save = useCallback(
    async (patch: Partial<LeadForm>): Promise<SaveResult> => {
      const now = nowIso();
      try {
        revise(lead, patch, now);
      } catch (cause) {
        if (cause instanceof LeadError) return "invalid";
        throw cause;
      }
      // Applied to the lead as the queued write sees it, so two sections
      // saved in quick succession keep each other's changes.
      const apply = (leads: readonly Lead[]) =>
        leads.map((l) => (l.id === lead.id ? revise(l, patch, now) : l));
      const ok = await commit(
        (store, snapshot) =>
          store.saveLeads(
            apply(snapshot?.leads ?? [lead]).filter((l) => l.id === lead.id),
          ),
        (s) => ({ ...s, leads: apply(s.leads) }),
        m.common.saved,
      );
      return ok ? "saved" : "failed";
    },
    [commit, lead, m.common.saved],
  );

  const value = useMemo(
    () => ({ lead, save, setDirty }),
    [lead, save, setDirty],
  );
  return (
    <ReviewEditContext.Provider value={value}>
      {children}
    </ReviewEditContext.Provider>
  );
}

/** A problem found before saving; `confirm` lets the person save anyway. */
export interface EditIssue {
  readonly message: string;
  readonly confirm?: string;
}

export interface Editor<T> {
  readonly open: boolean;
  /** Open with values that differ from the stored ones. */
  readonly dirty: boolean;
  readonly values: T;
  readonly issue: EditIssue | undefined;
  /** Error ids for aria-describedby of the fields. */
  readonly issueId: string;
  set(patch: Partial<T>): void;
  start(): void;
  cancel(): void;
  /** Closes without moving focus (the row it edited is gone). */
  dismiss(): void;
  submit(force?: boolean): Promise<void>;
  /** For the button that opens the editor; focus returns to it. */
  readonly opener: (element: HTMLButtonElement | null) => void;
}

/**
 * Edit state of one section or row: a copy of its values while open, save
 * through the provider, focus back to the opener after save or discard.
 */
export function useEditor<T>({
  initial,
  toPatch,
  validate,
  onClosed,
}: {
  initial: () => T;
  toPatch: (values: T) => Partial<LeadForm>;
  validate?: ((values: T) => EditIssue | undefined) | undefined;
  /** Where focus goes when the opener is gone (e.g. a removed row). */
  onClosed?: (() => boolean) | undefined;
}): Editor<T> {
  const edit = useReviewEdit();
  const key = useId();
  const [values, setValues] = useState<T | undefined>(undefined);
  const [issue, setIssue] = useState<EditIssue | undefined>(undefined);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const refocus = useRef(false);
  const open = values !== undefined;
  const dirty = open && JSON.stringify(values) !== JSON.stringify(initial());

  useEffect(() => {
    edit?.setDirty(key, dirty);
  }, [edit, key, dirty]);
  useEffect(() => () => edit?.setDirty(key, false), [edit, key]);
  useEffect(() => {
    if (open || !refocus.current) return;
    refocus.current = false;
    if (onClosed?.()) return;
    openerRef.current?.focus();
  });

  function close() {
    refocus.current = true;
    setIssue(undefined);
    setValues(undefined);
  }

  return {
    open,
    dirty,
    values: values ?? initial(),
    issue,
    issueId: `${key}-issue`,
    set: (patch) => {
      // A confirmation applies to the values it was asked about only.
      setIssue((current) => (current?.confirm ? undefined : current));
      setValues((current) => ({ ...(current ?? initial()), ...patch }));
    },
    start: () => {
      setIssue(undefined);
      setValues(initial());
    },
    cancel: close,
    dismiss: () => {
      setIssue(undefined);
      setValues(undefined);
    },
    submit: async (force = false) => {
      if (!edit || values === undefined) return;
      const found = validate?.(values);
      if (found && !(force && found.confirm)) {
        setIssue(found);
        return;
      }
      const result = await edit.save(toPatch(values));
      if (result === "saved") close();
      else if (result === "invalid") setIssue({ message: "" });
    },
    opener: (element) => {
      openerRef.current = element;
    },
  };
}

/** The editor's form: fields, the issue, "Speichern" and "Verwerfen". */
export function EditorForm<T>({
  editor,
  label,
  children,
}: {
  editor: Editor<T>;
  label: string;
  children: ReactNode;
}) {
  const m = useMessages();
  const { busy } = useApp();
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    formRef.current
      ?.querySelector<HTMLElement>("input, textarea, select")
      ?.focus();
  }, []);
  const issue = editor.issue;
  return (
    <form
      ref={formRef}
      className="section-editor"
      aria-label={label}
      noValidate
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        // While a confirmation is asked, the primary button confirms.
        void editor.submit(Boolean(issue?.confirm));
      }}
      onKeyDown={(event) => {
        // Escape closes an unchanged editor, like "Verwerfen".
        if (event.key === "Escape" && !editor.dirty && !busy) {
          event.preventDefault();
          editor.cancel();
        }
      }}
    >
      {children}
      {issue && (
        <p id={editor.issueId} role="alert" className="field-error">
          {issue.message || m.review.sectionInvalid}
        </p>
      )}
      <div className="actions">
        <button type="submit" disabled={busy}>
          {issue?.confirm ?? m.review.saveSection}
        </button>
        <button
          type="button"
          className="secondary"
          disabled={busy}
          onClick={editor.cancel}
        >
          {m.review.discard}
        </button>
      </div>
    </form>
  );
}

/**
 * A review section: heading, read view and, in review, "Bearbeiten" that
 * swaps the read view for the editor.
 */
export function EditableSection<T>({
  heading,
  empty = false,
  read,
  editor,
  fields,
}: {
  heading: string;
  /** Nothing to read yet: the button says "Hinzufügen". */
  empty?: boolean;
  read: ReactNode;
  editor: Editor<T>;
  fields: () => ReactNode;
}) {
  const m = useMessages();
  const edit = useReviewEdit();
  const headingId = useId();
  return (
    <section className="review-section" aria-labelledby={headingId}>
      <div className="section-head">
        <h2 id={headingId}>{heading}</h2>
        {edit && !editor.open && (
          <button
            type="button"
            className="secondary small"
            ref={editor.opener}
            aria-label={
              empty ? m.review.addTo(heading) : m.review.editSection(heading)
            }
            onClick={editor.start}
          >
            {empty ? m.review.add : m.review.edit}
          </button>
        )}
      </div>
      {editor.open ? (
        <EditorForm editor={editor} label={m.review.editSection(heading)}>
          {fields()}
        </EditorForm>
      ) : (
        read
      )}
    </section>
  );
}
