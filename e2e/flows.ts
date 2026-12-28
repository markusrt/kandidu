import type { Locator, Page } from "@playwright/test";
import {
  expect,
  PROFILE,
  pdfFile,
  readFixture,
  type UploadFile,
} from "./fixtures";

// UI flows shared by journeys. Selectors use visible German labels and roles,
// the way a person (or a screen reader) finds them.

export const confirmation = (page: Page): Locator => page.locator(".confirm");

/**
 * 011: opens a confirmation twice per width (plan R2). The first time finds
 * the element the browser would scroll into view: the focused button, or the
 * box when the focus stays outside. The second time the window ends in the
 * middle of that element, so focusing it alone would leave the box's lower
 * edge outside (010 US3, now for every confirmation).
 */
export async function expectOpensInView(
  page: Page,
  options: {
    open: () => Promise<void>;
    /** The element that takes focus when the box opens, if any. */
    focus?: Locator;
    cancel?: () => Promise<void>;
  },
): Promise<void> {
  const box = confirmation(page);
  const cancel =
    options.cancel ??
    (() => box.getByRole("button", { name: "Abbrechen" }).click());
  for (const width of [1280, 360]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await options.open();
    await expect(box).toBeVisible();
    if (options.focus) await expect(options.focus).toBeFocused();
    const { top, height } = await (options.focus ?? box).evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return { top: rect.top + window.scrollY, height: rect.height };
    });
    await cancel();
    await expect(box).toHaveCount(0);

    await page.setViewportSize({ width, height: Math.round(top + height / 2) });
    await page.evaluate(() => window.scrollTo(0, 0));
    await options.open();
    if (options.focus) {
      await expect(options.focus, `${width} px`).toBeFocused();
    } else {
      await expect(box.locator(":focus"), `${width} px`).toHaveCount(0);
    }
    await expect.soft(box, `${width} px`).toBeInViewport({ ratio: 1 });
    // Some room to the window edge (011 FR-001: 1rem, minus whole-pixel rounding).
    const room = await box.evaluate(
      (el) => window.innerHeight - el.getBoundingClientRect().bottom,
    );
    expect.soft(room, `room below the box at ${width} px`).toBeGreaterThan(15);
    await cancel();
    await expect(box).toHaveCount(0);
  }
}

export async function openHome(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Deine Bewerbungen",
  );
}

export async function uploadCvPdf(page: Page, file: UploadFile): Promise<void> {
  await page.goto("/#/einrichtung/lebenslauf");
  await page.getByLabel("Lebenslauf-PDF hochladen").setInputFiles(file);
  await expect(page.getByRole("status")).toContainText(
    "Lebenslauf-PDF gespeichert.",
  );
}

/** The entered link of the `valid-original-sources` fixture (a job portal). */
export const PORTAL_LINK = "https://jobs.example.net/viewjob?jk=abc123";

