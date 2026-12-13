import { type FormEvent, useId, useState } from "react";
import {
  createProfile,
  PROFILE_FIELDS,
  type ProfileField,
  type ProfileInput,
  type ProfileIssue,
  profileToInput,
  REQUIRED_PROFILE_FIELDS,
  validateProfile,
} from "../../domain/profile";
import { useMessages } from "../i18n";
import { navigate } from "../router";
import { currentPage, useApp, useSnapshot } from "../state";
import { nowIso, todayIso } from "../time";
import { useUnsavedGuard } from "../unsaved";

const INPUT_TYPES: Readonly<Partial<Record<ProfileField, string>>> = {
  birthDate: "date",
  email: "email",
  phone: "tel",
  website: "url",
};

// Lets browsers and password managers fill the form (WCAG 1.3.5).
const AUTOCOMPLETE: Readonly<Record<ProfileField, string>> = {
  firstName: "given-name",
  lastName: "family-name",
  street: "street-address",
  postalCode: "postal-code",
  city: "address-level2",
  phone: "tel",
  email: "email",
  birthDate: "bday",
  birthPlace: "off",
  nationality: "off",
  website: "url",
};

// Rows of fields side by side: PLZ next to Ort, then phone next to e-mail
// (008 FR-012).
const POSTAL_ROW: readonly ProfileField[] = ["postalCode", "city"];
const CONTACT_ROW: readonly ProfileField[] = ["phone", "email"];
const ROW_FIELDS: ReadonlySet<ProfileField> = new Set([
  ...POSTAL_ROW,
  ...CONTACT_ROW,
]);

export function ProfileStep() {
  const m = useMessages();
  const snapshot = useSnapshot();
  const { commit, busy, announce } = useApp();
  const idBase = useId();
  const [input, setInput] = useState<ProfileInput>(() =>
    profileToInput(snapshot.profile),
  );
  const [issues, setIssues] = useState<readonly ProfileIssue[]>([]);
  const dirty =
    JSON.stringify(input) !== JSON.stringify(profileToInput(snapshot.profile));
  useUnsavedGuard(dirty, m.common.unsavedConfirm);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found = validateProfile(input, todayIso());
    setIssues(found);
    if (found.length > 0) {
      const first = found[0];
      if (first) document.getElementById(`${idBase}-${first.field}`)?.focus();
      return;
    }
    const profile = createProfile(input, todayIso(), nowIso());
    // Someone who moved on while saving is not pulled back to the templates.
    const page = currentPage();
    const ok = await commit(
      (store) => store.saveProfile(profile),
      (s) => ({ ...s, profile }),
    );
    if (ok && page === currentPage()) {
      navigate({ name: "setup", step: "vorlagen" });
      // After the change, so the templates page shows and reads it (006 FR-012).
      announce(m.common.saved);
    }
  }

  function renderField(field: ProfileField) {
    const id = `${idBase}-${field}`;
    const issue = issues.find((candidate) => candidate.field === field);
    const required = REQUIRED_PROFILE_FIELDS.has(field);
    const hint = m.profile.issueHints[field];
    return (
      <div className="field" key={field}>
        <label htmlFor={id}>
          {m.profile.fields[field]}
          {required && <span className="hint"> ({m.common.required})</span>}
        </label>
        <input
          id={id}
          type={INPUT_TYPES[field] ?? "text"}
          autoComplete={AUTOCOMPLETE[field]}
          value={input[field]}
          aria-required={required ? true : undefined}
          aria-invalid={issue ? true : undefined}
          aria-describedby={issue ? `${id}-error` : undefined}
          onChange={(event) =>
            setInput({ ...input, [field]: event.target.value })
          }
        />
        {issue && (
          <p id={`${id}-error`} className="field-error">
            {m.profile.issues[issue.code]}
            {hint ? ` ${hint}` : ""}
          </p>
        )}
      </div>
    );
  }

  const plain = PROFILE_FIELDS.filter((field) => !ROW_FIELDS.has(field));

  return (
    <>
      <h1>{m.profile.heading}</h1>
      <p>{m.profile.intro}</p>
      <form
        className="card"
        noValidate
        onSubmit={(event) => void submit(event)}
      >
        {issues.length > 0 && (
          <p role="alert" className="field-error">
            {m.profile.fixErrors(issues.length)}
          </p>
        )}
        {plain.slice(0, 3).map(renderField)}
        <div className="field-grid postal-row">
          {POSTAL_ROW.map(renderField)}
        </div>
        <div className="field-grid">{CONTACT_ROW.map(renderField)}</div>
        {plain.slice(3).map(renderField)}
        <div className="actions">
          <button type="submit" disabled={busy}>
            {m.profile.saveAndNext}
          </button>
          {dirty && <span className="hint">{m.common.unsaved}</span>}
        </div>
      </form>
    </>
  );
}
