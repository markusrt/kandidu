import { type ReactNode, useEffect, useId, useRef } from "react";
import {
  type Address,
  APPLICATION_CHANNELS,
  LEAD_LIMITS,
  type Lead,
} from "../../domain/lead";
import {
  hasDifferingPostalAddress,
  letterAddress,
  letterPosition,
  sameAddress,
  suggestedSalutation,
} from "../../domain/letterData";
import {
  exceedsMotivationLimit,
  splitParagraphs,
} from "../../domain/motivation";
import { letterFormatter, useMessages } from "../i18n";
import { LazyMarkdown } from "../LazyMarkdown";
import { useSnapshot } from "../state";
import { draftFromForm, formFromLead, type LeadForm } from "./leadForm";
import { EditableSection, type Editor, useEditor } from "./reviewEdit";

// 005: the sections of a lead below its links (contracts/review-sections.md).
// Each reads the lead; inside a ReviewEditProvider it can open for editing.

type TextKey = {
  [K in keyof LeadForm]: LeadForm[K] extends string ? K : never;
}[keyof LeadForm];

function pick<K extends keyof LeadForm>(
  lead: Lead,
  keys: readonly K[],
): Pick<LeadForm, K> {
  const form = formFromLead(lead);
  return Object.fromEntries(keys.map((key) => [key, form[key]])) as Pick<
    LeadForm,
    K
  >;
}

