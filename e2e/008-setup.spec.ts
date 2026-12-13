import type { Locator, Page } from "@playwright/test";
import {
  docxFile,
  expect,
  expectNoSeriousViolations,
  PROFILE,
  pdfFile,
  test,
  textFile,
} from "./fixtures";
import { activate, createProject, profileLabel } from "./flows";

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

/** Scrolls so the picker's bottom edge sits at the bottom of the window, where
 * phones often tap it (C3 review). */
async function pickerAtBottomEdge(page: Page, picker: Locator) {
  await picker.evaluate((el) => {
    const { bottom } = el.getBoundingClientRect();
    window.scrollBy(0, bottom - (window.innerHeight - 4));
  });
  const box = await picker.boundingBox();
  const height = page.viewportSize()?.height ?? 0;
  expect((box?.y ?? 0) + (box?.height ?? 0)).toBeGreaterThan(height - 10);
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
    `Eigene Vorlage aktiv: ${LONG_NAME} hochgeladen am`,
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

test("a file that is no Word file is reported in the card, right below the picker (C3 review S1, FR-016)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/#/einrichtung/vorlagen");
  const cover = card(page, "Anschreiben");
  const picker = cover.getByLabel(
    "Eigene Vorlage für Anschreiben hochladen (.docx)",
  );
  await pickerAtBottomEdge(page, picker);
  await picker.setInputFiles(textFile("Notizen.docx", "kein Word"));

  const error = cover.getByRole("alert");
  await expect(error).toContainText("Das ist keine gültige Word-Datei");
  // Scrolled fully into view.
  await expect(error).toBeInViewport({ ratio: 1 });
  await expect(page.getByText("Vorlage wird geprüft")).toHaveCount(0);
  await expect(picker).toHaveAttribute("aria-invalid", "true");
  await expect(picker).toHaveAccessibleDescription(/keine gültige Word-Datei/);
  // No second copy in the page banner out of view.
  await expect(page.getByText("Das ist keine gültige Word-Datei")).toHaveCount(
    1,
  );
  await expect(cover.locator("p").first()).toHaveText("Aktiv: Demo-Vorlage");
  await expectNoSeriousViolations(page, "templates (rejected file)");
});

test("a file that is no PDF is reported in the CV step, right below the picker (C3 review, FR-016)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/#/einrichtung/lebenslauf");
  const picker = page.getByLabel("Lebenslauf-PDF hochladen");
  await pickerAtBottomEdge(page, picker);
  await picker.setInputFiles(textFile("Lebenslauf.pdf", "kein PDF"));

  const error = page
    .getByRole("alert")
    .filter({ hasText: "keine gültige PDF-Datei" });
  await expect(error).toBeInViewport({ ratio: 1 });
  await expect(picker).toHaveAttribute("aria-invalid", "true");
  await expect(picker).toHaveAccessibleDescription(/keine gültige PDF-Datei/);
  await expect(page.getByText("Das ist keine gültige PDF-Datei.")).toHaveCount(
    1,
  );
  await expect(
    page.getByText(/^Kein Lebenslauf-PDF hochgeladen/),
  ).toBeVisible();

  // A valid PDF clears the error.
  await picker.setInputFiles(await pdfFile("Lebenslauf.pdf", 1));
  await expect(page.getByRole("status")).toContainText(
    "Lebenslauf-PDF gespeichert.",
  );
  await expect(picker).not.toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText("Das ist keine gültige PDF-Datei.")).toHaveCount(
    0,
  );
});

