import {
  Fragment,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "../../domain/lead";
import { landingStep } from "../../domain/leadSteps";
import { nextInterview } from "../../domain/lifecycle";
import { type LeadSort, queryLeads } from "../../domain/overview";
import type { Project } from "../../domain/project";
import { focusOnMount } from "../focus";
import { useMessages } from "../i18n";
import { Link } from "../router";
import { useApp, useSnapshot } from "../state";
import { localNow } from "../time";

// Lead overview of a project (FR-036) and deleting a lead (FR-037).

// 007: the list takes the widest layout that fits its own box, whatever the
// window width, zoom or text spacing: the whole table, the table without
// "Letzte Aktivität", then cards (FR-001, FR-006). In table layouts words
// wrap only at spaces, so a table that does not fit grows wider than its box.
const LAYOUTS = ["table", "compact", "cards"] as const;
type Layout = (typeof LAYOUTS)[number];
type ElementRef = RefObject<HTMLElement | null>;

/** Width of a classic page scrollbar (0 where scrollbars overlay). */
let scrollbar: number | undefined;
function scrollbarWidth(): number {
  if (scrollbar === undefined) {
    const probe = document.createElement("div");
    probe.style.cssText =
      "position:absolute;visibility:hidden;overflow:scroll;width:100px";
    document.body.append(probe);
    scrollbar = probe.offsetWidth - probe.clientWidth;
    probe.remove();
  }
  return scrollbar;
}

/** 010: the app font in the weights the list uses (index.html preloads it). */
const APP_FONT = [
  "400 1rem 'Atkinson Hyperlegible Next'",
  "700 1rem 'Atkinson Hyperlegible Next'",
];
/** Longest wait for the app font before the table shows anyway (FR-005). */
const FONT_WAIT_MS = 1000;

/** The layout that fits, and whether the table may show: not before it is
 * measured with the app font, unless that takes longer than FONT_WAIT_MS
 * (010 US2: a layout chosen with the fallback font would switch later). */
function useFittingLayout(
  box: ElementRef,
  table: ElementRef,
  content: string,
): [Layout, boolean] {
  const [layout, setLayout] = useState<Layout>("table");
  const [fontReady, setFontReady] = useState(() =>
    APP_FONT.every((font) => document.fonts.check(font)),
  );
  // Width each table layout needed when it last did not fit; new content
  // (other leads, statuses or dates) needs measuring again.
  const needed = useRef(new Map<Layout, number>());
  const measuredContent = useRef(content);

  // The commit that shows the table also re-measures it with the app font
  // (layout effect below), so the first visible layout is the final one.
  useEffect(() => {
    if (fontReady) return;
    let waiting = true;
    const show = () => {
      if (!waiting) return;
      waiting = false;
      needed.current.clear();
      flushSync(() => setFontReady(true));
    };
    const timer = setTimeout(show, FONT_WAIT_MS);
    Promise.all(APP_FONT.map((font) => document.fonts.load(font))).then(
      show,
      show,
    );
    return () => {
      waiting = false;
      clearTimeout(timer);
    };
  }, [fontReady]);

  // Runs after every render, before paint: a layout that does not fit is
  // replaced by the next one without being shown.
  useLayoutEffect(() => {
    if (measuredContent.current !== content) {
      measuredContent.current = content;
      needed.current.clear();
    }
    setLayout(choose(box.current, table.current, layout, needed.current));
  });

  // Window width, zoom and late font or text-spacing changes; observed again
  // when the table comes back after a filter without matches.
  const hasTable = content !== "";
  useEffect(() => {
    const boxElement = box.current;
    const tableElement = table.current;
    if (!hasTable || !boxElement || !tableElement) return;
    // 010: measures the layout on screen, not React state that may still
    // be pending, so a width is never filed under another layout (US1).
    // Observer callbacks run before paint; flushSync keeps the switch there,
    // so a shrinking window never shows a table wider than the page.
    const update = () => {
      const shown =
        LAYOUTS.find((l) => l === boxElement.dataset.layout) ?? "table";
      const next = choose(boxElement, tableElement, shown, needed.current);
      flushSync(() => setLayout(next));
    };
    const observer = new ResizeObserver(update);
    observer.observe(boxElement);
    observer.observe(tableElement);
    // Widths measured with a fallback font are stale once the webfont is in.
    const fontsLoaded = () => {
      needed.current.clear();
      update();
    };
    document.fonts.addEventListener("loadingdone", fontsLoaded);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", fontsLoaded);
    };
  }, [box, table, hasTable]);

  return [layout, fontReady];
}

function choose(
  box: HTMLElement | null,
  table: HTMLElement | null,
  current: Layout,
  needed: Map<Layout, number>,
): Layout {
  if (!box || !table) return current;
  const room = box.getBoundingClientRect().width;
  if (current !== "cards") {
    const width = table.getBoundingClientRect().width;
    if (width > room + 0.5) needed.set(current, width);
    else needed.delete(current);
  }
  // A wider layout comes back only with a page scrollbar's width to spare,
  // so a scrollbar that appears or goes with the layout cannot make it flip.
  const rank = LAYOUTS.indexOf(current);
  const slack = scrollbarWidth();
  return (
    LAYOUTS.find(
      (l, i) =>
        l === "cards" || (needed.get(l) ?? 0) + (i < rank ? slack : 0) <= room,
    ) ?? "cards"
  );
}

/**
 * Brings the whole delete confirmation into view when it appears (010 US3).
 * Its "Abbrechen" took focus just before (child refs attach first), which
 * scrolls only that button into view and can leave the box's lower edge
 * outside. Stable identity, like `focusOnMount`, so re-renders do not
 * scroll again.
 */