/** Label/value pairs; empty values take no space (FR-012). */
function Facts({ items }: { items: readonly [string, ReactNode][] }) {
  const shown = items.filter(([, value]) =>
    typeof value === "string" ? value.trim() : value,
  );
  if (shown.length === 0) return null;
  return (
    <dl className="facts">
      {shown.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Street, postal code with city, country; empty parts left out. */
export function addressLines(address: Address | undefined): string[] {
  const place = [address?.postalCode, address?.city]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
  return [address?.street?.trim(), place, address?.country?.trim()].filter(
    (line): line is string => Boolean(line),
  );
}

function Lines({ lines }: { lines: readonly string[] }) {
  if (lines.length === 0) return null;
  return (
    <>
      {lines.map((line, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: lines of one address
        <span className="line" key={index}>
          {line}
        </span>
      ))}
    </>
  );
}

/** The part of an editor that text fields need. */
interface FieldsEditor<K extends TextKey> {
  readonly values: Readonly<Record<K, string>>;
  readonly issue: Editor<unknown>["issue"];
  readonly issueId: string;
  set(patch: Partial<Record<K, string>>): void;
}

/** Text inputs of an editor, keyed by form field. */
function TextFields<K extends TextKey>({
  editor,
  fields,
}: {
  editor: FieldsEditor<K>;
  fields: readonly {
    key: K;
    label: string;
    max: number;
    type?: "text" | "email" | "tel";
    required?: boolean;
    hint?: string;
  }[];
}) {
  const m = useMessages();
  const idBase = useId();
  return (
    <>
      {fields.map(({ key, label, max, type = "text", required, hint }) => {
        const id = `${idBase}-${key}`;
        const flagged =
          required && editor.issue !== undefined && !editor.values[key].trim();
        const describedBy =
          [hint ? `${id}-hint` : "", flagged ? editor.issueId : ""]
            .filter(Boolean)
            .join(" ") || undefined;
        return (
          <div className="field" key={key}>
            <label htmlFor={id}>
              {label}
              {required && <span className="hint"> ({m.common.required})</span>}
            </label>
            <input
              id={id}
              type={type}
              value={editor.values[key]}
              maxLength={max}
              aria-required={required ? true : undefined}
              aria-invalid={flagged ? true : undefined}
              aria-describedby={describedBy}
              onChange={(event) =>
                editor.set({ [key]: event.target.value } as Partial<
                  Record<K, string>
                >)
              }
            />
            {hint && (
              <p id={`${id}-hint`} className="hint">
                {hint}
              </p>
            )}
          </div>
        );
      })}
    </>
  );
}

function useSectionEditor<K extends keyof LeadForm>(
  lead: Lead,
  keys: readonly K[],
  validate?: (values: Pick<LeadForm, K>) => string | undefined,
) {
  return useEditor<Pick<LeadForm, K>>({
    initial: () => pick(lead, keys),
    toPatch: (values) => values,
    validate: validate
      ? (values) => {
          const message = validate(values);
          return message ? { message } : undefined;
        }
      : undefined,
  });
}

const POSITION_KEYS = [
  "positionTitle",
  "referenceNumber",
  "location",
  "startDate",
  "employmentType",
  "letterPosition",
] as const;

export function PositionSection({ lead }: { lead: Lead }) {
  const m = useMessages();
  const t = m.review;
  const project = useSnapshot().projects.find((p) => p.id === lead.projectId);
  const editor = useSectionEditor(lead, POSITION_KEYS, (values) =>
    values.positionTitle.trim() ? undefined : t.missing(t.positionTitle),
  );
  // What `{Stelle}` becomes while the lead's own field is empty (FR-049).
  const { letterPosition: _own, ...withoutOwn } = lead;
  const inherited = letterPosition(withoutOwn, project);
  const p = lead.position;
  return (
    <EditableSection
      heading={t.positionHeading}
      editor={editor}
      read={
        <Facts
          items={[
            [t.positionTitle, p.title],
            [t.referenceNumber, p.referenceNumber ?? ""],
            [t.location, p.location ?? ""],
            [t.startDate, m.format.freeDate(p.startDate ?? "")],
            [t.employmentType, p.employmentType ?? ""],
            [t.letterPositionRead, letterPosition(lead, project)],
          ]}
        />
      }
      fields={() => (
        <TextFields
          editor={editor}
          fields={[
            {
              key: "positionTitle",
              label: t.positionTitle,
              max: LEAD_LIMITS.positionTitle,
              required: true,
            },
            {
              key: "referenceNumber",
              label: t.referenceNumber,
              max: LEAD_LIMITS.shortText,
            },
            { key: "location", label: t.location, max: LEAD_LIMITS.shortText },
            {
              key: "startDate",
              label: t.startDate,
              max: LEAD_LIMITS.shortText,
            },
            {
              key: "employmentType",
              label: t.employmentType,
              max: LEAD_LIMITS.shortText,
            },
            {
              key: "letterPosition",
              label: t.letterPosition,
              max: LEAD_LIMITS.letterPosition,
              hint: t.letterPositionHint(inherited),
            },
          ]}
        />
      )}
    />
  );
}

const COMPANY_KEYS = [
  "companyName",
  "companyStreet",
  "companyPostalCode",
  "companyCity",
  "companyCountry",
] as const;

export function CompanySection({ lead }: { lead: Lead }) {
  const m = useMessages();
  const t = m.review;
  const editor = useSectionEditor(lead, COMPANY_KEYS, (values) =>
    values.companyName.trim() ? undefined : t.missing(t.companyName),
  );
  return (
    <EditableSection
      heading={t.companyHeading}
      editor={editor}
      read={
        <Facts
          items={[
            [t.companyName, lead.company.name],
            [
              t.address,
              addressLines(lead.company.address).length > 0 ? (
                <Lines
                  key="address"
                  lines={addressLines(lead.company.address)}
                />
              ) : (
                ""
              ),
            ],
          ]}
        />
      }
      fields={() => (
        <>
          <TextFields
            editor={editor}
            fields={[
              {
                key: "companyName",
                label: t.companyName,
                max: LEAD_LIMITS.companyName,
                required: true,
              },
              {
                key: "companyStreet",
                label: t.street,
                max: LEAD_LIMITS.shortText,
              },
            ]}
          />
          <div className="field-grid">
            <TextFields
              editor={editor}
              fields={[
                {
                  key: "companyPostalCode",
                  label: t.postalCode,
                  max: LEAD_LIMITS.shortText,
                },
                {
                  key: "companyCity",
                  label: t.city,
                  max: LEAD_LIMITS.shortText,
                },
                {
                  key: "companyCountry",
                  label: t.country,
                  max: LEAD_LIMITS.shortText,
                },
              ]}
            />
          </div>
        </>
      )}
    />
  );
}

const CONTACT_KEYS = [
  "contactSalutation",
  "contactTitle",
  "contactFirstName",
  "contactLastName",
  "contactRole",
  "contactEmail",
  "contactPhone",
] as const;

export function ContactSection({ lead }: { lead: Lead }) {
  const m = useMessages();
  const t = m.review;
  const idBase = useId();
  const editor = useSectionEditor(lead, CONTACT_KEYS);
  const contact = lead.contact;
  const name = letterFormatter(m).contactName(contact);
  const items: [string, ReactNode][] = [
    [t.contactName, name],
    [t.role, contact?.role ?? ""],
    [t.email, contact?.email ?? ""],
    [t.phone, contact?.phone ?? ""],
  ];
  const empty = items.every(([, value]) => !value);
  return (
    <EditableSection
      heading={t.contactHeading}
      editor={editor}
      empty={empty}
      read={
        empty ? <p className="hint">{t.noContact}</p> : <Facts items={items} />
      }
      fields={() => (
        <>
          <div className="field">
            <label htmlFor={`${idBase}-salutation`}>{t.salutation}</label>
            <select
              id={`${idBase}-salutation`}
              value={editor.values.contactSalutation}
              onChange={(event) =>
                editor.set({
                  contactSalutation:
                    event.target.value === "Frau"
                      ? "Frau"
                      : event.target.value === "Herr"
                        ? "Herr"
                        : "",
                })
              }
            >
              <option value="">{t.salutationNone}</option>
              <option value="Frau">{t.salutationFemale}</option>
              <option value="Herr">{t.salutationMale}</option>
            </select>
          </div>
          <TextFields
            editor={editor}
            fields={[
              {
                key: "contactTitle",
                label: t.title,
                max: LEAD_LIMITS.shortText,
              },
              {
                key: "contactFirstName",
                label: t.firstName,
                max: LEAD_LIMITS.shortText,
              },
              {
                key: "contactLastName",
                label: t.lastName,
                max: LEAD_LIMITS.shortText,
              },
              { key: "contactRole", label: t.role, max: LEAD_LIMITS.shortText },
              {
                key: "contactEmail",
                label: t.email,
                max: LEAD_LIMITS.shortText,
                type: "email",
              },
              {
                key: "contactPhone",
                label: t.phone,
                max: LEAD_LIMITS.shortText,
                type: "tel",
              },
            ]}
          />
        </>
      )}
    />
  );
}

const APPLICATION_KEYS = [
  "channel",
  "applicationEmail",
  "postalStreet",
  "postalPostalCode",
  "postalCity",
  "postalCountry",
  "deadline",
  "notes",
] as const;

type ApplicationValues = Pick<LeadForm, (typeof APPLICATION_KEYS)[number]> & {
  /** The postal fields are shown (FR-007); not stored. */
  readonly showPostal: boolean;
  /**
   * A stored postal address equal to the company's is kept when the added
   * fields stay empty (FR-008: nothing is deleted without "entfernen").
   */
  readonly keepHidden: boolean;
};

const POSTAL_EMPTY = {
  postalStreet: "",
  postalPostalCode: "",
  postalCity: "",
  postalCountry: "",
} as const;

function postalOf(
  values: Pick<LeadForm, "postalStreet" | "postalPostalCode" | "postalCity">,
): Address {
  return {
    street: values.postalStreet,
    postalCode: values.postalPostalCode,
    city: values.postalCity,
  };
}

export function ApplicationSection({ lead }: { lead: Lead }) {
  const m = useMessages();
  const t = m.review;
  const idBase = useId();
  const profile = useSnapshot().profile;
  const differs = hasDifferingPostalAddress(lead);
  const postalGroup = useRef<HTMLFieldSetElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const focusAfter = useRef<"fields" | "add" | undefined>(undefined);
  const editor = useEditor<ApplicationValues>({
    initial: () => ({
      ...pick(lead, APPLICATION_KEYS),
      showPostal: differs,
      keepHidden: !differs,
    }),
    toPatch: ({ showPostal: _shown, keepHidden, ...values }) => {
      const empty = !Object.keys(POSTAL_EMPTY).some((key) =>
        values[key as keyof typeof POSTAL_EMPTY].trim(),
      );
      if (!(keepHidden && empty)) return values;
      const {
        postalStreet: _s,
        postalPostalCode: _p,
        postalCity: _c,
        postalCountry: _l,
        ...rest
      } = values;
      return rest;
    },
    validate: (values) => {
      const postal = postalOf(values);
      const filled = Object.values(postal).some((part) => part?.trim());
      // FR-011: the person's own address is not the recipient.
      if (
        values.showPostal &&
        filled &&
        profile &&
        sameAddress(postal, profile)
      ) {
        return { message: t.postalIsOwn, confirm: t.postalOwnConfirm };
      }
      return undefined;
    },
  });
  const app = lead.application;
  const recipientAddress = addressLines(letterAddress(lead));
  const v = editor.values;
  // FR-016: adding or removing the postal address keeps the keyboard focus.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the postal fields appear or disappear
  useEffect(() => {
    const target = focusAfter.current;
    focusAfter.current = undefined;
    if (target === "fields") {
      postalGroup.current?.querySelector<HTMLElement>("input")?.focus();
    } else if (target === "add") addButton.current?.focus();
  }, [v.showPostal]);
  return (
    <EditableSection
      heading={t.applicationHeading}
      editor={editor}
      read={
        <>
          <Facts
            items={[
              [t.channel, t.channels[app.channel]],
              [t.applicationEmail, app.email ?? ""],
              [
                differs ? t.recipientPostal : t.recipient,
                <span key="recipient">
                  <Lines lines={[lead.company.name, ...recipientAddress]} />
                  {recipientAddress.length === 0 && (
                    <span className="line missing">{t.addressMissing}</span>
                  )}
                </span>,
              ],
              [t.deadline, m.format.freeDate(app.deadline ?? "")],
              [t.notes, app.notes ?? ""],
            ]}
          />
          {differs && <p className="hint">{t.postalDiffers}</p>}
        </>
      }
      fields={() => (
        <>
          <div className="field">
            <label htmlFor={`${idBase}-channel`}>{t.channel}</label>
            <select
              id={`${idBase}-channel`}
              value={v.channel}
              onChange={(event) => {
                const channel = APPLICATION_CHANNELS.find(
                  (candidate) => candidate === event.target.value,
                );
                if (channel) editor.set({ channel });
              }}
            >
              {APPLICATION_CHANNELS.map((channel) => (
                <option key={channel} value={channel}>
                  {t.channels[channel]}
                </option>
              ))}
            </select>
          </div>
          <TextFields
            editor={editor}
            fields={[
              {
                key: "applicationEmail",
                label: t.applicationEmail,
                max: LEAD_LIMITS.shortText,
                type: "email",
              },
            ]}
          />
          {v.showPostal ? (
            <fieldset ref={postalGroup}>
              <legend>{t.postalHeading}</legend>
              <p className="hint">{t.postalExplain}</p>
              <TextFields
                editor={editor}
                fields={[
                  {
                    key: "postalStreet",
                    label: t.street,
                    max: LEAD_LIMITS.shortText,
                  },
                ]}
              />
              <div className="field-grid">
                <TextFields
                  editor={editor}
                  fields={[
                    {
                      key: "postalPostalCode",
                      label: t.postalCode,
                      max: LEAD_LIMITS.shortText,
                    },
                    {
                      key: "postalCity",
                      label: t.city,
                      max: LEAD_LIMITS.shortText,
                    },
                    {
                      key: "postalCountry",
                      label: t.country,
                      max: LEAD_LIMITS.shortText,
                    },
                  ]}
                />
              </div>
              <button
                type="button"
                className="secondary small postal-remove"
                onClick={() => {
                  focusAfter.current = "add";
                  editor.set({
                    showPostal: false,
                    keepHidden: false,
                    ...POSTAL_EMPTY,
                  });
                }}
              >
                {t.postalRemove}
              </button>
            </fieldset>
          ) : (
            <div className="field postal-add">
              <button
                type="button"
                className="secondary small"
                ref={addButton}
                aria-describedby={`${idBase}-postal-hint`}
                onClick={() => {
                  focusAfter.current = "fields";
                  // An equal stored address is not offered as "differing".
                  editor.set(
                    differs || !v.keepHidden
                      ? { showPostal: true }
                      : { showPostal: true, ...POSTAL_EMPTY },
                  );
                }}
              >
                {t.postalAdd}
              </button>
              <p id={`${idBase}-postal-hint`} className="hint">
                {t.postalExplain}
              </p>
            </div>
          )}
          <TextFields
            editor={editor}
            fields={[
              {
                key: "deadline",
                label: t.deadline,
                max: LEAD_LIMITS.shortText,
              },
            ]}
          />
          <div className="field">
            <label htmlFor={`${idBase}-notes`}>{t.notes}</label>
            <textarea
              id={`${idBase}-notes`}
              rows={3}
              value={v.notes}
              maxLength={LEAD_LIMITS.notes}
              onChange={(event) => editor.set({ notes: event.target.value })}
            />
          </div>
        </>
      )}
    />
  );
}

/** "Bewerbungsprozess" or "Recherche": formatted Markdown (FR-004, FR-005). */
export function MarkdownSection({
  lead,
  field,
}: {
  lead: Lead;
  field: "process" | "research";
}) {
  const m = useMessages();
  const t = m.review;
  const id = useId();
  const editor = useSectionEditor(lead, [field] as const);
  const heading = field === "process" ? t.processHeading : t.researchHeading;
  const text = lead[field];
  return (
    <EditableSection
      heading={heading}
      editor={editor}
      empty={!text.trim()}
      read={
        text.trim() ? (
          <LazyMarkdown text={text} />
        ) : (
          <p className="hint">{t.noText}</p>
        )
      }
      fields={() => (
        <div className="field">
          {/* The section heading names the text already (N5). */}
          <label htmlFor={id} className="visually-hidden">
            {heading}
          </label>
          <textarea
            id={id}
            rows={12}
            value={editor.values[field]}
            maxLength={LEAD_LIMITS[field]}
            aria-describedby={`${id}-hint`}
            onChange={(event) =>
              editor.set({ [field]: event.target.value } as Partial<
                Pick<LeadForm, typeof field>
              >)
            }
          />
          <p id={`${id}-hint`} className="hint">
            {t.markdownHint}
          </p>
        </div>
      )}
    />
  );
}

function ParagraphCount({ text }: { text: string }) {
  const m = useMessages();
  return (
    <>
      <p className="hint" aria-live="polite">
        {m.review.paragraphCount(splitParagraphs(text).length)}
      </p>
      {exceedsMotivationLimit(text) && (
        <p className="warning">{m.review.tooManyParagraphs}</p>
      )}
    </>
  );
}

export function MotivationSection({ lead }: { lead: Lead }) {
  const m = useMessages();
  const t = m.review;
  const id = useId();
  const editor = useSectionEditor(lead, ["motivation"] as const);
  const paragraphs = splitParagraphs(lead.motivation);
  return (
    <EditableSection
      heading={t.motivationHeading}
      editor={editor}
      empty={paragraphs.length === 0}
      read={
        paragraphs.length === 0 ? (
          <p className="hint">{t.noText}</p>
        ) : (
          <>
            <div className="motivation">
              {paragraphs.map((paragraph, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: paragraphs of one text
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            <ParagraphCount text={lead.motivation} />
          </>
        )
      }
      fields={() => (
        <div className="field">
          {/* The section heading names the text already (N5). */}
          <label htmlFor={id} className="visually-hidden">
            {t.motivationHeading}
          </label>
          <textarea
            id={id}
            rows={10}
            value={editor.values.motivation}
            maxLength={LEAD_LIMITS.motivation}
            aria-describedby={`${id}-hint`}
            onChange={(event) => editor.set({ motivation: event.target.value })}
          />
          <p id={`${id}-hint`} className="hint">
            {t.motivationHint}
          </p>
          <ParagraphCount text={editor.values.motivation} />
        </div>
      )}
    />
  );
}

export function SalutationSection({ lead }: { lead: Lead }) {
  const m = useMessages();
  const t = m.review;
  const editor = useSectionEditor(lead, ["salutationOverride"] as const);
  const suggestion = suggestedSalutation(
    draftFromForm({ ...formFromLead(lead), ...editor.values }),
    letterFormatter(m),
  );
  const own = lead.salutationOverride?.trim();
  return (
    <EditableSection
      heading={t.salutationHeading}
      editor={editor}
      read={
        <Facts
          items={[
            own
              ? [t.salutationOwnLabel, own]
              : [t.salutationSuggestedLabel, suggestion],
          ]}
        />
      }
      fields={() => (
        <>
          <p>{t.salutationSuggestion(suggestion)}</p>
          <TextFields
            editor={editor}
            fields={[
              {
                key: "salutationOverride",
                label: t.salutationOverride,
                max: LEAD_LIMITS.salutation,
              },
            ]}
          />
        </>
      )}
    />
  );
}
