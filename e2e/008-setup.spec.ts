import type { Locator, Page } from "@playwright/test";
import { docxFile, expect, expectNoSeriousViolations, test } from "./fixtures";

// 008 C3: the templates page shows the state first and one main action per
// card (US3).

function card(page: Page, kind: "Lebenslauf" | "Anschreiben"): Locator {
  return page.getByRole("region", { name: kind });
}

/** Filled buttons, button links, and main file pickers inside a scope. */
function primaryActions(scope: Locator): Locator {
  return scope.locator(
    "button:not(.secondary):not(.danger):visible, a.button:not(.secondary):visible, .file-field.primary input:visible",
  );
}

async function expectNoHorizontalScroll(page: Page, view: string) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, `${view} scrolls horizontally`).toBeLessThanOrEqual(client);
}

const LONG_NAME = `Lebenslauf_${"sehr_lang_".repeat(8)}2026.docx`;

test("with the demo template each card leads through three steps and highlights the next (US3 AS1, AS2, SC-004)", async ({
  page,
}) => {
  await page.goto("/#/einrichtung/vorlagen");
  await expect(page.locator("main")).toContainText(
    "Die PDFs erzeugt Kandidu daraus selbst, jeweils mit dem Datum des Tages.",
  );

  const cv = card(page, "Lebenslauf");
  await expect(cv.locator("p").first()).toHaveText("Aktiv: Demo-Vorlage");
  const steps = cv.locator("ol > li");
  await expect(steps).toHaveCount(3);
  await expect(steps.nth(1)).toContainText("Word oder LibreOffice");

  // Before the download the download is the one main action ...
  await expect(primaryActions(cv)).toHaveCount(1);
  await expect(primaryActions(cv)).toHaveText("Demo-Vorlage herunterladen");
  await expect(steps.first()).toHaveAttribute("aria-current", "step");

  // ... afterwards the upload, and the other card is unchanged.
  const download = page.waitForEvent("download");
  await cv.getByRole("button", { name: "Demo-Vorlage herunterladen" }).click();
  await download;
  await expect(primaryActions(cv)).toHaveCount(1);
  await expect(primaryActions(cv)).toHaveAttribute("type", "file");
  await expect(steps.nth(2)).toHaveAttribute("aria-current", "step");
  await expect(primaryActions(card(page, "Anschreiben"))).toHaveText(
    "Demo-Vorlage herunterladen",
  );
  await expectNoHorizontalScroll(page, "templates (demo)");
  await expectNoSeriousViolations(page, "templates (demo)");
});

test("with an own template replacing comes first and the placeholders stay folded (US3 AS3, AS4, FR-015, FR-016)", async ({
  page,
}) => {
  await page.goto("/#/einrichtung/vorlagen");
  const cv = card(page, "Lebenslauf");
  await cv
    .getByLabel("Eigene Vorlage für Lebenslauf hochladen (.docx)")
    .setInputFiles(docxFile(LONG_NAME, [["{Name}"], ["{Ort}"]]));

  // The state comes first, with the full file name.
  await expect(cv.locator("p").first()).toContainText(
    `Eigene Vorlage aktiv: ${LONG_NAME}, hochgeladen am`,
  );
  await expect(primaryActions(cv)).toHaveCount(1);
  await expect(
    cv.getByLabel("Vorlage für Lebenslauf ersetzen (.docx)"),
  ).toBeVisible();
  for (const name of [
    "Eigene Vorlage herunterladen",
    "Demo-Vorlage herunterladen",
    "Eigene Vorlage entfernen",
  ]) {
    await expect(cv.getByRole("button", { name })).toHaveClass(/secondary/);
  }

  // Placeholders are folded until asked for.
  const tags = cv.getByText("{Ort}");
  await expect(tags).toBeHidden();
  await cv.getByText("Verwendete Platzhalter (2)").click();
  await expect(tags).toBeVisible();

  await expectNoHorizontalScroll(page, "templates (own, long name)");
  await expectNoSeriousViolations(page, "templates (own)");

  // A rejected replacement keeps the own template active.
  await cv
    .getByLabel("Vorlage für Lebenslauf ersetzen (.docx)")
    .setInputFiles(docxFile("Kaputt.docx", [["{Unbekannt}"]]));
  await expect(cv.getByRole("alert")).toContainText(
    "Die Vorlage wurde nicht übernommen",
  );
  await expect(cv.locator("p").first()).toContainText(LONG_NAME);

  // Removing still works and brings the demo steps back.
  await cv.getByRole("button", { name: "Eigene Vorlage entfernen" }).click();
  await cv.getByRole("button", { name: "Bestätigen" }).click();
  await expect(cv.locator("p").first()).toHaveText("Aktiv: Demo-Vorlage");
  await expect(cv.locator("ol > li")).toHaveCount(3);
});

test("the placeholder help left the main navigation but stays reachable (US3 AS5, FR-011)", async ({
  page,
}) => {
  await page.goto("/#/");
  const nav = page.getByRole("navigation", { name: "Hauptnavigation" });
  await expect(nav.getByRole("link")).toHaveText([
    "Start",
    "Einrichtung",
    "Daten",
  ]);

  await page.goto("/#/einrichtung/vorlagen");
  await page
    .getByRole("link", { name: "Wie funktionieren Platzhalter?" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Platzhalter in Vorlagen", level: 1 }),
  ).toBeVisible();
  await expect(page).toHaveURL(/#\/platzhalter$/);
  await page.getByRole("link", { name: "Zurück zu den Vorlagen" }).click();
  await expect(
    page.getByRole("heading", { name: "Vorlagen", level: 1 }),
  ).toBeVisible();
});