/** Creates a project with one link, copies the prompt, pastes a fixture answer. */
export async function createProjectWithLeads(
  page: Page,
  fixture: string,
  title = "Ausbildung zum Industriekaufmann",
  link = "https://example.org/stellen/123",
): Promise<void> {
  await openHome(page);
  await page.getByLabel("Titel des Projekts").fill(title);
  await page.getByRole("button", { name: "Projekt anlegen" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Links zu Stellenausschreibungen",
  );
  await page.getByLabel("Link zur Stellenanzeige").fill(link);
  await page.getByRole("button", { name: "Link hinzufügen" }).click();
  await page.getByRole("link", { name: "Weiter zum Prompt" }).click();
  await copyPrompt(page);
  await page.getByRole("link", { name: "Weiter zur Antwort" }).click();
  await page
    .getByLabel("Antwort des Sprachmodells")
    .fill(await readFixture(fixture));
  await page.getByRole("button", { name: "Antwort einlesen" }).click();
  await expect(page.getByRole("status")).toContainText("angelegt.");
  await page.getByRole("link", { name: "Zu den Leads" }).click();
}

export async function copyPrompt(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Prompt kopieren" }).click();
  const manual = page.getByRole("button", {
    name: "Ich habe den Prompt kopiert",
  });
  const next = page.getByRole("link", { name: "Weiter zur Antwort" });
  await expect(manual.or(next)).toBeVisible();
  if (await manual.isVisible()) await manual.click();
  await expect(next).toBeVisible();
}

/**
 * Alerts on the page that say something. The app's notice region is an alert
 * that stays in the accessibility tree while empty (011 US3), so a bare
 * `getByRole("alert")` would also find it.
 */
export const alerts = (page: Page): Locator =>
  page.getByRole("alert").filter({ hasText: /\S/ });

export async function openLead(page: Page, company: string): Promise<void> {
  await page.getByRole("link", { name: company }).click();
  await expect(page.getByText(company).first()).toBeVisible();
}

export async function gotoLeadStep(page: Page, step: string): Promise<void> {
  await page
    .getByRole("navigation", { name: "Schritte des Leads" })
    .getByRole("link", { name: step })
    .click();
}

/** 006: "Status und Verlauf" is a link next to the lead's status, no step. */
export async function openStatusAndHistory(page: Page): Promise<void> {
  await page
    .getByRole("link", { name: "Status und Verlauf", exact: true })
    .click();
}

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Matches a profile field label such as "Ort (Pflichtfeld)" but not "Geburtsort". */
export function profileLabel(label: string): RegExp {
  return new RegExp(`^${escapeRegExp(label)}( \\(|$)`);
}

/** Fills the profile form and saves it. */
export async function fillProfile(
  page: Page,
  values: Readonly<Record<string, string>>,
): Promise<void> {
  await page.goto("/#/einrichtung/profil");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Persönliche Daten",
  );
  for (const [label, value] of Object.entries(values)) {
    await page.getByLabel(profileLabel(label)).fill(value);
  }
  // Saving leads on to the templates and confirms there (008 FR-012).
  await page.getByRole("button", { name: "Speichern und weiter" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vorlagen");
  await expect(page.getByRole("status")).toContainText("Gespeichert.");
}

export async function gotoProjectStep(page: Page, step: string): Promise<void> {
  await page
    .getByRole("navigation", { name: "Schritte des Projekts" })
    .getByRole("link", { name: step, exact: true })
    .click();
}

/** Creates an empty project and lands on its link step. */
export async function createProject(page: Page, title: string): Promise<void> {
  await openHome(page);
  await page.getByLabel("Titel des Projekts").fill(title);
  await page.getByRole("button", { name: "Projekt anlegen" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Links zu Stellenausschreibungen",
  );
}

export async function addProjectLink(page: Page, url: string): Promise<void> {
  await page.getByLabel("Link zur Stellenanzeige").fill(url);
  await page.getByRole("button", { name: "Link hinzufügen" }).click();
  await expect(
    page.getByRole("button", { name: `Link bearbeiten: ${url}` }),
  ).toBeVisible();
}

/** Profile, CV PDF, a project with one lead (fixture) and that lead released. */
export async function setupReleasedLead(
  page: Page,
  options: { cvPages: number; coverPages: number },
): Promise<void> {
  await fillProfile(page, PROFILE);
  await uploadCvPdf(
    page,
    await pdfFile("Lebenslauf.pdf", options.cvPages, { width: 600 }),
  );
  await createProjectWithLeads(page, "valid-plain");
  await openLead(page, "Beispiel GmbH");
  await releaseLead(
    page,
    await pdfFile("Anschreiben.pdf", options.coverPages, { width: 500 }),
  );
}

export async function releaseLead(
  page: Page,
  coverLetter: UploadFile,
): Promise<void> {
  await gotoLeadStep(page, "Freigabe");
  await page.getByLabel("Anschreiben-PDF hochladen").setInputFiles(coverLetter);
  await expect(page.getByRole("status")).toContainText(
    "Anschreiben-PDF gespeichert.",
  );
  await page
    .getByLabel(
      "Ich habe Anschreiben und Lebenslauf geprüft und gebe diesen Lead frei.",
    )
    .check();
  await page.getByRole("button", { name: "Lead freigeben" }).click();
  await expect(page.getByText("Status: Bereit zum Versenden")).toBeVisible();
}

/**
 * Presses Tab until `target` has focus, which proves it is reachable by
 * keyboard, and checks that the focus is visible.
 */
export async function tabTo(
  page: Page,
  target: Locator,
  max = 200,
): Promise<void> {
  await expect(target).toBeVisible();
  for (let i = 0; i < max; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) {
      const visible = await target.evaluate((el) => {
        const style = getComputedStyle(el);
        return (
          style.outlineStyle !== "none" &&
          Number.parseFloat(style.outlineWidth) > 0
        );
      });
      expect(visible, `visible focus on ${target}`).toBe(true);
      return;
    }
    await page.keyboard.press("Tab");
  }
  throw new Error(`not reachable with Tab: ${target}`);
}

export async function activate(page: Page, target: Locator, key = "Enter") {
  await tabTo(page, target);
  await page.keyboard.press(key);
}

// 005: the review step shows the lead for reading; one section or link row
// at a time opens for editing and saves on its own.

/** Opens a review section or link row by its name and returns its form. */
export async function editReviewSection(
  page: Page,
  name: string,
): Promise<Locator> {
  await page
    .getByRole("button", { name: `Bearbeiten: ${name}`, exact: true })
    .click();
  const form = page.getByRole("form", { name: `Bearbeiten: ${name}` });
  await expect(form).toBeVisible();
  return form;
}

/** Saves an open review section and waits until it is closed again. */
export async function saveReviewSection(form: Locator): Promise<void> {
  await form.getByRole("button", { name: "Speichern", exact: true }).click();
  await expect(form).toHaveCount(0);
}
