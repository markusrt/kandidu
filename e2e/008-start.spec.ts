import type { Page } from "@playwright/test";
import {
  docxFile,
  expect,
  expectNoSeriousViolations,
  PROFILE,
  pdfFile,
  test,
} from "./fixtures";
import { createProject, fillProfile, openHome, uploadCvPdf } from "./flows";

// 008 C2: the start page explains Kandidu (US1) and its setup list (US2).

/** Visible main-action buttons and button-styled links inside <main>. */
function primaryActions(page: Page) {
  return page
    .locator("main")
    .locator(
      "button:not(.secondary):not(.danger):visible, a.button:not(.secondary):visible",
    );
}

async function expectNoHorizontalScroll(page: Page, view: string) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, `${view} scrolls horizontally`).toBeLessThanOrEqual(client);
}

test("without data the start page explains Kandidu with one first action (US1, FR-001, FR-002)", async ({
  page,
}) => {
  await openHome(page);
  const intro = page.getByRole("region", { name: "So funktioniert Kandidu" });
  await expect(intro).toBeVisible();

  // At most three sentences of summary.
  const summary = await intro.locator(".lead-text").innerText();
  expect(
    summary.split(/(?<=[.!?])\s+/).filter(Boolean).length,
  ).toBeLessThanOrEqual(3);

  await expect(intro.locator("ol > li")).toHaveCount(4);
  await expect(intro.locator("ol > li").first()).toContainText("Einrichten");
  await expect(intro.locator("ol > li").last()).toContainText(
    "Paket versenden und verfolgen",
  );
  // The terms live on the intro route; the start page stays short (C2 S2).
  await expect(intro.locator("dt")).toHaveCount(0);
  await expect(
    intro.getByRole("link", { name: "Begriffe und mehr" }),
  ).toHaveAttribute("href", "#/so-funktionierts");
  await expect(intro).toContainText(
    "In den Prompt gehen nie deine persönlichen Daten",
  );

  // The intro comes before the projects; one primary action.
  const introBox = await intro.boundingBox();
  const projectsBox = await page
    .getByRole("heading", { name: "Projekte", exact: true })
    .boundingBox();
  expect(introBox?.y ?? 0).toBeLessThan(projectsBox?.y ?? 0);
  await expect(primaryActions(page)).toHaveCount(1);
  await expect(primaryActions(page)).toHaveText("Einrichtung starten");
  await expectNoSeriousViolations(page, "start page without data");

  await page.setViewportSize({ width: 360, height: 800 });
  await expectNoHorizontalScroll(page, "start page at 360 px");

  await primaryActions(page).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Persönliche Daten",
  );
});

