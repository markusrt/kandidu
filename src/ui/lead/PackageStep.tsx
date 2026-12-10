import { type ReactNode, type RefObject, useId, useRef, useState } from "react";
import { documentSource, findCvDocument } from "../../domain/documents";
import { datedName, withExtension } from "../../domain/fileNames";
import type { Lead, PackageDef, PackageItem } from "../../domain/lead";
import {
  buildCoverLetterData,
  buildCvData,
  letterAddress,
  missingValues,
} from "../../domain/letterData";
import { allowedTransitions, applyTransition } from "../../domain/lifecycle";
import {
  defaultPackage,
  effectivePackages,
  type PackagePreset,
  presetPackage,
  setPackages,
} from "../../domain/packages";
import { splitMissing } from "../../domain/placeholders";
import { isHttpUrl } from "../../domain/profile";
import { ZIP_MIME } from "../../files/mime";
import { StoreError } from "../../storage/port";
import { downloadBytes } from "../download";
import {
  activeTemplateBytes,
  activeTemplateTags,
  loadDocx,
  loadOfficePdf,
  loadPdf,
  loadZip,
} from "../files";
import { errorMessage, letterFormatter, useMessages } from "../i18n";
import { pdfAvailability } from "../isolation";
import { PdfEnable, useConvertStatus } from "../PdfButton";
import { Link, navigate } from "../router";
import { useApp, useSnapshot, useTask } from "../state";
import { newId, nowIso, todayIso } from "../time";
import { useUnsavedGuard } from "../unsaved";
import { addressLines } from "./LeadSections";
import { driftMessages, useTemplateDrift } from "./letterSources";
import { PackageEditor } from "./PackageEditor";

type LetterKind = "coverLetter" | "cv";
const LETTER_KINDS: readonly LetterKind[] = ["coverLetter", "cv"];

interface Part {
  readonly bytes: Uint8Array;
  readonly pageCount: number;
}

const PRESETS: readonly PackagePreset[] = [
  "coverLetterAndCv",
  "evidence",
  "all",
];

