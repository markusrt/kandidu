import { useEffect, useId, useRef, useState } from "react";
import { findCvDocument } from "../domain/documents";
import { nextDate, statusCounts } from "../domain/overview";
import { createProject, PROJECT_TITLE_MAX } from "../domain/project";
import { type SetupKey, setupItems } from "../domain/setup";
import { focusOnMount, revealOnMount } from "./focus";
import { IntroContent } from "./Intro";
import { errorMessage, useMessages } from "./i18n";
import { pdfAvailability } from "./isolation";
import { Link, navigate, type SetupStep } from "./router";
import { useApp, useSnapshot } from "./state";
import { localNow, newId, nowIso } from "./time";

/** Where each setup item is done (FR-004). */
const SETUP_STEP: Readonly<Record<SetupKey, SetupStep>> = {
  profile: "profil",
  cv: "lebenslauf",
  coverLetter: "vorlagen",
};

const sum = <T,>(items: readonly T[], count: (item: T) => number) =>
  items.reduce((total, item) => total + count(item), 0);

export function Home() {
  const m = useMessages();
  const snapshot = useSnapshot();
  const { commit, busy, announce } = useApp();
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const inputId = useId();

  const setup = setupItems({
    hasProfile: Boolean(snapshot.profile),
    cvUploaded: Boolean(findCvDocument(snapshot.documents)),
    ownCv: Boolean(snapshot.templates.cv),
    ownCover: Boolean(snapshot.templates.coverLetter),
    canGenerate: pdfAvailability() !== "unsupported",
  });
  const setupDone = setup.requiredDone;
  const projects = [...snapshot.projects].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
  const now = localNow();
  const [deleting, setDeleting] = useState<string>();
  const projectsHeading = useRef<HTMLHeadingElement>(null);
  const deleteButtons = useRef(new Map<string, HTMLButtonElement>());

  // After a cancelled delete, focus returns to the project's button once it
  // is rendered and enabled again (after the re-render).
  const returnFocus = useRef<string>(undefined);
  useEffect(() => {
    if (deleting !== undefined || !returnFocus.current) return;
    deleteButtons.current.get(returnFocus.current)?.focus();
    returnFocus.current = undefined;
  }, [deleting]);

  function cancelDelete(id: string) {
    returnFocus.current = id;
    setDeleting(undefined);
  }

  // FR-037: the project with its responses, leads and their files.
  async function remove(id: string, projectTitle: string) {
    const ok = await commit(
      (store) => store.deleteProject(id),
      (s) => ({
        ...s,
        projects: s.projects.filter((p) => p.id !== id),
        leads: s.leads.filter((lead) => lead.projectId !== id),
      }),
      m.home.deleted(projectTitle),
    );
    if (ok) {
      setDeleting(undefined);
      projectsHeading.current?.focus();
    }
  }

  async function create() {
    setError("");
    let project: ReturnType<typeof createProject>;
    try {
      project = createProject(title, newId(), nowIso());
    } catch (cause) {
      setError(errorMessage(cause, m));
      document.getElementById(inputId)?.focus();
      return;
    }
    const ok = await commit(
      (store) => store.saveProject(project),
      (s) => ({ ...s, projects: [...s.projects, project] }),
    );
    if (ok) {
      setTitle("");
      navigate({ name: "project", projectId: project.id, step: "links" });
      // After the change, so the new page shows and reads it (006 FR-012).
      announce(m.home.created);
    }
  }

  // Exactly one primary action (008 FR-001): while setup is open it leads to
  // the first open required item and names it (UX review C2 S1); otherwise
  // creating a project is the main action.
  const hasProjects = projects.length > 0;
  const firstOpen = setup.items.find((item) => item.state === "open");
  const nothingDone = setup.items.every((item) => item.state !== "done");
  // Hidden once the required items are done; back when one opens (FR-007).
  const setupCard = !setupDone && (
    <section className="card" aria-labelledby="setup-heading">
      <h2 id="setup-heading">{m.home.setupHeading}</h2>
      <p>{m.home.setupOpen}</p>
      <ul className="checklist setup-list">
        {setup.items.map((item) => (
          <li key={item.key} className={item.state}>
            <div className="setup-item-head">
              <span>{m.home.setupLabels[item.key]}</span>
              <strong>{m.home.setupStates[item.state]}</strong>
            </div>
            <p>
              {item.key === "profile"
                ? m.home.setupText.profile[
                    item.state === "done" ? "done" : "open"
                  ]
                : m.home.setupText[item.key][item.source ?? "none"]}{" "}
              {/* Without the engine a template cannot help the cover letter. */}
              {!(item.key === "coverLetter" && item.source === "none") && (
                <Link to={{ name: "setup", step: SETUP_STEP[item.key] }}>
                  {item.key === "profile" && item.state === "done"
                    ? m.home.setupLinks.profileDone
                    : m.home.setupLinks[item.key]}
                </Link>
              )}
            </p>
          </li>
        ))}
      </ul>
      {firstOpen && (
        <Link
          to={{ name: "setup", step: SETUP_STEP[firstOpen.key] }}
          className="button"
        >
          {nothingDone
            ? m.intro.startSetup
            : m.home.continueWith(m.home.setupLabels[firstOpen.key])}
        </Link>
      )}
    </section>
  );
  const intro = <IntroContent headingLevel="h2" compact />;

  return (
    <>
      <h1>{m.home.heading}</h1>
      <p className="lead-text">{m.common.tagline}</p>
      {/* Without projects: open setup comes after the intro; once it is done
          the project form moves up and the intro follows (C2 S3). */}
      {!hasProjects && !setupDone && intro}
      {!hasProjects && setupCard}
      <section className="card" aria-labelledby="projects-heading">
        <h2 id="projects-heading" ref={projectsHeading} tabIndex={-1}>
          {m.home.projectsHeading}
        </h2>
        {projects.length === 0 ? (
          <p>{m.home.noProjects}</p>
        ) : (
          <ul className="item-list project-list">
            {projects.map((project) => {
              const leads = snapshot.leads.filter(
                (lead) => lead.projectId === project.id,
              );
              const next = nextDate(leads, now);
              return (
                <li key={project.id}>
                  <div className="project-summary">
                    <Link
                      to={{
                        name: "project",
                        projectId: project.id,
                        step: undefined,
                      }}
                    >
                      {project.title}
                    </Link>
                    <span className="meta">
                      {m.home.leadCount(leads.length)}
                      {project.promptState === "copied" && (
                        <span className="badge">{m.home.pendingResponse}</span>
                      )}
                    </span>
                    {leads.length > 0 && (
                      <ul
                        className="status-counts"
                        aria-label={m.home.statusCountsLabel(project.title)}
                      >
                        {statusCounts(leads).map(({ status, count }) => (
                          <li key={status}>
                            {m.home.statusCount(m.leads.status[status], count)}
                          </li>
                        ))}
                      </ul>
                    )}
                    {next && (
                      <p className="meta">
                        {m.home.nextInterview(m.format.dateTime(next))}
                      </p>
                    )}
                  </div>
                  {deleting === project.id ? (
                    <div className="confirm" role="alert" ref={revealOnMount}>
                      <p>
                        {m.home.deletePrompt(project.title, {
                          links: project.links.length,
                          responses: project.responses.length,
                          leads: leads.length,
                          comments: sum(leads, (l) => l.comments.length),
                          notes: sum(leads, (l) => (l.preparationNote ? 1 : 0)),
                          packages: sum(leads, (l) => l.packages.length),
                          coverPdfs: sum(leads, (l) =>
                            l.coverLetterPdf ? 1 : 0,
                          ),
                        })}
                      </p>
                      <div className="actions">
                        <button
                          type="button"
                          className="danger"
                          disabled={busy}
                          onClick={() => void remove(project.id, project.title)}
                        >
                          {m.home.deleteConfirm}
                        </button>
                        <button
                          type="button"
                          className="secondary"
                          // The project's own button is disabled now.
                          ref={focusOnMount}
                          onClick={() => cancelDelete(project.id)}
                        >
                          {m.common.cancel}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="secondary small"
                      disabled={busy || deleting !== undefined}
                      aria-label={m.home.deleteLabel(project.title)}
                      ref={(element) => {
                        if (element)
                          deleteButtons.current.set(project.id, element);
                        else deleteButtons.current.delete(project.id);
                      }}
                      onClick={() => setDeleting(project.id)}
                    >
                      {m.common.delete}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <form
          className="inline-form"
          onSubmit={(event) => {
            event.preventDefault();
            void create();
          }}
        >
          <h3>{m.home.newProjectHeading}</h3>
          <div className="field">
            <label htmlFor={inputId}>{m.home.newProjectLabel}</label>
            <input
              id={inputId}
              value={title}
              maxLength={PROJECT_TITLE_MAX}
              aria-describedby={`${inputId}-hint${error ? ` ${inputId}-error` : ""}`}
              aria-invalid={error ? true : undefined}
              onChange={(event) => setTitle(event.target.value)}
            />
            <p id={`${inputId}-hint`} className="hint">
              {m.home.newProjectHint}
            </p>
            {error && (
              <p id={`${inputId}-error`} className="field-error">
                {error}
              </p>
            )}
          </div>
          <button
            type="submit"
            className={setupDone ? undefined : "secondary"}
            // Always enabled: an empty title gets the field error, and a
            // greyed button would leave no visible main action (C2 review).
            disabled={busy}
          >
            {m.home.createProject}
          </button>
        </form>
      </section>
      {hasProjects && setupCard}
      {!hasProjects && setupDone && intro}
      {hasProjects && (
        <p>
          <Link to={{ name: "intro" }}>{m.intro.link}</Link>
        </p>
      )}
    </>
  );
}