function scrollIntoViewOnMount(element: HTMLElement | null): void {
  element?.scrollIntoView({ block: "nearest" });
}

export function LeadList({ project }: { project: Project }) {
  const m = useMessages();
  const snapshot = useSnapshot();
  const { commit, busy } = useApp();
  const [status, setStatus] = useState<LeadStatus | "">("");
  const [sort, setSort] = useState<LeadSort>("activity");
  const [deleting, setDeleting] = useState<string>();
  const heading = useRef<HTMLHeadingElement>(null);
  const deleteButtons = useRef(new Map<string, HTMLButtonElement>());
  const filterId = useId();
  const sortId = useId();

  const all = snapshot.leads.filter((lead) => lead.projectId === project.id);
  const now = localNow();
  const leads = queryLeads(all, { ...(status ? { status } : {}), sort }, now);
  const columns = m.leads.columns;
  const box = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLTableElement>(null);
  const [layout, fontReady] = useFittingLayout(
    box,
    table,
    leads.map((l) => `${l.id} ${l.status} ${l.updatedAt}`).join("|"),
  );

  // After a cancelled delete, focus returns to the row's button once it is
  // enabled again (after the re-render).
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

  async function remove(lead: Lead) {
    const ok = await commit(
      (store) => store.deleteLead(lead.id),
      (s) => ({ ...s, leads: s.leads.filter((l) => l.id !== lead.id) }),
      m.leads.deleted(lead.company.name),
    );
    if (ok) {
      setDeleting(undefined);
      heading.current?.focus();
    }
  }

  return (
    <>
      <h1 ref={heading} tabIndex={-1}>
        {m.leads.heading}
      </h1>
      {all.length === 0 ? (
        <p>{m.leads.empty}</p>
      ) : (
        <div className="lead-list" ref={box} data-layout={layout}>
          <div className="filter-bar">
            <div className="field">
              <label htmlFor={filterId}>{m.leads.filterLabel}</label>
              <select
                id={filterId}
                value={status}
                onChange={(event) =>
                  setStatus(
                    LEAD_STATUSES.find((s) => s === event.target.value) ?? "",
                  )
                }
              >
                <option value="">{m.leads.filterAll}</option>
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {m.leads.status[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor={sortId}>{m.leads.sortLabel}</label>
              <select
                id={sortId}
                value={sort}
                onChange={(event) =>
                  setSort(event.target.value === "next" ? "next" : "activity")
                }
              >
                <option value="activity">{m.leads.sortActivity}</option>
                <option value="next">{m.leads.sortNext}</option>
              </select>
            </div>
          </div>
          <p aria-live="polite">{m.leads.shown(leads.length, all.length)}</p>
          {leads.length === 0 ? (
            <p>{m.leads.filteredEmpty}</p>
          ) : (
            <table
              className="lead-table"
              ref={table}
              // Hidden, not removed: it keeps its space and stays measurable.
              style={fontReady ? undefined : { visibility: "hidden" }}
            >
              <thead>
                <tr>
                  <th scope="col">{columns.company}</th>
                  <th scope="col">{columns.position}</th>
                  <th scope="col">{columns.status}</th>
                  <th scope="col">{columns.next}</th>
                  <th scope="col">{columns.activity}</th>
                  <th scope="col">{columns.actions}</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => {
                  const next = nextInterview(lead, now);
                  return (
                    <Fragment key={lead.id}>
                      <tr>
                        <td data-label={columns.company}>
                          <Link
                            to={{
                              name: "lead",
                              projectId: project.id,
                              leadId: lead.id,
                              step: landingStep(lead),
                            }}
                          >
                            {lead.company.name}
                          </Link>
                        </td>
                        <td data-label={columns.position}>
                          {lead.position.title}
                        </td>
                        <td data-label={columns.status}>
                          <span className="status-chip">
                            {m.leads.status[lead.status]}
                          </span>
                        </td>
                        <td data-label={columns.next}>
                          {/* Tables show the short form on one line (007
                              FR-005); cards keep the long form. */}
                          {next
                            ? layout === "cards"
                              ? m.format.dateTime(next.dateTime)
                              : m.leads.nextShort(next.dateTime)
                            : m.leads.none}
                        </td>
                        <td data-label={columns.activity}>
                          {m.leads.activityDate(lead.updatedAt)}
                        </td>
                        <td data-label={columns.actions}>
                          <button
                            type="button"
                            className="secondary small"
                            disabled={busy || deleting !== undefined}
                            aria-label={m.leads.deleteLabel(lead.company.name)}
                            ref={(element) => {
                              if (element) {
                                deleteButtons.current.set(lead.id, element);
                              } else {
                                deleteButtons.current.delete(lead.id);
                              }
                            }}
                            onClick={() => setDeleting(lead.id)}
                          >
                            {m.common.delete}
                          </button>
                        </td>
                      </tr>
                      {deleting === lead.id && (
                        <tr className="confirm-row">
                          <td colSpan={6}>
                            <div
                              className="confirm"
                              role="alert"
                              ref={scrollIntoViewOnMount}
                            >
                              <p>
                                {m.leads.deletePrompt(
                                  lead.company.name,
                                  lead.comments.length,
                                  Boolean(lead.coverLetterPdf),
                                )}
                              </p>
                              <div className="actions">
                                <button
                                  type="button"
                                  className="danger"
                                  disabled={busy}
                                  onClick={() => void remove(lead)}
                                >
                                  {m.leads.deleteConfirm}
                                </button>
                                <button
                                  type="button"
                                  className="secondary"
                                  // The row's own button is disabled now.
                                  ref={focusOnMount}
                                  onClick={() => cancelDelete(lead.id)}
                                >
                                  {m.common.cancel}
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </>
  );
}