test("with setup done and no project, creating the project is the one primary action (US1, SC-005)", async ({
  page,
}) => {
  await fillProfile(page, PROFILE);
  await uploadCvPdf(page, await pdfFile("Lebenslauf.pdf", 1));
  await openHome(page);
  // The project form comes first, the intro follows (C2 S3).
  const headings = await page.locator("main h2").allInnerTexts();
  expect(headings.slice(0, 2)).toEqual(["Projekte", "So funktioniert Kandidu"]);
  await expect(
    page.getByRole("region", { name: "Einrichtung", exact: true }),
  ).toHaveCount(0);
  // Visible and enabled even with an empty title.
  await expect(primaryActions(page)).toHaveText(["Projekt anlegen"]);
  await expect(primaryActions(page)).toBeEnabled();
  await expectNoSeriousViolations(page, "setup done, no project");
  await primaryActions(page).click();
  await expect(page.getByLabel("Titel des Projekts")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(page.getByLabel("Titel des Projekts")).toBeFocused();
});

test("with projects they come first and the intro is a link; deleting the last brings it back (US1, FR-003)", async ({
  page,
}) => {
  await createProject(page, "Projekt A");
  await openHome(page);
  await expect(
    page.getByRole("region", { name: "So funktioniert Kandidu" }),
  ).toHaveCount(0);
  const headings = await page.locator("main h2").allInnerTexts();
  expect(headings[0]).toBe("Projekte");

  await page.getByRole("link", { name: "So funktioniert Kandidu" }).click();
  await expect(page).toHaveURL(/#\/so-funktionierts$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "So funktioniert Kandidu",
  );
  await expect(page.locator("main ol > li")).toHaveCount(4);
  await expect(page.locator("main dt")).toHaveText([
    "Projekt",
    "Lead",
    "Sprachmodell",
  ]);
  await expectNoSeriousViolations(page, "intro route");
  await page.getByRole("link", { name: "Zurück zur Startseite" }).click();

  await page
    .getByRole("button", { name: "Löschen: Projekt Projekt A" })
    .click();
  await page.getByRole("button", { name: "Ja, Projekt löschen" }).click();
  await expect(
    page.getByRole("region", { name: "So funktioniert Kandidu" }),
  ).toBeVisible();
});

/** State badge of one setup item, by its label. */
function setupItem(page: Page, label: string) {
  return page
    .getByRole("region", { name: "Einrichtung", exact: true })
    .getByRole("listitem")
    .filter({ hasText: new RegExp(`^${label}`) });
}

test("the setup list tells the truth in the four US2 states and disappears when done (US2, SC-002, SC-003)", async ({
  page,
}) => {
  // 1. Nothing set up.
  await openHome(page);
  await expect(setupItem(page, "Persönliche Daten")).toContainText("offen");
  const cv = setupItem(page, "Lebenslauf");
  await expect(cv).toContainText("offen");
  await expect(cv).toContainText("Der Demo-Lebenslauf enthält Beispieltext");
  await expect(cv).toContainText("eigene Lebenslauf-Vorlage");
  await expect(cv).toContainText("fertiges Lebenslauf-PDF");
  await expect(
    cv.getByRole("link", { name: "Zum Lebenslauf" }),
  ).toHaveAttribute("href", "#/einrichtung/lebenslauf");
  const cover = setupItem(page, "Anschreiben");
  await expect(cover).toContainText("empfohlen");
  await expect(cover).toContainText(
    "Demo-Vorlage aktiv, eigene Vorlage empfohlen",
  );
  await expect(
    cover.getByRole("link", { name: "Zu den Vorlagen" }),
  ).toHaveAttribute("href", "#/einrichtung/vorlagen");
  await expectNoSeriousViolations(page, "setup list, nothing set up");

  // 2. Profile only: the demo CV still does not count.
  await fillProfile(page, PROFILE);
  await openHome(page);
  await expect(setupItem(page, "Persönliche Daten")).toContainText("erledigt");
  await expect(setupItem(page, "Lebenslauf")).toContainText("offen");
  // The one main action names and opens the first open item (C2 S1).
  await expect(primaryActions(page)).toHaveText(["Weiter mit: Lebenslauf"]);
  await expect(primaryActions(page)).toHaveAttribute(
    "href",
    "#/einrichtung/lebenslauf",
  );

  // 3. Own CV template, no PDF: done, and with it the whole list is gone.
  await page.goto("/#/einrichtung/vorlagen");
  await page
    .getByRole("region", { name: "Lebenslauf", exact: true })
    .getByLabel("Eigene Vorlage für Lebenslauf hochladen (.docx)")
    .setInputFiles(docxFile("Mein_Lebenslauf.docx", [["{Name}"]]));
  await expect(page.getByRole("status")).toContainText(
    "Vorlage geprüft und gespeichert.",
  );
  await openHome(page);
  await expect(
    page.getByRole("region", { name: "Einrichtung", exact: true }),
  ).toHaveCount(0);

  // 4. Demo templates with an uploaded CV PDF: also done.
  await page.goto("/#/einrichtung/vorlagen");
  const cvCard = page.getByRole("region", { name: "Lebenslauf", exact: true });
  await cvCard
    .getByRole("button", { name: "Eigene Vorlage entfernen" })
    .click();
  await cvCard.getByRole("button", { name: "Bestätigen" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Eigene Vorlage entfernt.",
  );
  await openHome(page);
  await expect(setupItem(page, "Lebenslauf")).toContainText("offen");
  await uploadCvPdf(page, await pdfFile("Lebenslauf.pdf", 1));
  await openHome(page);
  await expect(
    page.getByRole("region", { name: "Einrichtung", exact: true }),
  ).toHaveCount(0);

  // Deleting the only CV PDF opens the item again (FR-007).
  await page.goto("/#/einrichtung/lebenslauf");
  await page.getByRole("button", { name: "Lebenslauf-PDF löschen …" }).click();
  await page
    .getByRole("button", { name: "Ja, Lebenslauf-PDF löschen" })
    .click();
  await expect(page.getByRole("status")).toContainText(
    "Lebenslauf-PDF gelöscht.",
  );
  await openHome(page);
  await expect(setupItem(page, "Lebenslauf")).toContainText("offen");
});

test("with projects, open setup stays visible below them (US2 edge case)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await createProject(page, "Projekt A");
  await openHome(page);
  const headings = await page.locator("main h2").allInnerTexts();
  expect(headings).toEqual(["Projekte", "Einrichtung"]);
  await expect(primaryActions(page)).toHaveText(["Einrichtung starten"]);
  await expectNoSeriousViolations(page, "projects with open setup");
  await expectNoHorizontalScroll(page, "projects with open setup at 360 px");
});