export function PackageStep({ lead }: { lead: Lead }) {
  const m = useMessages();
  const snapshot = useSnapshot();
  const { commit, busy, store, announce, fail } = useApp();
  const { running, run } = useTask();
  const presetId = useId();
  const words = m.letter.fileWords;
  const [initial] = useState<readonly PackageDef[]>(() =>
    effectivePackages(lead, () =>
      defaultPackage(
        newId(),
        datedName(todayIso(), [lead.company.name, words.application], "pdf"),
      ),
    ),
  );
  const [definitions, setDefinitions] = useState(initial);
  const addHeading = useRef<HTMLHeadingElement>(null);
  const sendDate = useRef<HTMLInputElement>(null);
  const [preset, setPreset] = useState<PackagePreset>("coverLetterAndCv");
  const [availability] = useState(pdfAvailability);
  const [missing, setMissing] = useState<readonly string[]>();
  const convert = useConvertStatus();
  const drift = useTemplateDrift(lead);
  // Added, removed or renamed packages only persist on save or download.
  const dirty =
    lead.status !== "review" &&
    JSON.stringify(definitions) !==
      JSON.stringify(lead.packages.length > 0 ? lead.packages : initial);
  useUnsavedGuard(dirty, m.common.unsavedConfirm);
  const cv = findCvDocument(snapshot.documents);
  const uploaded: Record<LetterKind, boolean> = {
    coverLetter: Boolean(lead.coverLetterPdf),
    cv: Boolean(cv),
  };
  // An uploaded PDF wins; otherwise the active template (own, else demo)
  // generates the document for this package (003 FR-017, 008 FR-017,
  // FR-018). Without the engine only the no-engine notice applies (FR-020).
  const source = (kind: LetterKind) =>
    documentSource({
      uploaded: uploaded[kind],
      ownTemplate: Boolean(snapshot.templates[kind]),
      canGenerate: availability !== "unsupported",
    });
  const fromTemplate = LETTER_KINDS.filter((kind) => !uploaded[kind]);
  const evidenceIds = snapshot.documents
    .filter((d) => d.role === "evidence")
    .sort((a, b) => a.name.localeCompare(b.name, "de"))
    .map((d) => d.id);

  if (lead.status === "review") {
    return (
      <>
        <h1>{m.package.heading}</h1>
        {/* 006 FR-003: the reason, then the way to the missing step. */}
        <p>{m.package.notReleased}</p>
        <p>
          <Link
            className="button"
            to={{
              name: "lead",
              projectId: lead.projectId,
              leadId: lead.id,
              step: "freigabe",
            }}
          >
            {m.package.toGate}
          </Link>
        </p>
      </>
    );
  }

  /** Saves all package definitions; names become safe and unique (FR-031). */
  async function saveDefinitions(
    defs: readonly PackageDef[],
    success?: string,
  ): Promise<Lead | undefined> {
    const normalized = defs.map((def) => ({
      ...def,
      fileName: withExtension(def.fileName, "pdf"),
    }));
    let next: Lead;
    try {
      next = setPackages(lead, normalized, nowIso());
    } catch (cause) {
      fail(cause);
      return undefined;
    }
    // Show the names that will actually be used.
    setDefinitions(next.packages);
    const ok = await commit(
      (s) => s.saveLeads([next]),
      (s) => ({
        ...s,
        leads: s.leads.map((l) => (l.id === next.id ? next : l)),
      }),
      success,
    );
    return ok ? next : undefined;
  }

  function sourceOf(item: PackageItem): { fileId: string; pageCount: number } {
    const source =
      item.kind === "coverLetter"
        ? lead.coverLetterPdf
        : item.kind === "cv"
          ? cv
          : snapshot.documents.find((d) => d.id === item.documentId);
    if (!source) throw new StoreError("file-missing");
    return source;
  }

  /**
   * Cover letter and CV PDFs generated now from the templates, all with the
   * same date (003 FR-002); nothing is stored (FR-010).
   */
  function letterData(kind: LetterKind, today: string) {
    const fmt = letterFormatter(m);
    const project = snapshot.projects.find((p) => p.id === lead.projectId);
    return kind === "coverLetter"
      ? buildCoverLetterData(snapshot.profile, project, lead, today, fmt)
      : buildCvData(snapshot.profile, fmt, today);
  }

  /** Placeholders that would stay empty, as before a DOCX download (001 FR-025). */
  async function emptyPlaceholders(
    kinds: readonly LetterKind[],
  ): Promise<string[]> {
    const names = new Set<string>();
    for (const kind of kinds) {
      const bytes = await activeTemplateBytes(kind, snapshot, store, m);
      const found = missingValues(
        await activeTemplateTags(kind, bytes),
        letterData(kind, todayIso()),
      );
      // The CV only insists on required data (clarification 2026-10-19).
      for (const name of kind === "cv" ? splitMissing(found).required : found) {
        names.add(name);
      }
    }
    return [...names];
  }

  async function generateLetters(
    kinds: readonly LetterKind[],
    today: string,
  ): Promise<Map<LetterKind, Part>> {
    const [{ renderTemplate }, { convertDocxToPdf }, { inspectPdf }] =
      await Promise.all([loadDocx(), loadOfficePdf(), loadPdf()]);
    const generated = new Map<LetterKind, Part>();
    for (const kind of kinds) {
      const template = await activeTemplateBytes(kind, snapshot, store, m);
      const pdf = await convertDocxToPdf(
        renderTemplate(template, letterData(kind, today)),
        convert.onProgress,
      );
      const { pageCount } = await inspectPdf(pdf);
      generated.set(kind, { bytes: pdf, pageCount });
    }
    return generated;
  }

  async function build() {
    const saved = await saveDefinitions(definitions);
    if (!saved) return;
    const used = new Set(
      saved.packages.flatMap((def) => def.items.map((item) => item.kind)),
    );
    const kinds = fromTemplate.filter((kind) => used.has(kind));
    if (kinds.length > 0 && missing === undefined) {
      const found = await run(() => emptyPlaceholders(kinds));
      if (!found) return;
      if (found.length > 0) {
        // Shown below; the next click builds anyway.
        setMissing(found);
        return;
      }
    }
    announce(m.package.building);
    if (kinds.length > 0) convert.start();
    const result = await run(async () => {
      const [{ mergePdfs }, { zipFiles }] = await Promise.all([
        loadPdf(),
        loadZip(),
      ]);
      // One date for the whole package, even across midnight.
      const today = todayIso();
      const generated = await generateLetters(kinds, today);
      const entries = [];
      let pageCount = 0;
      for (const def of saved.packages) {
        const parts: Part[] = [];
        for (const item of def.items) {
          const own =
            item.kind === "document" ? undefined : generated.get(item.kind);
          if (own) {
            parts.push(own);
          } else {
            const source = sourceOf(item);
            parts.push({
              bytes: await store.readFile(source.fileId),
              pageCount: source.pageCount,
            });
          }
        }
        entries.push({
          // Freshly dated documents get a freshly dated file name (FR-002).
          name:
            generated.size > 0
              ? def.fileName.replace(/^\d{4}-\d{2}-\d{2}_/, `${today}_`)
              : def.fileName,
          bytes: await mergePdfs(parts.map((part) => part.bytes)),
          compress: false,
        });
        pageCount += parts.reduce((sum, part) => sum + part.pageCount, 0);
      }
      downloadBytes(
        zipFiles(entries),
        datedName(today, [lead.company.name, words.application], "zip"),
        ZIP_MIME,
      );
      return { pageCount, names: entries.map((e) => e.name) };
    });
    convert.clear();
    setMissing(undefined);
    if (result) {
      announce(
        result.names.length === 1
          ? m.package.built(
              result.names[0] ?? "",
              m.format.pages(result.pageCount),
            )
          : m.package.builtMany(
              result.names.length,
              m.format.pages(result.pageCount),
            ),
      );
    }
  }

  function addPackage() {
    const def = presetPackage(
      preset,
      newId(),
      todayIso(),
      lead.company.name,
      words,
      evidenceIds,
    );
    // The button is disabled when the preset would be empty.
    if (!def) return;
    setDefinitions([...definitions, def]);
    announce(m.package.packageAdded(definitions.length + 1));
  }

  function removePackage(id: string) {
    const index = definitions.findIndex((d) => d.id === id);
    setDefinitions(definitions.filter((d) => d.id !== id));
    announce(m.package.packageRemoved(index + 1));
    // The removed package's section is gone; the add section stays.
    addHeading.current?.focus();
  }

  const update = (next: PackageDef) =>
    setDefinitions(definitions.map((d) => (d.id === next.id ? next : d)));
  const items = definitions.flatMap((def) => def.items);
  const usedKinds = LETTER_KINDS.filter((kind) =>
    items.some((item) => item.kind === kind),
  );
  const toGenerate = fromTemplate.filter((kind) => usedKinds.includes(kind));
  const fromOwn = toGenerate.filter((kind) => source(kind) === "own");
  const fromDemo = toGenerate.filter((kind) => source(kind) === "demo");
  const fixed = usedKinds.filter((kind) => uploaded[kind]);
  const engineBlocked = toGenerate.length > 0 && availability !== "ready";
  const kindNames = (kinds: readonly LetterKind[]) =>
    kinds.map((kind) => m.templates.kinds[kind]);
  const documentMissing = items.some(
    (item) =>
      item.kind === "document" &&
      !snapshot.documents.some((d) => d.id === item.documentId),
  );
  const presetAvailable = preset !== "evidence" || evidenceIds.length > 0;

  return (
    <>
      <h1>{m.package.heading}</h1>
      <ApplicationTarget
        lead={lead}
        // UX review C2 S1: on a small screen Versand is three screens down.
        toSending={
          allowedTransitions(lead.status).includes("sent")
            ? () => {
                // Center the field so the button below it is in view too.
                sendDate.current?.scrollIntoView({ block: "center" });
                sendDate.current?.focus({ preventScroll: true });
              }
            : undefined
        }
      />
      <p>{m.package.intro}</p>
      {fromOwn.length > 0 && <p>{m.package.generated(kindNames(fromOwn))}</p>}
      {fromDemo.length > 0 && (
        <p>{m.package.generatedDemo(kindNames(fromDemo))}</p>
      )}
      {fromDemo.includes("cv") && (
        <p className="warning">
          {m.gate.demoCv}{" "}
          <Link to={{ name: "setup", step: "vorlagen" }}>
            {m.gate.toTemplates}
          </Link>
        </p>
      )}
      {fixed.length > 0 && <p>{m.package.fixedDate(kindNames(fixed))}</p>}
      {driftMessages(drift, m).map((text) => (
        <p key={text} className="warning">
          {text}
        </p>
      ))}
      {definitions.map((def, index) => (
        <section
          key={def.id}
          className="card"
          aria-labelledby={`package-${def.id}`}
        >
          <h2 id={`package-${def.id}`}>
            {m.package.packageHeading(index + 1)}
          </h2>
          <PackageEditor
            definition={def}
            onChange={update}
            documents={snapshot.documents}
            disabled={busy || running}
          />
          {definitions.length > 1 && (
            <div className="actions">
              <button
                type="button"
                className="secondary"
                disabled={busy || running}
                onClick={() => removePackage(def.id)}
              >
                {m.package.removePackage(index + 1)}
              </button>
            </div>
          )}
        </section>
      ))}
      <section className="card" aria-labelledby="package-add">
        <h2 id="package-add" ref={addHeading} tabIndex={-1}>
          {m.package.addPackageHeading}
        </h2>
        <p className="hint">{m.package.addPackageHint}</p>
        <div className="inline-form">
          <div className="field">
            <label htmlFor={presetId}>{m.package.presetLabel}</label>
            <select
              id={presetId}
              value={preset}
              onChange={(event) =>
                setPreset(event.target.value as PackagePreset)
              }
            >
              {PRESETS.map((p) => (
                <option key={p} value={p}>
                  {m.package.presets[p]}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="secondary"
            disabled={busy || running || !presetAvailable}
            onClick={addPackage}
          >
            {m.package.addPackage}
          </button>
        </div>
        {!presetAvailable && <p className="hint">{m.package.noEvidence}</p>}
      </section>
      {missing && missing.length > 0 && (
        <div className="warning">
          <p>{m.coverLetter.missingHeading}</p>
          <ul className="tag-list">
            {missing.map((name) => (
              <li key={name}>
                <code>{`{${name}}`}</code>
              </li>
            ))}
          </ul>
          <p className="hint">{m.package.missingHint}</p>
        </div>
      )}
      {toGenerate.length > 0 && availability === "needs-reload" && (
        <PdfEnable disabled={busy || running} />
      )}
      {toGenerate.length > 0 && availability === "unsupported" && (
        <p className="warning">{m.package.noEngine(kindNames(toGenerate))}</p>
      )}
      {/* Last stop before sending; the notice at the top may be far away (UX review S4). */}
      {fromDemo.includes("cv") && (
        <p className="warning">{m.package.containsDemoCv}</p>
      )}
      <div className="actions">
        <button
          type="button"
          disabled={busy || running || engineBlocked || documentMissing}
          onClick={() => void build()}
        >
          {running
            ? m.package.building
            : missing && missing.length > 0
              ? m.package.downloadAnyway
              : m.package.download}
        </button>
        <button
          type="button"
          className="secondary"
          disabled={busy || running}
          onClick={() => void saveDefinitions(definitions, m.common.saved)}
        >
          {m.package.saveDefinition}
        </button>
        {dirty && <span className="hint">{m.common.unsaved}</span>}
      </div>
      {convert.status && <p className="hint">{convert.status}</p>}
      <Sending
        lead={lead}
        dateRef={sendDate}
        saveFirst={dirty ? () => saveDefinitions(definitions) : undefined}
      />
    </>
  );
}

/** 006 FR-015: the way and target of the application, links clickable. */
function ApplicationTarget({
  lead,
  toSending,
}: {
  lead: Lead;
  toSending: (() => void) | undefined;
}) {
  const m = useMessages();
  const t = m.package;
  const headingId = useId();
  const app = lead.application;
  const portal = app.portalUrl?.trim();
  const email = app.email?.trim();
  const address = addressLines(letterAddress(lead));
  let target: ReactNode;
  if (app.channel === "portal" && portal) {
    target = isHttpUrl(portal) ? (
      <a href={portal} target="_blank" rel="noopener noreferrer">
        {t.openPortal}
      </a>
    ) : (
      portal
    );
  } else if (app.channel === "email" && email) {
    target = <a href={`mailto:${email}`}>{email}</a>;
  } else if (app.channel === "post" && address.length > 0) {
    // The same recipient the cover letter is addressed to.
    target = [lead.company.name, ...address].map((line, index) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: lines may repeat; the list never reorders
      <span className="line" key={index}>
        {line}
      </span>
    ));
  }
  const rows: [string, ReactNode][] = [
    [m.review.channel, m.review.channels[app.channel]],
  ];
  if (target) rows.push([t.target, target]);
  if (app.deadline?.trim()) rows.push([m.review.deadline, app.deadline]);
  if (app.notes?.trim()) rows.push([m.review.notes, app.notes]);
  return (
    // review-section: the facts stack in a narrow card, as in the read view.
    <section className="card review-section" aria-labelledby={headingId}>
      <h2 id={headingId}>{t.targetHeading}</h2>
      <dl className="facts">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {/* Spec edge case: "Sonstiges" or no target says so. */}
      {!target && <p>{t.noTarget}</p>}
      <p>
        <Link
          to={{
            name: "lead",
            projectId: lead.projectId,
            leadId: lead.id,
            step: "pruefen",
          }}
        >
          {t.toFacts}
        </Link>
      </p>
      {toSending && (
        <p>
          {t.alreadySent}{" "}
          <button type="button" className="secondary" onClick={toSending}>
            {t.toSending}
          </button>
        </p>
      )}
    </section>
  );
}

/**
 * 006 FR-016: the same status change as in the history, with a date; a sent
 * lead shows when it went out.
 */
function Sending({
  lead,
  dateRef,
  saveFirst,
}: {
  lead: Lead;
  dateRef: RefObject<HTMLInputElement | null>;
  /** Saves unsaved package changes; undefined when none or it failed. */
  saveFirst: (() => Promise<Lead | undefined>) | undefined;
}) {
  const m = useMessages();
  const t = m.package;
  const { commit, busy, announce } = useApp();
  const headingId = useId();
  const dateId = useId();
  const errorId = useId();
  const [date, setDate] = useState(todayIso);
  const [error, setError] = useState("");
  const sent = lead.history
    .filter((entry) => !entry.undoneAt && entry.status === "sent")
    .at(-1);
  const canSend = allowedTransitions(lead.status).includes("sent");
  if (!canSend && !sent?.date) return null;

  async function markSent() {
    setError("");
    if (!date) {
      setError(m.history.errors.dateRequired);
      return;
    }
    // Unsaved package changes belong to what was sent: save them first
    // (navigate() would bypass the unsaved guard; UX review C2 N1).
    let base = lead;
    if (saveFirst) {
      const saved = await saveFirst();
      if (!saved) return;
      base = saved;
    }
    let next: Lead;
    try {
      next = applyTransition(base, { status: "sent", date }, newId(), nowIso());
    } catch (cause) {
      setError(errorMessage(cause, m));
      return;
    }
    const ok = await commit(
      (s) => s.saveLeads([next]),
      (s) => ({
        ...s,
        leads: s.leads.map((l) => (l.id === next.id ? next : l)),
      }),
    );
    if (ok) {
      navigate({
        name: "lead",
        projectId: lead.projectId,
        leadId: lead.id,
        step: "vorbereitung",
      });
      // After the change, so Vorbereitung shows and reads it (006 FR-012).
      announce(m.history.changed(m.leads.status.sent));
    }
  }

  return (
    <section className="card" aria-labelledby={headingId}>
      <h2 id={headingId}>{t.sentHeading}</h2>
      {canSend ? (
        <>
          <p className="hint">{t.markSentHint}</p>
          <div className="inline-form">
            <div className="field">
              <label htmlFor={dateId}>{t.sentDate}</label>
              <input
                id={dateId}
                ref={dateRef}
                type="date"
                value={date}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                onChange={(event) => setDate(event.target.value)}
              />
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void markSent()}
            >
              {t.markSent}
            </button>
          </div>
          {error && (
            <p id={errorId} role="alert" className="field-error">
              {error}
            </p>
          )}
        </>
      ) : (
        // Short date like the deadline above (UX review C2 N3).
        sent?.date && <p>{t.sentOn(m.format.shortDate(sent.date))}</p>
      )}
    </section>
  );
}
