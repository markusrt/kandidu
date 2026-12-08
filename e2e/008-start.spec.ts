import type { Page } from "@playwright/test";
import {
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
  await expect(intro.locator("dt")).toHaveText([
    "Projekt",
    "Lead",
    "Sprachmodell",
  ]);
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
  await expect(
    page.getByText(
      "Die Einrichtung ist fertig. Lege unten dein erstes Projekt an.",
    ),
  ).toBeVisible();
  await page.getByLabel("Titel des Projekts").fill("Ausbildung");
  await expect(primaryActions(page)).toHaveCount(1);
  await expect(primaryActions(page)).toHaveText("Projekt anlegen");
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