test("with own templates on both cards moving on is the one main action (C3 review S2, SC-004)", async ({
  page,
}) => {
  await page.goto("/#/einrichtung/vorlagen");
  const next = page.getByRole("link", { name: "Weiter zum Lebenslauf" });
  const cv = card(page, "Lebenslauf");
  await cv
    .getByLabel("Eigene Vorlage für Lebenslauf hochladen (.docx)")
    .setInputFiles(docxFile("Mein_Lebenslauf.docx", [["{Name}"]]));
  await expect(cv.locator("p").first()).toContainText("Eigene Vorlage aktiv");
  // The demo steps (and the focused picker) are gone: focus is on the card.
  await expect(cv.getByRole("heading", { name: "Lebenslauf" })).toBeFocused();
  // One card still uses the demo: every card keeps its main action.
  await expect(primaryActions(cv)).toHaveCount(1);
  await expect(next).toHaveClass(/secondary/);

  await card(page, "Anschreiben")
    .getByLabel("Eigene Vorlage für Anschreiben hochladen (.docx)")
    .setInputFiles(docxFile("Mein_Anschreiben.docx", [["{Name}"]]));
  await expect(card(page, "Anschreiben").locator("p").first()).toContainText(
    "Eigene Vorlage aktiv",
  );
  await expect(primaryActions(page.locator("main"))).toHaveText([
    "Weiter zum Lebenslauf",
  ]);
  await next.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Lebenslauf (PDF optional)",
  );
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

// 008 C3 US4: profile, CV step, and prompt hint.

test("from the empty start page to the first project only the highlighted actions are needed, by keyboard (US4, SC-005, FR-012)", async ({
  page,
}) => {
  await page.goto("/#/");
  const main = page.locator("main");
  await expect(primaryActions(main)).toHaveText(["Einrichtung starten"]);
  await activate(page, primaryActions(main));

  // Profile: PLZ and Ort share a row (also on phones), contact comes after.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Persönliche Daten",
  );
  for (const [label, value] of Object.entries(PROFILE)) {
    await page.getByLabel(profileLabel(label)).fill(value);
  }
  const top = async (label: string) =>
    (await page.getByLabel(profileLabel(label)).boundingBox())?.y ?? -1;
  expect(await top("PLZ")).toBe(await top("Ort"));
  expect(await top("Telefon")).toBeGreaterThan(await top("Ort"));
  expect(await top("PLZ")).toBeGreaterThan(await top("Straße und Hausnummer"));
  await expect(primaryActions(main)).toHaveText(["Speichern und weiter"]);
  await expectNoSeriousViolations(page, "profile");
  await activate(page, primaryActions(main));

  // The confirmation shows on the templates page it led to.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vorlagen");
  await expect(page.getByRole("status")).toContainText("Gespeichert.");

  // The start page's setup list names the next step.
  await page.goto("/#/");
  await expect(primaryActions(main)).toHaveText(["Weiter mit: Lebenslauf"]);
  await activate(page, primaryActions(main));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Lebenslauf-PDF",
  );
  await page
    .getByLabel("Lebenslauf-PDF hochladen")
    .setInputFiles(await pdfFile("Lebenslauf.pdf", 1));
  await expect(page.getByRole("status")).toContainText("gespeichert");

  // Setup done: creating a project is the one main action.
  await page.goto("/#/");
  await expect(primaryActions(main)).toHaveText(["Projekt anlegen"]);
  await page.getByLabel("Titel des Projekts").fill("Erstes Projekt");
  await activate(page, primaryActions(main));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Links zu Stellenausschreibungen",
  );
});

test("an invalid profile stays on the page and focuses the first error (US4 AS2)", async ({
  page,
}) => {
  await page.goto("/#/einrichtung/profil");
  await page.getByRole("button", { name: "Speichern und weiter" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Persönliche Daten",
  );
  await expect(page.getByLabel(profileLabel("Vorname"))).toBeFocused();
});

test("the CV step is named after the person's path (US4 AS3, FR-013)", async ({
  page,
}) => {
  const steps = page.getByRole("navigation", {
    name: "Schritte der Einrichtung",
  });
  await page.goto("/#/einrichtung/lebenslauf");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Lebenslauf-PDF",
  );
  await expect(
    steps.getByRole("link", { name: "Lebenslauf-PDF" }),
  ).toBeVisible();

  await page.goto("/#/einrichtung/vorlagen");
  await card(page, "Lebenslauf")
    .getByLabel("Eigene Vorlage für Lebenslauf hochladen (.docx)")
    .setInputFiles(docxFile("Mein_Lebenslauf.docx", [["{Name}"]]));
  await expect(page.getByRole("status")).toContainText(
    "Vorlage geprüft und gespeichert.",
  );
  await steps.getByRole("link", { name: "Lebenslauf", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Lebenslauf (PDF optional)",
  );
});

test("after copying, the prompt step says what to do in the model and what comes back (US4 AS4, FR-014)", async ({
  page,
}) => {
  await createProject(page, "Prompt-Hinweis");
  await page
    .getByLabel("Link zur Stellenanzeige")
    .fill("https://example.org/job");
  await page.getByRole("button", { name: "Link hinzufügen" }).click();
  await page.getByRole("link", { name: "Weiter zum Prompt" }).click();
  await page.getByRole("button", { name: "Prompt kopieren" }).click();
  const manual = page.getByRole("button", {
    name: "Ich habe den Prompt kopiert",
  });
  const next = page.getByRole("link", { name: "Weiter zur Antwort" });
  await expect(manual.or(next)).toBeVisible();
  if (await manual.isVisible()) await manual.click();
  await expect(page.locator("main")).toContainText(
    "Füge den Prompt jetzt in ein Sprachmodell deiner Wahl ein und kopiere dessen komplette Antwort mit den gefundenen Stellen; die fügst du im Schritt „Antwort“ ein.",
  );
});
